// Tests for the kit scripts that need no browser: merge-findings, consolidate, pick, build-report, platform, decide, image and directions-check.
// The platform and image tests replace the guidance package and the image sources with local stand-ins, so they use no network.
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

const runIn = (cwd, script, args) => spawnSync(process.execPath, [path.join(scripts, script), ...args], { cwd, encoding: 'utf8' });

test('pick evidence: prints each cited file once around the cited lines, and flags what does not exist', () => {
  const app = path.dirname(newState());
  const long = Array.from({ length: 200 }, (_, i) => `line ${i + 1}`).join('\n');
  fs.mkdirSync(path.join(app, 'src'), { recursive: true });
  fs.writeFileSync(path.join(app, 'src', 'Page.tsx'), long);
  fs.writeFileSync(path.join(app, 'src', 'small.css'), 'a {}\nb {}\n');
  const raw = path.join(app, '.overhaul', 'audit', 'round-0', 'route-x.raw.json');
  writeJson(raw, {
    findings: [
      finding({ file: 'src/Page.tsx', line: 50, title: 'First' }),
      finding({ file: 'src/Page.tsx', line: 55, title: 'Second, overlapping' }),
      finding({ file: 'src/Page.tsx', line: 150, title: 'Third, apart' }),
      finding({ file: 'src/Page.tsx', line: 999, title: 'Past the end' }),
      finding({ file: 'src/Gone.tsx', line: 3, title: 'Missing file' }),
      finding({ file: 'src/small.css', line: 1, title: 'Small file' }),
      finding({ file: undefined, line: undefined, title: 'No file', evidence: { shot: 'shots/a.png' } }),
    ],
  });
  const result = runIn(app, 'pick.mjs', ['evidence', '--input', raw, '--context', '3']);
  assert.equal(result.status, 0, result.stderr);
  const out = result.stdout;
  assert.equal(out.match(/=== src\/Page\.tsx/g).length, 1, 'a file cited several times is printed once');
  assert.match(out, />1 +50\| line 50/);
  assert.match(out, />2 +55\| line 55/);
  assert.match(out, / 52\| line 52/, 'overlapping windows are merged');
  assert.doesNotMatch(out, /\| line 60\n/, 'lines outside every window are left out');
  assert.match(out, />3 +150\| line 150/);
  assert.match(out, /LINE DOES NOT EXIST, the file has 200 lines/);
  assert.match(out, /src\/Gone\.tsx: FILE NOT FOUND/);
  assert.match(out, /no file cited  shot shots\/a\.png/);
  assert.match(out, /=== src\/small\.css \(2 lines\)\n>6 +1\| a \{\}\n +2\| b \{\}/, 'a file the windows mostly cover is printed whole');

  writeJson(path.join(app, '.overhaul', 'findings.json'), { findings: [{ id: 'F-007', ...finding({ file: 'src/Page.tsx', line: 10 }) }] });
  const byId = runIn(app, 'pick.mjs', ['evidence', '--state', '.overhaul', '--ids', 'F-007', '--context', '1']);
  assert.equal(byId.status, 0, byId.stderr);
  assert.match(byId.stdout, />F-007 +10\| line 10/);
  assert.equal(runIn(app, 'pick.mjs', ['evidence']).status, 2);
});

