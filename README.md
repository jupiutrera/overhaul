<p align="center">
  <img src="assets/logo.svg" alt="overhaul" width="320" height="48">
</p>

<p align="center">
  <strong>Audit and redesign the whole UI of a web app or landing page, with coordinated Claude Code agents.</strong>
</p>

<p align="center">
  <a href="https://github.com/jupiutrera/overhaul/actions/workflows/ci.yml"><img src="https://github.com/jupiutrera/overhaul/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href=".claude-plugin/plugin.json"><img src="https://img.shields.io/badge/version-0.1.0-02657c" alt="Version 0.1.0"></a>
  <a href="https://docs.claude.com/en/docs/claude-code/plugins"><img src="https://img.shields.io/badge/Claude%20Code-plugin-02657c" alt="Claude Code plugin"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A520-02657c" alt="Node 20 or later">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-02657c" alt="MIT license"></a>
</p>

<p align="center">
  <img src="assets/readme/hero.gif" width="960" alt="Four screens of a test app wiped from before to after along a vertical seam: the dashboard, the project list, a project page and the settings.">
</p>

<p align="center"><sub>Four screens of <code>fixtures/flawed-app</code> before and after one run. Every frame comes from the captures that run took.</sub></p>

---

overhaul is a Claude Code plugin. One session coordinates groups of agents: they capture every route in a real browser, check it against a written rulebook, design three art directions on your own screen for you to choose from, apply the chosen one across the project, and hand back a before/after report.

It stops for your decision three times, and before each group of agents starts it shows how many will run and on which model.

