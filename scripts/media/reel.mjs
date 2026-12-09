// A reel is a list of still frames, each held for its own duration, encoded to a GIF by ffmpeg.
// Frames are taken one by one with page.screenshot, so a recording is deterministic: the same run
// folder and the same template give the same frames on any machine.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const CURSOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="26" viewBox="0 0 22 26"><path d="M2 2v19.5l5.2-4.9 3.5 7.6 3.4-1.5-3.4-7.5H18z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class Reel {
  constructor(page, dir) {
    this.page = page;
    this.dir = dir;
    this.frames = [];
    this.cursor = null;
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
  }

  // Takes one frame and holds it for `ms`.
  async shot(ms = 40) {
    const file = path.join(this.dir, `f${String(this.frames.length).padStart(4, '0')}.png`);
    await this.page.screenshot({ path: file, animations: 'disabled', caret: 'initial' });
    this.frames.push({ file, ms });
  }

  // Holds the last frame longer instead of taking a new identical one.
  hold(ms) {
    if (!this.frames.length) throw new Error('hold() before the first shot()');
    this.frames[this.frames.length - 1].ms += ms;
  }

  // Draws a pointer over the page. It ignores events, so real clicks go through to the page.
  async showCursor(x, y) {
    this.cursor = { x, y };
    await this.page.evaluate(({ svg, x, y }) => {
      let el = document.getElementById('reel-cursor');
      if (!el) {
        el = document.createElement('div');
        el.id = 'reel-cursor';
        el.innerHTML = svg;
        el.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;left:0;top:0;width:22px;height:26px;filter:drop-shadow(0 1px 2px rgb(0 0 0 / .45))';
        const ring = document.createElement('div');
        ring.id = 'reel-ring';
        ring.style.cssText = 'position:fixed;z-index:2147483646;pointer-events:none;border-radius:50%;border:2px solid #84cbdc;opacity:0;box-sizing:border-box';
        document.body.append(ring, el);
      }
      el.style.transform = `translate(${x - 2}px, ${y - 2}px)`;
    }, { svg: CURSOR_SVG, x, y });
  }

  async #placeCursor(x, y) {
    this.cursor = { x, y };
    await this.page.evaluate(({ x, y }) => {
      document.getElementById('reel-cursor').style.transform = `translate(${x - 2}px, ${y - 2}px)`;
    }, { x, y });
  }

  // The cursor glides to a point over `steps` frames.
  async moveTo(x, y, { steps = 12, ms = 33 } = {}) {
    if (!this.cursor) await this.showCursor(x, y);
    const from = { ...this.cursor };
    for (let i = 1; i <= steps; i++) {
      const t = ease(i / steps);
      await this.#placeCursor(from.x + (x - from.x) * t, from.y + (y - from.y) * t);
      await this.shot(ms);
    }
  }

  async center(locator) {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    if (!box) throw new Error(`no box for ${locator}`);
    return { x: Math.round(box.x + Math.min(box.width / 2, 60)), y: Math.round(box.y + box.height / 2) };
  }

  async moveToLocator(locator, options) {
    const { x, y } = await this.center(locator);
    await this.moveTo(x, y, options);
  }

  // Moves to the element, shows a ring where it presses, and clicks it for real. `settle` is awaited
  // after the click and before the frame, for what the click starts loading.
  async click(locator, { hold = 500, steps = 12, settle = null } = {}) {
    await this.moveToLocator(locator, { steps });
    const { x, y } = this.cursor;
    for (const [size, opacity] of [[14, 0.9], [26, 0.7]]) {
      await this.page.evaluate(({ x, y, size, opacity }) => {
        const ring = document.getElementById('reel-ring');
        ring.style.cssText += `;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;opacity:${opacity}`;
      }, { x, y, size, opacity });
      await this.shot(50);
    }
    await locator.click();
    await this.page.evaluate(() => { document.getElementById('reel-ring').style.opacity = '0'; });
    await this.page.waitForTimeout(120);
    if (settle) await settle();
    await this.shot(hold);
  }

  // Types into a field one character per frame.
  async type(locator, text, { ms = 85, hold = 700 } = {}) {
    await locator.focus();
    for (const ch of text) {
      await this.page.keyboard.type(ch);
      await this.page.waitForTimeout(30);
      await this.shot(ms);
    }
    this.hold(hold);
  }

  // Scrolls the window or an element to `top` over `steps` frames. `settle` is the time each step
  // waits before its frame, for a piece that follows the scroll on a spring instead of at once.
  async scrollTo(top, { steps = 16, ms = 33, selector = null, settle = 0 } = {}) {
    const from = await this.page.evaluate((sel) => (sel ? document.querySelector(sel).scrollTop : window.scrollY), selector);
    for (let i = 1; i <= steps; i++) {
      const y = from + (top - from) * ease(i / steps);
      await this.page.evaluate(({ sel, y }) => {
        const el = sel ? document.querySelector(sel) : document.scrollingElement;
        el.style.scrollBehavior = 'auto';
        el.scrollTop = y;
      }, { sel: selector, y });
      if (settle) await this.page.waitForTimeout(settle);
      await this.shot(ms);
    }
  }

  #list() {
    const list = path.join(this.dir, 'frames.txt');
    const lines = [];
    for (const f of this.frames) lines.push(`file '${f.file.replace(/\\/g, '/')}'`, `duration ${(f.ms / 1000).toFixed(3)}`);
    lines.push(`file '${this.frames.at(-1).file.replace(/\\/g, '/')}'`);
    fs.writeFileSync(list, lines.join('\n'));
    return list;
  }

  #run(args, out) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const run = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args, out], { stdio: 'inherit' });
    if (run.error) throw new Error(`ffmpeg could not start: ${run.error.message}. Install ffmpeg and put it on PATH.`);
    if (run.status !== 0) throw new Error(`ffmpeg exited with ${run.status} for ${out}`);
    const total = this.frames.reduce((s, f) => s + f.ms, 0);
    const kb = Math.round(fs.statSync(out).size / 1024);
    console.log(`${path.basename(out)}: ${this.frames.length} frames, ${(total / 1000).toFixed(1)} s, ${kb} KB`);
  }

  // Adds the frames of another reel after this one's, to cut several recordings into one film.
  append(other) {
    this.frames.push(...other.frames);
  }

  // Writes an MP4 (H.264, 30 frames a second) that the players of social networks accept.
  encodeVideo(out, { fps = 30 } = {}) {
    const filter = `fps=${fps},scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=lanczos,format=yuv420p`;
    this.#run(['-f', 'concat', '-safe', '0', '-i', this.#list(), '-vf', filter, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
      '-movflags', '+faststart', '-an'], out);
  }

  // Writes the GIF. Two passes in one filter graph: one palette for the whole reel, then dithering
  // that only redraws the rectangle that changed between frames, which keeps still frames cheap.
  encode(out, { width = null, colors = 200 } = {}) {
    const scale = width ? `scale=${width}:-1:flags=lanczos,` : '';
    const graph = `[0:v]${scale}split[a][b];[a]palettegen=max_colors=${colors}:stats_mode=full:reserve_transparent=0[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`;
    this.#run(['-f', 'concat', '-safe', '0', '-i', this.#list(), '-filter_complex', graph, '-fps_mode', 'vfr', '-loop', '0'], out);
  }
}