test('pick outline: gives the size of each file and its blocks with line ranges', () => {
  const app = path.dirname(newState());
  fs.mkdirSync(path.join(app, 'src'), { recursive: true });
  const component = [
    "import { useState } from 'react'",
    "import './x.css'",
    '',
    'function helper(a: number) {',
    '  return a * 2',
    '}',
    '',
    'export default function Page() {',
    '  const [open, setOpen] = useState(false)',
    '  return <main>{open}</main>',
    '}',
  ].join('\n');
  fs.writeFileSync(path.join(app, 'src', 'Page.tsx'), component);
  fs.writeFileSync(path.join(app, 'src', 'big.css'), Array.from({ length: 300 }, (_, i) => `.r${i} {\n  color: red;\n}`).join('\n'));
  const result = runIn(app, 'pick.mjs', ['outline', '--files', 'src/Page.tsx,src/big.css,src/none.ts']);
  assert.equal(result.status, 1, 'a missing file makes the exit code 1');
  const out = result.stdout;
  assert.match(out, /src\/Page\.tsx: 11 lines/);
  assert.match(out, / 4-7 +function helper/);
  assert.match(out, / 8-11 +export default function Page/);
  assert.match(out, /src\/none\.ts: FILE NOT FOUND/);
  const cssLines = out.split('src/big.css')[1].split('\n\n')[0].trim().split('\n').slice(1);
  assert.ok(cssLines.length <= 60, `a long stylesheet is grouped (${cssLines.length} lines)`);
  assert.match(out, /\(\+\d+ more\)/);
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

test('args audit: writes each auditor its parameters and prints short args; a re-audit adds prior and leaves out what is closed', () => {
  const state = newState();
  writeJson(path.join(state, 'audit', 'plan.json'), {
    appDir: '.', language: 'es', baseUrl: 'http://x', auth: null, mutations: 'forbidden', context: 'A long description of the product.',
    shots: '.overhaul/shots/baseline', design: null, verifyModel: 'sonnet', verifyEffort: 'low', agentTypes: { auditor: 'overhaul:auditor' },
    auditors: [
      { id: 'route-projects', brief: 'audit-route', model: 'opus', params: { route: { id: 'projects', files: ['src/P.tsx'] }, rules: ['rules/app/01-anti-slop.md'] } },
      { id: 'family-forms', brief: 'audit-family', model: 'sonnet', effort: 'medium', params: { family: { id: 'forms' } } },
      { id: 'code', brief: 'audit-code', model: 'opus', params: { files: ['src'] } },
    ],
  });
  const round0 = run('args.mjs', ['audit', '--state', state, '--round', '0']);
  assert.equal(round0.status, 0, round0.stderr);
  const printed = JSON.parse(round0.stdout.trim().split('\n').pop());
  assert.equal(printed.paramsFromFiles, true);
  assert.deepEqual(printed.auditors.map((a) => Object.keys(a).sort().join(',')), ['brief,id,model', 'brief,effort,id,model', 'brief,id,model']);
  assert.ok(!round0.stdout.includes('A long description'), 'the context stays in the parameter files');
  const params = JSON.parse(fs.readFileSync(path.join(state, 'audit', 'round-0', 'route-projects.params.json'), 'utf8'));
  assert.equal(params.context, 'A long description of the product.');
  assert.equal(params.route.id, 'projects');
  assert.match(params.output, /round-0\/route-projects\.raw\.json$/);
  assert.equal(params.appDir, undefined);

  const refused = run('args.mjs', ['audit', '--state', state, '--round', '1']);
  assert.equal(refused.status, 2, 'a re-audit needs the prior files');
  assert.match(refused.stderr, /run prior\.mjs --round 1 first/);

  const round1Dir = path.join(state, 'audit', 'round-1');
  writeJson(path.join(round1Dir, 'route-projects.prior.json'), [{ id: 'F-001', status: 'resolved' }]);
  writeJson(path.join(round1Dir, 'family-forms.prior.json'), [{ id: 'F-002', status: 'open' }]);
  writeJson(path.join(round1Dir, 'code.prior.json'), [{ id: 'F-003', status: 'resolved' }]);
  const round1 = run('args.mjs', ['audit', '--state', state, '--round', '1']);
  assert.equal(round1.status, 0, round1.stderr);
  const args1 = JSON.parse(round1.stdout.trim().split('\n').pop());
  assert.deepEqual(args1.auditors.map((a) => a.id), ['route-projects', 'family-forms'], 'round 1 drops only a code auditor with nothing open');
  assert.equal(args1.design, 'DESIGN.md');
  assert.match(args1.shots, /shots\/after$/);
  const params1 = JSON.parse(fs.readFileSync(path.join(round1Dir, 'route-projects.params.json'), 'utf8'));
  assert.match(params1.prior, /round-1\/route-projects\.prior\.json$/);

  const round2Dir = path.join(state, 'audit', 'round-2');
  for (const name of ['route-projects', 'family-forms', 'code']) fs.mkdirSync(round2Dir, { recursive: true }), fs.copyFileSync(path.join(round1Dir, `${name}.prior.json`), path.join(round2Dir, `${name}.prior.json`));
  const args2 = JSON.parse(run('args.mjs', ['audit', '--state', state, '--round', '2']).stdout.trim().split('\n').pop());
  assert.deepEqual(args2.auditors.map((a) => a.id), ['family-forms'], 'round 2 keeps only auditors with something open');

  const only = run('args.mjs', ['audit', '--state', state, '--round', '0', '--only', 'nope']);
  assert.equal(only.status, 2);
});

test('findings: apply takes the statuses from the verdicts and set changes the ones named', () => {
  const state = newState();
  writeJson(path.join(state, 'findings.json'), {
    findings: ['F-001', 'F-002', 'F-003', 'F-004'].map((id) => ({ id, rule: 'X', severity: 'high', kind: 'visual', title: id, status: 'open' })),
  });
  writeJson(path.join(state, 'tasks.json'), { waves: [{ id: 'W1', tasks: [{ id: 'T-1', status: 'pending' }, { id: 'T-2', status: 'pending' }, { id: 'T-3', status: 'pending' }] }] });
  writeJson(path.join(state, 'tasks', 'T-1.verdict.json'), { task: 'T-1', pass: true, findings: [{ id: 'F-001', status: 'resolved', note: '' }] });
  writeJson(path.join(state, 'tasks', 'T-1.result.json'), { task: 'T-1', findings: [{ id: 'F-001', status: 'open' }] });
  writeJson(path.join(state, 'tasks', 'T-2.verdict.json'), { task: 'T-2', pass: false, findings: [{ id: 'F-002', status: 'open', note: 'Still centered.' }, { id: 'F-999', status: 'resolved' }] });
  writeJson(path.join(state, 'tasks', 'T-3.result.json'), { task: 'T-3', findings: [{ id: 'F-003', status: 'resolved' }] });

  const applied = run('findings.mjs', ['apply', '--state', state, '--wave', 'W1']);
  assert.equal(applied.status, 1, 'an unknown finding is reported');
  assert.match(applied.stdout, /unknown finding F-999/);
  const findings = readFindings(state);
  assert.equal(findings[0].status, 'resolved', 'the verdict wins over the result');
  assert.equal(findings[1].statusNote, 'Still centered.');
  assert.equal(findings[2].status, 'resolved', 'a task with no verdict falls back to its result');
  assert.match(applied.stdout, /F-003 open -> resolved \(T-3 result, not verified\)/);
  const tasks = JSON.parse(fs.readFileSync(path.join(state, 'tasks.json'), 'utf8')).waves[0].tasks;
  assert.deepEqual(tasks.map((t) => t.status), ['done', 'needs-integrator', 'pending']);

  assert.equal(run('findings.mjs', ['set', '--state', state, '--ids', 'F-004', '--status', 'deferred']).status, 2, 'deferred needs a reason');
  const set = run('findings.mjs', ['set', '--state', state, '--ids', 'F-004,F-404', '--status', 'deferred', '--note', 'Needs an API field.']);
  assert.equal(set.status, 1);
  assert.equal(readFindings(state)[3].deferredReason, 'Needs an API field.');
  assert.match(set.stdout, /not found: F-404/);
});

test('state: get, set, advance and check change one field at a time', () => {
  const state = newState();
  writeJson(path.join(state, 'state.json'), { phase: 'audit', done: ['setup'], app: { baseUrl: 'http://x' }, checks: [{ name: 'Build', before: 'pass', after: null, note: '' }] });
  const read = () => JSON.parse(fs.readFileSync(path.join(state, 'state.json'), 'utf8'));
  assert.equal(run('state.mjs', ['get', '--state', state, '--key', 'app.baseUrl']).stdout.trim(), 'http://x');
  const set = run('state.mjs', ['set', '--state', state, 'reauditRounds=1', 'runs.reaudit1=wf_abc', 'direction.name=Quiet ledger', 'flag=true']);
  assert.equal(set.status, 0, set.stderr);
  const s = read();
  assert.equal(s.reauditRounds, 1);
  assert.equal(s.runs.reaudit1, 'wf_abc');
  assert.equal(s.direction.name, 'Quiet ledger');
  assert.equal(s.flag, true);
  assert.equal(run('state.mjs', ['set', '--state', state, 'phase=report']).status, 2, 'the phase moves only with advance');
  assert.equal(run('state.mjs', ['advance', '--state', state, '--to', 'direction']).status, 0);
  assert.deepEqual([read().phase, read().done], ['direction', ['setup', 'audit']]);
  assert.equal(run('state.mjs', ['advance', '--state', state, '--to', 'nowhere']).status, 2);
  run('state.mjs', ['check', '--state', state, '--name', 'Build', '--after', 'pass']);
  run('state.mjs', ['check', '--state', state, '--name', 'Lint', '--before', 'fail', '--note', '3 errors at baseline']);
  assert.deepEqual(read().checks, [{ name: 'Build', before: 'pass', after: 'pass', note: '' }, { name: 'Lint', before: 'fail', after: null, note: '3 errors at baseline' }]);
});

test('pick summary: one line per task, then the shared requests by file', () => {
  const state = newState();
  writeJson(path.join(state, 'tasks.json'), { waves: [{ id: 'W1', tasks: [{ id: 'T-1', title: 'Projects', status: 'done' }, { id: 'T-2', title: 'Settings', status: 'pending' }] }] });
  writeJson(path.join(state, 'tasks', 'T-1.result.json'), { task: 'T-1', changed: ['a', 'b'], findings: [], sharedRequests: [{ file: 'src/Button.tsx', change: 'Quiet variant', why: 'Row actions' }], notes: 'Renamed Save' });
  writeJson(path.join(state, 'tasks', 'T-1.verdict.json'), { task: 'T-1', pass: false, findings: [{ id: 'F-1', status: 'open', note: 'Still centered.' }], defects: [{ severity: 'medium', detail: 'Overflow at 390 px', file: 'x.css' }, { severity: 'low', detail: 'minor' }] });
  const result = run('pick.mjs', ['summary', '--state', state, '--wave', 'W1']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /T-1 FAIL \[done\] changed 2 files; open findings F-1; defects 0h 1m 1l  Projects/);
  assert.match(result.stdout, /F-1: Still centered\./);
  assert.match(result.stdout, /defect medium: Overflow at 390 px \(x\.css\)/);
  assert.doesNotMatch(result.stdout, /minor/, 'low defects are counted, not listed');
  assert.match(result.stdout, /T-2 no result \[pending\]/);
  assert.match(result.stdout, /src\/Button\.tsx: Quiet variant \(T-1, Row actions\)/);
  assert.match(result.stdout, /T-1: Renamed Save/);
});

// A stand-in for the image source: the search, one photo's record, its thumbnail and its file.
function pngOf(width, height) {
  const bytes = Buffer.alloc(40);
  bytes.writeUInt32BE(0x89504e47, 0);
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}

function jpegOf(width, height) {
  const frame = Buffer.alloc(13);
  frame.writeUInt16BE(0xffc0, 0);
  frame.writeUInt16BE(11, 2);
  frame.writeUInt16BE(height, 5);
  frame.writeUInt16BE(width, 7);
  return Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00]), frame, Buffer.alloc(8)]);
}

