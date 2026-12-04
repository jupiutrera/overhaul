#!/usr/bin/env node
// Prints the few findings or screenshots an agent needs, as short text, so it does not load
// findings.json (hundreds of KB on a real project) or list the capture folders to find them.
//
//   node pick.mjs findings --state .overhaul --ids F-021,F-022
//   node pick.mjs findings --state .overhaul --route projects
//   node pick.mjs findings --state .overhaul --severity high
//   node pick.mjs shots --dir .overhaul/shots/baseline --route projects
//   node pick.mjs evidence --input .overhaul/audit/round-0/route-projects.raw.json
//   node pick.mjs evidence --state .overhaul --ids F-021,F-022 --context 20
//   node pick.mjs outline --files src/pages/Projects.tsx,src/styles/pages.css
//   node pick.mjs summary --state .overhaul --wave W1
//
// `findings` takes --ids, --route, --severity, or a combination. Without --ids it prints open findings only;
// pass --status all, or a status name, for others. Ids always print whatever their status.
// `shots` lists the screenshots of a route from the capture index, with what went wrong in each.
// `evidence` prints, for each finding that cites a file and a line, the lines around it (--context, 12 by
// default), so a verifier checks the claim without reading whole files. It reads an auditor's raw file
// (--input) or findings.json (--state with --ids). Paths are relative to the current directory.
// `outline` prints the size of each file and its top-level blocks (functions, components, CSS rules,
// sections) with their line ranges, so an agent can read the part it needs with an offset and a limit.
// `summary` prints one line per task of a wave (or --tasks) from its result and verdict files: pass or
// fail, files changed, findings left open with the reason, defects; then the shared requests sorted by
// file and the implementers' notes. It replaces reading every result and verdict file.
// Needs no browser. Exit codes: 0 printed, 1 an id or a route matched nothing, 2 cannot run at all.

import fs from 'node:fs';
import path from 'node:path';
import { fail, parseArgs, readJson } from './lib.mjs';

const [command, ...rest] = process.argv.slice(2);

const list = (value) => String(value || '').split(',').map((item) => item.trim()).filter(Boolean);
const oneLine = (text) => String(text || '').replace(/\s+/g, ' ').trim();

function findings() {
  const args = parseArgs(rest, { state: { default: '.overhaul' }, ids: {}, route: {}, severity: {}, status: {} });
  const ids = list(args.ids);
  if (!ids.length && !args.route && !args.severity) fail('findings needs --ids, --route or --severity');
  const file = readJson(path.join(args.state, 'findings.json'), 'findings file');
  const all = Array.isArray(file) ? file : file.findings;
  if (!Array.isArray(all)) fail(`${path.join(args.state, 'findings.json')} has no "findings" array`);

  // A list by route or severity is for doing the work that is left, so it shows open findings unless told otherwise.
  const status = args.status || (ids.length ? 'all' : 'open');
  const picked = all.filter((f) => {
    if (ids.length && !ids.includes(f.id)) return false;
    if (args.route && f.route !== args.route) return false;
    if (args.severity && f.severity !== args.severity) return false;
    return status === 'all' || (f.status || 'open') === status;
  });

  for (const f of picked) {
    const place = [f.file && (f.line ? `${f.file}:${f.line}` : f.file), f.selector].filter(Boolean).join(' ');
    const rules = [f.rule || 'no rule', ...(f.alsoRules || [])].join('+');
    console.log(`${f.id} ${f.severity} ${f.kind} ${rules} [${f.status || 'open'}] route=${f.route || 'shared'} family=${f.family || '-'} effort=${f.effort || '-'}${f.needsBackend ? ' needsBackend' : ''}`);
    console.log(`  ${oneLine(f.title)}`);
    if (place) console.log(`  where: ${place}`);
    if (f.detail) console.log(`  detail: ${oneLine(f.detail)}`);
    if (f.fix) console.log(`  fix: ${oneLine(f.fix)}`);
    const evidence = f.evidence || {};
    if (evidence.shot || evidence.note) console.log(`  evidence: ${[evidence.shot, oneLine(evidence.note)].filter(Boolean).join(' | ')}`);
    for (const key of ['statusNote', 'deferredReason', 'mergedInto']) if (f[key]) console.log(`  ${key}: ${oneLine(f[key])}`);
    console.log('');
  }

  const missing = ids.filter((id) => !picked.some((f) => f.id === id));
  const scope = [args.route && `on route ${args.route}`, args.severity && `of ${args.severity} severity`].filter(Boolean).join(' ');
  if (missing.length) console.log(`not found${scope ? ` ${scope}` : ''}: ${missing.join(', ')}`);
  if (!picked.length && !missing.length) console.log(`no ${status === 'all' ? '' : `${status} `}findings ${scope}`);
  process.exit(missing.length || !picked.length ? 1 : 0);
}

