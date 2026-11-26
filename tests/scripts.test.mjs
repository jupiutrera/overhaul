// Tests for the kit scripts that need no browser: merge-findings, consolidate, pick, build-report, platform and decide.
// The platform tests replace the guidance package with a local stand-in, so they use no network.
//
//   node --test tests/scripts.test.mjs

import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'overhaul', 'scripts');
const run = (script, args) => spawnSync(process.execPath, [path.join(scripts, script), ...args], { encoding: 'utf8' });
const writeJson = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data));
};
const readFindings = (state) => JSON.parse(fs.readFileSync(path.join(state, 'findings.json'), 'utf8')).findings;

function newState() {
  const state = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'overhaul-test-')), '.overhaul');
  fs.mkdirSync(path.join(state, 'shots'), { recursive: true });
  fs.writeFileSync(path.join(state, 'shots', 'a.png'), 'x');
  return state;
}

const finding = (over) => ({
  rule: 'BTN-02', kind: 'visual', severity: 'medium', route: 'projects', file: 'src/Modal.tsx', line: 24,
  title: 'Dialog buttons say Yes and No', detail: 'They do not name the action.', evidence: { note: 'read the source' }, fix: 'Name the action.', ...over,
});

test('merge-findings: dedupes, normalises and rejects', () => {
  const state = newState();
  writeJson(path.join(state, 'audit', 'round-0', 'a.verified.json'), {
    auditor: 'a',
    findings: [
      finding({}),
      finding({ rule: 'MODAL-01', kind: 'runtime', title: 'Esc does not close', evidence: { shot: '.overhaul/shots/a.png' } }),
      finding({ rule: 'TABLE-07', title: 'Cites a missing screenshot', evidence: { shot: 'shots/missing.png' } }),
      finding({ rule: 'NAV-02', title: 'Path relative to the shots folder', evidence: { shot: 'a.png' } }),
      finding({ rule: 'BTN-03', severity: 'banana', title: 'Bad severity' }),
    ],
  });
  writeJson(path.join(state, 'audit', 'round-0', 'b.verified.json'), {
    auditor: 'b',
    findings: [finding({ severity: 'high', title: 'Yes and No labels', evidence: { shot: 'shots/a.png' }, effort: 'hard' })],
  });
  const result = run('merge-findings.mjs', ['--state', state, '--round', '0']);
  assert.equal(result.status, 0, result.stderr);
  const findings = readFindings(state);
  assert.equal(findings.length, 4);
  assert.equal(findings.find((f) => f.rule === 'NAV-02').evidence.shot, 'shots/a.png', 'a path relative to the shots folder is completed');

  const labels = findings.find((f) => f.rule === 'BTN-02');
  assert.equal(labels.severity, 'high', 'the duplicate raised the severity');
  assert.equal(labels.title, 'Yes and No labels', 'the duplicate with a screenshot supplied the wording');
  assert.equal(labels.evidence.shot, 'shots/a.png');
  assert.equal(labels.effort, 'hard');
  assert.equal(labels.id, 'F-001');

  const esc = findings.find((f) => f.rule === 'MODAL-01');
  assert.equal(esc.kind, 'behavior', '"runtime" is read as a behavior finding');
  assert.equal(esc.evidence.shot, 'shots/a.png', 'the state-folder prefix is stripped');

  const missing = findings.find((f) => f.rule === 'TABLE-07');
  assert.equal(missing.evidence.shot, undefined, 'a screenshot that does not exist is dropped');
  assert.match(result.stdout, /1 entries rejected/);
  assert.match(result.stdout, /warnings/);
});

