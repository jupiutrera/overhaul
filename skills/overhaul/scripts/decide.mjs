#!/usr/bin/env node
// Serves the findings report on this machine and waits for the user to press one of its buttons:
// choose a direction, or ask for three new ones with a line on where to go.
//
//   node decide.mjs --state .overhaul --open
//
// Run it in the background. It prints the address of the report and ends when the user decides.
// The decision is written to <state>/directions/decision.json:
//   { "action": "choose", "id": "b", "note": "with the typeface of A", "at": "<ISO date>" }
//   { "action": "retry", "steer": "less like a spreadsheet", "imagination": "bold", "at": "<ISO date>" }
//
// Two processes do the work. This one waits and ends with the decision, which is what tells the
// session to go on. A second one, started from here, serves the pages and stays up for a while
// afterwards, so the report the user is reading keeps loading its screenshots and samples. Its
// address and process id are in <state>/report/decide.json as { url, pid, startedAt }; stop it by
// that pid when the user answers in the conversation instead.
//
// Options: --report (path inside the state folder, default report/findings.html), --port (default 0:
// any free port), --timeout (minutes to wait for a decision, default 240), --linger (minutes the
// pages stay up after it, default 30), --open (open the address in the browser).
// Exit codes: 0 a decision was written, 2 the arguments or the state are wrong, 3 nobody decided in time.

import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fail, parseArgs, writeJson } from './lib.mjs';

// Only this machine can reach the server.
const HOST = '127.0.0.1';
// The folders a report links to. Everything else in the state folder stays private: auth.json holds
// the browser session of the audited app, and state.json may name internal paths.
const SERVED = ['report', 'shots', 'directions', 'diff', 'sweep'];
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff',
};
const LEVELS = ['conservative', 'balanced', 'bold'];
// A note or a steer is a sentence or two. The cap keeps a stray paste from landing in a prompt whole.
const MAX_TEXT = 2000;
// A decision is a small JSON object; anything larger is not one.
const MAX_BODY = 16 * 1024;
// Long enough to look at three samples and come back after lunch, short enough not to outlive the session.
const DEFAULT_TIMEOUT_MIN = 240;
// After the decision the user may still read the findings on the same page.
const DEFAULT_LINGER_MIN = 30;
// How long the server may take to come up, and how often the waiting process looks for the decision.
const READY_MS = 10000;
const POLL_MS = 250;

const args = parseArgs(process.argv.slice(2), {
  state: { default: '.overhaul' },
  report: { default: 'report/findings.html' },
  port: { type: 'number', default: 0 },
  timeout: { type: 'number', default: DEFAULT_TIMEOUT_MIN },
  linger: { type: 'number', default: DEFAULT_LINGER_MIN },
  open: { type: 'boolean' },
  serve: { type: 'boolean' }, // internal: this process is the server
});

const stateDir = path.resolve(args.state);
const reportPath = args.report.split(path.sep).join('/').replace(/^\/+/, '');
const directionsDir = path.join(stateDir, 'directions');
const decisionFile = path.join(directionsDir, 'decision.json');
const serverFile = path.join(stateDir, 'report', 'decide.json');
const readJsonOrNull = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};
const directionIds = fs.existsSync(directionsDir)
  ? fs.readdirSync(directionsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(directionsDir, entry.name, 'direction.json')))
      .map((entry) => entry.name)
  : [];

if (args.serve) serve();
else wait();

// ---- The waiting process ----------------------------------------------------------------------

function wait() {
  if (!fs.existsSync(path.join(stateDir, reportPath))) fail(`there is no report at ${path.join(args.state, reportPath)}; build it first with build-report.mjs`);
  if (directionIds.length === 0) fail(`no direction in ${path.join(args.state, 'directions')} has a direction.json: there is nothing to choose`);
  // A decision or an address left by an earlier round must not be read as this one's.
  fs.rmSync(decisionFile, { force: true });
  fs.rmSync(serverFile, { force: true });

  const child = spawn(process.execPath, [
    fileURLToPath(import.meta.url), '--serve', '--state', stateDir, '--report', reportPath,
    '--port', String(args.port), '--timeout', String(args.timeout), '--linger', String(args.linger),
  ], { detached: true, stdio: 'ignore', windowsHide: true });
  let stopped = null;
  child.on('exit', (code) => { stopped = code ?? 1; });
  child.unref();

  const end = (code, message) => {
    console.log(message);
    process.exit(code);
  };
  const stopServer = () => {
    try {
      process.kill(child.pid);
    } catch {
      // it had already ended
    }
    fs.rmSync(serverFile, { force: true });
  };
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { stopServer(); end(3, 'stopped before a decision'); });

  const started = Date.now();
  let announced = false;
  setInterval(() => {
    if (!announced) {
      const server = readJsonOrNull(serverFile);
      if (server && server.pid === child.pid) {
        announced = true;
        console.log(server.url);
        if (args.open) openInBrowser(server.url);
      } else if (stopped !== null) {
        fail(`the report server ended before it was ready (exit code ${stopped}); if --port was given, check that it is free`);
      } else if (Date.now() - started > READY_MS) {
        stopServer();
        fail('the report server did not come up in 10 seconds');
      }
      return;
    }
    const decision = readJsonOrNull(decisionFile);
    if (decision) end(0, `decision written to ${path.join(args.state, 'directions', 'decision.json')}: ${JSON.stringify(decision)}`);
    if (stopped !== null || Date.now() - started > args.timeout * 60 * 1000) {
      stopServer();
      end(3, `no decision after ${Math.round((Date.now() - started) / 60000)} minutes`);
    }
  }, POLL_MS);
}

