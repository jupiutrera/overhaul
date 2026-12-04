#!/usr/bin/env node
// Finds openly licensed photographs for a landing and saves the chosen ones with their credit, so a
// designer can show real imagery in a sample without hotlinking and without a license nobody recorded.
//
//   node image.mjs search --query "potter hands on wheel" --out .overhaul/directions/a/img --shape wide
//   node image.mjs get --id <id> --out .overhaul/directions/a/img --name hero
//
// The source is Openverse (api.openverse.org), which needs no key. Only licenses that allow commercial
// use and modification are asked for and accepted: CC0, the Public Domain Mark and CC BY.
//
// Every command prints one JSON object with "available". When the source cannot be reached (no
// network, a timeout, the daily limit), "available" is false and "reason" says why: the caller
// leaves a slot with a brief instead of failing.
//   search  { available, candidates: [{ n, id, thumb, title, author, license, source, width, height }] }
//           Saves a thumbnail of each candidate in <out>/candidates/. `width` and `height` are what the
//           source declares for its largest file; the file `get` saves may be smaller.
//   get     { available, file, width, height, bytes, license, author, credit }
//           Saves the photo as <out>/<name>.<ext> and adds its entry to <out>/credits.json. `width`
//           and `height` are measured from the saved file, or null when its format is not read here.
//           Most sources hand out a file about 1000 px wide whatever they declare; the entry keeps
//           the page of the photo, where its owner can download the full size.
//
// --shape is wide, tall or square. --count is how many candidates to return (default 6, at most 12).
// --width caps the width of a photo from Wikimedia Commons, the one source that resizes on request
// (default 1920). Commons renders 500, 960, 1280, 1920 and 3840 px; the cap is rounded down to one.
// The query describes the subject of the photo. It travels to an outside service, so it never
// carries the name of the product, the company or a person.
// OVERHAUL_IMAGE_API replaces the address of the API, for tests.
// Exit codes: 0 answered, including "available": false; 2 the arguments are wrong.

import fs from 'node:fs';
import path from 'node:path';
import { fail, parseArgs, writeJson } from './lib.mjs';