test('merge-findings: a second round continues the ids and applies updates', () => {
  const state = newState();
  writeJson(path.join(state, 'audit', 'round-0', 'a.verified.json'), { auditor: 'a', findings: [finding({})] });
  run('merge-findings.mjs', ['--state', state, '--round', '0']);
  writeJson(path.join(state, 'audit', 'round-1', 'a.verified.json'), {
    auditor: 'a',
    findings: [finding({ rule: 'NAV-01', title: 'No active item' })],
    updates: [{ id: 'F-001', status: 'resolved', note: 'Buttons now name the action.' }, { id: 'F-999', status: 'resolved' }],
  });
  const result = run('merge-findings.mjs', ['--state', state, '--round', '1']);
  assert.equal(result.status, 0, result.stderr);
  const findings = readFindings(state);
  assert.equal(findings.find((f) => f.id === 'F-001').status, 'resolved');
  assert.equal(findings.find((f) => f.rule === 'NAV-01').id, 'F-002');
  assert.match(result.stdout, /unknown finding F-999/);
});

test('consolidate: merges members into the primary and validates the clusters', () => {
  const state = newState();
  writeJson(path.join(state, 'findings.json'), {
    findings: [
      { id: 'F-001', rule: 'FE-18', severity: 'medium', kind: 'code', title: 'Modal is not a dialog', detail: 'd', status: 'open', effort: 'simple' },
      { id: 'F-002', rule: 'MODAL-01', severity: 'high', kind: 'behavior', title: 'Esc does not close', detail: 'd', status: 'open', effort: 'hard', evidence: { shot: 'shots/a.png' } },
      { id: 'F-003', rule: 'MODAL-07', severity: 'medium', kind: 'behavior', title: 'Focus on Yes', detail: 'd', status: 'open', needsBackend: true },
      { id: 'F-004', rule: 'NAV-01', severity: 'low', kind: 'visual', title: 'No active item', detail: 'd', status: 'open' },
    ],
  });
  const digest = run('consolidate.mjs', ['--state', state, '--digest']);
  assert.equal(digest.status, 0, digest.stderr);
  assert.equal(fs.readFileSync(path.join(state, 'audit', 'digest.tsv'), 'utf8').trim().split('\n').length, 5);

  const clusters = path.join(state, 'audit', 'clusters.json');
  writeJson(clusters, [{ primary: 'F-001', members: ['F-002', 'F-003'], title: 'The modal is not a real dialog' }]);
  const applied = run('consolidate.mjs', ['--state', state, '--apply', clusters]);
  assert.equal(applied.status, 0, applied.stderr);
  const findings = readFindings(state);
  const primary = findings.find((f) => f.id === 'F-001');
  assert.equal(primary.severity, 'high');
  assert.equal(primary.effort, 'hard');
  assert.equal(primary.needsBackend, true);
  assert.deepEqual(primary.alsoRules, ['MODAL-01', 'MODAL-07']);
  assert.equal(primary.title, 'The modal is not a real dialog');
  assert.equal(primary.evidence.shot, 'shots/a.png');
  assert.equal(findings.find((f) => f.id === 'F-002').status, 'merged');
  assert.equal(findings.find((f) => f.id === 'F-002').mergedInto, 'F-001');
  assert.equal(findings.find((f) => f.id === 'F-004').status, 'open');

  writeJson(clusters, [{ primary: 'F-004', members: ['F-001'] }, { primary: 'F-001', members: ['F-404'] }]);
  const refused = run('consolidate.mjs', ['--state', state, '--apply', clusters]);
  assert.equal(refused.status, 2);
  assert.match(refused.stderr, /F-404 is not a finding id/);
  assert.match(refused.stderr, /already in cluster/);
});

