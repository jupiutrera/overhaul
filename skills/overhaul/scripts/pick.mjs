#!/usr/bin/env node
// Prints the few findings or screenshots an agent needs, as short text, so it does not load
// findings.json (hundreds of KB on a real project) or list the capture folders to find them.
//
//   node pick.mjs findings --state .overhaul --ids F-021,F-022
//   node pick.mjs findings --state .overhaul --route projects
//   node pick.mjs findings --state .overhaul --severity high
//   node pick.mjs shots --dir .overhaul/shots/baseline --route projects
//
// `findings` takes --ids, --route, --severity, or a combination. Without --ids it prints open findings only;
// pass --status all, or a status name, for others. Ids always print whatever their status.
// `shots` lists the screenshots of a route from the capture index, with what went wrong in each.
// Needs no browser. Exit codes: 0 printed, 1 an id or a route matched nothing, 2 cannot run at all.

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

if (command === 'findings') findings();
else if (command === 'shots') shots();
else fail('first argument must be "findings" or "shots"');
