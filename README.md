<h1><img src="assets/logo.svg" alt="overhaul" width="240" height="36"></h1>

A Claude Code plugin that audits and redesigns the whole UI/UX of a web app or landing page. One session coordinates groups of agents: they capture every route in a real browser, check it against a written rulebook, design three art directions on your own screen for you to choose from, apply the chosen one across the project, and hand back a before/after report.

## What a run does

1. **Setup.** Starts your app, maps its routes and components, screenshots every route on desktop and mobile, and writes smoke tests for the main flows before touching anything.
2. **Audit.** One agent per screen judges it as a designer would; one agent per rule family checks every rule across the project; one reads the frontend code. A second agent tries to refute each finding before it counts.
3. **Direction.** Asks you a few questions, then three designers each redesign your most representative screen from a different idea. You get an HTML page with the findings and the three samples, each with a system sheet.
4. **Foundations.** Refactors the frontend with a pixel comparison proving nothing changed visually, then builds the tokens and shared components and converts one screen as a pilot.
5. **Implementation.** One task per route, each verified against screenshots by an agent that did not write it. The main session integrates and runs the build and tests.
6. **Re-audit and report.** The auditors run again on the result, at most twice, and you receive a report with a before/after comparison of every route and a list of what to verify by hand.

It stops for your decision three times: when you choose the direction, when you approve the pilot screen, and at the final verification. Before each group of agents starts it shows how many will run and on which model, and waits.

## Requirements

- Claude Code, with the project in a git repository and a clean working tree.
- Node 18 or later, and an app that can be started locally. A real browser is mandatory: if the app cannot run, the skill stops and asks for what is missing.
- Playwright. If the project does not have it, the skill installs `@playwright/test` as a dev dependency after telling you.

A run launches dozens of agents and is expensive. On the five-route fixture in this repository, the audit used about 4.8 million subagent tokens, the three art directions with their critiques and the design contract about 3.4 million, and the refactor, foundations, four route conversions and integration about 3.7 million: close to 12 million before the re-audit, enough to exhaust a subscription's weekly allowance in one night. The audit alone is the cheap way to see what it finds, and every fan-out waits for your approval of its estimate.

## Install

As a plugin:

```
/plugin marketplace add <owner>/<repo>
/plugin install overhaul@overhaul-marketplace
```

As a personal skill, without the plugin's agent types and named workflows:

```
cp -r skills/overhaul ~/.claude/skills/overhaul
```

## Use

```
/overhaul                 full redesign
/overhaul review          audit and fix, keeping the current visual identity
/overhaul audit           findings report only; no project file is modified
/overhaul redesign src/app/settings     limit the scope to one area
```

Installed as a plugin, the command is also available as `/overhaul:overhaul`.

Everything happens on a new branch, `overhaul/<date>`, which the skill never merges or pushes. Its working files live in `.overhaul/`, which it adds to `.gitignore`; the reports are `.overhaul/report/findings.html` and `.overhaul/report/final.html`. A run that is interrupted resumes from where it stopped when you invoke the skill again.

## Models

The main session integrates, so run it on the strongest model you have. Subagents use `opus` for work that needs judgment (screen audits, art direction, shared components, logic) and `sonnet` for mechanical work (rule checks, verification of findings, restyling one route). The mapping is stored in `.overhaul/state.json` and can be changed there.

When the Workflow tool is available the fan-outs run as scripts; otherwise the main session launches the same agents with the same instructions.

## The rulebook

The rules are plain Markdown in `skills/overhaul/reference/rules/`, each with a stable id:

- `app/`: 25 sections for product UI, from anti-slop and buttons to tables, charts, settings and dark mode.
- `landing/`: 9 sections for marketing pages.
- `writing.md`: rules for text, applied to the product's copy and to everything the skill writes.

Edit them to match your own standards; agents read the files, not a copy baked into a prompt. The Spanish originals are in `docs/`.

## Repository layout

```
.claude-plugin/        plugin and marketplace manifests
agents/                auditor, verifier, designer, implementer
skills/overhaul/
  SKILL.md             entry point
  reference/phases/    one file per phase
  reference/briefs/    the instruction each kind of subagent receives
  reference/rules/     the rulebook
  workflows/           Workflow scripts for the three fan-outs
  scripts/             capture, probe, diff, merge-findings, build-report
  templates/           HTML report and its labels (English, Spanish)
fixtures/              two deliberately flawed projects with their planted flaws listed, for testing
docs/                  the rule sources in Spanish
```

## Testing the plugin itself

`fixtures/flawed-app` and `fixtures/flawed-landing` each contain an `EXPECTED-FINDINGS.json` listing the flaws planted in them. Run `/overhaul audit` inside one, then score the result:

```
node fixtures/score.mjs fixtures/flawed-app
```

It reports how many planted flaws were caught, which were missed, and which findings match no planted flaw.

The control flow of the three Workflow scripts and the kit scripts that need no browser have their own tests, which launch no agents:

```
node --test tests/workflows.test.mjs tests/scripts.test.mjs
```
