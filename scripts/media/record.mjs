#!/usr/bin/env node
// Records the pictures of the README from two runs kept outside git: one on the app fixture that
// reached the final report, and one on the landing fixture that reached the direction gate.
//
//   node scripts/media/record.mjs [--state <app>/.overhaul] [--landing <landing>/.overhaul]
//                                 [--out assets/readme] [--only landing,pieces] [--film <folder>]
//
// --state    the state folder of a run that reached the report phase (it must hold shots/baseline,
//            shots/after and final.json). The scenes sweep and compare come from it.
//            Default: .testrun/flawed-app/.overhaul, a run on fixtures/flawed-app.
// --landing  the state folder of a run on a landing that reached the direction gate (it must hold
//            shots/baseline, directions/ and findings.json), inside the folder of the landing. The
//            scenes landing, pieces, gate, directions, findings and social come from it.
//            Default: .testrun/flawed-landing/.overhaul, a run on fixtures/flawed-landing.
// --out      where the pictures are written. Default: assets/readme.
// --only     a comma-separated subset of the scenes. Default: all of them except film.
// --film     the folder where the scene film writes its MP4, a short cut of the landing run to go
//            with a post. It is recorded only when --only names it. Default: .testrun/promo.
//
// Needs Playwright with Chromium (npm install, then npx playwright install chromium) and ffmpeg on PATH.
// Nothing here is part of the plugin: it only produces the pictures of the documentation.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { Reel } from './reel.mjs';
import { serve } from './serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SCENES = ['landing', 'pieces', 'gate', 'directions', 'findings', 'sweep', 'compare', 'social'];
const FROM_APP = ['sweep', 'compare'];

function parseArgs(argv) {
  const out = {
    state: path.join(root, '.testrun', 'flawed-app', '.overhaul'),
    landing: path.join(root, '.testrun', 'flawed-landing', '.overhaul'),
    out: path.join(root, 'assets', 'readme'),
    film: path.join(root, '.testrun', 'promo'),
    only: null,
  };
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i].replace(/^--/, '');
    if (!(key in out)) throw new Error(`unknown option --${key}`);
    out[key] = argv[i + 1];
  }
  for (const key of ['state', 'landing', 'out', 'film']) out[key] = path.resolve(out[key]);
  out.only = out.only ? out.only.split(',') : SCENES;
  for (const scene of out.only) if (![...SCENES, 'film'].includes(scene)) throw new Error(`unknown scene ${scene}`);
  return out;
}

const args = parseArgs(process.argv.slice(2));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'overhaul-media-'));
const wants = (scene) => args.only.includes(scene);

// A run: its state folder, its state and the labels of its language.
function loadRun(dir) {
  const state = JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8'));
  const labels = path.join(root, 'skills', 'overhaul', 'templates', `labels.${state.language === 'es' ? 'es' : 'en'}.json`);
  return { dir, state, labels };
}

const app = args.only.some((s) => FROM_APP.includes(s)) ? loadRun(args.state) : null;
const landingRun = args.only.some((s) => !FROM_APP.includes(s)) ? loadRun(args.landing) : null;

// The reports are rebuilt so that the GIFs show the template as it is in this checkout.
function buildReport(run, kind) {
  const out = path.join(run.dir, 'report-media', `${kind}.html`);
  const built = spawnSync(process.execPath, [path.join(root, 'skills', 'overhaul', 'scripts', 'build-report.mjs'),
    '--kind', kind, '--state', run.dir, '--out', out, '--labels', run.labels], { stdio: 'inherit' });
  if (built.status !== 0) throw new Error(`build-report --kind ${kind} failed`);
  return out;
}

// The findings report of a run that is past the direction gate shows the choice already made. The
// directions GIF shows the gate itself, so it gets a copy with no direction chosen yet.
function withoutChoice(file) {
  const html = fs.readFileSync(file, 'utf8');
  const open = '<script id="data" type="application/json">';
  const start = html.indexOf(open) + open.length;
  const end = html.indexOf('</script>', start);
  const data = JSON.parse(html.slice(start, end));
  data.chosenDirection = null;
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  const out = file.replace(/\.html$/, '.pending.html');
  fs.writeFileSync(out, html.slice(0, start) + json + html.slice(end));
  return out;
}

const MARK = '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path fill="#84cbdc" d="M7 1H4.101L0 5.101V10.899L4.101 15H7V12H5.343L3 9.657V6.343L5.343 4H7Z"/><path fill="#84cbdc" d="M9 1A7 7 0 0 1 9 15V12A4 4 0 0 0 9 4Z"/></svg>';

// ---------------------------------------------------------------------------------------------
// The landing run

// The three directions of a run, with the name each designer gave its own.
function directionsOf(run) {
  return ['a', 'b', 'c'].map((id) => {
    const d = JSON.parse(fs.readFileSync(path.join(run.dir, 'directions', id, 'direction.json'), 'utf8'));
    return { id, name: d.name, tag: `${id.toUpperCase()} · ${d.name}` };
  });
}

