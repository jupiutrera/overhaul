# Contributing to overhaul

Thank you for taking the time. overhaul is a set of Markdown instructions, a few Node scripts and an HTML template, so most changes are small in lines and large in effect: one sentence in a brief reaches every agent of every run. This guide is about making those changes safely.

By taking part you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).

## What helps most

- **A bug from a real run.** What you ran, on what kind of project, the phase where it went wrong, and the files under `.overhaul/` that show it. The [bug report form](https://github.com/jupiutrera/overhaul/issues/new?template=bug_report.yml) asks for each of these.
- **A rule with a source.** A new rule, or a change to one, with the study, standard or guideline behind it. The [rule proposal form](https://github.com/jupiutrera/overhaul/issues/new?template=rule_proposal.yml) has the fields.
- **A measured saving.** A change to a brief, a phase or a script that costs fewer tokens or fewer agent calls for the same findings, with the numbers from both runs.
- **A planted flaw.** A new flaw in one of the fixtures, listed in its `EXPECTED-FINDINGS.json`, for a rule that no fixture exercises yet.

For anything larger than a fix, open an issue before writing the change so that we agree on the direction first.

## Set up

You need Node 20 or later, git, and for the browser tests Chromium through Playwright.

```
git clone https://github.com/jupiutrera/overhaul.git
cd overhaul
npm install
npx playwright install chromium
```

To try your copy in Claude Code, add it as a local marketplace and install the plugin from it:

```
/plugin marketplace add ./path/to/overhaul
/plugin install overhaul@overhaul-marketplace
```

After you edit a file, reinstall the plugin or start a new session so that Claude Code reads the new version.

## Where things live

| You want to change | Edit |
| --- | --- |
| What the session does in a phase | `skills/overhaul/reference/phases/0N-*.md` |
| What one kind of subagent is told | `skills/overhaul/reference/briefs/*.md` |
| The tools an agent type may use | `agents/*.md` |
| A rule of the rulebook | `skills/overhaul/reference/rules/` |
| How a fan-out launches and retries agents | `skills/overhaul/workflows/*.js` |
| Capture, probes, merging, the reports | `skills/overhaul/scripts/*.mjs` |
| The look or the flows of the reports | `skills/overhaul/templates/report.html`, its contract in [DESIGN.md](DESIGN.md) |
| The text of the reports | `skills/overhaul/templates/labels.en.json` and `labels.es.json`, always both |

`SKILL.md` is the entry point and stays short: it points to the phase files and holds only what every phase needs.

## Rules

Each rule is one line with a stable id, its check type and the rule itself:

```
- **BTN-07** `code` States never change the layout size: use `outline` or `box-shadow`; do not add a border or change `font-weight`.
```

- Ids are never renumbered or reused. A new rule takes the next free number of its section; a rule that goes away leaves its number empty.
- The check type is `code`, `visual` or `runtime`, and says how an auditor gets evidence for it. See [the rulebook's README](skills/overhaul/reference/rules/README.md).
- A rule that rests on a study or a standard gets an entry in [`sources.md`](skills/overhaul/reference/rules/sources.md) saying what kind of support it is: a WCAG criterion, a study with its sample, or guidance with nothing measured. Read the source yourself; do not cite from a summary.
- A new section has to be placed in an audit family in `families.json`, or no auditor will read it.
- Changes to the rules that came from the Spanish originals are recorded in [`docs/cambios-reglas.md`](docs/cambios-reglas.md).

## Briefs, phases and workflows

A change here reaches every agent, so it needs evidence that it works and what it costs.

1. Run `/overhaul audit` in `fixtures/flawed-app` (or `fixtures/flawed-landing`, if the change is about landings) before your change and after it.
2. Score both runs against the planted flaws:

   ```
   node fixtures/score.mjs fixtures/flawed-app
   ```

3. Count what each run used, from the session's transcript folder. Start each run in a new session, so the main session's figures are the run's alone:

   ```
   node fixtures/usage.mjs ~/.claude/projects/<project>/<session id> --breakdown
   ```

4. Put both tables in the pull request. A change that finds the same flaws for fewer tokens is welcome; a change that finds fewer flaws needs a reason.

An audit of the fixture uses millions of tokens. If you cannot afford two runs, say so in the pull request and describe what you checked instead; a maintainer can run the comparison.

The evals in `evals/` check when the skill should start and when it should stay out of the way, for instance that a request to make one button bigger does not start a redesign. Run them with `claude plugin eval .` after changing `SKILL.md` or the plugin's description.

## Scripts and the report template

The scripts are plain Node with no dependencies, and the template is one self-contained HTML file. Keep both that way: a run must work on a machine where nothing but Node is installed.

```
npm test              # workflow control flow and the kit scripts; no browser, no agents
npm run test:smoke    # drives the report's flows in Chromium
```

A change to a script comes with a test in `tests/scripts.test.mjs`; a change to a flow of the report comes with a step in `tests/report.smoke.test.mjs`. The report follows [DESIGN.md](DESIGN.md): if your change departs from it, change the contract in the same pull request and say why.

## Writing

Everything in this repository that a person or an agent reads follows [`writing.md`](skills/overhaul/reference/rules/writing.md): briefs, rules, reports, documentation and commit messages. In short, start with the fact, use the specific name or figure, keep one word for one concept, and stop when the content ends. Agents copy the style of the instructions they receive, so a padded brief produces padded findings.

The plugin's files are in English. The reports are written in the language the user speaks with Claude, which is why every label exists in `labels.en.json` and `labels.es.json`.

## Commits and pull requests

- Work on a branch of your fork and open the pull request against `main`.
- One topic per pull request. A new rule and a refactor of `capture.mjs` are two pull requests.
- Commit messages are one line in the imperative, in sentence case and without a type prefix, saying what the change does: `Keep the second re-audit round to what is still open`. Add a body when the reason is not obvious from the diff.
- `npm test` and `npm run test:smoke` pass. CI runs both on every pull request.
- If the change is visible to users, add a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md).

## The pictures of the README

The pictures in `assets/readme/` are recorded from two real runs, with the current report template, by a script that takes one screenshot per frame:

```
npm run media -- --state <app>/.overhaul --landing <landing>/.overhaul
```

- `--state` is the `.overhaul` folder of a run that reached the final report. The before-and-after pictures come from it. Without it, the script looks for a run on the app fixture at `.testrun/flawed-app/.overhaul`.
- `--landing` is the `.overhaul` folder of a run on a landing that reached the direction gate, inside the folder of that landing. The directions, their moving pieces, the gate and the findings come from it. Without it, the script looks at `.testrun/flawed-landing/.overhaul`.

Git ignores `.testrun/`. The script needs ffmpeg on `PATH`. `--only landing,pieces` records a subset; `scripts/media/record.mjs` lists the scenes. One scene, `film`, is recorded only when `--only` names it: it writes a short MP4 of the landing run to `.testrun/promo/`, to go with a post. Record the pictures again when a change to the template makes them out of date.

The scenes of the landing run know the samples of that run: where the watch finishes its turn, and which photograph to stop before because it shows people who can be recognized. A new landing run needs those lines of `pieces()` and `film()` looked at again.

## Releases

Maintainers release from `main`:

1. Move the `Unreleased` entries of the changelog under the new version and date.
2. Set the same version in `.claude-plugin/plugin.json` and in the README badge.
3. Tag the commit `vX.Y.Z` and publish a GitHub release with the changelog entries.

Versions follow [semantic versioning](https://semver.org/). For this plugin, a breaking change is one that makes an existing `.overhaul/` folder unreadable, removes a command, or changes a rule id.