test('prior: writes one file per auditor and names those that still have an open finding', () => {
  const state = newState();
  writeJson(path.join(state, 'inventory.json'), { routes: [{ id: 'projects' }, { id: 'settings' }], families: ['forms', 'text'] });
  writeJson(path.join(state, 'findings.json'), {
    findings: [
      { id: 'F-001', rule: 'FORM-02', family: 'forms', route: 'projects', title: 'a', status: 'open' },
      { id: 'F-002', rule: 'TEXT-01', family: 'text', route: 'settings', title: 'b', status: 'resolved' },
      { id: 'F-003', rule: 'FE-03', family: 'code', route: null, title: 'c', status: 'resolved' },
      { id: 'F-004', rule: 'FORM-09', family: 'forms', route: 'settings', title: 'd', status: 'merged' },
    ],
  });
  const result = run('prior.mjs', ['--state', state, '--round', '2']);
  assert.equal(result.status, 0, result.stderr);
  const prior = (name) => JSON.parse(fs.readFileSync(path.join(state, 'audit', 'round-2', `${name}.prior.json`), 'utf8'));
  assert.deepEqual(prior('route-settings').map((f) => f.id), ['F-002'], 'a merged finding is not re-checked');
  assert.deepEqual(prior('code').map((f) => f.id), ['F-003']);
  assert.ok(result.stdout.trim().endsWith('with open findings: route-projects, family-forms'));
});

test('pick: prints the findings and the shots asked for, and says what it did not find', () => {
  const state = newState();
  writeJson(path.join(state, 'findings.json'), {
    findings: [
      { id: 'F-001', rule: 'BTN-02', alsoRules: ['MODAL-07'], severity: 'high', kind: 'visual', route: 'projects', family: 'buttons-controls', file: 'src/Modal.tsx', line: 24, title: 'Dialog buttons say Yes and No', detail: 'They do not\nname the action.', fix: 'Name the action.', evidence: { shot: 'shots/a.png', note: 'seen' }, status: 'open', effort: 'simple' },
      { id: 'F-002', rule: null, severity: 'low', kind: 'visual', route: 'projects', title: 'Resolved one', detail: 'd', status: 'resolved' },
      { id: 'F-003', rule: 'NAV-01', severity: 'medium', kind: 'visual', route: 'settings', title: 'No active item', detail: 'd', status: 'open' },
    ],
  });
  const byRoute = run('pick.mjs', ['findings', '--state', state, '--route', 'projects']);
  assert.equal(byRoute.status, 0, byRoute.stderr);
  assert.ok(byRoute.stdout.includes('F-001 high visual BTN-02+MODAL-07 [open] route=projects family=buttons-controls effort=simple\n'));
  assert.ok(byRoute.stdout.includes('where: src/Modal.tsx:24'));
  assert.ok(byRoute.stdout.includes('detail: They do not name the action.'), 'line breaks inside a field are folded');
  assert.ok(byRoute.stdout.includes('evidence: shots/a.png | seen'));
  assert.doesNotMatch(byRoute.stdout, /F-002|F-003/, 'a route lists its open findings only');

  const byId = run('pick.mjs', ['findings', '--state', state, '--ids', 'F-002,F-999']);
  assert.equal(byId.status, 1);
  assert.ok(byId.stdout.includes('F-002 low visual no rule [resolved]'), 'an id prints whatever its status');
  assert.ok(byId.stdout.includes('not found: F-999'));

  assert.equal(run('pick.mjs', ['findings', '--state', state]).status, 2);
  assert.equal(run('pick.mjs', ['nothing']).status, 2);

  const shots = path.join(state, 'shots', 'baseline');
  writeJson(path.join(shots, 'index.json'), {
    shots: [
      { route: 'projects', file: 'projects/default.desktop.light.png', fullPage: true, pageHeight: 1200, ok: true, consoleErrors: ['x'], pageErrors: [], failedRequests: [], horizontalOverflow: true },
      { route: 'projects', file: 'projects/menu.desktop.light.png', fullPage: false, ok: false, error: 'no element' },
      { route: 'settings', file: 'settings/default.desktop.light.png', fullPage: true, pageHeight: 900, ok: true },
    ],
  });
  const listed = run('pick.mjs', ['shots', '--dir', shots, '--route', 'projects']);
  assert.equal(listed.status, 0, listed.stderr);
  const lines = listed.stdout.trim().split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[0].endsWith('projects/default.desktop.light.png  (full page, 1200 px tall)  horizontal overflow; 1 console errors'));
  assert.ok(lines[1].endsWith('(viewport only)  FAILED no element'));
  const none = run('pick.mjs', ['shots', '--dir', shots, '--route', 'nope']);
  assert.equal(none.status, 1);
  assert.ok(none.stdout.includes('routes captured: projects, settings'));
});