// Opens the sample of one direction as the run served it, and waits for its opening to end.
async function sample(browser, site, id, { width = 1440, height = 900, scale = 1 } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.goto(`${site.url}/${site.state}/directions/${id}/screen.html`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  return page;
}

// The first view of each sample, captured now, so that the pictures show the samples as they stand.
async function firstViews(browser, site, dirs, size) {
  const views = {};
  for (const d of dirs) {
    const page = await sample(browser, site, d.id, size);
    views[d.id] = path.join(work, `first-${d.id}.png`);
    await page.screenshot({ path: views[d.id] });
    await page.close();
  }
  return views;
}

// The first view of the chosen direction as it stood at the gate, when the user asked for a change
// there: the capture its critic took. Null when the gate changed nothing.
function proposedView(run) {
  const id = run.state.direction && run.state.direction.id;
  if (!id) return null;
  const dir = path.join(run.dir, 'directions', id);
  const revised = fs.readdirSync(dir).some((f) => /^gate(-\d+)?\.json$/.test(f));
  const file = path.join(dir, 'critique', 'first.desktop.png');
  return revised && fs.existsSync(file) ? file : null;
}

// The states of the landing in the order of the run: as it was, the three directions, and the chosen
// one after the change asked for at the gate.
function landingItems(run, dirs, views) {
  const chosen = run.state.direction ? run.state.direction.id : null;
  const proposed = proposedView(run);
  const items = [{ step: 'before', label: 'before', file: path.join(run.dir, 'shots', 'baseline', 'home', 'first-view.desktop.light.png') }];
  for (const d of dirs) {
    if (d.id === chosen && proposed) {
      items.push({ step: d.id.toUpperCase(), label: d.tag, file: proposed });
      items.push({ step: `${d.id.toUpperCase()} after the gate`, label: `${d.tag}, after the note at the gate`, file: views[d.id] });
    } else {
      items.push({ step: d.id.toUpperCase(), label: d.tag, file: views[d.id] });
    }
  }
  return items;
}

const STAGE_CSS = `
  * { box-sizing: border-box; margin: 0; }
  body { background: #111618; color: #dde2e4; overflow: hidden; font: 500 14px/1 ui-monospace, "Cascadia Mono", "SF Mono", Consolas, monospace; }
  .bar { display: flex; align-items: center; gap: 12px; padding: 0 16px; border-bottom: 1px solid #263034; }
  .bar b { font: 600 15px/1 system-ui, "Segoe UI", sans-serif; letter-spacing: -0.01em; }
  .bar .path { color: #8a979c; }
  .bar .steps { margin-left: auto; display: flex; gap: 18px; color: #6f7c81; }
  .bar .steps .on { color: #84cbdc; }
  .bar .steps span::before { content: ""; display: inline-block; width: 10px; height: 2px; margin-right: 8px; vertical-align: middle; background: currentColor; }
  .view { position: relative; overflow: hidden; }
  .layer { position: absolute; inset: 0; overflow: hidden; }
  .layer img { position: absolute; left: 0; top: 0; width: 100%; height: auto; }
  .layer.incoming { clip-path: inset(0 0 0 var(--x)); }
  .label { position: absolute; left: 16px; bottom: 16px; padding: 7px 11px; background: rgb(17 22 24 / .9); color: #dde2e4; border: 1px solid #2f3a3f; }
  .layer:not(:first-child) .label { color: #84cbdc; border-color: #2c5864; }
  .seam { position: absolute; top: 0; bottom: 0; left: var(--x); width: 2px; margin-left: -1px; background: #84cbdc;
    box-shadow: 0 0 0 1px rgb(17 22 24 / .35), 0 0 24px 2px rgb(132 203 220 / .45); }
  .knob { position: absolute; top: 50%; left: var(--x); width: 44px; height: 44px; margin: -22px 0 0 -22px; display: grid; place-items: center;
    background: #111618; border: 2px solid #84cbdc; border-radius: 50%; box-shadow: 0 6px 20px rgb(0 0 0 / .45); }
  .label:empty, .bar.off { display: none; }
  .hidden { display: none; }`;

// A stage that wipes from each picture to the next along a seam. Returns the page and `set(i, x)`:
// picture i comes in over picture i - 1, with the seam at x percent of the width.
async function wipeStage(browser, name, items, { W, H, BAR, scale = 1, where }) {
  const stage = path.join(work, `${name}.html`);
  fs.writeFileSync(stage, `<!doctype html><html><head><meta charset="utf-8"><style>${STAGE_CSS}
    body { width: ${W}px; height: ${H + BAR}px; } .bar { height: ${BAR}px; } .view { width: ${W}px; height: ${H}px; }
  </style></head><body>
    <div class="bar${BAR ? '' : ' off'}">${MARK}<b>overhaul</b><span class="path">${where}</span>
      <span class="steps">${items.map((it) => `<span>${it.step}</span>`).join('')}</span></div>
    <div class="view" id="view" style="--x: 0%">
      ${items.map((it) => `<div class="layer hidden"><img src="${pathToFileURL(it.file).href}"><span class="label">${it.label}</span></div>`).join('')}
      <div class="seam"></div><div class="knob">${MARK}</div>
    </div></body></html>`);
  const page = await browser.newPage({ viewport: { width: W, height: H + BAR }, deviceScaleFactor: scale });
  await page.goto(pathToFileURL(stage).href);
  await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth));
  const set = (i, x) => page.evaluate(({ i, x }) => {
    document.getElementById('view').style.setProperty('--x', `${x}%`);
    document.querySelectorAll('.layer').forEach((el, k) => {
      el.classList.toggle('hidden', k !== i && k !== i - 1);
      el.classList.toggle('incoming', k === i && i > 0);
    });
    document.querySelectorAll('.steps span').forEach((el, k) => el.classList.toggle('on', k === (x < 100 ? i : i - 1)));
    for (const el of document.querySelectorAll('.seam, .knob')) el.style.opacity = x <= 0 || x >= 100 ? '0' : '1';
  }, { i, x });
  return { page, set };
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// Shoots the wipes of a stage: each picture is held, then the next one comes in from the right.
async function shootWipes(reel, set, items, { first = 1300, hold = 1700, last = 2600, steps = 30 } = {}) {
  await set(0, 0);
  await reel.shot(first);
  for (let i = 1; i < items.length; i++) {
    for (let k = 1; k <= steps; k++) {
      await set(i, 100 - 100 * ease(k / steps));
      await reel.shot(33);
    }
    reel.hold(i === items.length - 1 ? last : hold);
  }
}

