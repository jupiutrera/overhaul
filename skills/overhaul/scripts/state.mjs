#!/usr/bin/env node
// Reads and changes .overhaul/state.json one field at a time, so the integrator does not rewrite the file.
//
//   node state.mjs get --state .overhaul [--key app.baseUrl]
//   node state.mjs set --state .overhaul reauditRounds=1 runs.reaudit1=wf_abc "direction.name=Quiet ledger"
//   node state.mjs advance --state .overhaul --to direction
//   node state.mjs check --state .overhaul --name Build --after pass [--note "…"]
//
// `get` prints the whole file, or the value at a dotted key. `set` takes key=value pairs; a value that
// reads as JSON (a number, true, null, an object) is stored as such, anything else as text, and the
// missing objects on a dotted path are created. `advance` moves `phase` on and appends the phase that
// ended to `done`. `check` records the result of a check (pass, fail or null) under `checks`, adding the
// check when it is not listed yet.
// Exit codes: 0 done, 2 an input is missing or invalid.

import path from 'node:path';
import { fail, parseArgs, readJson, writeJson } from './lib.mjs';

const PHASES = ['setup', 'audit', 'direction', 'foundations', 'implement', 'reaudit', 'report', 'finished'];
const [command, ...rest] = process.argv.slice(2);
// Every option takes a value, so an option and the token after it go to parseArgs; the rest are pairs.
const options = [];
const pairs = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith('--')) options.push(rest[i], ...(i + 1 < rest.length ? [rest[++i]] : []));
  else pairs.push(rest[i]);
}

const getPath = (object, key) => key.split('.').reduce((value, part) => (value == null ? undefined : value[part]), object);
function setPath(object, key, value) {
  const parts = key.split('.');
  let target = object;
  for (const part of parts.slice(0, -1)) {
    if (target[part] == null || typeof target[part] !== 'object') target[part] = {};
    target = target[part];
  }
  target[parts[parts.length - 1]] = value;
}
const parseValue = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const spec = { state: { default: '.overhaul' }, key: {}, to: {}, name: {}, before: {}, after: {}, note: {} };
const args = parseArgs(options, spec);
const file = path.join(args.state, 'state.json');
const state = readJson(file, 'state.json');
const show = (value) => console.log(typeof value === 'string' ? value : JSON.stringify(value, null, 2));

if (command === 'get') {
  const value = args.key ? getPath(state, args.key) : state;
  if (value === undefined) fail(`state.json has no ${args.key}`);
  show(value);
} else if (command === 'set') {
  if (!pairs.length) fail('set needs at least one key=value pair');
  for (const pair of pairs) {
    const at = pair.indexOf('=');
    if (at < 1) fail(`"${pair}" is not key=value`);
    const key = pair.slice(0, at);
    if (key === 'phase') fail('use "advance --to <phase>" to change the phase, so `done` stays right');
    setPath(state, key, parseValue(pair.slice(at + 1)));
    console.log(`${key} = ${JSON.stringify(getPath(state, key))}`);
  }
  writeJson(file, state);
} else if (command === 'advance') {
  if (!PHASES.includes(args.to)) fail(`--to must be one of ${PHASES.join(', ')}`);
  const from = state.phase;
  state.done = Array.isArray(state.done) ? state.done : [];
  if (from && from !== args.to && !state.done.includes(from)) state.done.push(from);
  state.phase = args.to;
  if (args.to === 'finished') state.finishedAt = new Date().toISOString();
  writeJson(file, state);
  console.log(`phase ${from || '(none)'} -> ${args.to}; done: ${state.done.join(', ')}`);
} else if (command === 'check') {
  if (!args.name) fail('check needs --name');
  if (args.before === undefined && args.after === undefined && args.note === undefined) fail('check needs --before, --after or --note');
  const result = (value) => {
    if (value === undefined) return undefined;
    if (!['pass', 'fail', 'null'].includes(value)) fail(`a check result is pass, fail or null, not "${value}"`);
    return value === 'null' ? null : value;
  };
  state.checks = Array.isArray(state.checks) ? state.checks : [];
  let check = state.checks.find((c) => c.name === args.name);
  if (!check) {
    check = { name: args.name, before: null, after: null, note: '' };
    state.checks.push(check);
  }
  if (args.before !== undefined) check.before = result(args.before);
  if (args.after !== undefined) check.after = result(args.after);
  if (args.note !== undefined) check.note = args.note;
  writeJson(file, state);
  console.log(`${check.name}: before ${check.before}, after ${check.after}${check.note ? `; ${check.note}` : ''}`);
} else {
  fail('first argument must be "get", "set", "advance" or "check"');
}
