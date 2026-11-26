#!/usr/bin/env node
// Adds up the tokens the agents of a run used, from the transcripts Claude Code keeps on disk.
//
//   node fixtures/usage.mjs ~/.claude/projects/<project>/<session id>
//   node fixtures/usage.mjs <session folder> --agents      one line per agent instead of per role
//   node fixtures/usage.mjs <session folder> --json        the same figures as JSON
//
// The session folder is the one that holds `subagents/`. Run it before and after a change to the
// skill, on the same fixture, and compare the tables: there is no other way to know what a change saved.
//
// What the columns mean:
//   calls       requests to the model. Each one reads the whole context again.
//   start, max  context size on the first call and the largest one reached, in tokens.
//   read        tokens read from the prompt cache, summed over calls. This is where most of the usage goes.
//   written     tokens written to the cache.
//   out         output tokens; `think` is the part of them spent on reasoning.
//   batched     tool turns that made more than one tool call, out of all tool turns.

import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const dir = argv.find((a) => !a.startsWith('--'));
const perAgent = argv.includes('--agents');
const asJson = argv.includes('--json');
if (!dir) {
  console.error('usage: node fixtures/usage.mjs <session transcript folder> [--agents] [--json]');
  process.exit(2);
}
const subagents = path.join(dir, 'subagents');
if (!fs.existsSync(subagents)) {
  console.error(`no subagents folder in ${dir}: pass the session folder, the one named after the session id`);
  process.exit(2);
}

function transcripts(folder, found = []) {
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) transcripts(full, found);
    else if (entry.name.endsWith('.jsonl')) found.push(full);
  }
  return found;
}

// A transcript line that is cut off (the session was still writing) is skipped, not fatal.
const parse = (line) => {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
};

// "audit:route-projects" and "audit:route-settings" are one role; so are "verify:T-01" and "verify:T-02 (retry)".
function roleOf(label, inWorkflow) {
  if (!inWorkflow) return `integrator: ${label}`;
  const match = /^(audit|verify):(route|family|code)/.exec(label) || /^(verify):(T)/.exec(label);
  if (match) return match[2] === 'T' ? 'verify:task' : `${match[1]}:${match[2]}`;
  return label.split(':')[0];
}

const contextOf = (u) => (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);

const agents = [];
for (const file of transcripts(subagents)) {
  const metaFile = file.replace(/\.jsonl$/, '.meta.json');
  const meta = fs.existsSync(metaFile) ? parse(fs.readFileSync(metaFile, 'utf8')) || {} : {};
  const label = meta.description || path.basename(file, '.jsonl');
  const workflow = (/wf_[a-z0-9-]+/.exec(file) || [null])[0];

  // One request is streamed as several lines with the same message id and the same usage: count it once.
  const usage = new Map();
  const toolCalls = new Map();
  let model = '';
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const entry = line && parse(line);
    if (!entry || entry.type !== 'assistant' || !entry.message) continue;
    const { id, usage: u, content } = entry.message;
    if (u) usage.set(id, u);
    // An agent cut off by a usage limit ends on a message from the model "<synthetic>".
    if (entry.message.model && entry.message.model !== '<synthetic>') model = entry.message.model.replace('claude-', '');
    for (const block of content || []) if (block.type === 'tool_use') toolCalls.set(id, (toolCalls.get(id) || new Set()).add(block.id));
  }
  const calls = [...usage.values()].filter((u) => contextOf(u) > 0);
  if (!calls.length) continue;

  const sum = (pick) => calls.reduce((total, u) => total + (pick(u) || 0), 0);
  const toolTurns = [...toolCalls.values()];
  agents.push({
    label,
    role: roleOf(label, Boolean(workflow)),
    workflow,
    model,
    calls: calls.length,
    start: contextOf(calls[0]),
    max: Math.max(...calls.map(contextOf)),
    read: sum((u) => u.cache_read_input_tokens),
    written: sum((u) => u.cache_creation_input_tokens),
    out: sum((u) => u.output_tokens),
    think: sum((u) => u.output_tokens_details && u.output_tokens_details.thinking_tokens),
    toolTurns: toolTurns.length,
    batched: toolTurns.filter((ids) => ids.size > 1).length,
  });
}
if (!agents.length) {
  console.error(`no agent in ${subagents} made a request`);
  process.exit(1);
}

const groups = new Map();
for (const agent of agents) {
  const key = perAgent ? `${agent.workflow || 'integrator'} ${agent.label}` : agent.role;
  const group = groups.get(key) || { name: perAgent ? agent.label : agent.role, models: new Set(), agents: 0, calls: 0, start: 0, max: 0, read: 0, written: 0, out: 0, think: 0, toolTurns: 0, batched: 0 };
  group.models.add(agent.model);
  group.agents += 1;
  for (const field of ['calls', 'start', 'read', 'written', 'out', 'think', 'toolTurns', 'batched']) group[field] += agent[field];
  group.max = Math.max(group.max, agent.max);
  groups.set(key, group);
}
const rows = [...groups.values()].map((g) => ({ ...g, models: [...g.models].filter(Boolean).join('+'), start: Math.round(g.start / g.agents) })).sort((a, b) => b.read - a.read);
const total = rows.reduce((t, r) => ({ agents: t.agents + r.agents, calls: t.calls + r.calls, read: t.read + r.read, written: t.written + r.written, out: t.out + r.out, think: t.think + r.think }), { agents: 0, calls: 0, read: 0, written: 0, out: 0, think: 0 });

if (asJson) {
  console.log(JSON.stringify({ total, rows }, null, 2));
  process.exit(0);
}

const k = (n) => `${Math.round(n / 1000)}k`;
const m = (n) => `${(n / 1e6).toFixed(1)}M`;
const table = [
  [perAgent ? 'agent' : 'role', 'model', 'agents', 'calls', 'start', 'max', 'read', 'written', 'out', 'think', 'batched'],
  ...rows.map((r) => [r.name, r.models, r.agents, r.calls, k(r.start), k(r.max), m(r.read), m(r.written), k(r.out), k(r.think), `${r.batched}/${r.toolTurns}`]),
  ['total', '', total.agents, total.calls, '', '', m(total.read), m(total.written), k(total.out), k(total.think), ''],
];
const widths = table[0].map((_, column) => Math.max(...table.map((row) => String(row[column]).length)));
for (const row of table) console.log(row.map((cell, column) => (column < 2 ? String(cell).padEnd(widths[column]) : String(cell).padStart(widths[column]))).join('  '));