// The opening GIF: the landing of the fixture as it was, then the first view of each direction.
async function landing(browser, run, dirs, views) {
  const items = landingItems(run, dirs, views);
  const { page, set } = await wipeStage(browser, 'landing', items, { W: 1200, H: 750, BAR: 44, where: 'fixtures/flawed-landing' });
  const reel = new Reel(page, path.join(work, 'landing'));
  await shootWipes(reel, set, items);
  reel.encode(path.join(args.out, 'landing.gif'), { width: 960 });
  await page.close();
}

// The signature piece of two of the directions, moved by the scroll as a visitor would move it.
async function pieces(browser, site) {
  // B: the watch turns half a turn while the first screens go by, and stops on its movement.
  let page = await sample(browser, site, 'b');
  let reel = new Reel(page, path.join(work, 'watch'));
  const turned = await page.evaluate(() => document.getElementById('features').offsetTop + 1.6 * innerHeight);
  await reel.shot(1300);
  await reel.scrollTo(turned, { steps: 34, ms: 70, settle: 110 });
  await page.waitForTimeout(900);
  await reel.shot(2800);
  reel.encode(path.join(args.out, 'landing-watch.gif'), { width: 720, colors: 128 });
  await page.close();

  // C: the ticket leaves the name and rides the line down. The photograph at the fourth station
  // shows people who can be recognized, so the recording stops before it and cuts to the plans.
  page = await sample(browser, site, 'c');
  reel = new Reel(page, path.join(work, 'line'));
  const at = await page.evaluate(() => {
    const top = (sel) => Math.round(document.querySelector(sel).getBoundingClientRect().top + scrollY);
    return { overview: top('#overview'), features: top('#features'), pricing: top('#pricing'), people: top('img[src*="baton"]') };
  });
  await reel.shot(1500);
  await reel.scrollTo(at.overview, { steps: 16, ms: 60, settle: 100 });
  reel.hold(1500);
  await reel.scrollTo(Math.min(at.features + 1180, at.people - 900 - 80), { steps: 26, ms: 55, settle: 100 });
  reel.hold(1200);
  await page.evaluate((y) => window.scrollTo(0, y), at.pricing - 420);
  await page.waitForTimeout(600);
  await reel.shot(500);
  await reel.scrollTo(at.pricing + 60, { steps: 14, ms: 55, settle: 100 });
  reel.hold(2600);
  reel.encode(path.join(args.out, 'landing-line.gif'), { width: 720, colors: 112 });
  await page.close();
}

// A still of what the gate changed: the chosen direction as proposed, and after the user's note.
async function gate(browser, run, dirs, views) {
  const chosen = dirs.find((d) => d.id === run.state.direction.id);
  const proposed = proposedView(run);
  if (!proposed) throw new Error('gate: this run changed nothing at the direction gate');
  const decision = JSON.parse(fs.readFileSync(path.join(run.dir, 'directions', 'decision.json'), 'utf8'));
  const stage = path.join(work, 'gate.html');
  fs.writeFileSync(stage, `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1440px; background: #111618; color: #dde2e4; padding: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px;
      font: 500 17px/1.35 ui-monospace, "Cascadia Mono", "SF Mono", Consolas, monospace; }
    figure img { display: block; width: 100%; border: 1px solid #2f3a3f; }
    figcaption { margin-top: 12px; color: #8a979c; }
    figure + figure figcaption { color: #84cbdc; }
  </style></head><body>
    <figure><img src="${pathToFileURL(proposed).href}"><figcaption>${chosen.tag}, as its designer proposed it</figcaption></figure>
    <figure><img src="${pathToFileURL(views[chosen.id]).href}"><figcaption>after the note at the gate: «${decision.note}»</figcaption></figure>
  </body></html>`);
  const page = await browser.newPage({ viewport: { width: 1440, height: 540 } });
  await page.goto(pathToFileURL(stage).href);
  await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth));
  const out = path.join(args.out, 'landing-gate.png');
  await page.screenshot({ path: out, fullPage: true });
  console.log(`landing-gate.png: ${Math.round(fs.statSync(out).size / 1024)} KB`);
  await page.close();
}

