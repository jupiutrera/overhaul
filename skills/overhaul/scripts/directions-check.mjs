#!/usr/bin/env node
// Checks what the directions of a landing declare against what is on disk, before anyone judges them
// by eye. A lens that "leads with imagery" has to show an image file, and a figure the page draws in
// code is not one: this script is where that stops being a matter of reading.
//
//   node directions-check.mjs --state .overhaul
//   node directions-check.mjs --state .overhaul --surface landing --imagination bold --ids a,b,c
//
// It reads <state>/directions/<id>/direction.json and the files beside it. The surface comes from the
// key screen in inventory.json and the level from state.json, unless the options give them.
// On a landing it checks, for each direction:
//   - every image file listed in `images` is inside the direction's folder, exists, has a role and is
//     referred to by the sample; a slot has a brief and no file yet. An entry that is a part of the
//     page, a drawing or a mark in SVG is not imagery: it counts for nothing, and is a problem only
//     when it was given the lead role;
//   - `signature` names the piece, what it stands for, its medium and the model of motion;
//   - `further` has at least two entries with an idea and a cost;
// and across the directions:
//   - at least two lead with imagery (an image in the `lead` role);
//   - the media of the pieces spread as the level asks: two at `balanced`, three at `bold` with at
//     least one `object` or `scene`.
// Nothing is checked on an app screen.
//
// Prints one JSON object: { ok, surface, imagination, directions: [{ id, leads, images, slots,
// notImagery, medium, motion, problems }], problems }. `images` counts the image files that passed,
// `notImagery` names the entries that are a part of the page, a drawing or a mark and count for
// nothing, and `problems` at the top holds what concerns the three together.
// Exit codes: 0 nothing to report, 1 at least one problem, 2 an input is missing or invalid.

import fs from 'node:fs';
import path from 'node:path';
import { fail, parseArgs } from './lib.mjs';

const SURFACES = ['landing', 'app'];
const LEVELS = ['conservative', 'balanced', 'bold'];
const MEDIA = ['object', 'scene', 'type', 'picture', 'demo'];
const MOTIONS = ['free', 'scrubbed', 'stops'];
const ROLES = ['lead', 'support', 'atmosphere', 'material'];
const SOURCES = ['capture', 'project', 'open', 'slot'];
// Photographs, reproductions, captures, renders and film. An SVG is a drawing or a mark, not imagery.
const IMAGE_FILE = /\.(jpe?g|png|webp|avif|gif|mp4|webm)$/i;
// The files of a sample that can refer to an image: the page, its tokens and the script of the piece.
const SAMPLE_FILES = ['screen.html', 'tokens.css', 'piece.js'];

const args = parseArgs(process.argv.slice(2), {
  state: { default: '.overhaul' },
  surface: {},
  imagination: {},
  ids: {},
});

const readOptional = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};

const state = readOptional(path.join(args.state, 'state.json')) || {};
const inventory = readOptional(path.join(args.state, 'inventory.json')) || {};
const keyRoute = (inventory.routes || []).find((route) => route.id === inventory.keyScreen);
const surface = args.surface || keyRoute?.surface;
const imagination = args.imagination || state.imagination || 'balanced';
if (!SURFACES.includes(surface)) fail(`cannot tell the surface of the key screen: pass --surface ${SURFACES.join(' or ')}`);
if (!LEVELS.includes(imagination)) fail(`--imagination must be one of: ${LEVELS.join(', ')}`);

const root = path.join(args.state, 'directions');
const ids = args.ids
  ? args.ids.split(',').map((id) => id.trim()).filter(Boolean)
  : ['a', 'b', 'c'].filter((id) => fs.existsSync(path.join(root, id)));
if (!ids.length) fail(`no direction folders in ${root}`);

