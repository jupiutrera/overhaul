#!/usr/bin/env node
// Asks the modern-web-guidance package (github.com/GoogleChrome/modern-web-guidance) what the web
// platform offers today, so agents build on current features instead of on what they remember.
//
//   node platform.mjs check
//   node platform.mjs search --query "light dismiss dialog"
//   node platform.mjs retrieve --ids light-dismiss-a-dialog,html
//   node platform.mjs scan --path src
//
// Every command prints one JSON object with "available". When the package cannot be reached (Node
// below 22, no network, a timeout), "available" is false and "reason" says why: the caller carries
// on without the guides instead of failing.
//   check     { available, version }
//   search    { available, results: [{ id, description }] }
//   retrieve  { available, guides: [{ id, file, bytes }], failed: [{ id, reason }] }
//             Each guide is saved once in <state>/guides/<id>.md and read from there afterwards.
//   scan      { available, file, targetDir, totalFindings, guides: [{ guideId, count }], note }
//             The full result is written to --out (default <state>/audit/legacy-scan.json).
//
// The package runs through npx with its telemetry switched off (DISABLE_TELEMETRY=1). The version
// comes from platform.guidance.version in <state>/state.json, so every agent of a run reads the
// same guides; without it, the latest. OVERHAUL_PLATFORM_CMD replaces the npx command, for tests.
// Exit codes: 0 answered, including "available": false; 2 the arguments are wrong.

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fail, parseArgs, writeJson } from './lib.mjs';

const PACKAGE = 'modern-web-guidance';
// The floor the package declares in its own `engines` field.
const NODE_FLOOR = 22;
// The first call of a machine downloads the package (about 17 MB unpacked); later calls take about
// two seconds. Two minutes covers the download on a slow connection without stalling an agent.
const DEFAULT_TIMEOUT_S = 120;
// Arguments travel through a shell, because npx is a .cmd file on Windows. Queries and ids are
// limited to characters that mean nothing to cmd.exe or sh, so no quoting rule can be got wrong.
const SAFE_TEXT = /^[A-Za-z0-9 ,._-]+$/;
const SAFE_VERSION = /^[0-9A-Za-z.-]+$/;
const COMMANDS = ['check', 'search', 'retrieve', 'scan'];

const [command, ...rest] = process.argv.slice(2);
if (!COMMANDS.includes(command)) fail(`the first argument must be one of: ${COMMANDS.join(', ')}`);
const args = parseArgs(rest, {
  state: { default: '.overhaul' },
  query: {},
  ids: {},
  path: {},
  out: {},
  timeout: { type: 'number', default: DEFAULT_TIMEOUT_S },
});

const slashes = (file) => file.split(path.sep).join('/');
const firstLine = (text) => String(text || '').split('\n').map((line) => line.trim()).find(Boolean) || '';

