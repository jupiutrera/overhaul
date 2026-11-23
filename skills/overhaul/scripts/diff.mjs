#!/usr/bin/env node
// Compares two capture folders shot by shot and reports how many pixels changed.
//
//   node diff.mjs --a .overhaul/shots/baseline --b .overhaul/shots/refactor --out .overhaul/diff/refactor
//
// Writes <out>/diff.json and, with --images, one <out>/<key>.png per changed shot
// (changed pixels in magenta over a faded copy of B).
// Exit codes: 0 compared, 1 a shot exceeded --fail-over or is missing on one side, 2 cannot run at all.

import fs from 'node:fs';
import path from 'node:path';
import { fail, launch, loadPlaywright, parseArgs, readJson, writeJson } from './lib.mjs';

const args = parseArgs(process.argv.slice(2), {
  a: { required: true },
  b: { required: true },
  out: { required: true },
  // A channel must differ by more than 16/255 to count. That absorbs font anti-aliasing noise
  // between runs while still catching any deliberate color, size or position change.
  tolerance: { type: 'number', default: 16 },
  'fail-over': { type: 'number' },
  images: { type: 'boolean', default: false },
  // Compare only shots present on both sides: for checking a few routes against a full baseline.
  common: { type: 'boolean', default: false },
  project: { default: process.cwd() },
});

const indexA = readJson(path.join(args.a, 'index.json'), 'capture index A');
const indexB = readJson(path.join(args.b, 'index.json'), 'capture index B');
const byKeyA = new Map(indexA.shots.filter((s) => s.ok).map((s) => [s.key, s]));
const byKeyB = new Map(indexB.shots.filter((s) => s.ok).map((s) => [s.key, s]));
const keys = [...new Set([...byKeyA.keys(), ...byKeyB.keys()])]
  .filter((key) => !args.common || (byKeyA.has(key) && byKeyB.has(key)))
  .sort();
if (keys.length === 0) fail(args.common ? 'the two folders have no shot in common' : 'neither folder contains a successful shot');

const playwright = loadPlaywright(args.project);
const browser = await launch(playwright);
const page = await browser.newPage();

function compareInPage({ a, b, tolerance, wantImage }) {
  const load = (src) =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('cannot decode image'));
      image.src = src;
    });
  return Promise.all([load(a), load(b)]).then(([imageA, imageB]) => {
    const width = Math.max(imageA.width, imageB.width);
    const height = Math.max(imageA.height, imageB.height);
    const pixels = (image) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(image, 0, 0);
      return { canvas, context, data: context.getImageData(0, 0, width, height) };
    };
    const A = pixels(imageA);
    const B = pixels(imageB);
    const out = wantImage ? B.context.createImageData(width, height) : null;
    let changed = 0;
    for (let i = 0; i < A.data.data.length; i += 4) {
      const differs =
        Math.abs(A.data.data[i] - B.data.data[i]) > tolerance ||
        Math.abs(A.data.data[i + 1] - B.data.data[i + 1]) > tolerance ||
        Math.abs(A.data.data[i + 2] - B.data.data[i + 2]) > tolerance ||
        Math.abs(A.data.data[i + 3] - B.data.data[i + 3]) > tolerance;
      if (differs) changed++;
      if (out) {
        if (differs) {
          out.data[i] = 255; out.data[i + 1] = 0; out.data[i + 2] = 170; out.data[i + 3] = 255;
        } else {
          // Fade unchanged pixels toward white so the changed ones stand out.
          out.data[i] = 255 - (255 - B.data.data[i]) * 0.25;
          out.data[i + 1] = 255 - (255 - B.data.data[i + 1]) * 0.25;
          out.data[i + 2] = 255 - (255 - B.data.data[i + 2]) * 0.25;
          out.data[i + 3] = 255;
        }
      }
    }
    let image = null;
    if (out && changed > 0) {
      B.context.putImageData(out, 0, 0);
      image = B.canvas.toDataURL('image/png');
    }
    return {
      changedPixels: changed,
      totalPixels: width * height,
      sizeA: [imageA.width, imageA.height],
      sizeB: [imageB.width, imageB.height],
      image,
    };
  });
}

const dataUrl = (file) => `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`;
const results = [];

for (const key of keys) {
  const shotA = byKeyA.get(key);
  const shotB = byKeyB.get(key);
  if (!shotA || !shotB) {
    results.push({ key, missingIn: shotA ? 'b' : 'a' });
    continue;
  }
  const outcome = await page.evaluate(compareInPage, {
    a: dataUrl(path.join(args.a, shotA.file)),
    b: dataUrl(path.join(args.b, shotB.file)),
    tolerance: args.tolerance,
    wantImage: args.images,
  });
  const result = {
    key,
    ratio: outcome.changedPixels / outcome.totalPixels,
    changedPixels: outcome.changedPixels,
    sizeA: outcome.sizeA,
    sizeB: outcome.sizeB,
    sizeChanged: outcome.sizeA[0] !== outcome.sizeB[0] || outcome.sizeA[1] !== outcome.sizeB[1],
  };
  if (outcome.image) {
    const file = path.join(args.out, `${key}.png`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(outcome.image.split(',')[1], 'base64'));
    result.diffImage = `${key}.png`;
  }
  results.push(result);
}
await browser.close();

const compared = results.filter((r) => !r.missingIn);
const changed = compared.filter((r) => r.changedPixels > 0);
const summary = {
  compared: compared.length,
  identical: compared.length - changed.length,
  changed: changed.length,
  missing: results.length - compared.length,
  maxRatio: compared.reduce((max, r) => Math.max(max, r.ratio), 0),
};
writeJson(path.join(args.out, 'diff.json'), { a: args.a, b: args.b, tolerance: args.tolerance, summary, results });

for (const r of results) {
  if (r.missingIn) console.log(`MISSING in ${r.missingIn.toUpperCase()}  ${r.key}`);
  else if (r.changedPixels > 0) console.log(`${(r.ratio * 100).toFixed(3).padStart(8)}%  ${r.key}${r.sizeChanged ? '  (size changed)' : ''}`);
}
console.log(`${summary.identical} identical, ${summary.changed} changed, ${summary.missing} missing`);

const limit = args['fail-over'];
const over = limit !== undefined && (summary.missing > 0 || compared.some((r) => r.ratio > limit));
process.exit(over ? 1 : 0);
