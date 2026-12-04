#!/usr/bin/env node
// Prepares the args of an audit round from the auditor plan, so the integrator writes the plan once
// and passes a short list to the Workflow tool instead of every auditor's parameters.
//
//   node args.mjs audit --state .overhaul --round 0
//   node args.mjs audit --state .overhaul --round 1
//
// Reads <state>/audit/plan.json: the round-0 args as phases/02-audit.md describes them, every auditor
// with its full `params`. For each auditor it writes <state>/audit/round-<n>/<id>.params.json with all
// its parameters, and prints the Workflow args on one line: the shared values, and per auditor only
// `id`, `brief`, `model` and `effort`. The audit workflow reads the parameters from those files.
//
// A re-audit round (1 or 2) also
//   - sets `shots` to <state>/shots/after and `design` to DESIGN.md (change them with --shots, --design);
//   - adds `prior` to each auditor: the file prior.mjs wrote, which must exist (run prior.mjs first);
//   - leaves out the auditors whose prior file has no open finding: in round 1 only the code auditor
//     (every route and family is looked at again for what the implementation introduced), in round 2
//     every one, since a second round re-checks only what the corrections touched.
// --only <ids> keeps the auditors named, for running again those that failed.
// Exit codes: 0 printed, 2 an input is missing or invalid.

import fs from 'node:fs';
import path from 'node:path';
import { fail, parseArgs, readJson, writeJson } from './lib.mjs';

const [command, ...rest] = process.argv.slice(2);
if (command !== 'audit') fail('first argument must be "audit"');

const args = parseArgs(rest, {
  state: { default: '.overhaul' },
  round: { type: 'number', required: true },
  shots: {},
  design: {},
  only: {},
});

const planFile = path.join(args.state, 'audit', 'plan.json');
const plan = readJson(planFile, 'auditor plan');
if (!Array.isArray(plan.auditors) || !plan.auditors.length) fail(`${planFile} has no "auditors" list`);
for (const auditor of plan.auditors) {
  if (!auditor.id || !auditor.brief) fail(`every auditor in ${planFile} needs an "id" and a "brief"`);
}

const reaudit = args.round > 0;
const roundDir = path.join(args.state, 'audit', `round-${args.round}`).split(path.sep).join('/');
const shared = {
  appDir: plan.appDir || '.',
  round: args.round,
  language: plan.language || 'en',
  baseUrl: plan.baseUrl,
  auth: plan.auth || null,
  mutations: plan.mutations || 'forbidden',
  context: plan.context,
  shots: args.shots || (reaudit ? path.join(args.state, 'shots', 'after').split(path.sep).join('/') : plan.shots),
  design: args.design || (reaudit ? 'DESIGN.md' : plan.design || null),
};

const hasOpen = (file) => readJson(file, 'prior findings').some((f) => (f.status || 'open') === 'open');
const only = String(args.only || '').split(',').map((s) => s.trim()).filter(Boolean);
const unknown = only.filter((id) => !plan.auditors.some((a) => a.id === id));
if (unknown.length) fail(`--only names auditors that are not in the plan: ${unknown.join(', ')}`);

const launched = [];
const skipped = [];
for (const auditor of plan.auditors) {
  if (only.length && !only.includes(auditor.id)) continue;
  const params = { ...(auditor.params || {}), ...shared, auditor: auditor.id, output: `${roundDir}/${auditor.id}.raw.json` };
  delete params.appDir;
  if (reaudit) {
    const prior = `${roundDir}/${auditor.id}.prior.json`;
    if (!fs.existsSync(prior)) fail(`${prior} does not exist: run prior.mjs --round ${args.round} first`);
    const leaveOut = args.round >= 2 || auditor.id === 'code';
    if (leaveOut && !hasOpen(prior)) {
      skipped.push(auditor.id);
      continue;
    }
    params.prior = prior;
  }
  writeJson(`${roundDir}/${auditor.id}.params.json`, params);
  launched.push({ id: auditor.id, brief: auditor.brief, model: auditor.model, ...(auditor.effort ? { effort: auditor.effort } : {}) });
}
if (!launched.length) fail(`no auditor to launch in round ${args.round}${skipped.length ? `: none has an open finding left (${skipped.join(', ')})` : ''}`, 2);

const workflowArgs = {
  appDir: shared.appDir,
  round: args.round,
  baseUrl: shared.baseUrl,
  auth: shared.auth,
  mutations: shared.mutations,
  shots: shared.shots,
  design: shared.design,
  paramsFromFiles: true,
  auditors: launched,
  verifyModel: plan.verifyModel,
  ...(plan.verifyEffort ? { verifyEffort: plan.verifyEffort } : {}),
  agentTypes: plan.agentTypes || null,
};
console.log(`${launched.length} auditors, parameters in ${roundDir}/<id>.params.json${skipped.length ? `; left out with nothing open: ${skipped.join(', ')}` : ''}`);
console.log('Workflow args:');
console.log(JSON.stringify(workflowArgs));
