// Smoke tests for the report template: the flows a reader goes through in the findings report and in
// the final report, driven in a real browser. Elements are found by role, label and visible text, so
// the tests survive a restyle and fail when a flow breaks.
//
//   node --test tests/report.smoke.test.mjs
//
// Needs Playwright with Chromium where Node can resolve it from the repository root. Without it the
// tests are skipped, not failed.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildReport = path.join(root, 'skills', 'overhaul', 'scripts', 'build-report.mjs');

function loadPlaywright() {
  const require = createRequire(path.join(root, 'package.json'));
  for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
    try {
      const mod = require(name);
      if (mod && mod.chromium) return mod;
    } catch {
      // try the next package name
    }
  }
  return null;
}
const playwright = loadPlaywright();
const skip = playwright ? false : 'Playwright is not installed';

// The smallest valid PNG: one transparent pixel.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const writeJson = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data));
};

function shotSet(state, set) {
  const shots = [];
  for (const route of ['projects', 'settings']) {
    for (const viewport of ['desktop', 'mobile']) {
      const file = `${route}/default.${viewport}.light.png`;
      fs.mkdirSync(path.join(state, 'shots', set, route), { recursive: true });
      fs.writeFileSync(path.join(state, 'shots', set, file), PNG);
      shots.push({ key: `${route}/default.${viewport}.light`, route, state: 'default', viewport, theme: 'light', file, ok: true, fullPage: true, viewportWidth: viewport === 'desktop' ? 1440 : 390, viewportHeight: 900, pageWidth: viewport === 'desktop' ? 1440 : 390, pageHeight: 900 });
    }
  }
  writeJson(path.join(state, 'shots', set, 'index.json'), { shots });
}

function buildSample() {
  const state = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'overhaul-smoke-')), '.overhaul');
  writeJson(path.join(state, 'state.json'), {
    project: 'Demo', mode: 'redesign', imagination: 'balanced', language: 'en', branch: 'overhaul/2025-01-15', reportDate: '2025-01-15',
    checks: [{ name: 'Build', before: 'pass', after: 'pass', note: '' }, { name: 'Smoke tests', before: 'pass', after: 'fail', note: 'one flow' }],
  });
  writeJson(path.join(state, 'inventory.json'), { routes: [{ id: 'projects', path: '/projects', title: 'Projects' }, { id: 'settings', path: '/settings', title: 'Settings' }] });
  writeJson(path.join(state, 'findings.json'), {
    findings: [
      { id: 'F-001', rule: 'TABLE-07', kind: 'visual', severity: 'high', route: 'projects', title: 'Row actions appear only on hover', detail: 'They cannot be found on touch.', fix: 'Show them always.', evidence: { shot: 'shots/baseline/projects/default.desktop.light.png' }, status: 'open' },
      { id: 'F-002', rule: 'FORM-11', kind: 'behavior', severity: 'medium', route: 'settings', title: 'Focus stays on the button after a failed save', detail: 'd', fix: 'f', status: 'open' },
      { id: 'F-003', rule: 'FE-03', kind: 'code', severity: 'low', route: null, title: 'Colors are literal values', detail: 'd', fix: 'f', status: 'open' },
    ],
  });
  for (const [id, name] of [['a', 'Ledger'], ['b', 'Instrument']]) {
    const dir = path.join(state, 'directions', id);
    writeJson(path.join(dir, 'direction.json'), { id, name, thesis: `Thesis of ${name}.`, notes: [{ label: 'Type', text: 'One family.' }] });
    fs.writeFileSync(path.join(dir, 'screen.html'), `<!doctype html><title>${name}</title><h1>${name} screen</h1>`);
    fs.writeFileSync(path.join(dir, 'system.html'), `<!doctype html><title>${name}</title><h1>${name} system</h1>`);
  }
  shotSet(state, 'baseline');
  shotSet(state, 'after');
  writeJson(path.join(state, 'final.json'), {
    summary: ['What changed.', 'What is open.'],
    changes: [{ title: 'Tokens and shared components', detail: 'Rebuilt.' }],
    checklist: [{ id: 'c1', route: 'projects', text: 'Create a project.' }, { id: 'c2', route: 'settings', text: 'Save the settings.' }],
  });
  const reports = {};
  for (const kind of ['findings', 'final']) {
    const out = path.join(state, 'report', `${kind}.html`);
    const result = spawnSync(process.execPath, [buildReport, '--kind', kind, '--state', state, '--out', out], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    reports[kind] = pathToFileURL(out).href;
  }
  return reports;
}

let browser;
let reports;
before(async () => {
  if (skip) return;
  reports = buildSample();
  browser = await playwright.chromium.launch();
});
after(async () => {
  if (browser) await browser.close();
});

// Each test gets its own context, so stored ticks and the fragment of one do not reach the next.
async function open(url) {
  // Reduced motion makes the carousel and the section links jump instead of gliding, so a click that
  // follows a switch does not land on a slide that is still moving.
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  return { page, context, errors };
}