// The words of the film, in the two languages it is recorded in.
const FILM = {
  en: {
    title: 'One landing page, three directions',
    sub: 'overhaul is a Claude Code plugin that audits and redesigns the whole UI of a web product. This is one run on its own test landing.',
    before: 'before · the test landing as it was',
    audit: (open, high) => `the audit · ${open} findings after a second agent checked each one and duplicates were merged, ${high} of them high`,
    direction: 'direction',
    credit: { a: 'train graph after Ibry, 1885', b: 'pocket watch by Charles Cabrier, about 1760 · The Met', c: 'road map by John Ogilby, 1675' },
    note: (text) => `the note at the gate · «${text}» (add a cool image)`,
    after: 'after the note',
    end: 'Free and open source, for Claude Code',
    credits: 'Images: Wikimedia Commons and Library of Congress, public domain · The Metropolitan Museum of Art, CC0',
  },
  es: {
    title: 'Una landing, tres direcciones',
    sub: 'overhaul es un plugin de Claude Code que audita y rediseña la interfaz entera de un producto web. Esto es una ejecución sobre su propia landing de prueba.',
    before: 'antes · la landing de prueba tal como estaba',
    audit: (open, high) => `la auditoría · ${open} hallazgos tras comprobarlos un segundo agente y fusionar los repetidos, ${high} de ellos graves`,
    direction: 'dirección',
    credit: { a: 'gráfico de trenes según Ibry, 1885', b: 'reloj de bolsillo de Charles Cabrier, hacia 1760 · The Met', c: 'lámina de caminos de John Ogilby, 1675' },
    note: (text) => `la nota en la puerta · «${text}»`,
    after: 'después de la nota',
    end: 'Libre y de código abierto, para Claude Code',
    credits: 'Imágenes: Wikimedia Commons y Library of Congress, dominio público · The Metropolitan Museum of Art, CC0',
  },
};

// Writes a caption over the page, in the corner no sample uses. It is part of the film, not of the page.
async function caption(page, text) {
  await page.evaluate(({ text, mark }) => {
    let el = document.getElementById('reel-caption');
    if (!el) {
      el = document.createElement('div');
      el.id = 'reel-caption';
      el.style.cssText = 'all:initial;position:fixed;z-index:2147483647;right:24px;bottom:24px;max-width:70vw;display:flex;align-items:center;gap:12px;'
        + 'padding:12px 16px;background:rgb(17 22 24 / .94);color:#dde2e4;border:1px solid #2c5864;'
        + 'font:500 21px/1.3 ui-monospace,"Cascadia Mono","SF Mono",Consolas,monospace';
      document.documentElement.append(el);
    }
    el.innerHTML = `${mark}<span></span>`;
    el.querySelector('svg').style.flex = 'none';
    el.querySelector('span').textContent = text;
  }, { text, mark: MARK.replace(/18/g, '22') });
}