function openInBrowser(url) {
  const [command, commandArgs] =
    process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  // A machine with nothing to open the address with still serves it; the caller has it on the line above.
  try {
    spawn(command, commandArgs, { stdio: 'ignore', detached: true, windowsHide: true }).on('error', () => {}).unref();
  } catch {
    // no browser to hand the address to
  }
}

// ---- The server -------------------------------------------------------------------------------

function serve() {
  // The address carries a random token, so no other page open in the browser can guess where to post.
  const token = crypto.randomBytes(16).toString('hex');
  const prefix = `/${token}/`;
  let origin = '';
  let decided = false;

  const send = (res, status, body, type = 'text/plain; charset=utf-8') => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(body);
  };
  const json = (res, status, body) => send(res, status, JSON.stringify(body), TYPES['.json']);

  /** The file a request path names, or null when it is outside what a report may link to. */
  const resolveFile = (urlPath) => {
    let relative;
    try {
      relative = decodeURIComponent(urlPath);
    } catch {
      return null;
    }
    const parts = relative.split('/').filter(Boolean);
    if (parts.length < 2 || !SERVED.includes(parts[0])) return null;
    if (parts.some((part) => part === '..' || part.startsWith('.') || part.includes('\\') || part.includes('\0'))) return null;
    const file = path.join(stateDir, ...parts);
    if (!file.startsWith(stateDir + path.sep)) return null;
    // The server's own address and the decision are not part of the report.
    if (file === serverFile || file === decisionFile) return null;
    return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
  };

  const text = (value) => (typeof value === 'string' ? value.trim().slice(0, MAX_TEXT) : '');
  /** Returns { decision } for a well-formed body and { error } otherwise. */
  const readDecision = (body) => {
    let input;
    try {
      input = JSON.parse(body);
    } catch {
      return { error: 'the body is not JSON' };
    }
    if (!input || typeof input !== 'object') return { error: 'the body is not an object' };
    const at = new Date().toISOString();
    if (input.action === 'choose') {
      if (!directionIds.includes(String(input.id))) return { error: `unknown direction "${input.id}"` };
      return { decision: { action: 'choose', id: String(input.id), note: text(input.note), at } };
    }
    if (input.action === 'retry') {
      const steer = text(input.steer);
      if (!steer) return { error: 'a retry needs a line on where to go' };
      const decision = { action: 'retry', steer, at };
      if (LEVELS.includes(input.imagination)) decision.imagination = input.imagination;
      return { decision };
    }
    return { error: 'action must be "choose" or "retry"' };
  };

  const stop = () => {
    const mine = readJsonOrNull(serverFile);
    if (mine && mine.pid === process.pid) fs.rmSync(serverFile, { force: true });
    process.exit(0);
  };

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    // A request for another host name is a page elsewhere pointing a domain at this address.
    if (req.headers.host !== origin.slice('http://'.length)) return send(res, 403, 'forbidden');
    if (!url.pathname.startsWith(prefix)) return send(res, 404, 'not found');
    const rest = url.pathname.slice(prefix.length);

    if (req.method === 'POST' && rest === 'decision') {
      if (req.headers.origin && req.headers.origin !== origin) return send(res, 403, 'forbidden');
      if (!String(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, 'send JSON');
      if (decided) return json(res, 409, { ok: false, error: 'a decision was already sent from this page' });
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
        if (body.length > MAX_BODY) req.destroy();
      });
      req.on('end', () => {
        if (decided) return json(res, 409, { ok: false, error: 'a decision was already sent from this page' });
        const { decision, error } = readDecision(body);
        if (error) return json(res, 400, { ok: false, error });
        decided = true;
        writeJson(decisionFile, decision);
        setTimeout(stop, args.linger * 60 * 1000);
        return json(res, 200, { ok: true });
      });
      return undefined;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'method not allowed');
    const file = resolveFile(rest);
    if (!file) return send(res, 404, 'not found');
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') return res.end();
    return fs.createReadStream(file).pipe(res);
  });

  server.on('error', () => process.exit(1));
  server.listen(args.port, HOST, () => {
    origin = `http://${HOST}:${server.address().port}`;
    writeJson(serverFile, { url: `${origin}${prefix}${reportPath}#directions`, pid: process.pid, startedAt: new Date().toISOString() });
  });
  // With no decision, the server goes when the waiting process stops waiting, a little after it.
  setTimeout(() => { if (!decided) stop(); }, args.timeout * 60 * 1000 + 5000);
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, stop);
}
