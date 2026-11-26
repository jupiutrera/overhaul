// Shared helpers for the overhaul scripts (capture, probe, diff).
// Requires Node 18+ and Playwright installed in the audited project.

import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function fail(message, code = 2) {
  console.error(`overhaul: ${message}`);
  process.exit(code);
}

/** Parses `--name value` and `--flag` pairs. Unknown names are rejected so typos do not pass silently. */
export function parseArgs(argv, spec) {
  const out = {};
  for (const [name, def] of Object.entries(spec)) out[name] = def.default;
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) fail(`unexpected argument "${token}"`);
    const name = token.slice(2);
    const def = spec[name];
    if (!def) fail(`unknown option --${name}. Valid options: ${Object.keys(spec).map((n) => `--${n}`).join(', ')}`);
    if (def.type === 'boolean') {
      out[name] = true;
    } else {
      const value = argv[++i];
      if (value === undefined) fail(`option --${name} needs a value`);
      out[name] = def.type === 'number' ? Number(value) : value;
      if (def.type === 'number' && Number.isNaN(out[name])) fail(`option --${name} needs a number, got "${value}"`);
    }
  }
  for (const [name, def] of Object.entries(spec)) {
    if (def.required && (out[name] === undefined || out[name] === null)) fail(`missing required option --${name}`);
  }
  return out;
}

export function readJson(file, what) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    fail(`cannot read ${what} at ${file}`);
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    fail(`${what} at ${file} is not valid JSON: ${error.message}`);
  }
}

export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

/** Loads Playwright from the audited project's node_modules, wherever this script itself lives. */
export function loadPlaywright(projectDir) {
  const require = createRequire(path.join(path.resolve(projectDir), 'package.json'));
  for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
    try {
      const mod = require(name);
      if (mod && mod.chromium) return mod;
    } catch {
      // try the next package name
    }
  }
  fail(
    `Playwright is not installed in ${path.resolve(projectDir)}. ` +
      'Install it with: npm i -D @playwright/test && npx playwright install chromium',
  );
}

export async function launch(playwright) {
  try {
    return await playwright.chromium.launch({ headless: true });
  } catch (error) {
    fail(`cannot launch Chromium (${String(error.message).split('\n')[0]}). Run: npx playwright install chromium`);
  }
}

/**
 * Accepts an http(s) or file URL, or a local folder. A folder becomes a file URL, so static pages
 * such as the direction samples can be captured without a server.
 */
export function resolveBase(base) {
  if (/^(https?|file):/i.test(base)) return base;
  const dir = path.resolve(base);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    fail(`"${base}" is neither a URL nor an existing folder`);
  }
  return `${pathToFileURL(dir).href}/`;
}

/** Accepts a full http(s) or file URL, or the path of a local HTML file. */
export function resolveTarget(target) {
  if (/^(https?|file):/i.test(target)) return target;
  const file = path.resolve(target);
  if (fs.existsSync(file) && fs.statSync(file).isFile()) return pathToFileURL(file).href;
  fail(
    `"${target}" is neither a full URL nor an existing file. Pass the whole address, for example ` +
      'http://localhost:5173/projects. A bare "/projects" is rewritten by Git Bash on Windows.',
  );
}

export async function assertReachable(baseUrl) {
  if (baseUrl.startsWith('file:')) return;
  try {
    // 8 s covers a cold dev-server compile of the first request.
    await fetch(baseUrl, { signal: AbortSignal.timeout(8000) });
  } catch {
    fail(`nothing answers at ${baseUrl}. Start the app's dev server first, then run this again.`);
  }
}

/** Jumps animations and transitions to their end state so screenshots are stable between runs. */
export const FREEZE_CSS = `
*, *::before, *::after {
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  transition-duration: 0s !important;
  transition-delay: 0s !important;
  scroll-behavior: auto !important;
  caret-color: transparent !important;
}`;