// A short film of the landing run, to go with a post: the landing as it was, the three directions
// with their pieces moving, what the note at the gate changed, and where the plugin is.
async function film(browser, site, run, dirs, lang) {
  const t = FILM[lang];
  const size = { width: 1440, height: 810, scale: 4 / 3 };
  const cut = [];
  const reelOf = (page, name) => {
    const reel = new Reel(page, path.join(work, `film-${lang}-${name}`));
    cut.push(reel);
    return reel;
  };
  const logo = pathToFileURL(path.join(root, 'assets', 'logo.svg')).href;
  const card = async (name, body, ms) => {
    const stage = path.join(work, `film-${lang}-${name}.html`);
    fs.writeFileSync(stage, `<!doctype html><html><head><meta charset="utf-8"><style>
      * { box-sizing: border-box; margin: 0; }
      body { width: 1440px; height: 810px; overflow: hidden; background: #111618; color: #dde2e4; padding: 96px 120px; display: flex;
        flex-direction: column; justify-content: center; font-family: system-ui, "Segoe UI", sans-serif; }
      h1 { margin-top: 56px; font-size: 80px; line-height: 1.05; font-weight: 600; letter-spacing: -0.025em; text-wrap: balance; }
      p { margin-top: 28px; max-width: 30em; font-size: 30px; line-height: 1.45; color: #a3b0b5; text-wrap: pretty; }
      code { display: block; margin-top: 18px; font: 500 30px/1.3 ui-monospace, "Cascadia Mono", Consolas, monospace; color: #84cbdc; }
      code:first-of-type { margin-top: 44px; }
      small { display: block; margin-top: 64px; font-size: 19px; color: #6f7c81; }
    </style></head><body><img src="${logo}" width="372" height="56" alt="">${body}</body></html>`);
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: size.scale, colorScheme: 'dark' });
    await page.goto(pathToFileURL(stage).href);
    await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth));
    await reelOf(page, name).shot(ms);
    await page.close();
  };
  const tag = (id) => `${t.direction} ${dirs.find((d) => d.id === id).tag}`;

  await card('title', `<h1>${t.title}</h1><p>${t.sub}</p>`, 3400);

  // The landing as it was, and what the audit left standing.
  const all = JSON.parse(fs.readFileSync(path.join(run.dir, 'findings.json'), 'utf8'));
  const open = (Array.isArray(all) ? all : all.findings).filter((f) => f.status === 'open');
  let page = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: size.scale });
  await page.goto(`${site.url}/index.html`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  await caption(page, t.before);
  let reel = reelOf(page, 'before');
  await reel.shot(1500);
  await reel.scrollTo(1500, { steps: 44, ms: 33, settle: 30 });
  await caption(page, t.audit(open.length, open.filter((f) => f.severity === 'high').length));
  await reel.shot(3000);
  await page.close();

  // A: a short way down the page.
  page = await sample(browser, site, 'a', size);
  await caption(page, `${tag('a')} · ${t.credit.a}`);
  reel = reelOf(page, 'a');
  await reel.shot(1700);
  await reel.scrollTo(640, { steps: 28, ms: 33, settle: 40 });
  reel.hold(1100);
  await page.close();

  // B: the watch turns to its movement.
  page = await sample(browser, site, 'b', size);
  await caption(page, `${tag('b')} · ${t.credit.b}`);
  reel = reelOf(page, 'b');
  const turned = await page.evaluate(() => document.getElementById('features').offsetTop + 1.6 * innerHeight);
  await reel.shot(1300);
  await reel.scrollTo(turned, { steps: 66, ms: 33, settle: 110 });
  await page.waitForTimeout(900);
  await reel.shot(2200);
  await page.close();

  // C: as proposed, the note the user wrote at the gate, and the sample after it.
  const views = await firstViews(browser, site, dirs.filter((d) => d.id === 'c'), size);
  const decision = JSON.parse(fs.readFileSync(path.join(run.dir, 'directions', 'decision.json'), 'utf8'));
  const items = [{ step: '', label: '', file: proposedView(run) }, { step: '', label: '', file: views.c }];
  const stage = await wipeStage(browser, `film-${lang}-gate`, items, { W: size.width, H: size.height, BAR: 0, scale: size.scale, where: '' });
  reel = reelOf(stage.page, 'gate');
  await stage.set(0, 0);
  await caption(stage.page, tag('c'));
  await reel.shot(1600);
  await caption(stage.page, t.note(decision.note));
  await reel.shot(2600);
  await caption(stage.page, `${tag('c')} · ${t.after}`);
  for (let k = 1; k <= 30; k++) {
    await stage.set(1, 100 - 100 * ease(k / 30));
    await reel.shot(33);
  }
  reel.hold(900);
  await stage.page.close();

  // C: the ticket rides the line. It stops before the photograph of the fourth station, as in pieces().
  page = await sample(browser, site, 'c', size);
  await caption(page, `${tag('c')} · ${t.credit.c}`);
  reel = reelOf(page, 'c');
  const at = await page.evaluate(() => {
    const top = (sel) => Math.round(document.querySelector(sel).getBoundingClientRect().top + scrollY);
    return { overview: top('#overview'), features: top('#features'), pricing: top('#pricing'), people: top('img[src*="baton"]') };
  });
  await reel.shot(900);
  await reel.scrollTo(at.overview, { steps: 34, ms: 33, settle: 100 });
  reel.hold(1100);
  await reel.scrollTo(Math.min(at.features + 1180, at.people - size.height - 80), { steps: 46, ms: 33, settle: 100 });
  reel.hold(700);
  await page.evaluate((y) => window.scrollTo(0, y), at.pricing - 420);
  await page.waitForTimeout(600);
  await reel.shot(400);
  await reel.scrollTo(at.pricing + 60, { steps: 24, ms: 33, settle: 100 });
  reel.hold(2000);
  await page.close();

  await card('end', `<h1>github.com/jupiutrera/overhaul</h1><p>${t.end}</p>
    <code>/plugin marketplace add jupiutrera/overhaul</code><code>/plugin install overhaul@overhaul-marketplace</code>
    <small>${t.credits}</small>`, 2600);   // the encoder shows the last frame of a film twice as long

  const whole = cut[0];
  for (const next of cut.slice(1)) whole.append(next);
  whole.encodeVideo(path.join(args.film, `overhaul-landing.${lang}.mp4`));
}

