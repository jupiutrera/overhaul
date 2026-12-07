// Runs the three workflow scripts against stand-ins for the Workflow runtime, so their control flow
// can be checked without launching a single agent.
//
//   node --test tests/workflows.test.mjs

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'overhaul', 'workflows');
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

// pipeline: each item goes through every stage; a stage that throws drops the item to null.
async function pipeline(items, ...stages) {
  return Promise.all(
    items.map(async (item, index) => {
      let value = item;
      for (const stage of stages) {
        try {
          value = await stage(value, item, index);
        } catch {
          return null;
        }
      }
      return value;
    }),
  );
}

async function run(name, args, respond) {
  const source = fs.readFileSync(path.join(root, name), 'utf8').replace('export const meta', 'const meta');
  const body = new AsyncFunction('agent', 'pipeline', 'parallel', 'log', 'phase', 'args', 'budget', 'workflow', source);
  const calls = [];
  const logs = [];
  const agent = async (prompt, opts) => {
    calls.push({ label: opts.label, model: opts.model, agentType: opts.agentType, effort: opts.effort, hasEffort: 'effort' in opts, prompt });
    return respond(opts.label, prompt, calls);
  };
  const out = await body(agent, pipeline, null, (message) => logs.push(message), () => {}, args, { total: null }, null);
  return { out, calls, logs, labels: calls.map((c) => c.label) };
}

const auditArgs = (auditors) => ({
  appDir: '/app', round: 0, language: 'es', mutations: 'allowed', baseUrl: 'http://x', context: 'c', shots: 's', verifyModel: 'sonnet',
  agentTypes: { auditor: 'overhaul:auditor', verifier: 'overhaul:verifier' }, auditors,
});
const auditor = (id, brief, model) => ({ id, brief, model, params: { marker: id } });

test('audit: verifies auditors with findings and skips clean ones', async () => {
  const r = await run('audit.js', auditArgs([auditor('route-a', 'audit-route', 'opus'), auditor('family-b', 'audit-family', 'sonnet')]), (label) => {
    if (label === 'audit:route-a') return { file: 'f', findings: 3 };
    if (label === 'audit:family-b') return { file: 'f', findings: 0 };
    if (label === 'verify:route-a') return { file: 'v', kept: 2, dropped: 1 };
    return null;
  });
  assert.deepEqual(r.labels.sort(), ['audit:family-b', 'audit:route-a', 'verify:route-a']);
  assert.equal(r.out.kept, 2);
  assert.equal(r.out.dropped, 1);
  assert.deepEqual(r.out.failed, []);
  assert.equal(r.out.auditors.find((a) => a.id === 'family-b').status, 'clean');
  const first = r.calls.find((c) => c.label === 'audit:route-a');
  assert.equal(first.model, 'opus');
  assert.equal(first.agentType, 'overhaul:auditor');
  assert.match(first.prompt, /Work in the directory "\/app"/);
  assert.match(first.prompt, /briefs\/audit-route\.md/);
  assert.match(first.prompt, /Make tool calls together/, 'every agent is told to group its calls');
  assert.match(first.prompt, /"output": "\.overhaul\/audit\/round-0\/route-a\.raw\.json"/);
  assert.match(first.prompt, /"mutations": "allowed"/);
  assert.match(first.prompt, /"language": "es"/);
});

test('audit: an effort level reaches the agents it was set for and no others', async () => {
  const args = { ...auditArgs([auditor('route-a', 'audit-route', 'opus'), { ...auditor('family-b', 'audit-family', 'sonnet'), effort: 'medium' }]), verifyEffort: 'low' };
  const r = await run('audit.js', args, (label) => (label.startsWith('audit:') ? { file: 'f', findings: 1 } : { file: 'v', kept: 1, dropped: 0 }));
  const call = (label) => r.calls.find((c) => c.label === label);
  assert.equal(call('audit:family-b').effort, 'medium');
  assert.equal(call('verify:family-b').effort, 'low');
  assert.equal(call('verify:route-a').effort, 'low');
  assert.equal(call('audit:route-a').hasEffort, false, 'an auditor with no level set is launched without one');

  const plain = await run('audit.js', auditArgs([auditor('route-a', 'audit-route', 'opus')]), (label) => (label.startsWith('audit:') ? { file: 'f', findings: 1 } : { file: 'v', kept: 1, dropped: 0 }));
  assert.ok(plain.calls.every((c) => !c.hasEffort), 'without levels in the args nobody gets one');
});