/** Waits for the page to stop loading. Network idle is best effort: apps with polling never reach it. */
export async function settle(page, { waitFor, delayMs = 250, freeze = true } = {}) {
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  if (waitFor) await page.waitForSelector(waitFor, { state: 'visible', timeout: 10000 });
  await page.evaluate(() => (document.fonts ? document.fonts.ready : null)).catch(() => {});
  if (freeze) {
    await page.addStyleTag({ content: FREEZE_CSS }).catch(() => {});
    // The style above only affects animations that start from now on. One already running (a color
    // transition started when the data arrived) keeps its own duration and would be caught mid-way on
    // some runs, so jump each to its end. An endless one cannot finish: rewind and pause it instead.
    await page
      .evaluate(() => {
        for (const animation of document.getAnimations()) {
          try {
            animation.finish();
          } catch {
            animation.currentTime = 0;
            animation.pause();
          }
        }
      })
      .catch(() => {});
  }
  await page.waitForTimeout(delayMs);
}

const DEFAULT_PROPS = [
  'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'color', 'background-color',
  'padding', 'margin', 'border', 'border-radius', 'box-shadow', 'outline', 'height', 'min-height',
  'cursor', 'transition', 'z-index', 'opacity',
];

// 20 elements keeps a measurement readable; a selector matching more is too broad to be useful.
const MEASURE_LIMIT = 20;

/**
 * WCAG contrast of each matched element, computed in the page from resolved colors.
 * against "background": the element's text color against the first opaque background behind it (for text).
 * against "surroundings": the element's border, or its own background when it has no border, against the
 * background behind it (for control boundaries, switch tracks and standalone icons).
 */
export function contrastInPage(elements, { limit, against }) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  // Drawing the color and reading the pixel back resolves any CSS color syntax, including oklch().
  const rgba = (color) => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = 'rgba(0, 0, 0, 0)';
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const over = (top, bottom) => {
    const a = top[3];
    return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1);
  };
  const luminance = ([r, g, b]) => {
    const channel = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };
  const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
  };
  // The background behind an element: its ancestors' backgrounds composited until one is opaque.
  const backgroundBehind = (el) => {
    const layers = [];
    for (let node = el; node; node = node.parentElement) {
      const color = rgba(getComputedStyle(node).backgroundColor);
      if (color[3] > 0) layers.push(color);
      if (color[3] >= 1) break;
    }
    const canvasColor = getComputedStyle(document.documentElement).colorScheme.includes('dark') && matchMedia('(prefers-color-scheme: dark)').matches ? [0, 0, 0, 1] : [255, 255, 255, 1];
    return layers.reduceRight((below, layer) => over(layer, below), canvasColor);
  };
  return elements.slice(0, limit).map((el) => {
    const style = getComputedStyle(el);
    const text = (el.innerText || el.value || el.getAttribute('aria-label') || el.getAttribute('placeholder') || '').trim().slice(0, 60);
    if (against === 'surroundings') {
      const outside = backgroundBehind(el.parentElement || el);
      const border = rgba(style.borderTopColor);
      const hasBorder = parseFloat(style.borderTopWidth) > 0 && border[3] > 0;
      const edge = over(hasBorder ? border : rgba(style.backgroundColor), outside);
      return { text, ratio: ratio(edge, outside), edge: hasBorder ? 'border' : 'fill' };
    }
    const background = backgroundBehind(el);
    return { text, ratio: ratio(over(rgba(style.color), background), background), fontSize: style.fontSize, fontWeight: style.fontWeight };
  });
}

export function snapshotInPage() {
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
  };
  const all = (selector) => [...document.querySelectorAll(selector)].filter(visible);
  const describe = (el) =>
    el && el !== document.body
      ? {
          tag: el.tagName.toLowerCase(),
          id: el.id || null,
          role: el.getAttribute('role'),
          name: (el.getAttribute('aria-label') || el.innerText || el.getAttribute('name') || el.getAttribute('placeholder') || '')
            .trim()
            .slice(0, 60),
        }
      : null;
  const active = document.activeElement;
  const dialogSelector = '[role="dialog"], [role="alertdialog"], dialog[open], [aria-modal="true"]';
  // A modal built from plain divs has no dialog role, so also count fixed layers that cover most of
  // the viewport. Without this, an unlabelled modal would read as "nothing is open".
  const backdrops = all('body *').filter((el) => {
    if (getComputedStyle(el).position !== 'fixed') return false;
    const r = el.getBoundingClientRect();
    return r.width >= window.innerWidth * 0.8 && r.height >= window.innerHeight * 0.8;
  }).length;
  return {
    url: location.href,
    title: document.title,
    focus: describe(active),
    focusInsideDialog: Boolean(active && active.closest(dialogSelector)),
    dialogs: all(dialogSelector).length,
    backdrops,
    menus: all('[role="menu"], [role="listbox"]').length,
    tooltips: all('[role="tooltip"]').map((el) => el.innerText.trim().slice(0, 120)),
    liveMessages: all('[role="alert"], [role="status"]').map((el) => el.innerText.trim().slice(0, 160)),
    scrollY: Math.round(window.scrollY),
    documentHeight: document.documentElement.scrollHeight,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
  };
}

