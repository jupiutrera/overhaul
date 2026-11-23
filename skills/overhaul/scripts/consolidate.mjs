#!/usr/bin/env node
// Groups findings that share one cause, so the report and the task plan count each problem once.
//
//   node consolidate.mjs --state .overhaul --digest
//       writes <state>/audit/digest.tsv: one line per open finding (id, severity, rule, route, file:line, title)
//   node consolidate.mjs --state .overhaul --apply .overhaul/audit/clusters.json
//       applies clusters of the form [{ "primary": "F-014", "members": ["F-125", "F-342"], "title": "optional new title" }]
//
// Applying a cluster keeps the primary finding open and marks each member as merged into it. The primary
// takes the highest severity of the group, records the members' rule ids under "alsoRules", and becomes
// "hard" or "needsBackend" if any member is. Nothing is deleted: a merged finding keeps its own text and evidence.
// Exit codes: 0 done, 2 an input is missing or invalid.

import fs from 'node:fs';
import path from 'node:path';
import { fail, parseArgs, readJson, writeJson } from './lib.mjs';

const args = parseArgs(process.argv.slice(2), {
  state: { default: '.overhaul' },
  digest: { type: 'boolean', default: false },
  apply: {},
});
if (args.digest === Boolean(args.apply)) fail('pass exactly one of --digest or --apply <clusters file>');

const findingsPath = path.join(args.state, 'findings.json');
const file = readJson(findingsPath, 'findings.json');
const findings = Array.isArray(file) ? file : file.findings;
const byId = new Map(findings.map((f) => [f.id, f]));
const SEVERITIES = ['high', 'medium', 'low'];

if (args.digest) {
  const open = findings.filter((f) => (f.status || 'open') === 'open');
  // Sorted by file so findings with a common cause sit next to each other.
  open.sort((a, b) => String(a.file || '~').localeCompare(String(b.file || '~')) || (a.line || 0) - (b.line || 0));
  const clean = (text) => String(text || '').replace(/\s+/g, ' ').trim();
  const lines = open.map((f) =>
    [f.id, f.severity, f.rule || '-', f.route || '-', f.file ? `${f.file}${f.line ? `:${f.line}` : ''}` : '-', clean(f.title)].join('\t'),
  );
  const out = path.join(args.state, 'audit', 'digest.tsv');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `id\tseverity\trule\troute\tfile\ttitle\n${lines.join('\n')}\n`);
  console.log(`${open.length} open findings written to ${out}`);
  process.exit(0);
}

const clusters = readJson(args.apply, 'clusters file');
if (!Array.isArray(clusters)) fail('the clusters file must be a JSON array');

const problems = [];
const claimed = new Map();
for (const [index, cluster] of clusters.entries()) {
  const label = `cluster ${index + 1} (${cluster.primary})`;
  if (!byId.has(cluster.primary)) problems.push(`${label}: primary is not a finding id`);
  if (!Array.isArray(cluster.members) || cluster.members.length === 0) problems.push(`${label}: "members" must list at least one finding id`);
  for (const id of [cluster.primary, ...(cluster.members || [])]) {
    if (!byId.has(id)) problems.push(`${label}: ${id} is not a finding id`);
    else if (claimed.has(id)) problems.push(`${label}: ${id} is already in cluster ${claimed.get(id)}`);
    else claimed.set(id, index + 1);
  }
}
if (problems.length) fail(`the clusters file has ${problems.length} problem(s):\n  ${problems.join('\n  ')}`);

let merged = 0;
for (const cluster of clusters) {
  const primary = byId.get(cluster.primary);
  const members = cluster.members.map((id) => byId.get(id));
  const rules = new Set(primary.alsoRules || []);
  for (const member of members) {
    if (member.rule && member.rule !== primary.rule) rules.add(member.rule);
    if (SEVERITIES.indexOf(member.severity) < SEVERITIES.indexOf(primary.severity)) primary.severity = member.severity;
    if (member.effort === 'hard') primary.effort = 'hard';
    if (member.needsBackend) primary.needsBackend = true;
    if (!(primary.evidence && primary.evidence.shot) && member.evidence && member.evidence.shot) {
      primary.evidence = { ...(primary.evidence || {}), shot: member.evidence.shot };
    }
    member.status = 'merged';
    member.mergedInto = primary.id;
    merged++;
  }
  primary.alsoRules = [...rules].sort();
  primary.mergedIds = [...new Set([...(primary.mergedIds || []), ...cluster.members])];
  if (cluster.title) primary.title = cluster.title;
}

writeJson(findingsPath, { findings });
const open = findings.filter((f) => (f.status || 'open') === 'open');
const bySeverity = SEVERITIES.map((s) => `${open.filter((f) => f.severity === s).length} ${s}`).join(', ');
console.log(`${clusters.length} clusters applied, ${merged} findings merged into their primaries`);
console.log(`findings.json: ${open.length} open (${bySeverity}), ${findings.length} recorded in total`);