// The picture GitHub shows when the repository is linked (Settings > General > Social preview).
async function social(browser, run, dirs, views) {
  const logo = pathToFileURL(path.join(root, 'assets', 'logo.svg')).href;
  const chosen = run.state.direction ? run.state.direction.id : null;
  const cells = [{ label: 'before', file: path.join(run.dir, 'shots', 'baseline', 'home', 'first-view.desktop.light.png') },
    ...dirs.map((d) => ({ label: d.tag, file: views[d.id], on: d.id === chosen }))];
  const stage = path.join(work, 'social.html');
  fs.writeFileSync(stage, `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1280px; height: 640px; overflow: hidden; background: #111618; color: #dde2e4; display: grid;
      grid-template-columns: 430px 1fr; gap: 48px; padding: 64px 0 64px 64px; font-family: system-ui, "Segoe UI", sans-serif; }
    .text { display: flex; flex-direction: column; }
    h1 { margin-top: 48px; font-size: 41px; line-height: 1.12; font-weight: 600; letter-spacing: -0.02em; text-wrap: balance; }
    p { margin-top: 20px; font-size: 20px; line-height: 1.5; color: #a3b0b5; text-wrap: pretty; }
    code { margin-top: auto; font: 500 17px/1 ui-monospace, "Cascadia Mono", Consolas, monospace; color: #84cbdc; }
    .grid { align-self: center; display: grid; grid-template-columns: 352px 352px; gap: 14px; }
    figure { position: relative; height: 220px; overflow: hidden; border: 1px solid #2f3a3f; }
    figure.on { border-color: #84cbdc; }
    figure img { display: block; width: 100%; }
    figcaption { position: absolute; left: 8px; bottom: 8px; padding: 5px 8px; background: rgb(17 22 24 / .9); border: 1px solid #2f3a3f;
      font: 500 12px/1 ui-monospace, "Cascadia Mono", Consolas, monospace; color: #dde2e4; }
    figure.on figcaption { color: #84cbdc; border-color: #2c5864; }
  </style></head><body>
    <div class="text"><img src="${logo}" width="266" height="40" alt="">
      <h1>Audit and redesign the whole UI of a web app</h1>
      <p>A Claude Code plugin. Agents capture every screen, check it against a rulebook and design three directions for you to choose from.</p>
      <code>/overhaul</code></div>
    <div class="grid">${cells.map((c) => `<figure${c.on ? ' class="on"' : ''}><img src="${pathToFileURL(c.file).href}"><figcaption>${c.label}</figcaption></figure>`).join('')}</div>
  </body></html>`);
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, colorScheme: 'dark' });
  await page.goto(pathToFileURL(stage).href);
  await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth));
  const out = path.join(args.out, 'social-preview.png');
  await page.screenshot({ path: out });
  console.log(`social-preview.png: ${Math.round(fs.statSync(out).size / 1024)} KB`);
  await page.close();
}

// ---------------------------------------------------------------------------------------------
// The app run

