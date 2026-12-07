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
  <img src="assets/readme/landing.gif" width="960" alt="A violet landing page with a centered headline is wiped along a vertical seam into three redesigns of its first view: one built on a train graph of 1885, one around a gold pocket watch, one on a metro line. The last one then gains an old road map behind a very large product name.">
</p>

<p align="center"><sub>The landing of <code>fixtures/flawed-landing</code> as it was, the three directions one run proposed for it, and the chosen one after the note its user wrote at the gate. The images are <a href="#image-credits">credited below</a>.</sub></p>

---

overhaul is a Claude Code plugin. One session coordinates groups of agents: they capture every route in a real browser, check it against a written rulebook, design three art directions on your own screen for you to choose from, apply the chosen one across the project, and hand back a before/after report.

It stops for your decision three times, and before each group of agents starts it shows how many will run and on which model.

- [Quick start](#quick-start)
- [See it work](#see-it-work)
- [The problem](#the-problem)
- [How it works](#how-it-works)
- [Requirements and cost](#requirements-and-cost)
- [Install](#install) and [use](#use)
- [The rulebook](#the-rulebook)
- [Eval](#eval)
- [Limitations](#limitations)
- [What I learned](#what-i-learned)
- [Development](#development)
- [Image credits](#image-credits)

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

The recordings come from two runs on the fixtures of this repository. One, on 7 December 2026, took the landing page in `fixtures/flawed-landing` through setup, audit and direction at the `bold` level, and stopped once a direction was chosen. The other took the app in `fixtures/flawed-app` through all six phases. Both sessions were held in Spanish, so their reports are too: the reports are written in the language you use with Claude, while the interface text stays in the product's own language.

### Three directions for one landing

The landing sells an invented collaboration tool, FlowSync, with a violet gradient, four buttons in a row and figures nobody measured. Three designers each rebuilt its page from a different idea, as working HTML:

- **A · Horario** reads the product as a shared timetable. Its first view is the train graph of the Paris to Lyon line that Étienne-Jules Marey published in 1885, with one train drawn in blue.
- **B · La máquina** reads it as a watchmaker's bench. A London pocket watch of about 1760 sits inside the product's name and turns with the scroll until its movement faces the visitor, where the features are labelled on its parts.
- **C · La línea** draws the page as one metro line. A ticket leaves the «o» of the name and rides the line down through the features to the plans.

Nobody handed the designers of A and B those images. Each searched open collections, checked the license and wrote the credits page of its sample.

<img src="assets/readme/landing-watch.gif" width="720" alt="Direction B: as the page scrolls, a gold pocket watch with a dark blue dial turns on its axis, shows its edge, and stops with its engraved movement facing the visitor, where six features are labelled on its parts.">

<img src="assets/readme/landing-line.gif" width="720" alt="Direction C: a blue ticket leaves the letter o of a very large FlowSync set over an old road map, rides a thick blue line down past the headline and the first stations, and ends on a green line beside three plans drawn as branch lines with six stops each.">

Each direction of a landing is built around one such piece, which stands for something of the product and moves the way its direction says. The recording of C cuts from its third station to the plans.

These are samples, one page each, made to be judged at the gate. This run stopped there, so the landing itself was not rebuilt. The design contract written for the chosen direction is in [`docs/examples/flawed-landing/DESIGN.md`](docs/examples/flawed-landing/DESIGN.md), in Spanish like the session.

### Choose a direction

<img src="assets/readme/directions.gif" width="960" alt="The findings report of the landing run: the three directions are shown one after the other inside the page, then the system sheet of C, then C is chosen with a note and the page gives the message for Claude.">

The three samples are on one page with the findings. You switch between them, read the system sheet of each, and choose one with a note, such as "with the typeface of A". If none convinces you, a form under them asks for three new ones.

In this run the choice was C, and the note said «me gusta esta, añade alguna imagen chula»: I like this one, add a cool image. The session answered with an image it had found for that direction and with ways to take the direction further, one of them from the designer's own list. Four changes were accepted: a road map of 1675 behind the first view, an opening cover with the name, a third photograph, and the plans drawn with the same six stops as the line. The designer revised its sample, and the recording above was made after that. The third photograph came back as a labelled slot, because no picture it found passed the rules for images.

<img src="assets/readme/landing-gate.png" width="960" alt="Two captures of the first view of direction C. On the left, as proposed: a large headline, a small blue photograph and the start of the line. On the right, after the note: the name FlowSync very large over a grey road map of 1675, with the ticket in its letter o.">

### Read the findings

<img src="assets/readme/findings.gif" width="960" alt="The findings report filtered to high severity and visual findings; one finding opens with its rule, its fix and a screenshot, which is then enlarged.">

Each finding is one line: severity, id, rule, title and `file:line`. The rail filters by severity, kind and screen. An open finding shows the rule it breaks, the evidence a second agent checked before it counted, and the fix. The audit of the landing ran with five of its auditors and left 54 findings after verification and merging: 19 high, 25 medium and 10 low.

### Compare before and after

<img src="assets/readme/before-after.gif" width="960" alt="Four screens of a test app wiped from before to after along a vertical seam: the dashboard, the project list, a project page and the settings.">

Four screens of `fixtures/flawed-app` before and after the run that went through all six phases. Every frame comes from the captures that run took.

<img src="assets/readme/compare.gif" width="960" alt="The final report: the seam is dragged across the dashboard from the old design to the new, then the dark theme is shown, then both side by side.">

The final report puts every route of the baseline next to the result, on desktop and mobile, in light and dark, in each state the setup captured. It also lists the checks that ran before and after, the findings that were deferred with the reason, and what you should verify by hand.

## The problem

Ask a coding agent to improve the UI of a project and it improves the screen in front of it. It does not look at every route, it has no written standard to check against, it grades its own work, and what it produces drifts toward one template: the violet gradient, a card around everything, an emoji for every icon.

A redesign of a whole product needs what a design team brings: an inventory of every screen, a standard, more than one proposal to choose from, and somebody other than the author checking each change. This plugin gives those roles to separate agents and keeps three decisions for you.

## How it works

```mermaid
flowchart TD
    S["1 Setup<br/>start the app, map the routes,<br/>screenshot desktop and mobile,<br/>write smoke tests"] --> A

    subgraph A["2 Audit: first group of agents"]
        direction LR
        A1["Route auditors<br/>one per screen"] --> AV["Verifiers try to<br/>refute each finding"]
        A2["Rule-family auditors<br/>one per family"] --> AV
        A3["Code auditor"] --> AV
    end

    A --> D

    subgraph D["3 Direction: second group"]
        direction LR
        D1["Three designers<br/>one sample each"] --> D2["A critic per sample"] --> D3["One revision"]
    end

    D --> G1{{"You choose a direction"}}
    G1 --> F["4 Foundations<br/>refactor proved by pixel comparison,<br/>tokens, shared components, pilot screen"]
    F --> G2{{"You approve the pilot"}}
    G2 --> I

    subgraph I["5 Implementation: third group"]
        direction LR
        I1["Implementers<br/>one task per route"] --> I2["Verifiers that did not<br/>write the task"]
    end

    I --> R["6 Re-audit, at most twice,<br/>and a before/after report"]
    R --> G3{{"You verify the result"}}
```

The main session coordinates and integrates. Each group runs as a Workflow script where that tool is available, and every agent gets a written brief, a tool allowlist and its own part of the working files.

1. **Setup.** Starts your app, maps its routes and components, screenshots every route on desktop and mobile, and writes smoke tests for the main flows before touching anything.
2. **Audit.** One agent per screen judges it as a designer would; one agent per rule family checks every rule across the project; one reads the frontend code. A second agent tries to refute each finding before it counts.
3. **Direction.** Asks you a few questions, then three designers each redesign your most representative screen from a different idea. You get an HTML page with the findings and the three samples, each with a short system sheet: its palette, its type and the components of that screen. The sheet for the whole product is written for the one you choose. On a landing the samples carry real images: captures of your product, your own files, or openly licensed photographs, engravings and museum objects, and a labeled slot where only you have the picture. Each landing sample is built around one piece that stands for something of your product, an object, a scene or a moment, and moves the way its direction says. You are asked for two or three pages you admire, and when you choose, the designer shows you how its direction could go further.
4. **Foundations.** Refactors the frontend with a pixel comparison proving nothing changed visually, then builds the tokens and shared components and converts one screen as a pilot. On a landing, the pilot comes with questions about its pace and its first view, and with what could be added to it and at what cost.
5. **Implementation.** One task per route, each verified against screenshots by an agent that did not write it. The main session integrates and runs the build and tests.
6. **Re-audit and report.** The auditors run again on the result, at most twice, and you receive a report with a before/after comparison of every route and a list of what to verify by hand.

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

A run on one page that stops at the direction gate costs much less. The landing run shown above launched 21 agents and used about 2.2 million subagent tokens: 0.4 million for an audit cut down to five auditors and their verifiers, 1.5 million for the three directions and their critiques, and 0.3 million for the revision asked for at the gate and the design contract.

### What it runs and fetches

The plugin has no hooks and no MCP server. Everything below happens after you invoke `/overhaul`, inside your project:

- It starts your app with the project's own command and drives it with Playwright in a local Chromium.
- It creates the branch `overhaul/<date>`, commits there, and writes its working files to `.overhaul/`. It does not merge or push.
- With Node 22 or later it reads the platform guides by running `npx modern-web-guidance`, with that package's telemetry switched off.
- On a landing, `image.mjs` searches the public APIs of Openverse, Wikimedia Commons and The Metropolitan Museum of Art and downloads the images a designer picks. A search names what is in the frame and never the product, the company or a person.
- When you give it pages you admire, it opens those addresses in the browser to screenshot them. A sample may load its typefaces from Google Fonts.

Apart from that, the only thing that leaves your machine is what Claude Code sends to the model.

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

## Eval

The audit is the part that can be scored without a person, because a planted flaw is either found or not. `fixtures/` holds two projects that are flawed on purpose, each with the list of what was planted in `EXPECTED-FINDINGS.json`: 82 flaws in a five-route React app and 37 in a landing page. `/overhaul audit` runs on the fixture and `fixtures/score.mjs` counts the planted flaws that the audit found.

A planted flaw counts as caught when a finding cites the same rule, when it cites a neighbouring rule of the same section in the same file or route, or, for code problems that have no rule id, when a frontend-practice finding points at the same file.

| Fixture | Planted flaws | Caught | Visual | Behavior | Code | Findings written |
|---|---|---|---|---|---|---|
| `flawed-app`, 5 routes | 82 | **79 (96 %)** | 29 of 29 | 28 of 28 | 22 of 25 | 485, of which 250 remain after merging duplicates |
| `flawed-landing` | 37 | **34 (92 %)** | 26 of 27 | 2 of 2 | 6 of 8 | 180, not consolidated |

Audits of 23 and 24 November 2026, with `opus` for the roles that judge and `sonnet` for the ones that check. On the app, 69 of the 79 were caught on the exact rule or a neighbouring one and 10 as code findings; 16 auditors ran: one per route, one per rule family and one for the code.

Five of the six misses are code problems: an anchor that lands under a sticky header (missed in both fixtures), hard-coded colors with no tokens, clickable `div`s, images with no `alt`. The sixth is a card that changes size on hover.

**What this number is not.** It is recall against flaws that were planted with the rulebook in hand. It says nothing about precision: 407 of the 485 findings on the app match no planted flaw, and they are either real flaws nobody planted or false positives. Nobody has labelled them.

### When the skill should and should not start

`evals/` holds four cases for `claude plugin eval`, each a prompt with graders, run with and without the plugin loaded: a request for a redesign must start the skill at its setup phase, `/overhaul audit` must stay in audit mode, a redesign must ask how far it may go, and a request to make one button bigger must stay a small change.

| Case | Passes with the plugin | Passes without it |
|---|---|---|
| A request for a redesign starts at the setup phase | 3 of 3 | 2 of 3 |
| A redesign first asks how far it may go | 3 of 3 | 0 of 3 |
| `/overhaul audit` stays in audit mode | 3 of 3 | 3 of 3 |
| A request to enlarge one button stays a small change | 3 of 3 | 3 of 3 |

Run on 27 November 2026 with Claude Code 2.1.332: three runs per case with the plugin and three without, and LLM graders that take three votes. The skill was invoked in all nine runs of the three cases where it should be.

Two of the cases pass without the plugin too. They are there to catch a regression, the skill taking over a request that does not need it, and do not show what the plugin adds.

```
claude plugin eval .
```

## Limitations

- **The fixture score measures recall only**, and against flaws that were planted by reading the rulebook. It does not say whether the rulebook is right or how many of the other findings are noise.
- **The scores are older than the plugin.** Both audits ran before the agents got tool allowlists and a lower reasoning effort for checks, and before the rulebook was extended on 25 and 26 November. Those changes were made to cut cost and have not been scored again.
- **One audit per fixture.** There is no measure of how much the result changes from run to run.
- **Only the audit is scored.** Whether a direction is good is decided by the person who chooses it, and whether a route was converted well by the verifier agents, the screenshots and the final review. There is no number for the redesign itself.
- **The landing pictures show samples, not a finished page.** That run stopped at the direction gate. Its pilot, and the piece of the chosen direction built into the real landing, have not been run.
- **It is expensive.** Close to 12 million subagent tokens for a full run on a five-route app, before the re-audit. The first full run used up a weekly allowance.
- **Claude Code only**, and the project has to run locally in a real browser.
- **The rulebook is one set of standards.** `sources.md` says which rules rest on a WCAG criterion or a study and which are guidance with nothing measured behind them.

## What I learned

Each of these comes from something that went wrong in a real run, and the commit that fixed it says so.

- **The first real run fails in ways a dry run does not.** A network error killed six auditors and forced a second workflow run. The scripts now retry an agent that returns nothing, and their control flow (fan-out, retry, verification, refusal of overlapping file ownership) is tested against stand-ins for the runtime, with no agents launched.
- **The cost is in what agents re-read, not in what they write.** An agent re-reads its tool definitions on every call. Giving each agent type only the tools its brief uses took an auditor from 35,000 tokens of starting context to 7,000, in an audit that makes 475 calls.
- **Measure before cutting.** `fixtures/usage.mjs` adds up, per role, what the agents of a run used, from the transcripts on disk. It showed that reasoning was 40 to 74 % of what agents wrote, which is why the roles that only check a claim against a line or a screenshot now run at a lower effort.
- **Agents and git do not mix.** Designers committed their samples into the project, and a stash by the integrating session then pulled those files from under agents that were still running. Every brief now forbids git commands, and the integrator may not stash, reset or switch branches while agents run.
- **A pixel comparison is only as good as its captures.** Two captures of the same code differed by a few pixels because an animation was caught half-way. Captures now jump running animations to their end, and a refactor is judged only after two baselines have been compared with each other.
- **A usage limit is a state, not an error.** The first full run hit the weekly limit in the middle of the re-audit. A refused launch is now a point to stop and resume from, not a failure to retry.
- **A full-page screenshot hides a piece that moves with the scroll.** The capture of the watch's page showed an empty band where the watch stays in place while it turns. A direction whose piece follows the scroll is now judged from frames taken at several scroll positions.
- **A license covers the photograph, not the people in it.** One designer chose a CC BY snapshot of a relay race in which two young people can be recognized, and its critic let it pass. The imagery guide now rules out recognizable private people and any minors, and the recordings on this page leave that photograph out.
- **People choose the direction that leads with type, then ask for an image.** It happened in the two runs measured. A direction that does not lead with imagery now names an image it has found, ready to be added at the gate.
- **The author does not grade the work.** A finding counts after another agent has tried to refute it, and a converted route is checked by an agent that did not write it.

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
scripts/media/         the recorder of the pictures on this page
docs/                  brand, the rule sources in Spanish, and the design contract of the landing run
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

It prints, per role and for the main session, the calls made, the context at the start and at its largest, cache reads and writes, and output. With `--breakdown` it also shows what filled each role's context: the kit's briefs and rules, state files, source files, screenshots, command output, or what the model wrote itself.

## Image credits

The samples in the pictures of this page use images from open collections:

- Étienne-Jules Marey, after Charles Ibry, graph of the trains on a railway line, from *La méthode graphique*, 1885. Public domain, from [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?title=File:Marey_-_La_m%C3%A9thode_graphique,_1885.djvu&page=48).
- Charles Cabrier II, pocket watch, London, about 1760. [The Metropolitan Museum of Art, object 194052](https://www.metmuseum.org/art/collection/search/194052), CC0.
- John Ogilby, *The Road from London to the City of Bristol*, 1675. Public domain, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:John_Ogilby_-_The_Road_from_London_to_the_City_of_Bristol_(1675).jpg).
- *Postman with bike handing letter to King George V*, Library of Congress. Public domain, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Postman_with_bike_handing_letter_to_King_George_V_LCCN2002699788.jpg). Cropped to the two hands and toned blue.

## Contributing

Bug reports from real runs, new rules with a source behind them, and measured savings in tokens are the contributions that help most. Read [CONTRIBUTING.md](CONTRIBUTING.md) first; everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md). Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). The brand is described in [docs/brand.md](docs/brand.md); the changes between versions are in [CHANGELOG.md](CHANGELOG.md).