function finish(result) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`, () => process.exit(result.ok ? 0 : 1));
}

const filled = (value) => typeof value === 'string' && value.trim().length > 0;

function checkImages(dir, images, problems) {
  const sample = SAMPLE_FILES.map((name) => {
    try {
      return fs.readFileSync(path.join(dir, name), 'utf8');
    } catch {
      return '';
    }
  }).join('\n');
  let files = 0;
  let slots = 0;
  let leads = false;
  // Entries that are not imagery: a part of the page, a drawing, a mark. They count for nothing.
  const notImagery = [];

  for (const [index, image] of images.entries()) {
    const file = String(image?.file || '');
    const where = `images[${index}]${file ? ` (${file})` : ''}`;
    if (!file) {
      problems.push(`${where} has no file`);
      continue;
    }
    if (image.source !== 'slot' && (file.includes('#') || /\.html?$/i.test(file) || !IMAGE_FILE.test(file))) {
      notImagery.push(file);
      if (image.role === 'lead') problems.push(`${where} is given the lead role and is not an image file. A canvas, a chart, shapes drawn in code, a drawing or a mark in SVG are graphics`);
      continue;
    }
    if (!SOURCES.includes(image.source)) problems.push(`${where}: source must be one of ${SOURCES.join(', ')}`);
    if (!ROLES.includes(image.role)) problems.push(`${where}: role must be one of ${ROLES.join(', ')}`);

    if (image.source === 'slot') {
      if (!filled(image.brief)) problems.push(`${where}: a slot needs a brief for the owner's photograph`);
      slots += 1;
      if (image.role === 'lead') leads = true;
      continue;
    }
    const resolved = path.resolve(dir, file);
    if (path.relative(path.resolve(dir), resolved).startsWith('..')) {
      problems.push(`${where}: the file is outside the direction's folder`);
      continue;
    }
    if (!fs.existsSync(resolved)) {
      problems.push(`${where}: the file does not exist`);
      continue;
    }
    if (!sample.includes(path.basename(file))) {
      problems.push(`${where}: the sample never refers to it`);
      continue;
    }
    files += 1;
    if (image.role === 'lead') leads = true;
  }
  return { files, slots, leads, notImagery };
}

function checkDirection(id) {
  const dir = path.join(root, id);
  const problems = [];
  const direction = readOptional(path.join(dir, 'direction.json'));
  if (!direction) return { id, leads: false, images: 0, slots: 0, notImagery: [], medium: null, motion: null, problems: ['direction.json is missing or is not valid JSON'] };

  const images = Array.isArray(direction.images) ? direction.images : [];
  if (direction.images !== undefined && !Array.isArray(direction.images)) problems.push('images must be a list');
  const { files, slots, leads, notImagery } = checkImages(dir, images, problems);

  const signature = direction.signature;
  let medium = null;
  let motion = null;
  if (!signature || typeof signature !== 'object') {
    problems.push('no signature piece: state what it is, what of the product it stands for, its medium and the model of motion');
  } else {
    if (!filled(signature.what)) problems.push('signature.what is empty');
    if (!filled(signature.standsFor)) problems.push('signature.standsFor is empty: a piece that stands for nothing of the product is an effect');
    if (MEDIA.includes(signature.medium)) medium = signature.medium;
    else problems.push(`signature.medium must be one of ${MEDIA.join(', ')}`);
    if (MOTIONS.includes(signature.motion)) motion = signature.motion;
    else problems.push(`signature.motion must be one of ${MOTIONS.join(', ')}`);
  }

  const further = Array.isArray(direction.further) ? direction.further.filter((entry) => filled(entry?.idea) && filled(entry?.cost)) : [];
  if (further.length < 2) problems.push('further needs at least two entries, each with an idea and its cost: the user is shown them at the gate');

  // A long list of drawings is named by its first entries: the count is what matters.
  const listed = notImagery.length > 4 ? [...notImagery.slice(0, 3), `and ${notImagery.length - 3} more`] : notImagery;
  return { id, leads, images: files, slots, notImagery: listed, medium, motion, problems };
}

function checkLanding() {
  const directions = ids.map(checkDirection);
  const problems = [];

  const leading = directions.filter((direction) => direction.leads);
  const needed = Math.min(2, directions.length);
  if (leading.length < needed) {
    problems.push(`${leading.length} of ${directions.length} directions lead with imagery and at least ${needed} must: an image file or a slot in the "lead" role (leading now: ${leading.map((d) => d.id).join(', ') || 'none'})`);
  }

  const media = new Set(directions.map((direction) => direction.medium).filter(Boolean));
  if (directions.length >= 3) {
    if (imagination === 'balanced' && media.size < 2) problems.push(`at balanced the signature pieces use at least two media; these use ${media.size}: ${[...media].join(', ') || 'none'}`);
    if (imagination === 'bold') {
      if (media.size < 3) problems.push(`at bold the three signature pieces use three media; these use ${media.size}: ${[...media].join(', ') || 'none'}`);
      if (!media.has('object') && !media.has('scene')) problems.push('at bold at least one signature piece is an object with volume or a scene tied to the scroll');
    }
  }

  const ok = problems.length === 0 && directions.every((direction) => direction.problems.length === 0);
  return { ok, surface, imagination, directions, problems };
}

if (surface === 'app') finish({ ok: true, surface, imagination, note: 'nothing to check on an app screen', directions: [], problems: [] });
else finish(checkLanding());
