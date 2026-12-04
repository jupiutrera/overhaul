#!/usr/bin/env node
// Changes the status of findings without loading findings.json into the conversation.
//
//   node findings.mjs apply --state .overhaul --tasks T-07,T-08
//   node findings.mjs apply --state .overhaul --wave W1
//   node findings.mjs set --state .overhaul --ids F-012,F-013 --status deferred --note "Needs a new API field."
//
// `apply` reads <state>/tasks/<id>.verdict.json of each task, the verifier's word, and falls back to the
// implementer's <id>.result.json for a task with no verdict. Each finding the verdict lists takes its
// status (`resolved` or `open`) and its note. The task's status in tasks.json becomes `done` when the
// verdict passed and `needs-integrator` when it did not; a task with no verdict is left as it is.
// `set` gives the findings named one status: open, resolved, deferred, wontfix. `deferred` needs --note,
// which becomes the deferredReason; for the others --note is kept as statusNote.
// Prints one line per finding changed and a count. Exit codes: 0 done, 1 an id or a task was not found,
// 2 an input is missing or invalid.

import fs from 'node:fs';
import path from 'node:path';
import { fail, parseArgs, readJson, writeJson } from './lib.mjs';

const [command, ...rest] = process.argv.slice(2);
const list = (value) => String(value || '').split(',').map((s) => s.trim()).filter(Boolean);
const STATUSES = ['open', 'resolved', 'deferred', 'wontfix'];

function load(state) {
  const file = path.join(state, 'findings.json');
  const data = readJson(file, 'findings.json');
  const findings = Array.isArray(data) ? data : data.findings;
  if (!Array.isArray(findings)) fail(`${file} has no "findings" array`);
  return { file, findings, byId: new Map(findings.map((f) => [f.id, f])) };
}

function change(finding, status, note, source) {
  const before = finding.status || 'open';
  finding.status = status;
  if (status === 'deferred') finding.deferredReason = note;
  else if (note) finding.statusNote = note;
  if (status !== 'deferred') delete finding.deferredReason;
  console.log(`${finding.id} ${before} -> ${status}${source ? ` (${source})` : ''}${note ? `: ${String(note).replace(/\s+/g, ' ').slice(0, 100)}` : ''}`);
}

if (command === 'set') {
  const args = parseArgs(rest, { state: { default: '.overhaul' }, ids: { required: true }, status: { required: true }, note: {} });
  if (!STATUSES.includes(args.status)) fail(`--status must be one of ${STATUSES.join(', ')}`);
  if (args.status === 'deferred' && !args.note) fail('a deferred finding needs --note saying what it would take');
  const { file, findings, byId } = load(args.state);
  const ids = list(args.ids);
  const missing = ids.filter((id) => !byId.has(id));
  for (const id of ids) if (byId.has(id)) change(byId.get(id), args.status, args.note, null);
  writeJson(file, { findings });
  console.log(`${ids.length - missing.length} findings set to ${args.status}${missing.length ? `; not found: ${missing.join(', ')}` : ''}`);
  process.exit(missing.length ? 1 : 0);
} else if (command === 'apply') {
  const args = parseArgs(rest, { state: { default: '.overhaul' }, tasks: {}, wave: {} });
  if (!args.tasks && !args.wave) fail('apply needs --tasks or --wave');
  const tasksFile = path.join(args.state, 'tasks.json');
  const plan = fs.existsSync(tasksFile) ? readJson(tasksFile, 'tasks.json') : { waves: [] };
  const allTasks = (plan.waves || []).flatMap((w) => w.tasks || []);
  let ids = list(args.tasks);
  if (args.wave) {
    const wave = (plan.waves || []).find((w) => w.id === args.wave);
    if (!wave) fail(`no wave ${args.wave} in ${tasksFile}`);
    ids = [...ids, ...(wave.tasks || []).map((t) => t.id)];
  }

  const { file, findings, byId } = load(args.state);
  const problems = [];
  let changed = 0;
  for (const id of ids) {
    const verdictFile = path.join(args.state, 'tasks', `${id}.verdict.json`);
    const resultFile = path.join(args.state, 'tasks', `${id}.result.json`);
    const hasVerdict = fs.existsSync(verdictFile);
    if (!hasVerdict && !fs.existsSync(resultFile)) {
      problems.push(`${id}: no verdict or result file`);
      continue;
    }
    const report = readJson(hasVerdict ? verdictFile : resultFile, hasVerdict ? 'verdict' : 'result');
    const source = `${id} ${hasVerdict ? 'verdict' : 'result, not verified'}`;
    for (const entry of report.findings || []) {
      const finding = byId.get(entry.id);
      if (!finding) {
        problems.push(`${id}: unknown finding ${entry.id}`);
        continue;
      }
      if (!['resolved', 'open'].includes(entry.status)) {
        problems.push(`${id}: ${entry.id} has status "${entry.status}"; expected resolved or open`);
        continue;
      }
      change(finding, entry.status, entry.note, source);
      changed++;
    }
    const task = allTasks.find((t) => t.id === id);
    if (task && hasVerdict) task.status = report.pass ? 'done' : 'needs-integrator';
  }
  writeJson(file, { findings });
  if (allTasks.length) writeJson(tasksFile, plan);
  const open = findings.filter((f) => (f.status || 'open') === 'open').length;
  console.log(`${changed} findings updated from ${ids.length} tasks; ${open} findings open in total`);
  for (const problem of problems) console.log(`problem: ${problem}`);
  process.exit(problems.length ? 1 : 0);
} else {
  fail('first argument must be "apply" or "set"');
}
