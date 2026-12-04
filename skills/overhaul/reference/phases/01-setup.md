# Phase 1: Setup

Goal: a running app, a complete map of it, screenshots of every route as it is today, and tests that will tell you when you break something.

In `audit` mode skip steps 2, 13 and 14: nothing in the project is modified, so no branch, no baseline checks and no smoke tests are needed.

## Steps

1. **Check the starting point.**
   - Find the app directory: the one whose `package.json` holds the frontend. In a monorepo with several candidates, ask the user which one. Run everything from there.
   - Outside `audit` mode, the directory must be inside a git repository with a clean working tree. If there are uncommitted changes, stop and ask the user to commit or stash them. If it is not a repository, ask before running `git init` and making a first commit. `audit` mode changes no project file, so it runs on any working tree.
2. **Create the branch** `overhaul/<yyyy-mm-dd>`; add `-2`, `-3` if it exists.
3. **Create the state folder.** Add `.overhaul/` to `.gitignore`, copy the kit with the command in `SKILL.md`, and write `state.json` with `mode`, `imagination` (in `redesign` mode; `null` otherwise), `language`, `startedAt`, `branch`, `phase: "setup"`, and `models` and `effort` as the "Roles and models" table of `SKILL.md` gives them.
4. **Start the app.** Read `package.json` scripts and the framework config to find the dev command and its URL. Start it in the background and wait until the URL answers. Record `dev`, `baseUrl`, `build`, `typecheck`, `lint` and `test` in `state.json`; a command the project does not have is `null`.
   - If it does not start (missing environment variables, a database, a backend), stop and tell the user exactly what failed and what you need. Do not mock a backend on your own initiative.
5. **Ask what data the app writes to.** Auditors and verifiers submit forms and confirm dialogs to test behavior. If the running app uses mock data or a local development database that can be changed freely, record `"mutations": "allowed"` under `app` in `state.json`. In any other case, or when the user is unsure, record `"forbidden"`: agents then stop before every write and judge those behaviors from the source.
6. **Handle sign-in.** If routes sit behind a login, ask the user for a test account or the project's own bypass. Put the sign-in steps in the capture manifest under `auth`. Credentials stay in `.overhaul/`; never print them or write them anywhere else.
7. **Check Playwright.** If the project does not have it, tell the user you are adding `@playwright/test` as a dev dependency, install it, and run `npx playwright install chromium`.
8. **Check the platform guides and the browser target.**
   - Run `node .overhaul/kit/scripts/platform.mjs check` and record its answer in `state.json` under `platform.guidance`. Through this script, agents look up current web platform practice in the `modern-web-guidance` package; it is downloaded from npm on first use and runs with its telemetry off. When the answer is `"available": false`, tell the user the reason in one line and continue: the run then relies on the frontend practices alone.
   - Find the browser target: a `browserslist` field in `package.json` or a `.browserslistrc` file, a build `target` in the bundler configuration, or a browser support statement in the project's `README`, `CLAUDE.md` or `AGENTS.md`. Record it as one sentence under `platform.browsers` and the file it came from under `platform.source`. When the project states none, record the default sentence from `.overhaul/kit/reference/code/modern-web.md` with `"source": "default"`.
9. **Decide the orchestration.** Record whether the Workflow tool is available (`orchestration`) and whether the plugin's agent types are (`agentTypes`).
10. **Build the inventory** and write `inventory.json`:
    - Every route, from the router configuration or the file-based routing folder. For dynamic routes pick a real id from the data.
    - Per route: the files only it uses, the shared components it renders, its `surface` (`app` or `landing`), its `template`, and the states worth capturing: default, each overlay it can open (menu, dialog, popover), and the empty, error and loading states that can be reached.
    - Shared files and which routes use them.
    - What other systems read: the analytics or tag libraries present and the attributes they select on, `data-testid` and similar hooks, anchor ids, form field names. Record them under `external`; a restyle can rename them while every screenshot stays the same.
    - The screens no router lists: the not-found page, the app's error page, a read-only or permission-limited view when roles exist, and the main list when its request fails. Add them as routes or states so they are captured and converted with the rest (`failRequests` and `offline` steps make a request fail).
    - The stack, whether a dark theme exists, and the main flows: the three to eight tasks a user comes to do.
    - The rule families present, using `present_when` in `.overhaul/kit/reference/rules/families.json`.
    - `keyScreen`: the route that best represents the product. Prefer the screen where users spend their time over the home page.
    - On a large UI layer (more than about 60 source files), map it with parallel Explore agents, one per area, and assemble their results.
11. **Write the capture manifest** `.overhaul/capture.json` from the inventory. Set `fixedTime` if the UI shows relative dates, and `mask` for anything that changes on every load. Give each state other than `default` a `title` in the user's language that says what it shows ("Row menu open", "No results"): the final report prints it in the before/after comparison. Write the steps of each state with role and text selectors (`role=button[name="Delete"]`, `text=Tasks`) wherever the markup allows: class names are the first thing a redesign changes, and a state whose selector no longer matches cannot be compared before and after.
12. **Capture the baseline:**
    ```
    node .overhaul/kit/scripts/capture.mjs --manifest .overhaul/capture.json --out .overhaul/shots/baseline
    ```
    Fix the manifest until every shot is `ok`. Then look at the screenshots yourself, at least the key screen on desktop and mobile and one overlay state. They must show the real product with real data: not a login wall, an error page or an empty shell. If the app has no data, ask the user for seed data or create some through the app's own flows.
13. **Record the baseline checks.** Run build, typecheck, lint and tests, and record each result with `node .overhaul/kit/scripts/state.mjs check --name <check> --before pass|fail`. A check that already fails is noted as failing before the overhaul, so it is not blamed on it later.
14. **Write the smoke tests.** If the project already has end-to-end tests covering the flows in the inventory, use them. Otherwise write one Playwright test per flow, following the project's test conventions, or in `e2e/smoke.spec.ts` with a minimal config when it has none.
    - Select elements by role, label and visible text, never by CSS class or DOM structure: the redesign will change those.
    - Run them until they pass on the untouched app. A flow that fails on the untouched app is an existing bug: mark that test `test.fixme` and record a high-severity behavior finding for the audit to carry.
    - Commit the tests and the Playwright setup, and record the command under `app.smoke`.
15. **Estimate A.** Count the auditors the audit will launch (see below), plus, in `redesign` mode, the direction stage: three designers, three critics, up to three revisions, all on the hard tier. Show the estimate and, in one line with it, the browser target and where it came from, so the user can correct it before any code is written. Wait for approval.

## Counting the audit

- One route auditor per template, hard tier.
- One family auditor per family in `inventory.families`, simple tier, at the effort in `state.effort.auditFamily`. On a large UI layer, one per rule section instead.
- One code auditor, hard tier; on a large UI layer, one per area.
- One verifier per auditor, simple tier.

## Done when

- Every shot in `.overhaul/shots/baseline/index.json` is `ok` and you have looked at the key screen.
- `inventory.json` lists every route, and each route has `files`, `states` and `families`.
- Outside `audit` mode: the smoke tests pass and are committed, and the baseline checks are recorded.
- The user approved estimate A.

Then move the phase on with `node .overhaul/kit/scripts/state.mjs advance --to audit`, and offer to continue in a fresh session (SKILL.md, "Your own context").
