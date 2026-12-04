# Changelog

All notable changes to overhaul are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [semantic versioning](https://semver.org/); for this plugin a breaking change is one that makes an existing `.overhaul/` folder unreadable, removes a command or changes a rule id.

## [Unreleased]

### Changed

- On a landing, imagery is part of every direction. Each lens states what its images show, where one leads and their treatment, at least two of the three directions lead with an image, and the samples show real ones: captures of the product, files of the project, or openly licensed photographs. Where only the owner has the image, the sample leaves a slot with a brief, and the user is asked for the file when they choose. `DESIGN.md` has an "Imagery" section that implementers and verifiers follow.
- Landing rules: MEDIA-02 now bars generic photos whatever their source instead of stock photos as such, and HERO-04 accepts a photograph of the object, the place or the result when the product is not software. New rules MEDIA-08 to MEDIA-14 say when a landing needs an image, what each one has to do, how it is cropped, that it claims nothing false, and that a photo the project does not own is stored with its license.

- The integrator offers a fresh session at the end of each phase: `/clear` and `/overhaul` resume from `state.json` with a small context. In a measured run the main session read 148 million tokens, two thirds of what all the subagents read, because its context grew past 700,000 tokens.
- Verifiers read the lines a finding cites instead of whole files, and route auditors, the code auditor and implementers read a large file by its outline. Source files were 41 to 54 % of what subagents re-read in two measured runs.
- An audit round is prepared by `args.mjs` from a plan written once: each auditor reads its parameters from a file, so the integrator no longer writes them into the Workflow call, and the re-audit rounds no longer need a hand-built copy of the args.
- The recipes for runtime rules moved from `probe.md` to `probe-recipes.md`, which only the auditors read.
- The findings and final reports follow a new design contract, direction C "Diagnóstico", in `DESIGN.md`: each finding is one diagnostic line on named columns, the filters live in the rail, the directions are an index instead of a carousel, and the report downloads nothing to draw itself.

### Added

- Kit script `image.mjs`, which finds photographs under CC0, the Public Domain Mark or CC BY on Openverse, with no key, and saves the chosen ones with their source, author and license in `credits.json`.
- Smoke tests that drive the report's flows in Chromium: choosing a direction, asking for new ones, filtering findings, comparing before and after, and ticking the verification list.
- A development `package.json`, so that `npm test` and `npm run test:smoke` run from the repository root.
- CI also runs on macOS, runs the report's smoke tests, and checks that the manifests parse and that every label exists in both languages.
- Contributor documentation: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, issue forms for bugs, features and rules, and a pull request template.
- `scripts/media/record.mjs`, which records the GIFs of the README from a real run.
- `fixtures/usage.mjs` counts the main session as well as the subagents, and `--breakdown` shows what filled each role's context: kit, state, source files, screenshots, command output or the model's own writing.
- Kit scripts `args.mjs` (audit round args from the plan), `findings.mjs` (statuses from verdicts, or set by hand) and `state.mjs` (one field of `state.json` at a time), and `pick.mjs` commands `evidence` (the lines each finding cites), `outline` (a file's blocks with their line ranges) and `summary` (one line per task of a wave).

## [0.1.0] - 2026-11-27

The first version, built and tested between 23 and 27 November 2026.

### Added

- The `/overhaul` skill and its plugin: setup, audit, direction, foundations, implementation, and re-audit with a report, with three stops for the user's decision.
- Modes `review`, `audit` and a scope argument; imagination levels `conservative`, `balanced` and `bold` that set how far the three directions may move and how far apart they must be.
- A rulebook of 26 sections for product UI, 9 for landing pages and one for writing, each rule with a stable id and a check type, and `sources.md` with the study or standard behind the rules that have one.
- Four agent types (auditor, verifier, designer, implementer), each given only the tools its briefs use.
- Workflow scripts for the audit, directions and implementation fan-outs, which retry a dead agent once.
- Kit scripts: deterministic capture, probes with and without JavaScript, sweeps, pixel diff, merging and consolidation of findings, prior findings for re-audits, picking the sample screen, building the reports, and `decide.mjs`, which takes the choice of direction from the report page.
- `platform.mjs`, which looks up current web platform practice in Google Chrome's modern-web-guidance before an agent writes interface code.
- Fixtures with planted flaws, `score.mjs` to score a run against them, and `usage.mjs` to count what the agents of a run used.
- Evals for when the skill should start and when it should not, with their results and the fixture scores in the README: 79 of 82 planted flaws caught in the app and 34 of 37 in the landing page.
- CI for the workflow and script tests on Linux and Windows, and builds of the two fixtures.
- The brand: the mark, the wordmark and the colours in `docs/brand.md`.

### Changed

- Agents run at a lower reasoning effort where the job is a check, read only their part of the kit, and group their tool calls.
- Only the chosen direction gets a full system sheet; the foundations are built in three short tasks; the second re-audit round covers only what is still open.

[Unreleased]: https://github.com/jupiutrera/overhaul/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/jupiutrera/overhaul/releases/tag/v0.1.0
