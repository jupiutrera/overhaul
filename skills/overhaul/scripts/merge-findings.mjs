#!/usr/bin/env node
// Merges auditor output into .overhaul/findings.json.
//
//   node merge-findings.mjs --state .overhaul --round 0
//
// Reads <state>/audit/round-<n>/*.verified.json. Each file holds
//   { "auditor": "...", "findings": [...], "updates": [{ "id": "F-012", "status": "resolved", "note": "..." }] }
// New findings get ids continuing from the highest existing one; "updates" change the status of earlier findings.
// Exit codes: 0 merged, 2 nothing to merge or an input is unreadable.

import fs from 'node:fs';
import path from 'node:path';
import { fail, parseArgs, readJson, writeJson } from './lib.mjs';

const args = parseArgs(process.argv.slice(2), {
  state: { default: '.overhaul' },
  round: { type: 'number', required: true },
});

const roundDir = path.join(args.state, 'audit', `round-${args.round}`);
if (!fs.existsSync(roundDir)) fail(`no auditor output at ${roundDir}`);
const files = fs.readdirSync(roundDir).filter((name) => name.endsWith('.verified.json')).sort();
if (files.length === 0) fail(`no *.verified.json files in ${roundDir}`);

const findingsPath = path.join(args.state, 'findings.json');
const existing = fs.existsSync(findingsPath) ? readJson(findingsPath, 'findings.json') : { findings: [] };
const findings = Array.isArray(existing) ? existing : existing.findings || [];

const SEVERITIES = ['high', 'medium', 'low'];
const KINDS = ['visual', 'behavior', 'code'];
const STATUSES = ['open', 'resolved', 'deferred', 'wontfix'];
const rejected = [];
const warnings = [];

// Screenshot paths are stored relative to the state folder. Auditors sometimes prefix them with the
// folder name or cite a file they never saved; fix the first and drop the second so reports do not show broken images.
function checkedEvidence(evidence, title) {
  if (!evidence || !evidence.shot) return evidence || null;
  let shot = String(evidence.shot).split('\\').join('/');
  const prefix = `${path.basename(path.resolve(args.state))}/`;
  if (shot.startsWith('./')) shot = shot.slice(2);
  if (shot.startsWith(prefix)) shot = shot.slice(prefix.length);
  if (fs.existsSync(path.join(args.state, shot))) return { ...evidence, shot };
  // A path given relative to the shots folder ("baseline/home/default.desktop.light.png") is also accepted.
  if (fs.existsSync(path.join(args.state, 'shots', shot))) return { ...evidence, shot: `shots/${shot}` };
  warnings.push(`"${title}": screenshot ${evidence.shot} does not exist; kept the finding without it`);
  const { shot: missing, ...rest } = evidence;
  return { ...rest, note: rest.note || 'The cited screenshot was not saved.' };
}

const normalize = (text) => String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
// Two findings are the same when they cite the same rule at the same place. Findings with no rule
// (pure aesthetic judgments) are matched on their title instead.
const dedupeKey = (f) =>
  [f.rule || `title:${normalize(f.title)}`, f.route || '', f.file || '', f.line || f.selector || ''].join('|');

const seen = new Map(findings.filter((f) => (f.status || 'open') === 'open').map((f) => [dedupeKey(f), f]));
let nextNumber = findings.reduce((max, f) => Math.max(max, Number(String(f.id).replace(/^F-/, '')) || 0), 0) + 1;
let added = 0;
let duplicates = 0;
let updated = 0;

for (const name of files) {
  const report = readJson(path.join(roundDir, name), name);
  for (const f of report.findings || []) {
    // Auditors sometimes write the check type of the rule here; "runtime" always means a behavior finding.
    if (f.kind === 'runtime') f.kind = 'behavior';
    f.evidence = checkedEvidence(f.evidence, f.title);
    const problems = [];
    if (!f.title) problems.push('no title');
    if (!SEVERITIES.includes(f.severity)) problems.push(`severity "${f.severity}"`);
    if (!KINDS.includes(f.kind)) problems.push(`kind "${f.kind}"`);
    if (!f.detail) problems.push('no detail');
    if (!f.file && !(f.evidence && f.evidence.shot) && !(f.evidence && f.evidence.note)) problems.push('no evidence (file, shot or note)');
    if (problems.length) {
      rejected.push(`${name}: "${f.title || '(untitled)'}" — ${problems.join(', ')}`);
      continue;
    }
    const key = dedupeKey(f);
    const twin = seen.get(key);
    if (twin) {
      duplicates++;
      // Keep the more severe reading. When only the duplicate has a screenshot, its account is the
      // one a person can check, so its wording and evidence replace the twin's.
      if (SEVERITIES.indexOf(f.severity) < SEVERITIES.indexOf(twin.severity)) twin.severity = f.severity;
      const hasShot = (finding) => Boolean(finding.evidence && finding.evidence.shot);
      if (hasShot(f) && !hasShot(twin)) {
        twin.title = f.title;
        twin.detail = f.detail;
        twin.fix = f.fix || twin.fix;
        twin.evidence = { ...(twin.evidence || {}), ...f.evidence };
      } else if (!twin.evidence && f.evidence) {
        twin.evidence = f.evidence;
      }
      if (f.effort === 'hard') twin.effort = 'hard';
      if (f.needsBackend) twin.needsBackend = true;
      continue;
    }
    const finding = {
      id: `F-${String(nextNumber++).padStart(3, '0')}`,
      rule: f.rule || null,
      family: f.family || null,
      kind: f.kind,
      severity: f.severity,
      route: f.route || null,
      file: f.file || null,
      line: f.line || null,
      selector: f.selector || null,
      title: f.title,
      detail: f.detail,
      evidence: f.evidence || null,
      fix: f.fix || null,
      effort: f.effort === 'hard' ? 'hard' : 'simple',
      needsBackend: Boolean(f.needsBackend),
      status: 'open',
      round: args.round,
      source: report.auditor || name.replace('.verified.json', ''),
    };
    findings.push(finding);
    seen.set(key, finding);
    added++;
  }
  for (const update of report.updates || []) {
    const target = findings.find((f) => f.id === update.id);
    if (!target) {
      rejected.push(`${name}: update for unknown finding ${update.id}`);
      continue;
    }
    if (!STATUSES.includes(update.status)) {
      rejected.push(`${name}: update for ${update.id} has status "${update.status}"`);
      continue;
    }
    // One auditor saying "still present" outweighs another saying "resolved".
    if (target.statusRound === args.round && target.status === 'open' && update.status === 'resolved') continue;
    target.status = update.status;
    target.statusRound = args.round;
    if (update.note) target.statusNote = update.note;
    updated++;
  }
}

writeJson(findingsPath, { findings });

const open = findings.filter((f) => f.status === 'open');
const bySeverity = SEVERITIES.map((s) => `${open.filter((f) => f.severity === s).length} ${s}`).join(', ');
console.log(`round ${args.round}: ${added} new, ${duplicates} duplicates dropped, ${updated} status updates`);
console.log(`findings.json: ${findings.length} total, ${open.length} open (${bySeverity})`);
if (warnings.length) {
  console.log(`${warnings.length} warnings:`);
  for (const line of warnings) console.log(`  ${line}`);
}
if (rejected.length) {
  console.log(`${rejected.length} entries rejected:`);
  for (const line of rejected) console.log(`  ${line}`);
}