test('findings report: the sections are reachable from the navigation', { skip }, async () => {
  const { page, context, errors } = await open(reports.findings);
  // The rail names the project once and lists the sections, each link with its count ("Findings 3").
  await page.getByRole('heading', { level: 1, name: 'Demo' }).waitFor({ state: 'visible' });
  for (const [name, id] of [['Findings', 'findings'], ['Directions', 'directions']]) {
    await page.getByRole('navigation').getByRole('link', { name: new RegExp(`^${name}\\b`) }).click();
    await page.waitForFunction((anchor) => location.hash.slice(1).split('?')[0] === anchor, id);
    await page.getByRole('heading', { level: 2, name, exact: true }).waitFor({ state: 'visible' });
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('choose a direction: switch to B, confirm with a note, and get the message to paste', { skip }, async () => {
  const { page, context } = await open(reports.findings);
  // The directions are an index of rows: a radio puts one on view, and each row has its own choose button.
  await page.getByRole('radio', { name: /Instrument/ }).check();
  await page.waitForFunction(() => location.hash === '#directions?direction=b');
  await page.getByRole('button', { name: 'Choose this direction: B · Instrument' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Changes or a mix (optional)').fill('with the typeface of A');
  await dialog.getByRole('button', { name: 'Confirm choice' }).click();
  // Opened as a file, no session listens: the page hands the answer over as a message.
  const message = await page.getByLabel('Message for Claude').inputValue();
  assert.match(message, /I choose direction B \(Instrument\)\./);
  assert.match(message, /Changes: with the typeface of A/);
  await context.close();
});

test('ask for three new directions: an empty request is refused, a written one becomes a message', { skip }, async () => {
  const { page, context } = await open(reports.findings);
  await page.getByRole('button', { name: 'Design three new ones' }).click();
  await page.getByText('Write where the new directions should go.').waitFor({ state: 'visible' });
  await page.getByLabel('Where to go').fill('closer to a magazine');
  await page.getByRole('button', { name: 'Bold', exact: true }).click();
  await page.getByRole('button', { name: 'Design three new ones' }).click();
  const message = await page.getByLabel('Message for Claude').inputValue();
  assert.match(message, /Design three new ones this way: closer to a magazine/);
  assert.match(message, /Imagination level: /);
  await context.close();
});

test('read the findings: filter, search to nothing, clear, and enlarge a screenshot', { skip }, async () => {
  const { page, context } = await open(reports.findings);
  const shown = () => page.getByText(/\d+ of 3 findings/).first().textContent();
  assert.match(await shown(), /^3 of 3/);
  await page.getByLabel('Severity').getByRole('link', { name: /^High\b/ }).click();
  assert.match(await shown(), /^1 of 3/);
  await page.getByText('Row actions appear only on hover').first().waitFor({ state: 'visible' });
  await page.getByLabel('Search findings').fill('zzzz');
  await page.getByText('No findings match these filters.').waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  assert.match(await shown(), /^3 of 3/);

  // A finding is one line until it is opened; its screenshot is inside.
  await page.getByText('Row actions appear only on hover').first().click();
  const enlarge = page.getByRole('button', { name: /Enlarge screenshot/ }).first();
  await enlarge.click();
  await page.getByRole('dialog').waitFor({ state: 'visible' });
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  assert.equal(await enlarge.evaluate((el) => el === document.activeElement), true, 'focus returns to the screenshot that opened the dialog');
  await context.close();
});

test('final report: compare before and after in both modes and sizes', { skip }, async () => {
  const { page, context, errors } = await open(reports.final);
  await page.getByRole('navigation').getByRole('link', { name: /^Before and after\b/ }).click();
  await page.getByAltText('Before: Projects').first().waitFor({ state: 'attached' });
  await page.getByAltText('After: Projects').first().waitFor({ state: 'attached' });
  const side = page.getByRole('button', { name: 'Side by side' });
  await side.click();
  assert.equal(await side.getAttribute('aria-pressed'), 'true');
  const mobile = page.getByRole('button', { name: 'Mobile', exact: true }).first();
  await mobile.click();
  assert.equal(await mobile.getAttribute('aria-pressed'), 'true');
  await page.getByAltText('After: Projects').first().waitFor({ state: 'attached' });
  assert.deepEqual(errors, []);
  await context.close();
});

test('final report: ticks on the verification list survive a reload', { skip }, async () => {
  const { page, context } = await open(reports.final);
  // Each item is answered with Works or Fails; what fails goes, with what was seen, into a message for Claude.
  const answer = (item, name) => page.getByRole('radiogroup', { name: item }).getByRole('radio', { name });
  await answer('Create a project.', 'Works').check();
  await page.getByText('1 of 2 verified').waitFor({ state: 'visible' });
  await page.reload();
  assert.equal(await answer('Create a project.', 'Works').isChecked(), true);
  assert.equal(await answer('Save the settings.', 'Works').isChecked(), false);

  await answer('Save the settings.', 'Fails').check();
  // Every item has its own note field, shown once the item is answered with Fails.
  await page.getByRole('listitem').filter({ hasText: 'Save the settings.' }).getByLabel('What you saw (optional)').fill('nothing saved');
  const message = await page.getByLabel('Message for Claude').inputValue();
  assert.match(message, /Your verification of Demo: 1 of 2 works and 1 fails\./);
  assert.match(message, /Fails: Save the settings\. What I saw: nothing saved/);
  await context.close();
});

test('final report: checks, findings and changes are all there', { skip }, async () => {
  const { page, context } = await open(reports.final);
  const checks = page.getByRole('table');
  await checks.getByRole('row', { name: /Build/ }).waitFor({ state: 'attached' });
  assert.match(await checks.getByRole('row', { name: /Smoke tests/ }).textContent(), /Fail/);
  await page.getByText('Tokens and shared components').waitFor({ state: 'attached' });
  await page.getByText('Row actions appear only on hover').first().waitFor({ state: 'attached' });
  await context.close();
});