function print(result) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`, () => process.exit(0));
}

function unavailable(reason) {
  print({ available: false, reason });
}

function recordedGuidance() {
  try {
    return JSON.parse(fs.readFileSync(path.join(args.state, 'state.json'), 'utf8')).platform?.guidance || null;
  } catch {
    return null;
  }
}

function killTree(child) {
  try {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true });
    else process.kill(-child.pid, 'SIGKILL');
  } catch {
    // the process had already ended
  }
}

/**
 * Runs the package with the given argument line. Never rejects: failures come back as fields.
 * With `toFile`, standard output goes straight into that file. The package prints a guide whole
 * only when its output is a file; into a pipe, anything over 9.5 KB is diverted to a temporary file.
 */
function run(base, argLine, { cwd, toFile } = {}) {
  return new Promise((resolve) => {
    const fd = toFile ? fs.openSync(toFile, 'w') : null;
    const child = spawn(`${base} ${argLine}`, {
      shell: true,
      cwd,
      env: { ...process.env, DISABLE_TELEMETRY: '1' },
      stdio: ['ignore', fd ?? 'pipe', 'pipe'],
      windowsHide: true,
      // A process group of its own, so a timeout can stop npx together with what it started.
      detached: process.platform !== 'win32',
    });
    let stdout = '';
    let stderr = '';
    let settled = false;
    const settle = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (fd !== null) fs.closeSync(fd);
      resolve({ stdout, stderr, ...result });
    };
    const timer = setTimeout(() => {
      killTree(child);
      child.stdout?.destroy();
      child.stderr.destroy();
      child.unref();
      settle({ code: null, timedOut: true });
    }, args.timeout * 1000);
    child.stdout?.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', (error) => settle({ code: null, error: error.message }));
    child.on('close', (code) => settle({ code }));
  });
}

/** The reason the package itself could not run, or null when it ran and answered. */
function outage(result) {
  if (result.timedOut) return `no answer from ${PACKAGE} after ${args.timeout} s`;
  if (result.error) return `cannot start npx: ${result.error}`;
  if (result.code !== 0 && /npm (err|error)|not recognized|not found|ENOTFOUND|EAI_AGAIN|ETIMEDOUT/i.test(result.stderr)) {
    return `npx could not run ${PACKAGE}: ${firstLine(result.stderr)}`;
  }
  return null;
}

async function main() {
  const override = process.env.OVERHAUL_PLATFORM_CMD;
  const recorded = recordedGuidance();
  const major = Number(process.versions.node.split('.')[0]);
  if (!override && major < NODE_FLOOR) return unavailable(`${PACKAGE} needs Node ${NODE_FLOOR} or later; this is Node ${process.versions.node}`);
  if (command !== 'check' && recorded && recorded.available === false) {
    return unavailable(recorded.reason || 'recorded as unavailable during setup; run "check" to try again');
  }
  const version = command !== 'check' && recorded && SAFE_VERSION.test(recorded.version || '') ? recorded.version : 'latest';
  const base = override || `npx -y ${PACKAGE}@${version}`;

  if (command === 'check') {
    const result = await run(base, '--version');
    const found = result.stdout.trim();
    if (result.code === 0 && SAFE_VERSION.test(found)) return print({ available: true, version: found });
    return unavailable(outage(result) || firstLine(result.stderr) || `unexpected answer to --version: ${firstLine(result.stdout)}`);
  }

  if (command === 'search') {
    if (!args.query) fail('search needs --query "<two to five words>"');
    if (!SAFE_TEXT.test(args.query)) fail('--query takes letters, digits, spaces, commas, dots, hyphens and underscores only');
    const result = await run(base, `search "${args.query}"`);
    if (result.code !== 0) return unavailable(outage(result) || firstLine(result.stderr) || 'the search failed');
    try {
      return print({ available: true, results: JSON.parse(result.stdout) });
    } catch {
      return unavailable(`unexpected answer to search: ${firstLine(result.stdout)}`);
    }
  }

  if (command === 'retrieve') {
    if (!args.ids) fail('retrieve needs --ids <id>[,<id>…]');
    if (!SAFE_TEXT.test(args.ids)) fail('--ids takes guide ids separated by commas');
    const ids = [...new Set(args.ids.split(',').map((id) => id.trim()).filter(Boolean))];
    const guides = [];
    const failed = [];
    for (const id of ids) {
      const file = path.join(args.state, 'guides', `${id.replace(/\s+/g, '-')}.md`);
      if (!fs.existsSync(file)) {
        // Written under another name first, so a guide that failed halfway is never read as cached.
        const part = `${file}.part`;
        fs.mkdirSync(path.dirname(file), { recursive: true });
        const result = await run(base, `retrieve "${id}"`, { toFile: part });
        const down = outage(result);
        if (down || result.code !== 0 || fs.statSync(part).size === 0) {
          fs.rmSync(part, { force: true });
          if (down) return unavailable(down);
          failed.push({ id, reason: /no guide found/i.test(result.stderr) ? 'no guide has this id; search again' : firstLine(result.stderr) || 'empty answer' });
          continue;
        }
        fs.renameSync(part, file);
      }
      guides.push({ id, file: slashes(file), bytes: fs.statSync(file).size });
    }
    return print({ available: true, guides, failed });
  }

  // scan
  if (!args.path) fail('scan needs --path <folder>');
  if (!fs.existsSync(args.path) || !fs.statSync(args.path).isDirectory()) fail(`--path must be an existing folder, got "${args.path}"`);
  const out = args.out || path.join(args.state, 'audit', 'legacy-scan.json');
  // The folder is the working directory of the scan, not an argument: a path never meets the shell.
  const result = await run(base, 'legacy-scan --json', { cwd: path.resolve(args.path) });
  if (result.code !== 0) return unavailable(outage(result) || firstLine(result.stderr) || 'the scan failed');
  let scan;
  try {
    scan = JSON.parse(result.stdout);
  } catch {
    return unavailable(`unexpected answer to legacy-scan: ${firstLine(result.stdout)}`);
  }
  // The scan reports its folder as "." and its findings by paths relative to it; name the folder.
  scan.targetDir = slashes(args.path);
  writeJson(out, scan);
  return print({
    available: true,
    file: slashes(out),
    targetDir: scan.targetDir,
    totalFindings: scan.totalFindings ?? 0,
    guides: (scan.guides || []).map((guide) => ({ guideId: guide.guideId, count: guide.count })),
    note: scan.note || null,
  });
}

main();