const API = (process.env.OVERHAUL_IMAGE_API || 'https://api.openverse.org/v1').replace(/\/+$/, '');
// Commercial use and modification allowed. A cropped or tinted photo is a modification, so the
// no-derivatives licenses are out; share-alike is out so the page's own license is never in question.
const LICENSES = ['cc0', 'pdm', 'by'];
const SHAPES = ['wide', 'tall', 'square'];
const COMMANDS = ['search', 'get'];
const DEFAULT_TIMEOUT_S = 30;
const MAX_COUNT = 12;
const THUMB_WIDTH = 500;
const COMMONS_WIDTHS = [500, 960, 1280, 1920, 3840];
// A photo for a page, not an archive scan: larger files are refused before they reach the repository.
const MAX_BYTES = 3 * 1024 * 1024;
const COMMONS_FILE = /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/([0-9a-f]\/[0-9a-f]{2})\/([^/?#]+)$/;
const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/avif': '.avif' };
const SAFE_NAME = /^[a-z0-9][a-z0-9-]*$/;
const SAFE_ID = /^[0-9a-f-]{8,64}$/i;

const [command, ...rest] = process.argv.slice(2);
if (!COMMANDS.includes(command)) fail(`the first argument must be one of: ${COMMANDS.join(', ')}`);
const args = parseArgs(rest, {
  query: {},
  id: {},
  out: {},
  name: {},
  shape: {},
  count: { type: 'number', default: 6 },
  width: { type: 'number', default: 1920 },
  timeout: { type: 'number', default: DEFAULT_TIMEOUT_S },
});

const slashes = (file) => file.split(path.sep).join('/');

function print(result) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`, () => process.exit(0));
}

function unavailable(reason) {
  print({ available: false, reason });
}

function reasonOf(error) {
  if (error.name === 'TimeoutError' || error.name === 'AbortError') return `no answer from the image source after ${args.timeout} s`;
  if (error.message !== 'fetch failed') return error.message;
  const cause = error.cause?.code || error.cause?.errors?.[0]?.code || error.cause?.message;
  return `cannot reach the image source${cause ? ` (${cause})` : ''}`;
}

async function request(url, accept) {
  const response = await fetch(url, { headers: { accept }, signal: AbortSignal.timeout(args.timeout * 1000) });
  if (response.status === 429) throw new Error('the image source refused the request: its limit for today or this minute is used up');
  if (!response.ok) throw new Error(`the image source answered ${response.status} for ${new URL(url).pathname}`);
  return response;
}

async function download(url) {
  // The thumbnail endpoint answers 406 to "image/*" for some sources.
  const response = await request(url, '*/*');
  const type = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const bytes = Buffer.from(await response.arrayBuffer());
  return { type, bytes };
}

/**
 * The address of a Commons original rendered no wider than `width`, or null when it is not one.
 * Commons renders a fixed set of widths and answers 400 to any other.
 */
function commonsAt(url, width) {
  const commons = COMMONS_FILE.exec(url || '');
  if (!commons || !/\.(jpe?g|png)$/i.test(commons[3])) return null;
  const step = COMMONS_WIDTHS.findLast((w) => w <= width) || COMMONS_WIDTHS[0];
  return `${commons[1]}/thumb/${commons[2]}/${commons[3]}/${step}px-${commons[3]}`;
}

/** Width and height read from the file itself, for JPEG, PNG and WebP. Null for anything else. */
function measure(bytes) {
  if (bytes.length > 24 && bytes.readUInt32BE(0) === 0x89504e47) {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (bytes.length > 30 && bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') {
    const kind = bytes.toString('latin1', 12, 16);
    if (kind === 'VP8X') return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
    if (kind === 'VP8 ') return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') {
      const bits = bytes.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    return null;
  }
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let at = 2;
    while (at + 9 < bytes.length) {
      if (bytes[at] !== 0xff) return null;
      const marker = bytes[at + 1];
      // A start-of-frame segment carries the size; C4, C8 and CC share the range and are not frames.
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { width: bytes.readUInt16BE(at + 7), height: bytes.readUInt16BE(at + 5) };
      }
      at += 2 + bytes.readUInt16BE(at + 2);
    }
  }
  return null;
}

/** Titles and author names arrive with markup from some sources. */
const plain = (text) => String(text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const licenseName = (item) => {
  if (item.license === 'cc0') return 'CC0 1.0';
  if (item.license === 'pdm') return 'Public Domain Mark 1.0';
  return `CC ${String(item.license).toUpperCase()} ${item.license_version || ''}`.trim();
};

async function search() {
  if (!args.query) fail('search needs --query "<the subject of the photo>"');
  if (!args.out) fail('search needs --out <folder>');
  if (args.shape && !SHAPES.includes(args.shape)) fail(`--shape must be one of: ${SHAPES.join(', ')}`);
  if (!Number.isInteger(args.count) || args.count < 1 || args.count > MAX_COUNT) fail(`--count must be a whole number from 1 to ${MAX_COUNT}`);

  const ask = async (size) => {
    const url = new URL(`${API}/images/`);
    url.searchParams.set('q', args.query);
    url.searchParams.set('license', LICENSES.join(','));
    url.searchParams.set('mature', 'false');
    url.searchParams.set('page_size', String(args.count));
    if (size) url.searchParams.set('size', size);
    if (args.shape) url.searchParams.set('aspect_ratio', args.shape);
    const found = await (await request(url, 'application/json')).json();
    return (found.results || []).filter((item) => LICENSES.includes(item.license));
  };

  // Large photos first. A narrow subject has few of them, so the rest of the list is filled with
  // whatever size there is.
  let items;
  try {
    items = await ask('large');
    if (items.length < args.count) {
      const seen = new Set(items.map((item) => item.id));
      items.push(...(await ask(null)).filter((item) => !seen.has(item.id)));
    }
  } catch (error) {
    return unavailable(reasonOf(error));
  }
  items = items.slice(0, args.count);

  const dir = path.join(args.out, 'candidates');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const candidates = [];
  for (const [index, item] of items.entries()) {
    let thumb = null;
    try {
      // The source cannot make thumbnails of Commons files, so those are asked from Commons itself.
      const { type, bytes } = await download(item.thumbnail).catch(() => download(commonsAt(item.url, THUMB_WIDTH) || item.url));
      if (!EXTENSIONS[type]) continue;
      thumb = path.join(dir, `${index + 1}${EXTENSIONS[type]}`);
      fs.writeFileSync(thumb, bytes);
    } catch {
      // A candidate nobody can look at cannot be chosen; leave it out.
      continue;
    }
    candidates.push({
      n: index + 1,
      id: item.id,
      thumb: slashes(thumb),
      title: plain(item.title),
      author: plain(item.creator),
      license: licenseName(item),
      source: item.source || item.provider || '',
      width: item.width || null,
      height: item.height || null,
    });
  }
  return print({ available: true, candidates });
}

async function get() {
  if (!args.id || !SAFE_ID.test(args.id)) fail('get needs --id <the id of a candidate>');
  if (!args.out) fail('get needs --out <folder>');
  if (!args.name || !SAFE_NAME.test(args.name)) fail('get needs --name in lowercase letters, digits and hyphens, for example "hero"');
  if (!Number.isInteger(args.width) || args.width < 320) fail('--width must be a whole number of pixels, 320 or more');

  let item;
  let file;
  try {
    item = await (await request(`${API}/images/${args.id}/`, 'application/json')).json();
    if (!LICENSES.includes(item.license)) fail(`photo ${args.id} is under "${item.license}", which is not one of: ${LICENSES.join(', ')}`);
    // Commons keeps originals of many megabytes and renders any width on request.
    file = await download((item.width > args.width && commonsAt(item.url, args.width)) || item.url);
  } catch (error) {
    return unavailable(reasonOf(error));
  }
  const extension = EXTENSIONS[file.type];
  if (!extension) return unavailable(`the photo came as "${file.type || 'an unknown type'}"; choose another candidate`);
  if (file.bytes.length > MAX_BYTES) return unavailable(`the photo is ${Math.round(file.bytes.length / 1048576)} MB; choose another candidate`);

  fs.mkdirSync(args.out, { recursive: true });
  const name = `${args.name}${extension}`;
  // A second choice for the same place replaces the first, whatever format that one came in.
  for (const other of Object.values(EXTENSIONS)) fs.rmSync(path.join(args.out, `${args.name}${other}`), { force: true });
  fs.writeFileSync(path.join(args.out, name), file.bytes);

  const license = licenseName(item);
  const size = measure(file.bytes);
  const entry = {
    file: name,
    width: size?.width ?? null,
    height: size?.height ?? null,
    title: plain(item.title),
    author: plain(item.creator),
    license,
    licenseUrl: item.license_url || '',
    source: item.source || item.provider || '',
    url: item.foreign_landing_url || item.url,
  };
  const creditsFile = path.join(args.out, 'credits.json');
  let credits = [];
  try {
    credits = JSON.parse(fs.readFileSync(creditsFile, 'utf8'));
  } catch {
    // the first photo of this folder
  }
  if (!Array.isArray(credits)) credits = [];
  credits = credits.filter((credit) => path.parse(credit.file || '').name !== args.name);
  credits.push(entry);
  writeJson(creditsFile, credits);

  return print({
    available: true,
    file: slashes(path.join(args.out, name)),
    width: size?.width ?? null,
    height: size?.height ?? null,
    bytes: file.bytes.length,
    license,
    author: entry.author,
    // CC BY asks for the author to be named; CC0 and the public domain do not.
    credit: item.license === 'by' ? 'required' : 'not required',
  });
}

if (command === 'search') search();
else get();
