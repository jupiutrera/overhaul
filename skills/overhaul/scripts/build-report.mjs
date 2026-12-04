#!/usr/bin/env node
// Builds a self-contained HTML report from the files in the state folder.
//
//   node build-report.mjs --kind findings --state .overhaul --out .overhaul/report/findings.html
//   node build-report.mjs --kind final    --state .overhaul --out .overhaul/report/final.html
//
// Inputs read from --state (see reference/state.md for their shape):
//   state.json, inventory.json, findings.json, shots/baseline/index.json,
//   directions/<id>/direction.json            (findings report)
//   shots/after/index.json, final.json        (final report)
// Images and direction samples are linked by relative path, so keep the report inside the state folder.
// Exit codes: 0 written, 2 a required input is missing or invalid.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fail, parseArgs, readJson } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

const args = parseArgs(process.argv.slice(2), {
  kind: { required: true },
  state: { default: '.overhaul' },
  out: { required: true },
  labels: {},
  template: { default: path.join(here, '..', 'templates', 'report.html') },
});
if (!['findings', 'final'].includes(args.kind)) fail('--kind must be "findings" or "final"');

const stateDir = path.resolve(args.state);
const outFile = path.resolve(args.out);
const reportDir = path.dirname(outFile);
const rel = (absolute) => path.relative(reportDir, absolute).split(path.sep).join('/');
const optionalJson = (file, fallback) => (fs.existsSync(file) ? readJson(file, path.basename(file)) : fallback);

const state = readJson(path.join(stateDir, 'state.json'), 'state.json');
const inventory = readJson(path.join(stateDir, 'inventory.json'), 'inventory.json');
const findingsFile = readJson(path.join(stateDir, 'findings.json'), 'findings.json');
const findings = Array.isArray(findingsFile) ? findingsFile : findingsFile.findings;
if (!Array.isArray(findings)) fail('findings.json must be an array or an object with a "findings" array');

const defaultLabels = readJson(path.join(here, '..', 'templates', 'labels.en.json'), 'labels.en.json');
const labels = { ...defaultLabels, ...(args.labels ? readJson(args.labels, 'labels file') : {}) };

function loadShots(set) {
  const dir = path.join(stateDir, 'shots', set);
  const index = optionalJson(path.join(dir, 'index.json'), null);
  if (!index) return [];
  return index.shots
    .filter((shot) => shot.ok)
    .map((shot) => ({
      key: shot.key, route: shot.route, state: shot.state, viewport: shot.viewport, theme: shot.theme,
      // What the state shows, in the reader's words, when the capture manifest gives it (states[].title).
      stateTitle: shot.stateTitle || null,
      src: rel(path.join(dir, shot.file)),
      width: (shot.fullPage === false ? shot.viewportWidth : shot.pageWidth || shot.viewportWidth) || null,
      height: shot.fullPage === false ? shot.viewportHeight || null : shot.pageHeight || null,
      // The report draws before and after at the same scale: one CSS pixel of the captured window
      // per pixel, so a page that overflowed its viewport shows the overflow.
      viewportWidth: shot.viewportWidth || null,
    }));
}

function loadDirections() {
  const root = path.join(stateDir, 'directions');
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(root, entry.name, 'direction.json')))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((entry) => {
      const dir = path.join(root, entry.name);
      const direction = readJson(path.join(dir, 'direction.json'), `directions/${entry.name}/direction.json`);
      const link = (name) => (fs.existsSync(path.join(dir, name)) ? rel(path.join(dir, name)) : null);
      return {
        id: direction.id || entry.name,
        name: direction.name || entry.name,
        thesis: direction.thesis || '',
        notes: listOf(direction.notes, 'notes', `directions/${entry.name}/direction.json`),
        screen: link('screen.html'),
        system: link('system.html'),
        shot: link('screen.png'),
      };
    });
}

// The report reads these fields as lists. A file written with another shape is reported here, where the
// agent that wrote it sees the message, and the report gets an empty list instead of a value it cannot draw.
function listOf(value, field, file) {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) return value;
  console.error(`overhaul: warning — "${field}" in ${file} is not a list; the report shows none.`);
  return [];
}
const finalFile = args.kind === 'final' ? optionalJson(path.join(stateDir, 'final.json'), {}) : {};
for (const field of ['summary', 'changes', 'checklist']) {
  if (field in finalFile) finalFile[field] = listOf(finalFile[field], field, 'final.json');
}

const data = {
  kind: args.kind,
  labels,
  project: {
    name: state.project || path.basename(path.dirname(stateDir)),
    branch: state.branch || null,
    date: state.reportDate || state.startedAt || null,
    mode: state.mode || 'redesign',
  },
  // The level the retry form starts from.
  imagination: state.imagination || null,
  routes: (inventory.routes || []).map((r) => ({ id: r.id, path: r.path, title: r.title || r.id, surface: r.surface || 'app' })),
  findings: findings.filter((f) => f.status !== 'merged').map((f) => ({
    ...f,
    evidence: f.evidence && f.evidence.shot ? { ...f.evidence, shot: rel(path.join(stateDir, f.evidence.shot)) } : f.evidence || null,
  })),
  directions: loadDirections(),
  chosenDirection: (state.direction && state.direction.id) || null,
  shots: { before: loadShots('baseline'), after: args.kind === 'final' ? loadShots('after') : [] },
  checks: listOf(state.checks, 'checks', 'state.json'),
  final: finalFile,
};

if (args.kind === 'findings' && state.mode === 'redesign' && data.directions.length === 0) {
  console.error('overhaul: warning — no directions found; the report will show findings only.');
}
if (args.kind === 'final' && data.shots.after.length === 0) {
  fail('the final report needs shots/after/index.json. Run capture.mjs with --out .overhaul/shots/after first.');
}

const template = fs.readFileSync(args.template, 'utf8');
if (!template.includes('__OVERHAUL_DATA__')) fail(`template ${args.template} has no __OVERHAUL_DATA__ placeholder`);
// "<" is escaped so no string inside the data can close the script element.
const json = JSON.stringify(data).replace(/</g, '\\u003c');
const html = template
  .replace('__OVERHAUL_DATA__', () => json)
  .replace('__OVERHAUL_LANG__', () => state.language || 'en')
  .replace('__OVERHAUL_TITLE__', () =>
    `${data.project.name} — ${args.kind === 'final' ? labels.titleFinal : data.directions.length ? labels.titleFindings : labels.titleAudit}`
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;'),
  );

fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(outFile, html);
const mergedCount = findings.filter((f) => f.status === 'merged').length;
console.log(`${args.kind} report written to ${outFile} (${data.findings.length} findings, ${mergedCount} merged into them, ${data.directions.length} directions)`);
