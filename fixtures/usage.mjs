#!/usr/bin/env node
// Adds up the tokens a run used, from the transcripts Claude Code keeps on disk: the agents it launched
// and the main session that ran the skill.
//
//   node fixtures/usage.mjs ~/.claude/projects/<project>/<session id>
//   node fixtures/usage.mjs <session folder> --agents      one line per agent instead of per role
//   node fixtures/usage.mjs <session folder> --breakdown   what filled the context of each role
//   node fixtures/usage.mjs <session folder> --no-main     leave the main session out
//   node fixtures/usage.mjs <session folder> --json        the same figures as JSON
//
// The session folder is the one that holds `subagents/`; the main session is the `.jsonl` file of the
// same name next to it. Run it before and after a change to the skill, on the same fixture, and compare
// the tables: there is no other way to know what a change saved. Start the run in a new session, or the
// main session's figures include whatever else that session did.
//
// What the columns mean:
//   calls       requests to the model. Each one reads the whole context again.
//   start, max  context size on the first call and the largest one reached, in tokens.
//   read        tokens read from the prompt cache, summed over calls. This is where most of the usage goes.
//   written     tokens written to the cache.
//   out         output tokens; `think` is the part of them spent on reasoning.
//   batched     tool turns that made more than one tool call, out of all tool turns.
//
// --breakdown splits each role's `read` by what put the tokens in the context. A block counts once for
// every request made after it entered, since each of those requests reads it again. Sizes of text are
// estimated from its length, so the shares are close but not exact; the figures in M are the shares
// applied to the measured `read`.
//   start       the context of the first request (system prompt, tool definitions, the launch prompt),
//               read again by every request.
//   kit         briefs, rules and references of the skill.
//   state       files in .overhaul/ and the output of the skill's scripts (findings, tasks, state.json).
//   project     source files of the project: Read, Grep, Glob and shell commands that print files.
//   shots       images.
//   commands    the output of other commands (build, type check, git, tests).
//   agents      what launched agents and workflows returned.
//   messages    prompts and messages from the user or the system after the first request.
//   own         what the model wrote: its text, tool inputs (code it wrote, commands) and reasoning.

import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const dir = argv.find((a) => !a.startsWith('--'));
const perAgent = argv.includes('--agents');
const asJson = argv.includes('--json');
const breakdown = argv.includes('--breakdown');
const withMain = !argv.includes('--no-main');
if (!dir) {
  console.error('usage: node fixtures/usage.mjs <session transcript folder> [--agents] [--breakdown] [--no-main] [--json]');
  process.exit(2);
}
const subagents = path.join(dir, 'subagents');
if (!fs.existsSync(subagents)) {
  console.error(`no subagents folder in ${dir}: pass the session folder, the one named after the session id`);
  process.exit(2);
}
const mainFile = `${path.resolve(dir)}.jsonl`;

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

const MAIN = 'main session';
// "audit:route-projects" and "audit:route-settings" are one role; so are "verify:T-01" and "verify:T-02 (retry)".
function roleOf(label, inWorkflow) {
  if (!inWorkflow) return `integrator: ${label}`;
  const match = /^(audit|verify):(route|family|code)/.exec(label) || /^(verify):(T)/.exec(label);
  if (match) return match[2] === 'T' ? 'verify:task' : `${match[1]}:${match[2]}`;
  return label.split(':')[0];
}

const contextOf = (u) => (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);

// Image tokens are about width × height / 750, after the image is scaled down to fit. The transcript
// keeps the bytes, so the size comes from the PNG or JPEG header; the long side is capped as Claude Code
// displays it.
const LONG_SIDE = 2576;
function imageTokens(block) {
  try {
    const bytes = Buffer.from((block.source && block.source.data) || '', 'base64');
    let width = 0;
    let height = 0;
    if (bytes[0] === 0x89) {
      width = bytes.readUInt32BE(16);
      height = bytes.readUInt32BE(20);
    } else if (bytes[0] === 0xff) {
      for (let i = 2; i < bytes.length - 8; ) {
        if (bytes[i] !== 0xff) {
          i++;
          continue;
        }
        const marker = bytes[i + 1];
        if (marker >= 0xc0 && marker <= 0xc3) {
          height = bytes.readUInt16BE(i + 5);
          width = bytes.readUInt16BE(i + 7);
          break;
        }
        i += 2 + bytes.readUInt16BE(i + 2);
      }
    }
    if (!width || !height) return 1600;
    const scale = Math.min(1, LONG_SIDE / Math.max(width, height));
    return Math.round((width * scale * (height * scale)) / 750);
  } catch {
    return 1600;
  }
}