async function newImageSource() {
  const asked = [];
  const photo = (id, over) => ({ id, title: `Photo ${id}`, creator: 'Ana Ruiz', license: 'cc0', license_version: '1.0', license_url: 'https://creativecommons.org/publicdomain/zero/1.0/', source: 'flickr', width: 4000, height: 3000, foreign_landing_url: `https://photos.example/${id}`, ...over });
  let origin = '';
  const photos = () => [
    photo('aaaaaaaa-0000-0000-0000-000000000001', { url: `${origin}/files/a.jpg`, thumbnail: `${origin}/thumb/a` }),
    photo('aaaaaaaa-0000-0000-0000-000000000002', { url: `${origin}/files/b.png`, thumbnail: `${origin}/thumb/missing`, license: 'by', license_version: '4.0', creator: "<a href='x'>Luis  Vega</a>", title: "<div class='fn'>Kiln at night</div>" }),
    photo('aaaaaaaa-0000-0000-0000-000000000003', { url: `${origin}/files/a.jpg`, thumbnail: `${origin}/thumb/a`, license: 'by-nc' }),
  ];
  // Wikimedia Commons: four files, of which one is share-alike and one is a TIFF.
  const commonsPage = (pageid, index, over, meta) => ({
    pageid, index, title: `File:Plate ${pageid}.jpg`,
    imageinfo: [{
      url: `${origin}/files/a.jpg?utm_source=commons`, descriptionurl: `https://commons.example/wiki/File:Plate_${pageid}.jpg`, mime: 'image/jpeg', width: 6400, height: 4102,
      extmetadata: { License: { value: 'pd' }, LicenseShortName: { value: 'Public domain' }, Artist: { value: '<bdi><a href="x">G. B.  Piranesi</a></bdi>' }, ObjectName: { value: '<div class="fn">\nVeduta della colonna</div> title QS:P1476,it:"x"' }, AttributionRequired: { value: 'false' }, ...meta },
      ...over,
    }],
  });
  const commonsPages = (renderWidth) => [
    commonsPage(11, 1, { thumburl: `${origin}/render/${renderWidth}` }),
    commonsPage(12, 2, { thumburl: `${origin}/render/${renderWidth}` }, { License: { value: 'cc-by-sa-4.0' }, LicenseShortName: { value: 'CC BY-SA 4.0' } }),
    commonsPage(13, 3, { thumburl: `${origin}/render/${renderWidth}`, width: 900, height: 600 }, { License: { value: 'cc-by-4.0' }, LicenseShortName: { value: 'CC BY 4.0' }, LicenseUrl: { value: 'https://creativecommons.org/licenses/by/4.0' }, AttributionRequired: { value: 'true' }, ObjectName: undefined }),
    commonsPage(14, 4, { mime: 'image/tiff' }),
  ];
  // The Met: one open object with two photographs, one that is not released, and one withdrawn.
  const metObjects = () => ({
    21: { objectID: 21, isPublicDomain: true, primaryImage: `${origin}/files/a.jpg`, primaryImageSmall: `${origin}/thumb/a`, additionalImages: [`${origin}/files/b.png`], title: 'Bronze sestertius', artistDisplayName: '', culture: 'Roman', objectURL: 'https://museum.example/21' },
    22: { objectID: 22, isPublicDomain: false, primaryImage: '', primaryImageSmall: '', additionalImages: [], title: 'A loan', culture: 'Roman', objectURL: 'https://museum.example/22' },
  });
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, origin);
    const send = (status, type, body) => {
      res.writeHead(status, { 'Content-Type': type });
      res.end(body);
    };
    if (url.pathname === '/commons') {
      asked.push({ commons: Object.fromEntries(url.searchParams), agent: req.headers['user-agent'] });
      const pages = commonsPages(url.searchParams.get('iiurlwidth'));
      const wanted = url.searchParams.get('pageids');
      const list = wanted ? pages.filter((page) => String(page.pageid) === wanted) : pages;
      return send(200, 'application/json', JSON.stringify({ query: { pages: Object.fromEntries(list.map((page) => [page.pageid, page])) } }));
    }
    if (url.pathname.startsWith('/render/')) return send(200, 'image/jpeg', jpegOf(Number(url.pathname.split('/')[2]), 320));
    if (url.pathname === '/met/v1.1/search') {
      asked.push({ met: Object.fromEntries(url.searchParams) });
      return send(200, 'application/json', JSON.stringify({ total: 3, objectIDs: [21, 22, 23] }));
    }
    if (url.pathname.startsWith('/met/v1/objects/')) {
      const object = metObjects()[url.pathname.split('/').pop()];
      return object ? send(200, 'application/json', JSON.stringify(object)) : send(404, 'application/json', '{"message":"Not a valid object"}');
    }
    if (url.pathname === '/images/') {
      asked.push(Object.fromEntries(url.searchParams));
      // One large photo, so the script has to ask again without the size.
      const results = url.searchParams.get('size') === 'large' ? photos().slice(0, 1) : photos();
      return send(200, 'application/json', JSON.stringify({ result_count: results.length, results }));
    }
    const record = photos().find((p) => url.pathname === `/images/${p.id}/`);
    if (record) return send(200, 'application/json', JSON.stringify(record));
    if (url.pathname === '/thumb/a') return send(200, 'image/jpeg', jpegOf(600, 400));
    if (url.pathname === '/files/a.jpg') return send(200, 'image/jpeg', jpegOf(1024, 683));
    if (url.pathname === '/files/b.png') return send(200, 'image/png', pngOf(1600, 900));
    return send(424, 'application/json', '{"detail":"Thumbnail unavailable from provider."}');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  // The stand-in lives in this process, so the script runs beside it instead of blocking it.
  const call = (args, api = origin) => new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(scripts, 'image.mjs'), ...args], { env: { ...process.env, OVERHAUL_IMAGE_API: api, OVERHAUL_COMMONS_API: `${api}/commons`, OVERHAUL_MET_API: `${api}/met` }, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('exit', (status) => resolve({ status, stderr, json: status === 0 ? JSON.parse(stdout) : null }));
  });
  return { asked, call, close: () => new Promise((resolve) => server.close(resolve)) };
}