function shots() {
  const args = parseArgs(rest, { dir: { required: true }, route: {} });
  const index = readJson(path.join(args.dir, 'index.json'), 'capture index');
  const entries = Array.isArray(index) ? index : index.shots;
  if (!Array.isArray(entries)) fail(`${path.join(args.dir, 'index.json')} has no "shots" array`);
  const routes = list(args.route);
  const picked = routes.length ? entries.filter((shot) => routes.includes(shot.route)) : entries;
  if (!picked.length) {
    console.log(`no shots for ${routes.join(', ')}; routes captured: ${[...new Set(entries.map((shot) => shot.route))].join(', ')}`);
    process.exit(1);
  }
  for (const shot of picked) {
    const problems = [
      !shot.ok && `FAILED ${oneLine(shot.error)}`,
      shot.horizontalOverflow && 'horizontal overflow',
      shot.consoleErrors?.length && `${shot.consoleErrors.length} console errors`,
      shot.pageErrors?.length && `${shot.pageErrors.length} uncaught exceptions`,
      shot.failedRequests?.length && `${shot.failedRequests.length} failed requests`,
    ].filter(Boolean);
    const size = shot.fullPage ? `full page, ${shot.pageHeight} px tall` : 'viewport only';
    console.log(`${path.join(args.dir, shot.file).replace(/\\/g, '/')}  (${size})${problems.length ? `  ${problems.join('; ')}` : ''}`);
  }
}

function readLines(file) {
  try {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    // A final line break does not start another line, as editors count them.
    if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
    return lines;
  } catch {
    return null;
  }
}

