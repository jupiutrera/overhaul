#!/usr/bin/env node
// Drives one page through a list of steps and prints what happened as JSON.
// Use it to check runtime rules: does Esc close the dialog, where does focus land,
// does the URL change when a filter is applied, how tall is a button.
//
//   node probe.mjs --url http://localhost:5173/projects --steps @.overhaul/tmp/esc.json
//   node probe.mjs --url .overhaul/directions/a/screen.html --steps @.overhaul/tmp/shot.json --viewport desktop,mobile
//
// --url takes a full URL or the path of a local HTML file. A full URL is used instead of a base plus
// a "/path" argument because Git Bash on Windows rewrites arguments that start with a slash.
// --steps takes @path/to/steps.json or inline JSON. Step vocabulary: see reference/probe.md.
// Exit codes: 0 every required step ran, 1 a step failed, 2 cannot run at all.

import {
  VIEWPORTS, assertReachable, contextOptions, fail, launch, loadPlaywright, parseArgs, readJson, resolveTarget, runSteps,
  settle, snapshotInPage, watchPage, writeJson,
} from './lib.mjs';

const args = parseArgs(process.argv.slice(2), {
  url: { required: true },
  steps: { default: '[]' },
  viewport: { default: 'desktop' },
  scheme: { default: 'light' },
  auth: {},
  'shot-dir': { default: '.overhaul/tmp' },
  out: {},
  freeze: { type: 'boolean', default: false },
  // Loads the page with JavaScript off, to check what a visitor gets from the HTML alone.
  'no-js': { type: 'boolean', default: false },
  // Plays CSS and Web Animations at this fraction of their speed (0.2 = five times slower), for use with a frames step.
  slowmo: { type: 'number' },
  project: { default: process.cwd() },
});

let steps;
if (args.steps.startsWith('@')) {
  steps = readJson(args.steps.slice(1), 'steps file');
} else {
  try {
    steps = JSON.parse(args.steps);
  } catch (error) {
    fail(`--steps is not valid JSON (${error.message}). On Windows shells, prefer --steps @file.json`);
  }
}
if (!Array.isArray(steps)) fail('--steps must be a JSON array');

// Several viewports, separated by commas, run the same steps once each: one command and one answer
// where an agent would otherwise run the script twice and read two results.
const viewports = args.viewport.split(',').map((name) => {
  if (VIEWPORTS[name]) return VIEWPORTS[name];
  const match = /^(\d+)x(\d+)$/.exec(name);
  if (!match) fail('--viewport must be "desktop", "mobile" or WIDTHxHEIGHT, or several of them separated by commas');
  return { id: name, width: Number(match[1]), height: Number(match[2]) };
});
const several = viewports.length > 1;

const target = resolveTarget(args.url);
await assertReachable(target);
const playwright = loadPlaywright(args.project);
const browser = await launch(playwright);

async function probe(viewport) {
  const context = await browser.newContext(contextOptions(viewport, { colorScheme: args.scheme }, args.auth, { javaScript: !args['no-js'] }));
  const page = await context.newPage();
  const seen = watchPage(page);
  if (args.slowmo) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: args.slowmo });
  }

  const report = { ok: true };
  try {
    await page.goto(target, { waitUntil: 'load' });
    // Animations stay live unless --freeze is passed, so timing and motion rules can be observed.
    await settle(page, { freeze: args.freeze });
    // With several viewports each one names its screenshots after itself: "screen.png" becomes "screen.mobile.png".
    const result = await runSteps(page, steps, { baseUrl: target, shotDir: args['shot-dir'], shotTag: several ? viewport.id : '' });
    report.steps = result.steps;
    report.records = result.records;
    report.ok = result.steps.every((s) => s.ok || s.step.optional);
    report.final = await page.evaluate(snapshotInPage);
  } catch (error) {
    report.ok = false;
    report.error = String(error.message).split('\n')[0];
  }
  Object.assign(report, seen);
  await context.close();
  return report;
}

let report;
if (several) {
  const runs = [];
  for (const viewport of viewports) runs.push({ viewport: viewport.id, ...(await probe(viewport)) });
  report = { ok: runs.every((run) => run.ok), viewports: runs };
} else {
  report = await probe(viewports[0]);
}
await browser.close();

if (args.out) writeJson(args.out, report);
else console.log(JSON.stringify(report, null, 2));
process.exit(report.ok ? 0 : 1);