test('audit: retries a dead agent once, then reports it as failed', async () => {
  const r = await run('audit.js', auditArgs([auditor('flaky', 'audit-route', 'opus'), auditor('dead', 'audit-code', 'opus')]), (label) => {
    if (label === 'audit:flaky') return null;
    if (label === 'audit:flaky (retry)') return { file: 'f', findings: 1 };
    if (label === 'verify:flaky') return { file: 'v', kept: 1, dropped: 0 };
    return null;
  });
  assert.ok(r.labels.includes('audit:flaky (retry)'));
  assert.ok(r.labels.includes('audit:dead (retry)'));
  assert.equal(r.labels.filter((l) => l.startsWith('audit:dead')).length, 2);
  assert.deepEqual(r.out.failed, ['dead']);
  assert.equal(r.out.kept, 1);
  assert.equal(r.logs.length, 1);
});

test('audit: rejects an empty auditor list', async () => {
  await assert.rejects(run('audit.js', { round: 0, auditors: [] }, () => null), /non-empty array/);
});

test('audit: with paramsFromFiles the prompt names the parameters file instead of carrying them', async () => {
  const args = { ...auditArgs([{ id: 'route-a', brief: 'audit-route', model: 'opus' }]), round: 1, paramsFromFiles: true }
  const r = await run('audit.js', args, (label) => (label === 'audit:route-a' ? { file: 'f', findings: 1 } : { file: 'v', kept: 1, dropped: 0 }))
  const audit = r.calls.find((c) => c.label === 'audit:route-a')
  assert.match(audit.prompt, /audit-route\.md and \.overhaul\/audit\/round-1\/route-a\.params\.json, in one message/)
  assert.doesNotMatch(audit.prompt, /Parameters:/)
  const verify = r.calls.find((c) => c.label === 'verify:route-a')
  assert.match(verify.prompt, /"input": "\.overhaul\/audit\/round-1\/route-a\.raw\.json"/, 'the verifier still gets its parameters inline')
})

test('audit: mutations default to forbidden', async () => {
  const args = auditArgs([auditor('a', 'audit-route', 'opus')]);
  delete args.mutations;
  const r = await run('audit.js', args, () => ({ file: 'f', findings: 0 }));
  assert.match(r.calls[0].prompt, /"mutations": "forbidden"/);
});

test('directions: revises only the samples that fail their critique', async () => {
  const args = {
    appDir: '/app', context: 'c', keyScreen: {}, findingsSummary: '', language: 'es', models: { design: 'opus', critique: 'opus' }, agentTypes: null,
    directions: [{ id: 'a', lens: 'la' }, { id: 'b', lens: 'lb' }, { id: 'c', lens: 'lc' }],
  };
  const r = await run('directions.js', args, (label) => {
    if (label.startsWith('design:c')) return null;
    if (label.startsWith('design:')) return { dir: 'd', name: `N${label.at(-1)}`, thesis: 't' };
    if (label === 'critique:a') return { pass: true, firstImpression: 'good' };
    if (label === 'critique:b') return { pass: false, high: 1, medium: 2 };
    if (label === 'revise:b') return { dir: 'd', name: 'Nb' };
    return null;
  });
  const status = Object.fromEntries(r.out.directions.map((d) => [d.id, d.status]));
  assert.deepEqual(status, { a: 'ready', b: 'revised', c: 'design-failed' });
  assert.deepEqual(r.out.unfinished, ['c']);
  assert.ok(!r.labels.includes('revise:a'));
  assert.match(r.calls.find((c) => c.label === 'revise:b').prompt, /"revise": "\.overhaul\/directions\/b\/critique\.json"/);
});