// Four screens of the app fixture, each wiped from before to after along the seam.
async function sweep(browser) {
  const W = 1200;
  const H = 750;
  const BAR = 44;
  const screens = [
    { route: 'dashboard', theme: 'dark' },
    { route: 'projects', theme: 'light' },
    { route: 'project-detail', theme: 'light' },
    { route: 'settings', theme: 'dark' },
  ];
  const index = JSON.parse(fs.readFileSync(path.join(app.dir, 'shots', 'after', 'index.json'), 'utf8'));
  for (const s of screens) s.path = (index.shots.find((shot) => shot.route === s.route) || {}).path || '';
  const shot = (set, s) => pathToFileURL(path.join(app.dir, 'shots', set, s.route, `default.desktop.${s.theme}.png`)).href;
  const stage = path.join(work, 'sweep.html');
  fs.writeFileSync(stage, `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: ${W}px; height: ${H + BAR}px; background: #111618; color: #dde2e4; overflow: hidden;
      font: 500 14px/1 ui-monospace, "Cascadia Mono", "SF Mono", Consolas, monospace; }
    .bar { height: ${BAR}px; display: flex; align-items: center; gap: 12px; padding: 0 16px; border-bottom: 1px solid #263034; }
    .bar b { font: 600 15px/1 system-ui, "Segoe UI", sans-serif; letter-spacing: -0.01em; }
    .bar .path { color: #8a979c; }
    .bar .legend { margin-left: auto; display: flex; gap: 18px; color: #8a979c; }
    .bar .legend span::before { content: ""; display: inline-block; width: 10px; height: 2px; margin-right: 8px; vertical-align: middle; background: currentColor; }
    .bar .legend .after { color: #84cbdc; }
    .view { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; }
    .view img { position: absolute; left: 0; top: 0; width: auto; height: auto; max-width: none; transform: scale(${W / 1440}); transform-origin: 0 0; }
    .shot { position: absolute; inset: 0; overflow: hidden; }
    .after { clip-path: inset(0 0 0 var(--x)); }
    .seam { position: absolute; top: 0; bottom: 0; left: var(--x); width: 2px; margin-left: -1px; background: #84cbdc;
      box-shadow: 0 0 0 1px rgb(17 22 24 / .35), 0 0 24px 2px rgb(132 203 220 / .45); }
    .knob { position: absolute; top: 50%; left: var(--x); width: 44px; height: 44px; margin: -22px 0 0 -22px; display: grid; place-items: center;
      background: #111618; border: 2px solid #84cbdc; border-radius: 50%; box-shadow: 0 6px 20px rgb(0 0 0 / .45); }
    .tag { position: absolute; bottom: 16px; padding: 6px 10px; background: rgb(17 22 24 / .86); color: #dde2e4; border: 1px solid #2f3a3f; }
    .tag.b { right: calc(100% - var(--x) + 14px); }
    .tag.a { left: calc(var(--x) + 14px); color: #84cbdc; border-color: #2c5864; }
    .hidden { display: none; }
  </style></head><body>
    <div class="bar">${MARK}<b>overhaul</b><span class="path">fixtures/flawed-app<span id="route"></span></span>
      <span class="legend"><span>before</span><span class="after">after</span></span></div>
    <div class="view" id="view" style="--x: 100%">
      ${screens.map((s, i) => `<div class="screen${i ? ' hidden' : ''}" data-i="${i}">
        <div class="shot"><img src="${shot('baseline', s)}"></div>
        <div class="shot after"><img src="${shot('after', s)}"></div></div>`).join('')}
      <div class="seam"></div><div class="knob">${MARK}</div>
      <span class="tag b">before</span><span class="tag a">after</span>
    </div></body></html>`);

  const page = await browser.newPage({ viewport: { width: W, height: H + BAR } });
  await page.goto(pathToFileURL(stage).href);
  await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth));
  const reel = new Reel(page, path.join(work, 'sweep'));
  const set = (x, i, route) => page.evaluate(({ x, i, route }) => {
    document.getElementById('view').style.setProperty('--x', `${x}%`);
    for (const el of document.querySelectorAll('.screen')) el.classList.toggle('hidden', Number(el.dataset.i) !== i);
    document.getElementById('route').textContent = route;
    const tags = document.querySelectorAll('.tag');
    tags[0].style.opacity = x < 12 ? '0' : '1';
    tags[1].style.opacity = x > 88 ? '0' : '1';
    for (const el of document.querySelectorAll('.seam, .knob')) el.style.opacity = x <= 0 || x >= 100 ? '0' : '1';
  }, { x, i, route });

  for (const [i, s] of screens.entries()) {
    const route = ` ${s.path}`;
    // The seam enters from the right edge, sweeps to the left, and the after stays on screen.
    await set(100, i, route);
    await reel.shot(i === 0 ? 1100 : 700);
    const steps = 30;
    for (let k = 1; k <= steps; k++) {
      await set(100 - 100 * ease(k / steps), i, route);
      await reel.shot(33);
    }
    await set(0, i, route);
    await reel.shot(1500);
  }
  // A last half-and-half frame of the first screen closes the loop on the comparison itself.
  for (let k = 0; k <= 16; k++) {
    await set(100 - 50 * ease(k / 16), 0, ' /');
    await reel.shot(33);
  }
  reel.hold(1400);
  reel.encode(path.join(args.out, 'before-after.gif'), { width: 960 });
  await page.close();
}

// Opens a report. One of the landing run comes from the server, because its samples load their own
// fonts and a browser refuses those to a page opened as a file.
async function reportPage(browser, file, { width = 1200, height = 750, scheme = 'dark', site = null } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme, reducedMotion: 'reduce' });
  const url = site ? `${site.url}/${path.relative(site.dir, file).split(path.sep).join('/')}` : pathToFileURL(file).href;
  await page.goto(url);
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.waitForTimeout(600);
  return page;
}