test('build-report: writes the findings report without merged findings', () => {
  const state = newState();
  writeJson(path.join(state, 'state.json'), { project: 'Demo <app>', language: 'es', mode: 'audit', reportDate: '2025-01-15' });
  writeJson(path.join(state, 'inventory.json'), { routes: [{ id: 'projects', path: '/projects', title: 'Projects' }] });
  writeJson(path.join(state, 'findings.json'), {
    findings: [
      { id: 'F-001', rule: 'BTN-02', severity: 'high', kind: 'visual', route: 'projects', title: 'Kept </script> finding', detail: 'd', status: 'open', alsoRules: ['MODAL-06'], evidence: { shot: 'shots/a.png' } },
      { id: 'F-002', rule: 'MODAL-06', severity: 'medium', kind: 'visual', route: 'projects', title: 'Merged finding', detail: 'd', status: 'merged', mergedInto: 'F-001' },
    ],
  });
  const out = path.join(state, 'report', 'findings.html');
  const result = run('build-report.mjs', ['--kind', 'findings', '--state', state, '--out', out]);
  assert.equal(result.status, 0, result.stderr);
  const html = fs.readFileSync(out, 'utf8');
  const data = JSON.parse(/<script id="data" type="application\/json">(.*?)<\/script>/s.exec(html)[1]);
  assert.equal(data.findings.length, 1);
  assert.equal(data.findings[0].evidence.shot, '../shots/a.png');
  assert.match(html, /<title>Demo &lt;app> — UI\/UX findings<\/title>/);
  assert.equal(html.split('</script>').length, 3, 'a "</script>" inside the data cannot close the script element');

  const final = run('build-report.mjs', ['--kind', 'final', '--state', state, '--out', path.join(state, 'report', 'final.html')]);
  assert.equal(final.status, 2, 'the final report needs the after screenshots');
});

// A stand-in for the guidance package: it answers the four commands platform.mjs sends.
const STAND_IN = `
const [command, arg] = process.argv.slice(2);
const mode = process.env.STAND_IN_MODE;
if (mode === 'down') { console.error('npm error code ENOTFOUND'); process.exit(1); }
if (mode === 'hang') setTimeout(() => {}, 60000);
else if (command === '--version') console.log('9.9.9');
else if (command === 'search') console.log(JSON.stringify([{ id: 'dialog', description: arg + ' / telemetry off: ' + process.env.DISABLE_TELEMETRY }]));
else if (command === 'retrieve') {
  if (arg === 'gone') { console.error('Retrieve failed for gone: Error: No guide found for use case: gone'); process.exit(1); }
  console.log('# Guide ' + arg);
} else if (command === 'legacy-scan') {
  console.log(JSON.stringify({ targetDir: '.', totalFindings: 1, guides: [{ guideId: 'dark-mode', count: 1, rules: [] }], note: 'one rule' }));
}
`;

function newPlatform() {
  const state = newState();
  const standIn = path.join(path.dirname(state), 'stand-in.mjs');
  fs.writeFileSync(standIn, STAND_IN);
  const call = (args, env = {}) => {
    const result = spawnSync(process.execPath, [path.join(scripts, 'platform.mjs'), ...args, '--state', state], {
      encoding: 'utf8',
      env: { ...process.env, OVERHAUL_PLATFORM_CMD: `"${process.execPath}" "${standIn}"`, DISABLE_TELEMETRY: '', ...env },
    });
    return { ...result, json: result.status === 0 ? JSON.parse(result.stdout) : null };
  };
  return { state, call };
}

