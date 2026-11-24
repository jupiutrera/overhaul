// Tests for the kit scripts that need no browser: merge-findings, consolidate and build-report.
//
//   node --test tests/scripts.test.mjs

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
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
