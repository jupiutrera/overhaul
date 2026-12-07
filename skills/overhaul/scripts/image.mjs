#!/usr/bin/env node
// Finds openly licensed images for a landing and saves the chosen ones with their credit, so a
// designer can show real imagery in a sample without hotlinking and without a license nobody recorded.
//
//   node image.mjs search --query "potter hands on wheel" --out .overhaul/directions/a/img --shape wide
//   node image.mjs search --source commons --query "botanical engraving fern frond" --out <folder> --min-width 2000
//   node image.mjs search --source met --query "greek terracotta drinking cup" --out <folder>
//   node image.mjs get --id <id> --out .overhaul/directions/a/img --name hero
//
// Three sources, none of which needs a key. --source chooses the one a search asks:
//   openverse  photographs from many open collections (api.openverse.org). The default.
//   commons    Wikimedia Commons: reproductions of engravings, maps and paintings, monuments, objects.
//   met        the open-access collection of The Metropolitan Museum of Art: objects photographed
//              from several sides, all under CC0.
// Only licenses that allow commercial use and modification are asked for and accepted: CC0, the
// public domain and CC BY. The id of a candidate says where it came from, so `get` needs no --source.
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
// --shape is wide, tall or square; the Met does not declare sizes, so it is not applied there.
// --count is how many candidates to return (default 6, at most 12). --min-width leaves out the
// candidates whose source declares a smaller file.
// --width caps the width of a photo from Wikimedia Commons, the one source that resizes on request
// (default 1920). Commons renders 500, 960, 1280, 1920 and 3840 px; the cap is rounded down to one.
// --image picks one photograph of a Met object that has several: 1 is the main one (default).
// --max-mb is the largest file `get` saves (default 3). Raise it for material that is cut out or
// processed before it ships, never for a file the page serves as it is.
// The query describes the subject of the photo. It travels to an outside service, so it never
// carries the name of the product, the company or a person.
// OVERHAUL_IMAGE_API, OVERHAUL_COMMONS_API and OVERHAUL_MET_API replace the address of each source,
// for tests.
// Exit codes: 0 answered, including "available": false; 2 the arguments are wrong.

import fs from 'node:fs';
import path from 'node:path';
import { fail, parseArgs, writeJson } from './lib.mjs';

