#!/usr/bin/env node
// Scores an audit against the flaws planted in a fixture.
//
//   node fixtures/score.mjs fixtures/flawed-app
//
// Reads <fixture>/EXPECTED-FINDINGS.json and <fixture>/.overhaul/findings.json.
// A planted flaw counts as caught when:
//   exact  — a finding cites the same rule id;
//   near   — a finding cites a rule of the same section in the same file or on the same route
//            (the auditor saw the problem but filed it under a neighbouring rule);
//   code   — for planted code problems, which have no rulebook id: a frontend-practice (FE-) finding in the same file.
// Findings that match no planted flaw are listed too: they are either real flaws nobody planted
// or false positives, and telling the two apart takes a person.

import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir) {
  console.error('usage: node fixtures/score.mjs <fixture folder>');
  process.exit(2);
}
const read = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    console.error(`cannot read ${file}: ${error.message}`);
    process.exit(2);
  }
};

const expected = read(path.join(dir, 'EXPECTED-FINDINGS.json'));
const file = read(path.join(dir, '.overhaul', 'findings.json'));
const findings = Array.isArray(file) ? file : file.findings;

const section = (rule) => String(rule || '').split('-')[0];
const routeIds = { '/': 'dashboard', '/projects': 'projects', '/projects/:id': 'project-detail', '/projects/new': 'project-new', '/settings': 'settings' };
const sameRoute = (planted, finding) => !finding.route || !planted.route || finding.route === planted.route || finding.route === routeIds[planted.route];
const sameFile = (planted, finding) => Boolean(planted.file && finding.file && path.basename(planted.file) === path.basename(finding.file));

const used = new Set();
const rows = expected.map((planted) => {
  const isCode = /^CODE/.test(planted.rule_id);
  const isOpen = /^LANDING/.test(planted.rule_id);
  let match = null;
  let how = 'missed';
  if (!isCode && !isOpen) {
    match = findings.find((f) => f.rule === planted.rule_id);
    if (match) how = 'exact';
    else {
      match = findings.find((f) => section(f.rule) === section(planted.rule_id) && (sameFile(planted, f) || (f.route && sameRoute(planted, f))));
      if (match) how = 'near';
    }
  } else {
    match = findings.find((f) => (isCode ? /^FE-/.test(f.rule || '') : true) && sameFile(planted, f) && !used.has(f.id));
    if (match) how = 'code';
  }
  if (match) used.add(match.id);
  return { planted, how, match };
});
// Exact and near matches may reuse a finding (one finding can cover a rule broken in several places).
for (const row of rows) if (row.match) used.add(row.match.id);

const count = (how) => rows.filter((r) => r.how === how).length;
const caught = rows.length - count('missed');
const pct = (n) => `${Math.round((n / rows.length) * 100)}%`;

console.log(`Planted flaws: ${rows.length}`);
console.log(`Caught: ${caught} (${pct(caught)})  — exact rule ${count('exact')}, neighbouring rule ${count('near')}, code ${count('code')}`);
console.log(`Missed: ${count('missed')} (${pct(count('missed'))})`);

for (const kind of ['visual', 'behavior', 'code']) {
  const ofKind = rows.filter((r) => r.planted.kind === kind);
  if (ofKind.length) console.log(`  ${kind}: ${ofKind.filter((r) => r.how !== 'missed').length} of ${ofKind.length}`);
}

console.log('\nMissed:');
for (const row of rows.filter((r) => r.how === 'missed')) {
  console.log(`  ${row.planted.rule_id.padEnd(10)} ${row.planted.kind.padEnd(9)} ${row.planted.description}`);
}

const extra = findings.filter((f) => !used.has(f.id));
console.log(`\nFindings: ${findings.length} total, ${extra.length} match no planted flaw (real but unplanted, or false positives):`);
for (const f of extra) console.log(`  ${f.id} ${String(f.rule || '—').padEnd(10)} ${f.severity.padEnd(6)} ${f.title}`);