/**
 * Runs a list of steps against a page. Returns { steps, records }.
 * A failing step stops the run unless the step has "optional": true.
 * See reference/probe.md for the step vocabulary.
 */
export async function runSteps(page, steps = [], { baseUrl = '', shotDir = '.', shotTag = '' } = {}) {
  const log = [];
  const records = [];
  // With a tag, "screen.png" is written as "screen.<tag>.png": probe.mjs passes the viewport id when it runs several.
  const tagged = (name) => (shotTag ? name.replace(/(\.[a-z0-9]+)?$/i, (ext) => `.${shotTag}${ext || '.png'}`) : name);
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const entry = { index: i, step, ok: true };
    try {
      if ('goto' in step) await page.goto(new URL(step.goto, baseUrl || page.url()).href, { waitUntil: 'load' });
      else if ('click' in step) await page.click(step.click, { timeout: 5000 });
      else if ('clickAt' in step) await page.mouse.click(step.clickAt[0], step.clickAt[1]);
      else if ('hover' in step) await page.hover(step.hover, { timeout: 5000 });
      else if ('focus' in step) await page.focus(step.focus, { timeout: 5000 });
      else if ('fill' in step) await page.fill(step.fill[0], step.fill[1], { timeout: 5000 });
      else if ('type' in step) await page.keyboard.type(step.type);
      else if ('press' in step) await page.keyboard.press(step.press);
      else if ('select' in step) await page.selectOption(step.select[0], step.select[1], { timeout: 5000 });
      else if ('check' in step) await page.check(step.check, { timeout: 5000 });
      else if ('uncheck' in step) await page.uncheck(step.uncheck, { timeout: 5000 });
      else if ('wait' in step) await page.waitForTimeout(step.wait);
      else if ('waitFor' in step) await page.waitForSelector(step.waitFor, { state: 'visible', timeout: 10000 });
      else if ('waitForGone' in step) await page.waitForSelector(step.waitForGone, { state: 'hidden', timeout: 10000 });
      else if ('scroll' in step) await page.evaluate((y) => window.scrollTo(0, y), step.scroll);
      else if ('scrollTo' in step) await page.locator(step.scrollTo).first().scrollIntoViewIfNeeded({ timeout: 5000 });
      else if ('back' in step) await page.goBack({ waitUntil: 'load' });
      else if ('reload' in step) await page.reload({ waitUntil: 'load' });
      else if ('viewport' in step) await page.setViewportSize({ width: step.viewport[0], height: step.viewport[1] });
      else if ('emulate' in step) await page.emulateMedia(step.emulate);
      else if ('offline' in step) await page.context().setOffline(Boolean(step.offline));
      else if ('failRequests' in step) {
        // Requests whose URL matches the glob fail with the given status, or are aborted when none is given.
        const status = step.status;
        await page.route(step.failRequests, (route) => (status ? route.fulfill({ status, body: '' }) : route.abort()));
      } else if ('frames' in step) {
        // A burst of viewport screenshots, to see an animation that a single shot would miss.
        const every = step.every || 80;
        const name = step.as || 'frame';
        for (let n = 1; n <= step.frames; n++) {
          const file = path.resolve(shotDir, tagged(`${name}-${String(n).padStart(2, '0')}.png`));
          fs.mkdirSync(path.dirname(file), { recursive: true });
          await page.screenshot({ path: file });
          records.push({ index: i, kind: 'shot', file });
          await page.waitForTimeout(every);
        }
      } else if ('contrast' in step) {
        const value = await page.locator(step.contrast).evaluateAll(contrastInPage, { limit: MEASURE_LIMIT, against: step.against || 'background' });
        records.push({ index: i, kind: 'contrast', name: step.as || step.contrast, value });
      }
      else if ('shot' in step) {
        const file = path.resolve(shotDir, tagged(step.shot));
        fs.mkdirSync(path.dirname(file), { recursive: true });
        await page.screenshot({ path: file, fullPage: Boolean(step.fullPage) });
        records.push({ index: i, kind: 'shot', file });
      } else if ('state' in step) {
        records.push({ index: i, kind: 'state', name: step.state, value: await page.evaluate(snapshotInPage) });
      } else if ('measure' in step) {
        const props = step.props || DEFAULT_PROPS;
        const value = await page.locator(step.measure).evaluateAll(
          (elements, { props, limit }) =>
            elements.slice(0, limit).map((el) => {
              const r = el.getBoundingClientRect();
              const s = getComputedStyle(el);
              const styles = {};
              for (const p of props) styles[p] = s.getPropertyValue(p);
              const round = (n) => Math.round(n * 10) / 10;
              return {
                text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 60),
                box: { x: round(r.x), y: round(r.y), width: round(r.width), height: round(r.height) },
                styles,
              };
            }),
          { props, limit: MEASURE_LIMIT },
        );
        records.push({ index: i, kind: 'measure', name: step.as || step.measure, value });
      } else if ('eval' in step) {
        records.push({ index: i, kind: 'eval', name: step.as || 'eval', value: await page.evaluate(step.eval) });
      } else {
        throw new Error(`unknown step: ${JSON.stringify(step)}`);
      }
    } catch (error) {
      entry.ok = false;
      entry.error = String(error.message).split('\n')[0];
    }
    log.push(entry);
    if (!entry.ok && !step.optional) break;
  }
  return { steps: log, records };
}