test('platform: check and search answer through the package with telemetry off', () => {
  const { call } = newPlatform();
  assert.deepEqual(call(['check']).json, { available: true, version: '9.9.9' });
  const search = call(['search', '--query', 'light dismiss dialog']);
  assert.equal(search.status, 0, search.stderr);
  assert.deepEqual(search.json.results, [{ id: 'dialog', description: 'light dismiss dialog / telemetry off: 1' }]);
});

test('platform: retrieve saves each guide once and names the ids it could not find', () => {
  const { state, call } = newPlatform();
  const first = call(['retrieve', '--ids', 'dialog,gone']);
  assert.equal(first.status, 0, first.stderr);
  assert.deepEqual(first.json.guides.map((guide) => guide.id), ['dialog']);
  assert.match(first.json.failed[0].reason, /no guide has this id/);
  const file = path.join(state, 'guides', 'dialog.md');
  assert.equal(fs.readFileSync(file, 'utf8').trim(), '# Guide dialog');
  assert.deepEqual(fs.readdirSync(path.join(state, 'guides')), ['dialog.md'], 'a failed guide leaves no file behind');

  const cached = call(['retrieve', '--ids', 'dialog'], { STAND_IN_MODE: 'down' });
  assert.equal(cached.json.available, true, 'a saved guide is read without calling the package again');
  assert.equal(cached.json.guides[0].bytes, fs.statSync(file).size);
});

test('platform: an unreachable package is reported, not thrown', () => {
  const { state, call } = newPlatform();
  const down = call(['check'], { STAND_IN_MODE: 'down' });
  assert.equal(down.status, 0);
  assert.equal(down.json.available, false);
  assert.match(down.json.reason, /ENOTFOUND/);

  const started = Date.now();
  const hung = call(['search', '--query', 'data table', '--timeout', '1'], { STAND_IN_MODE: 'hang' });
  assert.equal(hung.status, 0);
  assert.equal(hung.json.available, false);
  assert.match(hung.json.reason, /no answer/);
  assert.ok(Date.now() - started < 20000, 'the timeout stops the call');

  writeJson(path.join(state, 'state.json'), { platform: { guidance: { available: false, reason: 'no network at setup' } } });
  const recorded = call(['search', '--query', 'data table']);
  assert.deepEqual(recorded.json, { available: false, reason: 'no network at setup' }, 'a run recorded as unavailable does not call the package');
  assert.equal(call(['check']).json.available, true, 'check always tries again');
});

test('platform: scan writes the full result and refuses unsafe arguments', () => {
  const { state, call } = newPlatform();
  const scan = call(['scan', '--path', scripts]);
  assert.equal(scan.status, 0, scan.stderr);
  assert.equal(scan.json.totalFindings, 1);
  assert.deepEqual(scan.json.guides, [{ guideId: 'dark-mode', count: 1 }]);
  const written = JSON.parse(fs.readFileSync(path.join(state, 'audit', 'legacy-scan.json'), 'utf8'));
  assert.notEqual(written.targetDir, '.', 'the scanned folder is named in the file');

  assert.equal(call(['scan', '--path', path.join(state, 'missing')]).status, 2);
  const unsafe = call(['search', '--query', 'dialog" & echo hi']);
  assert.equal(unsafe.status, 2);
  assert.match(unsafe.stderr, /--query takes/);
  assert.equal(call(['list']).status, 2);
});

// A plain HTTP call, so a test can send the headers a browser would not let a page set.
function request(method, url, { headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers }, (res) => {
      let text = '';
      res.on('data', (chunk) => (text += chunk));
      res.on('end', () => resolve({ status: res.statusCode, text }));
    });
    req.on('error', reject);
    req.end(body);
  });
}