// The direction gate: the same screen in three directions, the system sheet, and the choice the
// user made in the run, with the note they wrote.
async function directions(browser, site, run, dirs, findingsFile) {
  const chosen = dirs.find((d) => d.id === run.state.direction.id);
  const decisionFile = path.join(run.dir, 'directions', 'decision.json');
  const note = fs.existsSync(decisionFile) ? JSON.parse(fs.readFileSync(decisionFile, 'utf8')).note || '' : '';
  const page = await reportPage(browser, withoutChoice(findingsFile), { site });
  const reel = new Reel(page, path.join(work, 'directions'));
  const radio = (d) => page.getByRole('radio', { name: new RegExp(`^${d.id.toUpperCase()}\\b`) });
  await page.waitForTimeout(900);
  await reel.showCursor(700, 520);
  await reel.shot(1400);
  for (const d of [...dirs.filter((x) => x.id !== chosen.id && x.id !== 'a'), chosen]) {
    await reel.click(radio(d), { hold: 1700, settle: () => page.waitForTimeout(900) });
  }
  await reel.click(page.getByRole('button', { name: /^Hoja de sistema$|^System sheet$/ }), { hold: 400 });
  await page.waitForTimeout(700);
  await reel.shot(1800);
  await reel.click(page.getByRole('button', { name: /^Pantalla$|^Screen$/ }), { hold: 900, settle: () => page.waitForTimeout(700) });
  await reel.click(page.getByRole('button', { name: new RegExp(chosen.tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).first(), { hold: 600 });
  const dialog = page.getByRole('dialog');
  if (note) await reel.type(dialog.getByRole('textbox').first(), note, { hold: 600 });
  await reel.click(dialog.getByRole('button', { name: /Confirmar elección|Confirm choice/ }), { hold: 400 });
  await page.waitForTimeout(400);
  await reel.shot(2600);
  reel.encode(path.join(args.out, 'directions.gif'), { width: 960 });
  await page.close();
}

// Reading the findings: narrow them from the rail, open one, and enlarge its evidence.
async function findings(browser, site, findingsFile) {
  const page = await reportPage(browser, findingsFile, { site });
  const reel = new Reel(page, path.join(work, 'findings'));
  await reel.showCursor(140, 200);
  await reel.click(page.getByRole('navigation').getByRole('link', { name: /^Hallazgos|^Findings/ }), { hold: 1300 });
  await reel.click(page.getByRole('list', { name: /Gravedad|Severity/ }).getByRole('link', { name: /^(Alta|High)\b/ }), { hold: 1300 });
  await reel.click(page.getByRole('list', { name: /Tipo|Kind/ }).getByRole('link', { name: /^Visual\b/ }), { hold: 1300 });
  const withShot = page.locator('details.f').filter({ has: page.locator('img') }).first();
  await reel.click(withShot.locator('summary'), { hold: 2400, settle: () => imagesLoaded(page) });
  const enlarge = withShot.getByRole('button', { name: /Ampliar captura|Enlarge screenshot/ }).first();
  await reel.click(enlarge, { hold: 2400, settle: () => imagesLoaded(page) });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  await reel.shot(1200);
  reel.encode(path.join(args.out, 'findings.gif'), { width: 960 });
  await page.close();
}

// Waits until every image inside the window has loaded; the reports load their captures lazily.
async function imagesLoaded(page) {
  await page.waitForFunction(() => [...document.images].every((img) => {
    const r = img.getBoundingClientRect();
    const shown = !img.closest('details:not([open])') && (!img.checkVisibility || img.checkVisibility());
    const inView = shown && r.bottom > 0 && r.top < innerHeight && r.width > 0;
    return !inView || (img.complete && img.naturalWidth > 0);
  }), null, { timeout: 15000 });
  await page.waitForTimeout(150);
}

// The final report: drag the seam across a screen, then switch theme and layout.
async function compare(browser, finalFile) {
  const page = await reportPage(browser, finalFile);
  const reel = new Reel(page, path.join(work, 'compare'));
  await reel.showCursor(140, 260);
  await reel.click(page.getByRole('navigation').getByRole('link', { name: /^Antes y después|^Before and after/ }), { hold: 900, settle: () => imagesLoaded(page) });
  const block = page.getByRole('region', { name: 'Dashboard', exact: true });
  const frame = block.getByRole('region', { name: /Capturas de|Shots of/ });
  await frame.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -12));
  await imagesLoaded(page);
  const box = await frame.boundingBox();
  const y = Math.round(box.y + Math.min(box.height, 700 - box.y) / 2);
  const at = (p) => Math.round(box.x + (box.width * p) / 100);
  await reel.moveTo(at(50), y, { steps: 14 });
  reel.hold(300);
  await page.mouse.move(at(50), y);
  await page.mouse.down();
  const drag = async (to, steps) => {
    const from = reel.cursor.x;
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      const x = from + (to - from) * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
      await page.mouse.move(x, y);
      await reel.moveTo(x, y, { steps: 1, ms: 33 });
    }
  };
  await drag(at(6), 22);
  reel.hold(900);
  await drag(at(94), 34);
  reel.hold(900);
  await drag(at(40), 20);
  await page.mouse.up();
  reel.hold(700);
  await reel.click(block.getByRole('button', { name: /^(Oscuro|Dark)$/ }), { hold: 1500, settle: () => imagesLoaded(page) });
  await reel.click(page.getByRole('button', { name: /^(Lado a lado|Side by side)$/ }), { hold: 2600, settle: () => imagesLoaded(page) });
  reel.encode(path.join(args.out, 'compare.gif'), { width: 960 });
  await page.close();
}

const browser = await chromium.launch();
let site = null;
try {
  if (landingRun) {
    const dirs = directionsOf(landingRun);
    const server = await serve(path.dirname(landingRun.dir));
    site = { ...server, dir: path.dirname(landingRun.dir), state: path.basename(landingRun.dir) };
    const needsViews = ['landing', 'gate', 'social'].some(wants);
    const views = needsViews ? await firstViews(browser, site, dirs) : null;
    const findingsFile = ['directions', 'findings'].some(wants) ? buildReport(landingRun, 'findings') : null;
    if (wants('landing')) await landing(browser, landingRun, dirs, views);
    if (wants('pieces')) await pieces(browser, site);
    if (wants('gate')) await gate(browser, landingRun, dirs, views);
    if (wants('directions')) await directions(browser, site, landingRun, dirs, findingsFile);
    if (wants('findings')) await findings(browser, site, findingsFile);
    if (wants('social')) await social(browser, landingRun, dirs, views);
    if (wants('film')) for (const lang of ['es', 'en']) await film(browser, site, landingRun, dirs, lang);
  }
  if (wants('sweep')) await sweep(browser);
  if (wants('compare')) await compare(browser, buildReport(app, 'final'));
} finally {
  await browser.close();
  if (site) await site.close();
  fs.rmSync(work, { recursive: true, force: true });
}