const base = (name, address) => (process.env[name] || address).replace(/\/+$/, '');
const API = base('OVERHAUL_IMAGE_API', 'https://api.openverse.org/v1');
const COMMONS_API = base('OVERHAUL_COMMONS_API', 'https://commons.wikimedia.org/w/api.php');
// Searches are at v1.1 since October 2026; the record of an object is still served at v1.
const MET_API = base('OVERHAUL_MET_API', 'https://collectionapi.metmuseum.org/public/collection');
const SOURCE_NAMES = ['openverse', 'commons', 'met'];
// Wikimedia asks every client to name itself. This names the tool and nothing about who runs it.
const USER_AGENT = 'overhaul-image/1 (open image search for page design)';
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
const DEFAULT_MAX_MB = 3;
const CC0_URL = 'https://creativecommons.org/publicdomain/zero/1.0/';
const COMMONS_META = 'LicenseShortName|License|LicenseUrl|Artist|ObjectName|AttributionRequired';
const COMMONS_FILE = /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/([0-9a-f]\/[0-9a-f]{2})\/([^/?#]+)$/;
const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/avif': '.avif' };
const SAFE_NAME = /^[a-z0-9][a-z0-9-]*$/;
// An Openverse id is a UUID; the other two sources prefix a number with their name.
const SAFE_ID = /^(commons-\d{1,12}|met-\d{1,9}|[0-9a-f-]{8,64})$/i;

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
  source: { default: 'openverse' },
  'min-width': { type: 'number', default: 0 },
  image: { type: 'number', default: 1 },
  'max-mb': { type: 'number', default: DEFAULT_MAX_MB },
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
  const response = await fetch(url, { headers: { accept, 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(args.timeout * 1000) });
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

const json = async (url) => (await request(url, 'application/json')).json();
const shapeOf = (width, height) => (width >= height * 1.2 ? 'wide' : height >= width * 1.2 ? 'tall' : 'square');

// Each source turns its own records into one shape:
//   { id, title, author, license, licenseUrl, credit, source, url, width, height, thumbs, file }
// `license` is null when the record is under terms this script does not accept, and `terms` then says
// which. `thumbs` are addresses to try in order for a small picture; `file` is the address to save.

const openverse = {
  item(record) {
    const accepted = LICENSES.includes(record.license);
    return {
      id: record.id,
      title: plain(record.title),
      author: plain(record.creator),
      license: accepted ? licenseName(record) : null,
      terms: record.license,
      licenseUrl: record.license_url || '',
      // CC BY asks for the author to be named; CC0 and the public domain do not.
      credit: record.license === 'by' ? 'required' : 'not required',
      source: record.source || record.provider || '',
      url: record.foreign_landing_url || record.url,
      width: record.width || null,
      height: record.height || null,
      thumbs: [record.thumbnail, commonsAt(record.url, THUMB_WIDTH) || record.url],
      // Commons keeps originals of many megabytes and renders any width on request.
      file: (record.width > args.width && commonsAt(record.url, args.width)) || record.url,
    };
  },
  async search() {
    const ask = async (size) => {
      const url = new URL(`${API}/images/`);
      url.searchParams.set('q', args.query);
      url.searchParams.set('license', LICENSES.join(','));
      url.searchParams.set('mature', 'false');
      url.searchParams.set('page_size', String(args.count));
      if (size) url.searchParams.set('size', size);
      if (args.shape) url.searchParams.set('aspect_ratio', args.shape);
      return ((await json(url)).results || []).filter((record) => LICENSES.includes(record.license));
    };
    // Large photos first. A narrow subject has few of them, so the rest of the list is filled with
    // whatever size there is.
    const records = await ask('large');
    if (records.length < args.count) {
      const seen = new Set(records.map((record) => record.id));
      records.push(...(await ask(null)).filter((record) => !seen.has(record.id)));
    }
    return records.map((record) => this.item(record));
  },
  async record(id) {
    return this.item(await json(`${API}/images/${id}/`));
  },
};

const commons = {
  /** "pd", "cc0" and "cc-by-4.0" are accepted; share-alike, no-derivatives and non-commercial are not. */
  license(meta) {
    const code = String(meta.License?.value || '').toLowerCase();
    const short = plain(meta.LicenseShortName?.value);
    if (code === 'cc0' || /^cc0\b/i.test(short)) return 'CC0 1.0';
    if (code.startsWith('pd') || /^public domain/i.test(short)) return 'Public domain';
    const by = /^cc-by-(\d(?:\.\d)?)$/.exec(code);
    return by ? `CC BY ${by[1]}` : null;
  },
  item(page) {
    const info = page.imageinfo?.[0];
    if (!info || !EXTENSIONS[info.mime]) return null;
    const meta = info.extmetadata || {};
    const license = this.license(meta);
    const original = String(info.url || '').split('?')[0];
    return {
      id: `commons-${page.pageid}`,
      // Some titles carry the statements of a data record after the words a person wrote.
      title: plain(meta.ObjectName?.value).replace(/\s*\b(title|label) QS:.*$/, '') || String(page.title || '').replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, ''),
      author: plain(meta.Artist?.value),
      license,
      terms: plain(meta.LicenseShortName?.value) || meta.License?.value || 'an unknown license',
      licenseUrl: meta.LicenseUrl?.value || '',
      credit: license?.startsWith('CC BY') || meta.AttributionRequired?.value === 'true' ? 'required' : 'not required',
      source: 'wikimedia commons',
      url: info.descriptionurl || '',
      width: info.width || null,
      height: info.height || null,
      thumbs: [info.thumburl, original],
      // The API answers with the rendering asked for in iiurlwidth; the original when it is no wider.
      file: info.width > args.width && info.thumburl ? info.thumburl : original,
    };
  },
  address(params, renderWidth) {
    const url = new URL(COMMONS_API);
    for (const [name, value] of Object.entries({ action: 'query', format: 'json', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiextmetadatafilter: COMMONS_META, iiurlwidth: String(renderWidth), ...params })) {
      url.searchParams.set(name, value);
    }
    return url;
  },
  async search() {
    // Asked for more than needed: the license, the shape and the width are filtered here.
    const found = await json(this.address({ generator: 'search', gsrnamespace: '6', gsrlimit: String(Math.min(50, args.count * 5)), gsrsearch: `${args.query} filetype:bitmap` }, THUMB_WIDTH));
    return Object.values(found.query?.pages || {})
      .sort((a, b) => (a.index || 0) - (b.index || 0))
      .map((page) => this.item(page))
      .filter((item) => item && item.license && (!args.shape || shapeOf(item.width, item.height) === args.shape));
  },
  async record(id) {
    const step = COMMONS_WIDTHS.findLast((w) => w <= args.width) || COMMONS_WIDTHS[0];
    const found = await json(this.address({ pageids: id.slice('commons-'.length) }, step));
    const item = this.item(Object.values(found.query?.pages || {})[0] || {});
    if (!item) throw new Error(`Wikimedia Commons has no image file with the id ${id}`);
    return item;
  },
};

const met = {
  item(record, image = 1) {
    const files = [record.primaryImage, ...(record.additionalImages || [])].filter(Boolean);
    const open = record.isPublicDomain === true && files.length > 0;
    return {
      id: `met-${record.objectID}`,
      title: plain(record.title),
      author: plain(record.artistDisplayName) || plain(record.culture),
      // Everything the museum marks as public domain is released under CC0.
      license: open ? 'CC0 1.0' : null,
      terms: 'a work the museum has not released',
      licenseUrl: CC0_URL,
      credit: 'not required',
      source: 'the metropolitan museum of art',
      url: record.objectURL || '',
      width: null,
      height: null,
      views: files.length,
      thumbs: [record.primaryImageSmall, record.primaryImage],
      file: files[image - 1] || null,
    };
  },
  object: (id) => json(`${MET_API}/v1/objects/${id}`),
  async search() {
    const url = new URL(`${MET_API}/v1.1/search`);
    for (const [name, value] of Object.entries({ hasImages: 'true', isPublicDomain: 'true', q: args.query, limit: String(args.count * 2), offset: '0' })) {
      url.searchParams.set(name, value);
    }
    const ids = ((await json(url)).objectIDs || []).slice(0, args.count * 2);
    // One request per object. An object withdrawn since it was indexed answers 404 and is left out.
    const records = await Promise.all(ids.map((id) => this.object(id).catch(() => null)));
    return records.filter(Boolean).map((record) => this.item(record)).filter((item) => item.license);
  },
  async record(id) {
    const item = this.item(await this.object(id.slice('met-'.length)), args.image);
    if (item.license && !item.file) fail(`object ${id} has ${item.views} photograph${item.views === 1 ? '' : 's'}; --image ${args.image} is not one of them`);
    return item;
  },
};

const SOURCES = { openverse, commons, met };
const sourceOf = (id) => (id.startsWith('commons-') ? commons : id.startsWith('met-') ? met : openverse);

async function search() {
  if (!args.query) fail('search needs --query "<the subject of the photo>"');
  if (!args.out) fail('search needs --out <folder>');
  if (args.shape && !SHAPES.includes(args.shape)) fail(`--shape must be one of: ${SHAPES.join(', ')}`);
  if (!Number.isInteger(args.count) || args.count < 1 || args.count > MAX_COUNT) fail(`--count must be a whole number from 1 to ${MAX_COUNT}`);
  if (!SOURCE_NAMES.includes(args.source)) fail(`--source must be one of: ${SOURCE_NAMES.join(', ')}`);
  if (!Number.isInteger(args['min-width']) || args['min-width'] < 0) fail('--min-width must be a whole number of pixels');

  let items;
  try {
    items = await SOURCES[args.source].search();
  } catch (error) {
    return unavailable(reasonOf(error));
  }
  // A source that does not declare the size of its files cannot be filtered by it.
  items = items.filter((item) => !args['min-width'] || item.width === null || item.width >= args['min-width']).slice(0, args.count);

  const dir = path.join(args.out, 'candidates');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const candidates = [];
  for (const [index, item] of items.entries()) {
    let thumb = null;
    try {
      // The first address is the source's own thumbnail; some sources cannot make one of every file.
      const [first, second] = item.thumbs;
      const { type, bytes } = await download(first).catch(() => download(second));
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
      title: item.title,
      author: item.author,
      license: item.license,
      source: item.source,
      width: item.width,
      height: item.height,
      // How many photographs the object has, when it has more than one: `get --image 2` saves the second.
      ...(item.views > 1 ? { views: item.views } : {}),
    });
  }
  return print({ available: true, candidates });
}

async function get() {
  if (!args.id || !SAFE_ID.test(args.id)) fail('get needs --id <the id of a candidate>');
  if (!args.out) fail('get needs --out <folder>');
  if (!args.name || !SAFE_NAME.test(args.name)) fail('get needs --name in lowercase letters, digits and hyphens, for example "hero"');
  if (!Number.isInteger(args.width) || args.width < 320) fail('--width must be a whole number of pixels, 320 or more');
  if (!Number.isInteger(args.image) || args.image < 1) fail('--image must be a whole number, 1 or more');
  if (!(args['max-mb'] > 0)) fail('--max-mb must be a number of megabytes above 0');

  let item;
  let file;
  try {
    item = await sourceOf(args.id).record(args.id);
    if (!item.license) fail(`photo ${args.id} is under "${item.terms}", which is not one of: ${LICENSES.join(', ')}`);
    file = await download(item.file);
  } catch (error) {
    return unavailable(reasonOf(error));
  }
  const extension = EXTENSIONS[file.type];
  if (!extension) return unavailable(`the photo came as "${file.type || 'an unknown type'}"; choose another candidate`);
  if (file.bytes.length > args['max-mb'] * 1024 * 1024) {
    return unavailable(`the photo is ${Math.round(file.bytes.length / 1048576)} MB and the limit is ${args['max-mb']}; choose another candidate, or raise --max-mb for material that is processed before it ships`);
  }

  fs.mkdirSync(args.out, { recursive: true });
  const name = `${args.name}${extension}`;
  // A second choice for the same place replaces the first, whatever format that one came in.
  for (const other of Object.values(EXTENSIONS)) fs.rmSync(path.join(args.out, `${args.name}${other}`), { force: true });
  fs.writeFileSync(path.join(args.out, name), file.bytes);

  const size = measure(file.bytes);
  const entry = {
    file: name,
    width: size?.width ?? null,
    height: size?.height ?? null,
    title: item.title,
    author: item.author,
    license: item.license,
    licenseUrl: item.licenseUrl,
    source: item.source,
    url: item.url,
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
    license: item.license,
    author: entry.author,
    credit: item.credit,
  });
}

if (command === 'search') search();
else get();