test('image search: saves a thumbnail of each candidate under an accepted license', async () => {
  const source = await newImageSource();
  const out = path.join(newState(), 'directions', 'a', 'img');
  try {
    const found = await source.call(['search', '--query', 'potter hands on wheel', '--out', out, '--shape', 'wide', '--count', '3']);
    assert.equal(found.status, 0, found.stderr);
    assert.deepEqual(source.asked.map((q) => q.size), ['large', undefined], 'large photos first, then any size to fill the list');
    assert.deepEqual([source.asked[0].q, source.asked[0].license, source.asked[0].aspect_ratio], ['potter hands on wheel', 'cc0,pdm,by', 'wide']);
    assert.deepEqual(found.json.candidates.map((c) => [c.n, c.license, c.author, c.title]), [
      [1, 'CC0 1.0', 'Ana Ruiz', 'Photo aaaaaaaa-0000-0000-0000-000000000001'],
      [2, 'CC BY 4.0', 'Luis Vega', 'Kiln at night'],
    ], 'the non-commercial photo is left out, and markup is removed from names');
    assert.deepEqual(fs.readdirSync(path.join(out, 'candidates')).sort(), ['1.jpg', '2.png'], 'a missing thumbnail falls back to the photo itself');
    assert.ok(found.json.candidates[0].thumb.endsWith('img/candidates/1.jpg'));
  } finally {
    await source.close();
  }
});