const CATEGORIES = ['start', 'kit', 'state', 'project', 'shots', 'commands', 'agents', 'messages', 'own'];
const READS_FILES = /(^|[;&|(]\s*)(cat|sed|head|tail|nl|awk|grep|rg|find|ls|wc|type|Get-Content)\s/;
// Windows paths arrive with backslashes, doubled by JSON escaping: both become one forward slash.
const slashes = (text) => text.replace(/\\+/g, '/');

function categoryOf(tool, input) {
  const text = slashes(JSON.stringify(input || {}));
  if (['Agent', 'Task', 'Workflow', 'TaskOutput', 'SendMessage'].includes(tool)) return 'agents';
  if (/\.overhaul\/kit\/(reference|workflows)|skills\/overhaul\/reference|K=\.overhaul\/kit/.test(text)) return 'kit';
  if (text.includes('.overhaul')) return 'state';
  if (['Read', 'Grep', 'Glob', 'Edit', 'Write'].includes(tool)) return 'project';
  if ((tool === 'Bash' || tool === 'PowerShell') && READS_FILES.test(String(input.command || ''))) return 'project';
  return 'commands';
}

const approxTokens = (text) => String(text || '').length / 4;

function analyse(file) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const entries = [];
  for (const line of lines) {
    const entry = line && parse(line);
    if (entry) entries.push(entry);
  }

  // One request is streamed as several lines with the same message id and the same usage: count it once.
  const usage = new Map();
  const toolCalls = new Map();
  let model = '';
  for (const entry of entries) {
    if (entry.type !== 'assistant' || !entry.message) continue;
    const { id, usage: u, content } = entry.message;
    if (u && contextOf(u) > 0) usage.set(id, u);
    // An agent cut off by a usage limit ends on a message from the model "<synthetic>".
    if (entry.message.model && entry.message.model !== '<synthetic>') model = entry.message.model.replace('claude-', '');
    for (const block of content || []) if (block.type === 'tool_use') toolCalls.set(id, (toolCalls.get(id) || new Set()).add(block.id));
  }
  const calls = [...usage.values()];
  if (!calls.length) return null;

  const sum = (pick) => calls.reduce((total, u) => total + (pick(u) || 0), 0);
  const toolTurns = [...toolCalls.values()];
  const result = {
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
  };
  if (!breakdown) return result;

  // Weight of a block: the requests made after it entered the context.
  const weights = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  weights.start = result.start * calls.length;
  const seen = new Set();
  const tools = new Map();
  for (const entry of entries) {
    const content = entry.message && entry.message.content;
    if (entry.type === 'assistant' && entry.message) {
      if (usage.has(entry.message.id)) seen.add(entry.message.id);
      const after = calls.length - seen.size;
      for (const block of content || []) {
        if (block.type === 'tool_use') tools.set(block.id, block);
        const size = block.type === 'text' ? approxTokens(block.text) : block.type === 'thinking' ? approxTokens(block.thinking) : block.type === 'tool_use' ? approxTokens(JSON.stringify(block.input)) : 0;
        weights.own += size * after;
      }
      continue;
    }
    if (entry.type !== 'user' || seen.size === 0) continue;
    const after = calls.length - seen.size;
    const blocks = typeof content === 'string' ? [{ type: 'text', text: content }] : content || [];
    for (const block of blocks) {
      if (block.type !== 'tool_result') {
        weights[block.type === 'image' ? 'shots' : 'messages'] += (block.type === 'image' ? imageTokens(block) : approxTokens(block.text)) * after;
        continue;
      }
      const use = tools.get(block.tool_use_id) || { name: '?', input: {} };
      const parts = Array.isArray(block.content) ? block.content : [{ type: 'text', text: String(block.content || '') }];
      let text = 0;
      for (const part of parts) {
        if (part.type === 'image') weights.shots += imageTokens(part) * after;
        else if (part.type === 'text') text += approxTokens(part.text);
      }
      weights[categoryOf(use.name, use.input)] += text * after;
    }
  }
  return { ...result, weights };
}