test('decide: serves the report, keeps the rest of the state private, and ends on a decision', async () => {
  const state = newState();
  writeJson(path.join(state, 'directions', 'a', 'direction.json'), { id: 'a', name: 'Ledger' });
  writeJson(path.join(state, 'directions', 'decision.json'), { action: 'choose', id: 'a', at: 'an earlier round' });
  writeJson(path.join(state, 'auth.json'), { cookies: ['session'] });
  fs.mkdirSync(path.join(state, 'report'), { recursive: true });
  fs.writeFileSync(path.join(state, 'report', 'findings.html'), '<p>report</p>');

  const waiter = spawn(process.execPath, [path.join(scripts, 'decide.mjs'), '--state', state, '--timeout', '1', '--linger', '0.1'], { stdio: ['ignore', 'pipe', 'pipe'] });
  let printed = '';
  waiter.stdout.on('data', (chunk) => (printed += chunk));
  const exited = new Promise((resolve) => waiter.on('exit', resolve));
  let serverPid = null;
  try {
    let url = null;
    for (let i = 0; i < 100 && !url; i++) {
      url = (/^http:\S+/m.exec(printed) || [])[0] || null;
      if (!url) await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.ok(url, 'the address is printed');
    serverPid = JSON.parse(fs.readFileSync(path.join(state, 'report', 'decide.json'), 'utf8')).pid;
    assert.ok(!fs.existsSync(path.join(state, 'directions', 'decision.json')), 'a decision from an earlier round is removed');

    const base = url.slice(0, url.indexOf('report/findings.html'));
    const post = (body, headers = {}) => request('POST', `${base}decision`, { headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
    assert.equal((await request('GET', url)).text, '<p>report</p>');
    assert.equal((await request('GET', `${base}directions/a/direction.json`)).status, 200);
    assert.equal((await request('GET', `${base}auth.json`)).status, 404, 'the browser session of the audited app is not served');
    assert.equal((await request('GET', `${base}report/decide.json`)).status, 404);
    assert.equal((await request('GET', `${base}report/%2e%2e/auth.json`)).status, 404);
    assert.equal((await request('GET', new URL(url).origin + '/report/findings.html')).status, 404, 'the address needs its token');
    assert.equal((await request('GET', url, { headers: { Host: 'evil.example' } })).status, 403);

    assert.equal((await post({ action: 'choose', id: 'z' })).status, 400);
    assert.equal((await post({ action: 'retry', steer: '  ' })).status, 400);
    assert.equal((await post({ action: 'choose', id: 'a' }, { Origin: 'http://evil.example' })).status, 403);
    assert.equal((await request('POST', `${base}decision`, { body: 'action=choose&id=a' })).status, 415);
    assert.ok(!fs.existsSync(path.join(state, 'directions', 'decision.json')), 'refused answers write nothing');

    assert.equal((await post({ action: 'retry', steer: ' closer to a magazine ', imagination: 'bold', extra: true })).status, 200);
    assert.equal(await exited, 0, 'the waiting process ends when the decision arrives');
    const decision = JSON.parse(fs.readFileSync(path.join(state, 'directions', 'decision.json'), 'utf8'));
    assert.deepEqual({ ...decision, at: null }, { action: 'retry', steer: 'closer to a magazine', imagination: 'bold', at: null });
    assert.equal((await request('GET', url)).status, 200, 'the page stays up for a while after the decision');
    assert.equal((await post({ action: 'choose', id: 'a' })).status, 409, 'one decision per page');
  } finally {
    waiter.kill();
    if (serverPid) try { process.kill(serverPid); } catch { /* it had already ended */ }
  }
});

test('decide: refuses to start with nothing to choose', () => {
  const state = newState();
  fs.mkdirSync(path.join(state, 'report'), { recursive: true });
  fs.writeFileSync(path.join(state, 'report', 'findings.html'), '<p>report</p>');
  const result = run('decide.mjs', ['--state', state]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /nothing to choose/);
});