test('image get: saves the photo, measures it and records its credit', async () => {
  const source = await newImageSource();
  const out = path.join(newState(), 'directions', 'a', 'img');
  const credits = () => JSON.parse(fs.readFileSync(path.join(out, 'credits.json'), 'utf8'));
  try {
    const first = await source.call(['get', '--id', 'aaaaaaaa-0000-0000-0000-000000000001', '--out', out, '--name', 'hero']);
    assert.equal(first.status, 0, first.stderr);
    assert.deepEqual([first.json.width, first.json.height, first.json.credit], [1024, 683, 'not required'], 'the size is the saved file\'s, not the declared one');
    assert.ok(fs.existsSync(path.join(out, 'hero.jpg')));

    const second = await source.call(['get', '--id', 'aaaaaaaa-0000-0000-0000-000000000002', '--out', out, '--name', 'hero']);
    assert.deepEqual([second.json.width, second.json.height, second.json.credit], [1600, 900, 'required']);
    assert.deepEqual(fs.readdirSync(out).sort(), ['credits.json', 'hero.png'], 'a second choice for the same name replaces the first');
    assert.deepEqual(credits(), [{
      file: 'hero.png', width: 1600, height: 900, title: 'Kiln at night', author: 'Luis Vega', license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', source: 'flickr', url: 'https://photos.example/aaaaaaaa-0000-0000-0000-000000000002',
    }]);

    const refused = await source.call(['get', '--id', 'aaaaaaaa-0000-0000-0000-000000000003', '--out', out, '--name', 'team']);
    assert.equal(refused.status, 2);
    assert.match(refused.stderr, /by-nc/);
    assert.equal(credits().length, 1, 'a refused photo leaves no file and no credit');
  } finally {
    await source.close();
  }
});