const agents = [];
const add = (file, label, role, workflow) => {
  const result = analyse(file);
  if (result) agents.push({ label, role, workflow, ...result });
};
for (const file of transcripts(subagents)) {
  const metaFile = file.replace(/\.jsonl$/, '.meta.json');
  const meta = fs.existsSync(metaFile) ? parse(fs.readFileSync(metaFile, 'utf8')) || {} : {};
  const label = meta.description || path.basename(file, '.jsonl');
  const workflow = (/wf_[a-z0-9-]+/.exec(file) || [null])[0];
  add(file, label, roleOf(label, Boolean(workflow)), workflow);
}
if (withMain && fs.existsSync(mainFile)) add(mainFile, MAIN, MAIN, null);
if (!agents.length) {
  console.error(`no agent in ${subagents} made a request`);
  process.exit(1);
}

const groups = new Map();
for (const agent of agents) {
  const key = perAgent ? `${agent.workflow || 'integrator'} ${agent.label}` : agent.role;
  const group = groups.get(key) || { name: perAgent ? agent.label : agent.role, models: new Set(), agents: 0, calls: 0, start: 0, max: 0, read: 0, written: 0, out: 0, think: 0, toolTurns: 0, batched: 0, weights: null };
  group.models.add(agent.model);
  group.agents += 1;
  for (const field of ['calls', 'start', 'read', 'written', 'out', 'think', 'toolTurns', 'batched']) group[field] += agent[field];
  group.max = Math.max(group.max, agent.max);
  if (agent.weights) {
    // Each agent's weights are scaled to its measured `read` before they are added up, so a long agent
    // with short text estimates does not distort its role.
    const estimated = Object.values(agent.weights).reduce((a, b) => a + b, 0) || 1;
    group.weights = group.weights || Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
    for (const c of CATEGORIES) group.weights[c] += (agent.weights[c] / estimated) * agent.read;
  }
  groups.set(key, group);
}
const rows = [...groups.values()].map((g) => ({ ...g, models: [...g.models].filter(Boolean).join('+'), start: Math.round(g.start / g.agents) })).sort((a, b) => b.read - a.read);
const total = rows.reduce((t, r) => ({ agents: t.agents + r.agents, calls: t.calls + r.calls, read: t.read + r.read, written: t.written + r.written, out: t.out + r.out, think: t.think + r.think }), { agents: 0, calls: 0, read: 0, written: 0, out: 0, think: 0 });
const main = rows.find((r) => r.name === MAIN);
const subagentTotal = { read: total.read - (main ? main.read : 0), calls: total.calls - (main ? main.calls : 0) };
if (breakdown) {
  total.weights = Object.fromEntries(CATEGORIES.map((c) => [c, rows.reduce((sum, r) => sum + (r.weights ? r.weights[c] : 0), 0)]));
}

if (asJson) {
  console.log(JSON.stringify({ total, subagents: subagentTotal, rows }, null, 2));
  process.exit(0);
}

const k = (n) => `${Math.round(n / 1000)}k`;
const m = (n) => `${(n / 1e6).toFixed(1)}M`;
const print = (table) => {
  const widths = table[0].map((_, column) => Math.max(...table.map((row) => String(row[column]).length)));
  for (const row of table) console.log(row.map((cell, column) => (column < 2 ? String(cell).padEnd(widths[column]) : String(cell).padStart(widths[column]))).join('  '));
};
print([
  [perAgent ? 'agent' : 'role', 'model', 'agents', 'calls', 'start', 'max', 'read', 'written', 'out', 'think', 'batched'],
  ...rows.map((r) => [r.name, r.models, r.agents, r.calls, k(r.start), k(r.max), m(r.read), m(r.written), k(r.out), k(r.think), `${r.batched}/${r.toolTurns}`]),
  ['total', '', total.agents, total.calls, '', '', m(total.read), m(total.written), k(total.out), k(total.think), ''],
]);
if (main) console.log(`\nsubagents ${m(subagentTotal.read)} read in ${subagentTotal.calls} calls; main session ${m(main.read)} in ${main.calls} calls`);
else if (withMain) console.log(`\nno main session transcript at ${mainFile}: the table covers the subagents only`);

if (breakdown) {
  const pct = (part, whole) => (whole ? `${Math.round((100 * part) / whole)}%` : '');
  console.log(`\nWhat filled the context, as a share of each role's read (and the read it caused, total row in M):`);
  print([
    [perAgent ? 'agent' : 'role', 'read', ...CATEGORIES],
    ...rows.filter((r) => r.weights).map((r) => [r.name, m(r.read), ...CATEGORIES.map((c) => pct(r.weights[c], r.read))]),
    ['total', m(total.read), ...CATEGORIES.map((c) => m(total.weights[c]))],
    ['', '', ...CATEGORIES.map((c) => pct(total.weights[c], total.read))],
  ]);
}