- [Quick start](#quick-start)
- [See it work](#see-it-work)
- [What a run does](#what-a-run-does)
- [Requirements and cost](#requirements-and-cost)
- [Install](#install)
- [Use](#use)
- [The rulebook](#the-rulebook)
- [Development](#development)

## Quick start

```
/plugin marketplace add jupiutrera/overhaul
/plugin install overhaul@overhaul-marketplace
```

Then, inside a project with a clean git working tree:

```
/overhaul audit
```

The audit changes no project file and is the cheapest way to see what the plugin finds. Run `/overhaul` for the full redesign.

## See it work

The recordings below come from a run on `fixtures/flawed-app`, a small project management app with planted flaws. That session was held in Spanish, so its reports are too: the reports are written in the language you use with Claude, while the interface text stays in the product's own language.

### Choose a direction

<img src="assets/readme/directions.gif" width="960" alt="The findings report: three directions of the same screen are shown one after the other, then the system sheet of one, then direction B is chosen with a note and the page gives the message for Claude.">

Three designers redesign the most representative screen of your app, each from a different idea. You switch between them on the page, read the system sheet of each, and choose one with a note, such as "with the typeface of C". If none convinces you, a form under them asks for three new ones.

### Read the findings

<img src="assets/readme/findings.gif" width="960" alt="The findings report filtered to high severity and visual findings; one finding opens with its rule, its fix and a screenshot, which is then enlarged.">

Each finding is one line: severity, id, rule, title and `file:line`. The rail filters by severity, kind and screen. An open finding shows the rule it breaks, the evidence a second agent checked before it counted, and the fix.

### Compare before and after

<img src="assets/readme/compare.gif" width="960" alt="The final report: the seam is dragged across the dashboard from the old design to the new, then the dark theme is shown, then both side by side.">

The final report puts every route of the baseline next to the result, on desktop and mobile, in light and dark, in each state the setup captured. It also lists the checks that ran before and after, the findings that were deferred with the reason, and what you should verify by hand.

## What a run does

```mermaid
flowchart LR
  S[1 · Setup] --> A[2 · Audit] --> D{{3 · Direction}}
  D -->|you choose| F[4 · Foundations]
  F -->|you approve the pilot| I[5 · Implementation]
  I --> R[6 · Re-audit and report] -->|you verify| E((done))
  D -.->|none convinces you| D
```

1. **Setup.** Starts your app, maps its routes and components, screenshots every route on desktop and mobile, and writes smoke tests for the main flows before touching anything.
2. **Audit.** One agent per screen judges it as a designer would; one agent per rule family checks every rule across the project; one reads the frontend code. A second agent tries to refute each finding before it counts.
3. **Direction.** Asks you a few questions, then three designers each redesign your most representative screen from a different idea. You get an HTML page with the findings and the three samples, each with a short system sheet: its palette, its type and the components of that screen. The sheet for the whole product is written for the one you choose.
4. **Foundations.** Refactors the frontend with a pixel comparison proving nothing changed visually, then builds the tokens and shared components and converts one screen as a pilot.
5. **Implementation.** One task per route, each verified against screenshots by an agent that did not write it. The main session integrates and runs the build and tests.
6. **Re-audit and report.** The auditors run again on the result, at most twice, and you receive a report with a before/after comparison of every route and a list of what to verify by hand.

The three stops are the choice of direction, the approval of the pilot screen and the final verification.

Everything happens on a new branch, `overhaul/<date>`, which the skill never merges or pushes. Its working files live in `.overhaul/`, which it adds to `.gitignore`; the reports are `.overhaul/report/findings.html` and `.overhaul/report/final.html`. A run that is interrupted resumes from where it stopped when you invoke the skill again.

## Requirements and cost

- Claude Code, with the project in a git repository and a clean working tree.
- Node 20 or later, which current Playwright requires, and an app that can be started locally. A real browser is mandatory: if the app cannot run, the skill stops and asks for what is missing.
- Playwright. If the project does not have it, the skill installs `@playwright/test` as a dev dependency after telling you.
- Optional: Node 22 or later and network access, for the [platform guides](#current-web-platform). Without them the run continues on its built-in practices.

A run launches dozens of agents and is expensive. On the five-route fixture in this repository:

| Phase | Subagent tokens |
| --- | ---: |
| Audit | about 4.8 million |
| Three directions, their critiques and the design contract | about 3.4 million |
| Refactor, foundations, four route conversions and integration | about 3.7 million |
| **Before the re-audit** | **close to 12 million** |

That is enough to exhaust a subscription's weekly allowance in one night. The audit alone is the cheap way to see what it finds, and every fan-out waits for your approval of its estimate.

## Install

As a plugin:

```
/plugin marketplace add jupiutrera/overhaul
/plugin install overhaul@overhaul-marketplace
```

As a personal skill, without the plugin's agent types and named workflows:

```
cp -r skills/overhaul ~/.claude/skills/overhaul
```

The plugin is the cheaper way to run it. Its agent types list the tools each kind of agent needs, and an agent re-reads its tool definitions on every call it makes. Measured on one machine, an auditor of the plugin started with 7,000 tokens of context and an agent that inherits the session's whole tool set with 35,000; the audit of the five-route fixture made 475 such calls.

## Use

```
/overhaul                               full redesign
/overhaul review                        audit and fix, keeping the current visual identity
/overhaul audit                         findings report only; no project file is modified
/overhaul redesign src/app/settings     limit the scope to one area
/overhaul bold                          full redesign at the highest imagination level
```

Installed as a plugin, the command is also available as `/overhaul:overhaul`.

### Imagination level

A redesign starts by asking how far the three directions may move from the product as it is, unless the command already says:

| Level | The directions may |
| --- | --- |
| `conservative` | give the product a new identity on the structure it has today |
| `balanced` | also recompose the screens around what their users come to do |
| `bold` | start each from its own idea of the screen and show the same content in another form, a table as a board or a timeline |

Every level keeps the product's functions, data and accessibility. The level also sets how far apart the three directions must be, so that they are not one layout in three colorways; [`imagination.md`](skills/overhaul/reference/imagination.md) has the definitions.

### Models

The main session integrates, so run it on the strongest model you have. Subagents use `opus` for work that needs judgment (screen audits, art direction, shared components, logic) and `sonnet` for mechanical work (rule checks, verification of findings, restyling one route). The mapping is stored in `.overhaul/state.json` and can be changed there, together with the reasoning effort of the two roles that run below the session's level: rule-family auditors at `medium` and the verifiers of findings at `low`.

When the Workflow tool is available the fan-outs run as scripts; otherwise the main session launches the same agents with the same instructions.

## The rulebook

The rules are plain Markdown in [`skills/overhaul/reference/rules/`](skills/overhaul/reference/rules/), each with a stable id such as `BTN-07` or `INP-15`:

- `app/`: 26 sections for product UI, from anti-slop and buttons to tables, charts, settings and dark mode.
- `landing/`: 9 sections for marketing pages.
- `writing.md`: rules for text, applied to the product's copy and to everything the skill writes.

[`sources.md`](skills/overhaul/reference/rules/sources.md) gives the study or standard behind the rules that have one, with what kind of support it is: a WCAG criterion, a study with its sample, or guidance with nothing measured.

Edit the rules to match your own standards; agents read the files, not a copy baked into a prompt. The Spanish originals are in [`docs/`](docs/).

### Current web platform

Agents write the web they learned in training, and browsers have moved since. Before building a dialog, a menu, a form or another interface pattern, the agents of a run look it up in [modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance), the guides the Chrome team publishes with the Edge, Firefox and MDN teams. Each guide names the native feature to use, how far browsers support it, and the fallback for those that lack it.

- The guides are read at run time through `npx`, so they are as recent as the package's weekly release. Nothing from them is copied into this repository, and the package's telemetry is switched off on every call.
- Setup reads the project's browser target from its browserslist, its build target or its documentation. With none stated, features that are Baseline Widely available are used as they are, and newer ones ship with a fallback.
- The code auditor also runs the package's scan for outdated patterns and reports what costs something under practices FE-27 to FE-29 in [`frontend-practices.md`](skills/overhaul/reference/code/frontend-practices.md).

## Development

```
git clone https://github.com/jupiutrera/overhaul.git
cd overhaul
npm install
npx playwright install chromium
npm test              # Workflow scripts and kit scripts, no browser, no agents
npm run test:smoke    # the report template's flows in a real browser
```

The plugin has no runtime dependencies; `package.json` only holds the tooling to test it. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to change a rule, a brief or a script, how to measure what a change costs with the fixtures, and how to record the pictures of this page again.

### Repository layout

```
.claude-plugin/        plugin and marketplace manifests
agents/                auditor, verifier, designer, implementer
skills/overhaul/
  SKILL.md             entry point
  reference/phases/    one file per phase
  reference/briefs/    the instruction each kind of subagent receives
  reference/rules/     the rulebook
  reference/code/      frontend practices and the platform lookup guide
  workflows/           Workflow scripts for the three fan-outs
  scripts/             capture, probe, sweep, diff, merge-findings, consolidate, prior, pick, build-report, decide, platform
  templates/           HTML report and its labels (English, Spanish)
fixtures/              two flawed projects with their planted flaws listed, a scorer and a usage counter
evals/                 prompts and graders: when the skill starts, and what it leaves alone
tests/                 unit tests and the report's smoke tests
scripts/media/         the recorder of the GIFs on this page
docs/                  brand, and the rule sources in Spanish
```

### Testing the plugin on a fixture

`fixtures/flawed-app` and `fixtures/flawed-landing` each contain an `EXPECTED-FINDINGS.json` listing the flaws planted in them. Run `/overhaul audit` inside one, then score the result:

```
node fixtures/score.mjs fixtures/flawed-app
```

It reports how many planted flaws were caught, which were missed, and which findings match no planted flaw. To see what the agents of that run used, pass the session's transcript folder to the usage script:

```
node fixtures/usage.mjs ~/.claude/projects/<project>/<session id>
```

It prints, per role, the calls made, the context at the start and at its largest, cache reads and writes, and output.

## Contributing

Bug reports from real runs, new rules with a source behind them, and measured savings in tokens are the contributions that help most. Read [CONTRIBUTING.md](CONTRIBUTING.md) first; everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md). Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). The brand is described in [docs/brand.md](docs/brand.md); the changes between versions are in [CHANGELOG.md](CHANGELOG.md).
