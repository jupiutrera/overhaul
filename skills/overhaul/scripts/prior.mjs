#!/usr/bin/env node
// Writes, for a re-audit round, the earlier findings each auditor has to re-check.
//
//   node prior.mjs --state .overhaul --round 1
//
// Output, in <state>/audit/round-<n>/:
//   route-<route id>.prior.json    findings recorded on that route
//   family-<family id>.prior.json  findings recorded under that rule family
//   code.prior.json                frontend-practice findings
// Each file is a JSON array of { id, rule, title, status, file, line }. Only open and resolved findings
// are listed: merged ones are carried by their primary, and deferred or kept ones are not re-judged.
// The last line printed names the auditors that still have an open finding: a second re-audit round
// launches those and no others.
// Exit codes: 0 written, 2 an input is missing or invalid.

import path from 'node:path';
import { fail, parseArgs, readJson, writeJson } from './lib.mjs';

const args = parseArgs(process.argv.slice(2), {
  state: { default: '.overhaul' },
  round: { type: 'number', required: true },
});
if (args.round < 1) fail('--round must be 1 or more: the first audit has no earlier findings');

const file = readJson(path.join(args.state, 'findings.json'), 'findings.json');
const findings = (Array.isArray(file) ? file : file.findings).filter((f) => ['open', 'resolved'].includes(f.status || 'open'));
const inventory = readJson(path.join(args.state, 'inventory.json'), 'inventory.json');
const outDir = path.join(args.state, 'audit', `round-${args.round}`);
const entry = (f) => ({ id: f.id, rule: f.rule || null, title: f.title, status: f.status || 'open', file: f.file || null, line: f.line || null });
const isCode = (f) => f.family === 'code' || /^FE-/.test(f.rule || '');

const written = [];
const stillOpen = [];
const write = (name, list) => {
  writeJson(path.join(outDir, `${name}.prior.json`), list.map(entry));
  written.push(`${name} ${list.length}`);
  if (list.some((f) => (f.status || 'open') === 'open')) stillOpen.push(name);
};

for (const route of inventory.routes || []) write(`route-${route.id}`, findings.filter((f) => f.route === route.id));
const families = new Set([...(inventory.families || []), ...findings.map((f) => f.family).filter((id) => id && id !== 'code')]);
for (const family of families) write(`family-${family}`, findings.filter((f) => f.family === family && !isCode(f)));
write('code', findings.filter(isCode));

console.log(`prior findings for round ${args.round} written to ${outDir}`);
console.log(written.join(', '));
console.log(`with open findings: ${stillOpen.join(', ') || 'none'}`);