test('image: an unreachable source is reported, not thrown, and wrong arguments are refused', async () => {
  const source = await newImageSource();
  await source.close();
  const out = path.join(newState(), 'img');
  const down = await source.call(['search', '--query', 'kiln', '--out', out]);
  assert.equal(down.status, 0, down.stderr);
  assert.equal(down.json.available, false);
  assert.match(down.json.reason, /cannot reach the image source/);
  assert.equal((await source.call(['search', '--out', out])).status, 2);
  assert.equal((await source.call(['search', '--query', 'kiln', '--out', out, '--shape', 'round'])).status, 2);
  assert.equal((await source.call(['get', '--id', 'aaaaaaaa-0000-0000-0000-000000000001', '--out', out, '--name', 'Hero Image'])).status, 2);
});

test('image search: Commons and the Met answer under their own ids, without what cannot be used', async () => {
  const source = await newImageSource();
  const out = path.join(newState(), 'directions', 'a', 'img');
  try {
    const plates = await source.call(['search', '--source', 'commons', '--query', 'veduta colonna', '--out', out, '--shape', 'wide']);
    assert.equal(plates.status, 0, plates.stderr);
    assert.deepEqual(plates.json.candidates.map((c) => [c.id, c.license, c.author, c.title, c.width]), [
      ['commons-11', 'Public domain', 'G. B. Piranesi', 'Veduta della colonna', 6400],
      ['commons-13', 'CC BY 4.0', 'G. B. Piranesi', 'Plate 13', 900],
    ], 'the share-alike file and the TIFF are left out; a title without a caption falls back to the file name');
    const question = source.asked.find((q) => q.commons);
    assert.equal(question.commons.gsrsearch, 'veduta colonna filetype:bitmap');
    assert.match(question.agent, /^overhaul-image\//, 'the source is told which tool is asking, and nothing else');

    const wide = await source.call(['search', '--source', 'commons', '--query', 'veduta colonna', '--out', out, '--min-width', '1600']);
    assert.deepEqual(wide.json.candidates.map((c) => c.id), ['commons-11'], 'a file narrower than --min-width is left out');

    const objects = await source.call(['search', '--source', 'met', '--query', 'bronze sestertius', '--out', out, '--min-width', '1600']);
    assert.equal(objects.status, 0, objects.stderr);
    assert.deepEqual(objects.json.candidates.map((c) => [c.id, c.license, c.author, c.views, c.width]), [['met-21', 'CC0 1.0', 'Roman', 2, null]],
      'the object that is not released and the one that was withdrawn are left out; a source with no declared size is not filtered by it');
    assert.deepEqual(source.asked.find((q) => q.met).met, { hasImages: 'true', isPublicDomain: 'true', q: 'bronze sestertius', limit: '12', offset: '0' });

    assert.equal((await source.call(['search', '--source', 'flickr', '--query', 'kiln', '--out', out])).status, 2);
  } finally {
    await source.close();
  }
});

test('image get: a Commons file at the width asked for, one photograph of a Met object, and the size limit', async () => {
  const source = await newImageSource();
  const out = path.join(newState(), 'directions', 'a', 'img');
  const credits = () => JSON.parse(fs.readFileSync(path.join(out, 'credits.json'), 'utf8'));
  try {
    const plate = await source.call(['get', '--id', 'commons-11', '--out', out, '--name', 'place', '--width', '2000']);
    assert.equal(plate.status, 0, plate.stderr);
    assert.deepEqual([plate.json.width, plate.json.license, plate.json.credit], [1920, 'Public domain', 'not required'], 'the widest rendering Commons makes under the cap');

    const refused = await source.call(['get', '--id', 'commons-12', '--out', out, '--name', 'other']);
    assert.equal(refused.status, 2);
    assert.match(refused.stderr, /CC BY-SA 4\.0/);

    const back = await source.call(['get', '--id', 'met-21', '--image', '2', '--out', out, '--name', 'coin-back']);
    assert.deepEqual([back.json.width, back.json.height, back.json.license], [1600, 900, 'CC0 1.0'], 'the second photograph of the object');
    assert.deepEqual(credits().map((c) => [c.file, c.source, c.url]), [
      ['place.jpg', 'wikimedia commons', 'https://commons.example/wiki/File:Plate_11.jpg'],
      ['coin-back.png', 'the metropolitan museum of art', 'https://museum.example/21'],
    ]);

    const missing = await source.call(['get', '--id', 'met-21', '--image', '5', '--out', out, '--name', 'coin-edge']);
    assert.equal(missing.status, 2);
    assert.match(missing.stderr, /has 2 photographs/);

    const heavy = await source.call(['get', '--id', 'met-21', '--out', out, '--name', 'coin', '--max-mb', '0.00001']);
    assert.equal(heavy.json.available, false);
    assert.match(heavy.json.reason, /the limit is 0\.00001/);
    assert.ok(!fs.existsSync(path.join(out, 'coin.jpg')), 'a file over the limit is not saved');
  } finally {
    await source.close();
  }
});

// Three directions of a landing as their designers would leave them, in a new state folder.
function newDirections(directions) {
  const state = newState();
  writeJson(path.join(state, 'state.json'), { imagination: 'bold' });
  writeJson(path.join(state, 'inventory.json'), { keyScreen: 'home', routes: [{ id: 'home', surface: 'landing' }] });
  for (const [id, direction] of Object.entries(directions)) {
    const dir = path.join(state, 'directions', id);
    fs.mkdirSync(path.join(dir, 'img'), { recursive: true });
    for (const name of direction.files || []) fs.writeFileSync(path.join(dir, name), direction.contents?.[name] ?? 'x');
    fs.writeFileSync(path.join(dir, 'screen.html'), direction.screen || '');
    writeJson(path.join(dir, 'direction.json'), { id, name: id, ...direction.json });
  }
  return state;
}
const piece = (medium, motion = 'scrubbed') => ({ what: 'A thrown bowl that turns', standsFor: 'What is sold', medium, motion, does: 'Turns a quarter per view' });
const further = [{ idea: 'A plane of atmosphere behind the first view', cost: 'One image, one task' }, { idea: 'Close on the bowl filled', cost: 'One photograph' }];

test('directions-check: figures drawn in code are not imagery, and a landing with no piece is sent back', () => {
  // What three designers declared in a real run: the canvas of the page, plates drawn in SVG and the logo.
  const state = newDirections({
    a: { screen: '<canvas id="scene"></canvas>', json: { images: [{ file: 'screen.html#scene', shows: 'The scene drawn on a canvas', source: 'project' }, { file: 'brand/logo.svg', shows: 'The logo', source: 'project' }] } },
    b: { screen: '<img src="img/plate-1.svg">', files: ['img/plate-1.svg'], json: { images: [{ file: 'img/plate-1.svg', shows: 'A plate of dots', role: 'lead', source: 'project' }] } },
    c: { screen: '<h1>Type leads.</h1>', json: { images: [] } },
  });
  const result = run('directions-check.mjs', ['--state', state]);
  assert.equal(result.status, 1, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.ok, false);
  assert.deepEqual([report.surface, report.imagination], ['landing', 'bold'], 'read from the inventory and the state');
  assert.deepEqual(report.directions.map((d) => [d.id, d.leads, d.images]), [['a', false, 0], ['b', false, 0], ['c', false, 0]]);
  assert.deepEqual(report.directions[0].notImagery, ['screen.html#scene', 'brand/logo.svg']);
  assert.match(report.directions[1].problems.join('\n'), /given the lead role and is not an image file/);
  assert.match(report.directions[2].problems.join('\n'), /no signature piece/);
  assert.match(report.directions[2].problems.join('\n'), /further needs at least two entries/);
  assert.match(report.problems.join('\n'), /0 of 3 directions lead with imagery/);
  assert.match(report.problems.join('\n'), /object with volume or a scene tied to the scroll/);
});

test('directions-check: passes three directions that show their images and spread their pieces, and names each gap', () => {
  const lead = { file: 'img/hero.jpg', shows: 'Hands on the wheel', role: 'lead', source: 'open', license: 'CC0 1.0' };
  const ready = () => ({
    a: { screen: '<img src="img/hero.jpg">', files: ['img/hero.jpg'], json: { images: [lead], signature: piece('object'), further } },
    // The atmosphere of B is loaded by the script of its piece, not by the page.
    b: { screen: '<div class="first"></div>', files: ['img/shelf.webp', 'piece.js'], contents: { 'piece.js': 'load("img/shelf.webp")' }, json: { images: [{ file: 'img/team', shows: 'The founders', role: 'lead', source: 'slot', brief: 'Waist up. 3:2.' }, { file: 'img/shelf.webp', shows: 'The shelf', role: 'atmosphere', source: 'open' }], signature: piece('picture', 'free'), further } },
    c: { screen: '<h1>Type leads.</h1>', json: { images: [], signature: piece('type', 'stops'), further } },
  });
  const passed = run('directions-check.mjs', ['--state', newDirections(ready())]);
  assert.equal(passed.status, 0, passed.stdout + passed.stderr);
  const report = JSON.parse(passed.stdout);
  assert.deepEqual(report.directions.map((d) => [d.id, d.leads, d.images, d.slots, d.medium]), [['a', true, 1, 0, 'object'], ['b', true, 1, 1, 'picture'], ['c', false, 0, 0, 'type']],
    'two lead with imagery, one of them with a slot only the owner can fill; the third leads with type');

  const problemsOf = (change, args = []) => {
    const directions = ready();
    change(directions);
    const result = run('directions-check.mjs', ['--state', newDirections(directions), ...args]);
    const json = JSON.parse(result.stdout);
    return [result.status, [...json.problems, ...json.directions.flatMap((d) => d.problems)].join('\n')];
  };
  assert.match(problemsOf((d) => { d.a.files = []; })[1], /images\[0\] \(img\/hero\.jpg\): the file does not exist/);
  assert.match(problemsOf((d) => { d.a.screen = '<canvas></canvas>'; })[1], /the sample never refers to it/);
  assert.match(problemsOf((d) => { d.a.json.images = [{ ...lead, file: '../../../secret.jpg' }]; })[1], /outside the direction's folder/);
  assert.match(problemsOf((d) => { delete d.b.json.images[0].brief; })[1], /a slot needs a brief/);
  assert.match(problemsOf((d) => { d.a.json.signature = piece('particles'); })[1], /signature\.medium must be one of/);
  assert.match(problemsOf((d) => { d.a.json.signature = piece('type'); })[1], /three media; these use 2[\s\S]*object with volume or a scene/);
  assert.match(problemsOf((d) => { d.a.json.signature = { ...piece('object'), standsFor: ' ' }; })[1], /stands for nothing of the product is an effect/);
  assert.deepEqual(problemsOf((d) => { d.a.json.signature = piece('type'); }, ['--imagination', 'balanced']), [0, ''], 'two media are enough at balanced');
  assert.deepEqual(problemsOf((d) => { d.a.json.signature = piece('type'); d.b.json.signature = piece('type'); }, ['--imagination', 'conservative']), [0, ''], 'one medium, done again, at conservative');
});

test('directions-check: checks nothing on an app screen and refuses what it cannot read', () => {
  const state = newDirections({ a: { json: {} } });
  const app = run('directions-check.mjs', ['--state', state, '--surface', 'app']);
  assert.equal(app.status, 0, app.stderr);
  assert.deepEqual([JSON.parse(app.stdout).ok, JSON.parse(app.stdout).directions], [true, []]);
  assert.equal(run('directions-check.mjs', ['--state', state, '--imagination', 'wild']).status, 2);
  assert.equal(run('directions-check.mjs', ['--state', newState(), '--surface', 'landing']).status, 2, 'no direction folders');
  assert.equal(run('directions-check.mjs', ['--state', newState()]).status, 2, 'no inventory to read the surface from');
  fs.writeFileSync(path.join(state, 'directions', 'a', 'direction.json'), '{ not json');
  assert.match(run('directions-check.mjs', ['--state', state]).stdout, /direction\.json is missing or is not valid JSON/);
});