/** Collects console errors, uncaught exceptions and failed requests for a page. */
export function watchPage(page) {
  const seen = { consoleErrors: [], pageErrors: [], failedRequests: [] };
  page.on('console', (message) => {
    if (message.type() === 'error') seen.consoleErrors.push(message.text().slice(0, 300));
  });
  page.on('pageerror', (error) => seen.pageErrors.push(String(error.message).slice(0, 300)));
  page.on('response', (response) => {
    if (response.status() >= 400) seen.failedRequests.push(`${response.status()} ${response.url().slice(0, 200)}`);
  });
  return seen;
}

export const VIEWPORTS = {
  desktop: { id: 'desktop', width: 1440, height: 900 },
  mobile: { id: 'mobile', width: 390, height: 844, mobile: true },
};

/**
 * Scrolls through the page one viewport at a time and back to the top. A full-page screenshot does not
 * scroll, so content that appears on scroll (lazy images, sections revealed by an IntersectionObserver)
 * would otherwise be captured blank.
 */
export async function revealWholePage(page) {
  await page
    .evaluate(async () => {
      const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
      // 200 steps covers a page 160 viewports tall; a page that keeps growing (infinite scroll) stops there.
      for (let i = 0; i < 200 && window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 1; i++) {
        window.scrollBy(0, step);
        await pause(60);
      }
      window.scrollTo(0, 0);
      await pause(60);
    })
    .catch(() => {});
}

/** Installed before the page loads: accumulates layout shift and the last largest-contentful-paint entry. */
export const PERF_INIT = `
  window.__overhaulPerf = { cls: 0, lcp: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__overhaulPerf.cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      if (entries.length) window.__overhaulPerf.lcp = entries[entries.length - 1].startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (error) {}
`;

/** Reads what PERF_INIT collected and the font faces in use. Bytes are counted from the network in capture.mjs. */
export function perfInPage() {
  const perf = window.__overhaulPerf || { cls: 0, lcp: 0 };
  const fonts = document.fonts ? [...document.fonts].filter((face) => face.status === 'loaded').map((face) => `${face.family.replace(/["\']/g, '')} ${face.weight}`) : [];
  return { cls: Math.round(perf.cls * 1000) / 1000, lcpMs: Math.round(perf.lcp), fonts: [...new Set(fonts)].sort() };
}

export function contextOptions(viewport, theme = {}, storageState, { javaScript = true } = {}) {
  const options = {
    javaScriptEnabled: javaScript,
    viewport: { width: viewport.width, height: viewport.height },
    // Scale factor 1 keeps files small and makes pixel comparisons independent of the host display.
    deviceScaleFactor: 1,
    colorScheme: theme.colorScheme || 'light',
    isMobile: Boolean(viewport.mobile),
    hasTouch: Boolean(viewport.mobile),
  };
  if (storageState && fs.existsSync(storageState)) options.storageState = storageState;
  return options;
}
