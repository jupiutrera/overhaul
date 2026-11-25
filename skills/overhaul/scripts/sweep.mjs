#!/usr/bin/env node
// Loads every route of a capture manifest at a series of widths and reports where the layout breaks.
// Screenshots cover two widths; layouts usually break somewhere between them.
//
//   node sweep.mjs --manifest .overhaul/capture.json --out .overhaul/sweep/after
//   node sweep.mjs --manifest .overhaul/capture.json --out .overhaul/sweep/T-07 --only projects --widths 320,768,1024
//
// For each route and width it records horizontal overflow and the elements that stick out of the
// viewport, and takes a screenshot only where something is wrong. Writes <out>/sweep.json.
// Exit codes: 0 no problem found, 1 at least one width has a problem, 2 cannot run at all.

import fs from 'node:fs';
import path from 'node:path';
import { assertReachable, contextOptions, fail, launch, loadPlaywright, parseArgs, readJson, resolveBase, settle, writeJson } from './lib.mjs';

const args = parseArgs(process.argv.slice(2), {
  manifest: { required: true },
  out: { required: true },
  only: {},
  // Phone, large phone, small tablet, tablet portrait and landscape, small laptop, common laptops, desktop.
  widths: { default: '320,375,414,600,768,834,1024,1180,1280,1366,1536,1920' },
  project: { default: process.cwd() },
});

const manifest = readJson(args.manifest, 'capture manifest');
if (!manifest.baseUrl) fail('the manifest needs "baseUrl"');
const baseUrl = resolveBase(manifest.baseUrl);
const widths = args.widths.split(',').map((w) => Number(w.trim())).filter((w) => w > 0);
if (widths.length === 0) fail('--widths needs a comma-separated list of pixel widths');
const only = args.only ? new Set(args.only.split(',').map((s) => s.trim())) : null;
const routes = (manifest.routes || []).filter((route) => !only || only.has(route.id));
if (routes.length === 0) fail('no route to sweep');

await assertReachable(baseUrl);
const playwright = loadPlaywright(args.project);
const browser = await launch(playwright);
const storageState = manifest.auth && manifest.auth.storageState;
const outDir = path.resolve(args.out);

function inspectInPage() {
  const width = window.innerWidth;
  const offenders = [];
  for (const el of document.querySelectorAll('body *')) {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    // One pixel of tolerance for sub-pixel rounding.
    if (rect.right > width + 1 || rect.left < -1) {
      const style = getComputedStyle(el);
      if (style.position === 'fixed' && style.visibility === 'hidden') continue;
      offenders.push({
        element: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}` : ''}`,
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        text: (el.innerText || '').trim().slice(0, 40),
      });
    }
  }
  return {
    overflow: document.documentElement.scrollWidth > width,
    scrollWidth: document.documentElement.scrollWidth,
    // The outermost offenders say where the problem is; their descendants only repeat it.
    offenders: offenders.slice(0, 5),
  };
}

const results = [];
for (const route of routes) {
  for (const width of widths) {
    const viewport = { width, height: 900, mobile: width < 600 };
    const context = await browser.newContext(contextOptions(viewport, {}, storageState));
    const entry = { route: route.id, width, ok: true };
    try {
      const page = await context.newPage();
      await page.goto(new URL(route.path, baseUrl).href, { waitUntil: 'load' });
      await settle(page, { waitFor: route.waitFor });
      Object.assign(entry, await page.evaluate(inspectInPage));
      if (entry.overflow) {
        entry.ok = false;
        const file = path.join(outDir, `${route.id}.${width}.png`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        await page.screenshot({ path: file, fullPage: true });
        entry.shot = `${route.id}.${width}.png`;
      }
    } catch (error) {
      entry.ok = false;
      entry.error = String(error.message).split('\n')[0];
    } finally {
      await context.close();
    }
    results.push(entry);
  }
}
await browser.close();

writeJson(path.join(outDir, 'sweep.json'), { baseUrl, widths, results });
const bad = results.filter((r) => !r.ok);
for (const route of routes) {
  const mine = bad.filter((r) => r.route === route.id);
  console.log(`${mine.length ? 'FAIL' : 'ok  '} ${route.id}${mine.length ? ` — breaks at ${mine.map((r) => `${r.width}px${r.error ? ' (error)' : ` (${r.scrollWidth}px wide)`}`).join(', ')}` : ''}`);
}
console.log(`${results.length - bad.length}/${results.length} route-width pairs hold; details in ${path.join(outDir, 'sweep.json')}`);
process.exit(bad.length ? 1 : 0);