test('directions: designers and critics get the imagination level, designers get the other two lenses', async () => {
  const args = {
    appDir: '/app', context: 'c', keyScreen: {}, findingsSummary: '', language: 'es', agentTypes: null,
    directions: [{ id: 'a', lens: 'lens-a' }, { id: 'b', lens: 'lens-b' }, { id: 'c', lens: 'lens-c' }],
  };
  const respond = (label) => (label.startsWith('design:') ? { dir: 'd', name: 'N' } : { pass: true });
  const params = (call) => JSON.parse(call.prompt.slice(call.prompt.indexOf('Parameters:') + 'Parameters:'.length));

  const bold = await run('directions.js', { ...args, imagination: 'bold' }, respond);
  const design = params(bold.calls.find((c) => c.label === 'design:b'));
  assert.equal(design.imagination, 'bold');
  assert.deepEqual(design.siblings, [{ id: 'a', lens: 'lens-a' }, { id: 'c', lens: 'lens-c' }], 'the other two lenses, not its own');
  assert.equal(params(bold.calls.find((c) => c.label === 'critique:b')).imagination, 'bold');

  const unset = await run('directions.js', args, respond);
  assert.equal(params(unset.calls.find((c) => c.label === 'design:a')).imagination, 'balanced', 'the middle level when none was chosen');
});

test('directions: designers and critics get the pages the user admires, and an empty list when there are none', async () => {
  const args = {
    appDir: '/app', context: 'c', keyScreen: {}, findingsSummary: '', language: 'es', agentTypes: null,
    directions: [{ id: 'a', lens: 'lens-a' }, { id: 'b', lens: 'lens-b' }, { id: 'c', lens: 'lens-c' }],
  };
  const respond = (label) => (label.startsWith('design:') ? { dir: 'd', name: 'N' } : { pass: false, high: 1 });
  const params = (call) => JSON.parse(call.prompt.slice(call.prompt.indexOf('Parameters:') + 'Parameters:'.length));
  const references = [{ shot: '.overhaul/refs/1.png', why: 'the object in front of the title' }];

  const given = await run('directions.js', { ...args, references }, respond);
  for (const label of ['design:a', 'critique:a', 'revise:a']) {
    assert.deepEqual(params(given.calls.find((c) => c.label === label)).references, references, label);
  }

  const none = await run('directions.js', args, respond);
  assert.deepEqual(params(none.calls.find((c) => c.label === 'design:a')).references, []);
  assert.deepEqual(params(none.calls.find((c) => c.label === 'critique:a')).references, []);
});

const task = (id, model, owns) => ({ id, title: id, kind: 'restyle', tier: 'simple', model, routes: ['r'], owns, findings: ['F-001'] });
const implementArgs = (tasks) => ({ appDir: '/app', baseUrl: 'http://x', design: 'DESIGN.md', context: 'c', manifest: 'm', mutations: 'allowed', agentTypes: null, tasks });

test('implement: one retry after a failed verification, then the integrator', async () => {
  const verifications = {};
  const r = await run('implement.js', implementArgs([task('T1', 'sonnet', ['a']), task('T2', 'opus', ['b']), task('T3', 'sonnet', ['c']), task('T4', 'sonnet', ['d'])]), (label) => {
    const id = label.split(':')[1].split(' ')[0];
    if (label.startsWith('implement:T4')) return null;
    if (label.startsWith('implement:') || label.startsWith('fix:')) return { task: id, sharedRequests: id === 'T2' ? 1 : 0 };
    verifications[id] = (verifications[id] || 0) + 1;
    if (id === 'T1') return { task: id, pass: true };
    if (id === 'T2') return { task: id, pass: verifications[id] === 2 };
    return { task: id, pass: false };
  });
  assert.deepEqual(r.out.done.sort(), ['T1', 'T2']);
  assert.deepEqual(r.out.needsIntegrator.map((t) => t.id).sort(), ['T3', 'T4']);
  assert.equal(r.out.sharedRequests, 1);
  assert.equal(r.calls.find((c) => c.label === 'verify:T2').model, 'opus');
  assert.match(r.calls.find((c) => c.label === 'fix:T3').prompt, /"retry": "\.overhaul\/tasks\/T3\.verdict\.json"/);
});

test('implement: refuses two tasks that own the same file', async () => {
  await assert.rejects(run('implement.js', implementArgs([task('T1', 'sonnet', ['a.css']), task('T2', 'opus', ['a.css'])]), () => null), /owned by both T1 and T2/);
});