function evidence() {
  const args = parseArgs(rest, { input: {}, state: {}, ids: {}, context: { type: 'number', default: 12 } });
  let picked;
  if (args.input) {
    const file = readJson(args.input, 'findings file');
    picked = [...(file.findings || []), ...(file.updates || [])];
  } else if (args.state && args.ids) {
    const file = readJson(path.join(args.state, 'findings.json'), 'findings file');
    const ids = list(args.ids);
    picked = (Array.isArray(file) ? file : file.findings || []).filter((f) => ids.includes(f.id));
  } else fail('evidence needs --input, or --state with --ids');

  if (!picked.length) {
    console.log('no findings in the input');
    process.exit(1);
  }

  // First the list, each finding with where its evidence is; then each cited file once, with the windows
  // around the cited lines merged where they overlap. A line marked ">3,5" is the line findings 3 and 5 cite.
  const files = new Map();
  picked.forEach((f, index) => {
    const name = f.id || `#${index + 1}`;
    let where = 'no file cited';
    if (f.file) {
      if (!files.has(f.file)) files.set(f.file, { lines: readLines(f.file), cited: new Map() });
      const entry = files.get(f.file);
      const line = Number(f.line);
      if (!entry.lines) where = `${f.file}: FILE NOT FOUND`;
      else if (!line) where = `${f.file} (${entry.lines.length} lines), no line cited${f.selector ? `; selector ${f.selector}` : ''}`;
      else if (line > entry.lines.length) where = `${f.file}:${line}: LINE DOES NOT EXIST, the file has ${entry.lines.length} lines`;
      else {
        where = `${f.file}:${line}`;
        entry.cited.set(line, [...(entry.cited.get(line) || []), name.replace(/^#/, '')]);
      }
    }
    const shot = f.evidence && f.evidence.shot ? `  shot ${f.evidence.shot}` : '';
    console.log(`${name} ${f.rule || 'no rule'} ${f.kind || ''}: ${oneLine(f.title || f.note || '')}\n  ${where}${shot}`);
  });

  for (const [file, { lines, cited }] of files) {
    if (!lines || !cited.size) continue;
    const windows = [];
    for (const line of [...cited.keys()].sort((a, b) => a - b)) {
      const from = Math.max(1, line - args.context);
      const to = Math.min(lines.length, line + args.context);
      const last = windows[windows.length - 1];
      if (last && from <= last.to + 1) last.to = Math.max(last.to, to);
      else windows.push({ from, to });
    }
    // When the windows cover most of the file, the whole file is shorter to print than to argue about.
    const covered = windows.reduce((sum, w) => sum + w.to - w.from + 1, 0);
    if (covered > lines.length * 0.7) windows.splice(0, windows.length, { from: 1, to: lines.length });
    const width = String(lines.length).length + 1;
    console.log(`\n=== ${file} (${lines.length} lines)`);
    for (const { from, to } of windows) {
      if (from > 1) console.log('  ...');
      for (let n = from; n <= to; n++) {
        const mark = cited.has(n) ? `>${cited.get(n).join(',')}` : '';
        console.log(`${mark.padEnd(6)}${String(n).padStart(width)}| ${lines[n - 1]}`);
      }
    }
  }
  process.exit(0);
}

// A top-level block starts at column 0 (or one indent inside a Vue/Svelte <script>): a declaration, a CSS
// rule or at-rule, or an HTML landmark. Good enough to choose an offset; it is not a parser.
const BLOCK_STARTS = [
  /^(export\s+)?(default\s+)?(async\s+)?function\*?\s*([\w$]*)/,
  /^(export\s+)?(const|let|var)\s+([\w$]+)/,
  /^(export\s+)?(default\s+)?(abstract\s+)?class\s+([\w$]+)/,
  /^(export\s+)?(interface|type|enum)\s+([\w$]+)/,
  /^export\s+default\b/,
  /^@(media|supports|layer|container|keyframes|font-face)\b[^{]*/,
  /^[^\s/*@}][^{;]*\{\s*$/,
  /^\s{0,4}<(template|script|style|header|main|footer|nav|section|aside|form|dialog)\b[^>]*>?/,
];

const OUTLINE_LINES = 60;

function outline() {
  const args = parseArgs(rest, { files: { required: true } });
  let missing = 0;
  for (const file of list(args.files)) {
    const lines = readLines(file);
    if (!lines) {
      console.log(`${file}: FILE NOT FOUND\n`);
      missing++;
      continue;
    }
    const chars = lines.reduce((sum, l) => sum + l.length + 1, 0);
    console.log(`${file}: ${lines.length} lines, about ${Math.round(chars / 4 / 100) / 10}k tokens`);
    const starts = [];
    lines.forEach((text, i) => {
      if (BLOCK_STARTS.some((re) => re.test(text))) starts.push(i);
    });
    if (!starts.length) {
      console.log('  no top-level blocks found\n');
      continue;
    }
    if (starts[0] > 0) starts.unshift(0);
    const blocks = [];
    for (let k = 0; k < starts.length; k++) {
      const from = starts[k] + 1;
      const to = k + 1 < starts.length ? starts[k + 1] : lines.length;
      // Imports and one-line constants make many tiny blocks; they are folded into the next block.
      if (to - from < 2 && k + 1 < starts.length) continue;
      const previous = blocks[blocks.length - 1];
      const start = previous ? previous.to + 1 : 1;
      blocks.push({ from: start, to, label: oneLine(lines[starts[k]]).slice(0, 80) || '(start of file)' });
    }
    // A long stylesheet has hundreds of rules: neighbours are grouped so the outline stays short.
    const group = Math.ceil(blocks.length / OUTLINE_LINES);
    for (let k = 0; k < blocks.length; k += group) {
      const part = blocks.slice(k, k + group);
      const more = part.length > 1 ? `  (+${part.length - 1} more)` : '';
      console.log(`  ${String(part[0].from).padStart(5)}-${String(part[part.length - 1].to).padEnd(5)} ${part[0].label}${more}`);
    }
    console.log('');
  }
  process.exit(missing ? 1 : 0);
}

function summary() {
  const args = parseArgs(rest, { state: { default: '.overhaul' }, wave: {}, tasks: {} });
  const plan = readJson(path.join(args.state, 'tasks.json'), 'tasks.json');
  const waves = (plan.waves || []).filter((w) => !args.wave || w.id === args.wave);
  if (args.wave && !waves.length) fail(`no wave ${args.wave} in tasks.json`);
  const wanted = list(args.tasks);
  const tasks = waves.flatMap((w) => w.tasks || []).filter((t) => !wanted.length || wanted.includes(t.id));
  if (!tasks.length) fail('no tasks matched');

  const read = (file) => (fs.existsSync(file) ? readJson(file, file) : null);
  const requests = [];
  const notes = [];
  for (const task of tasks) {
    const result = read(path.join(args.state, 'tasks', `${task.id}.result.json`));
    const verdict = read(path.join(args.state, 'tasks', `${task.id}.verdict.json`));
    const open = (verdict || result || {}).findings?.filter((f) => f.status !== 'resolved') || [];
    const defects = verdict?.defects || [];
    const bySeverity = ['high', 'medium', 'low'].map((s) => `${defects.filter((d) => d.severity === s).length}${s[0]}`).join(' ');
    const status = verdict ? (verdict.pass ? 'PASS' : 'FAIL') : result ? 'not verified' : 'no result';
    console.log(`${task.id} ${status} [${task.status || 'pending'}] changed ${result?.changed?.length ?? '-'} files; open findings ${open.length ? open.map((f) => f.id).join(',') : 0}; defects ${bySeverity}  ${oneLine(task.title)}`);
    for (const f of open) if (f.note) console.log(`  ${f.id}: ${oneLine(f.note)}`);
    for (const d of defects.filter((x) => x.severity !== 'low')) console.log(`  defect ${d.severity}: ${oneLine(d.detail)}${d.file ? ` (${d.file})` : ''}`);
    for (const r of result?.sharedRequests || []) requests.push(`${r.file}: ${oneLine(r.change)} (${task.id}${r.why ? `, ${oneLine(r.why)}` : ''})`);
    if (result?.notes) notes.push(`${task.id}: ${oneLine(result.notes)}`);
  }
  if (requests.length) console.log(`\nshared requests, by file:\n${requests.sort().map((r) => `  ${r}`).join('\n')}`);
  if (notes.length) console.log(`\nnotes:\n${notes.map((n) => `  ${n}`).join('\n')}`);
}

if (command === 'findings') findings();
else if (command === 'summary') summary();
else if (command === 'shots') shots();
else if (command === 'evidence') evidence();
else if (command === 'outline') outline();
else fail('first argument must be "findings", "shots", "evidence", "outline" or "summary"');
