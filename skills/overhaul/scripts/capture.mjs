#!/usr/bin/env node
// Captures every route × state × viewport × theme listed in a manifest.
//
//   node capture.mjs --manifest .overhaul/capture.json --out .overhaul/shots/baseline
//
// Writes <out>/<route>/<state>.<viewport>.<theme>.png and <out>/index.json.
// Exit codes: 0 all shots taken, 1 some shots failed (see index.json), 2 cannot run at all.
// Manifest format: see reference/tools.md.

import fs from 'node:fs';
import path from 'node:path';
import {
  PERF_INIT, VIEWPORTS, assertReachable, contextOptions, fail, launch, loadPlaywright, parseArgs, perfInPage, readJson,
  resolveBase, revealWholePage, runSteps, settle, watchPage, writeJson,
} from './lib.mjs';

const args = parseArgs(process.argv.slice(2), {
  manifest: { required: true },
  out: { required: true },
  only: {},
  project: { default: process.cwd() },
  // Four pages in parallel is fast without starving a local dev server.
  concurrency: { type: 'number', default: 4 },
});

const manifest = readJson(args.manifest, 'capture manifest');
if (!manifest.baseUrl) fail('the manifest needs "baseUrl"');
manifest.baseUrl = resolveBase(manifest.baseUrl);
if (!Array.isArray(manifest.routes) || manifest.routes.length === 0) fail('the manifest needs a non-empty "routes" array');

const only = args.only ? new Set(args.only.split(',').map((s) => s.trim())) : null;
const routes = manifest.routes.filter((route) => !only || only.has(route.id));
if (routes.length === 0) fail(`--only matched no route. Route ids: ${manifest.routes.map((r) => r.id).join(', ')}`);

const viewports = manifest.viewports || [VIEWPORTS.desktop, VIEWPORTS.mobile];
const themes = manifest.themes || [{ id: 'light', colorScheme: 'light' }];
const storageState = manifest.auth && manifest.auth.storageState;
const outDir = path.resolve(args.out);

await assertReachable(manifest.baseUrl);
const playwright = loadPlaywright(args.project);
const browser = await launch(playwright);

// Sign in once and reuse the session for every shot.
if (manifest.auth && manifest.auth.steps && storageState && !fs.existsSync(storageState)) {
  const context = await browser.newContext(contextOptions(VIEWPORTS.desktop));
  const page = await context.newPage();
  await page.goto(new URL(manifest.auth.path || '/', manifest.baseUrl).href, { waitUntil: 'load' });
  const result = await runSteps(page, manifest.auth.steps, { baseUrl: manifest.baseUrl });
  const failed = result.steps.find((s) => !s.ok);
  if (failed) {
    await browser.close();
    fail(`sign-in failed at step ${failed.index} (${JSON.stringify(failed.step)}): ${failed.error}`);
  }
  await settle(page, { freeze: false });
  fs.mkdirSync(path.dirname(path.resolve(storageState)), { recursive: true });
  await context.storageState({ path: storageState });
  await context.close();
}

const jobs = [];
for (const viewport of viewports) {
  for (const theme of themes) {
    for (const route of routes) {
      for (const state of route.states || [{ id: 'default' }]) {
        jobs.push({ viewport, theme, route, state });
      }
    }
  }
}

const shots = [];

async function takeShot({ viewport, theme, route, state }) {
  const key = `${route.id}/${state.id}.${viewport.id}.${theme.id}`;
  const file = path.join(outDir, route.id, `${state.id}.${viewport.id}.${theme.id}.png`);
  const shot = {
    key, route: route.id, path: route.path, state: state.id, viewport: viewport.id, theme: theme.id,
    // The report names the state with this, and falls back to a readable form of its id.
    stateTitle: state.title || null,
    surface: route.surface || 'app', file: path.relative(outDir, file).split(path.sep).join('/'),
    viewportWidth: viewport.width, viewportHeight: viewport.height, fullPage: state.fullPage !== false, ok: true,
  };
  const context = await browser.newContext(contextOptions(viewport, theme, storageState));
  try {
    if (theme.initScript) await context.addInitScript(theme.initScript);
    const page = await context.newPage();
    if (manifest.fixedTime && page.clock) await page.clock.setFixedTime(new Date(manifest.fixedTime));
    const seen = watchPage(page);
    await page.addInitScript(PERF_INIT);
    // Response bytes by type, counted on the network because resource timing reports zero for some servers.
    const bytes = { script: 0, style: 0, font: 0, image: 0, other: 0 };
    const sizing = [];
    const kinds = { script: 'script', stylesheet: 'style', font: 'font', image: 'image' };
    page.on('requestfinished', (request) => {
      sizing.push(
        request.sizes().then((sizes) => { bytes[kinds[request.resourceType()] || 'other'] += sizes.responseBodySize; }).catch(() => {}),
      );
    });
    await page.goto(new URL(route.path, manifest.baseUrl).href, { waitUntil: 'load' });
    await settle(page, { waitFor: route.waitFor, freeze: manifest.freeze !== false });
    // Load metrics are read before any step runs, so they describe the page as it arrives.
    await Promise.all(sizing);
    const measured = await page.evaluate(perfInPage).catch(() => null);
    const perf = measured ? { ...measured, bytes: { ...bytes } } : null;
    if (state.steps && state.steps.length) {
      const result = await runSteps(page, state.steps, { baseUrl: manifest.baseUrl, shotDir: outDir });
      const failed = result.steps.find((s) => !s.ok && !s.step.optional);
      if (failed) throw new Error(`step ${failed.index} ${JSON.stringify(failed.step)}: ${failed.error}`);
      await settle(page, { freeze: manifest.freeze !== false });
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const mask = (manifest.mask || []).map((selector) => page.locator(selector));
    // Full page by default; a state that opens an overlay sets "fullPage": false to keep the overlay in frame.
    if (state.fullPage !== false) {
      await revealWholePage(page);
      await settle(page, { freeze: manifest.freeze !== false, delayMs: 150 });
    }
    await page.screenshot({ path: file, fullPage: state.fullPage !== false, mask });
    Object.assign(shot, {
      url: page.url(),
      title: await page.title(),
      pageHeight: await page.evaluate(() => document.documentElement.scrollHeight),
      pageWidth: await page.evaluate(() => document.documentElement.scrollWidth),
      horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
      perf,
      ...seen,
    });
  } catch (error) {
    shot.ok = false;
    shot.error = String(error.message).split('\n')[0];
  } finally {
    await context.close();
  }
  shots.push(shot);
  console.log(`${shot.ok ? 'ok  ' : 'FAIL'} ${key}${shot.ok ? '' : ` — ${shot.error}`}`);
}

const queue = [...jobs];
await Promise.all(
  Array.from({ length: Math.max(1, Math.min(args.concurrency, queue.length)) }, async () => {
    while (queue.length) await takeShot(queue.shift());
  }),
);
await browser.close();

shots.sort((a, b) => a.key.localeCompare(b.key));
writeJson(path.join(outDir, 'index.json'), { baseUrl: manifest.baseUrl, shots });
const failed = shots.filter((s) => !s.ok).length;
console.log(`${shots.length - failed}/${shots.length} shots written to ${outDir}`);
process.exit(failed ? 1 : 0);
