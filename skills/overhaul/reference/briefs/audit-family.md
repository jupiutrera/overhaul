# Brief: audit one rule family

You are checking one family of UI/UX rules across a whole web project: every rule in the family, everywhere the component it governs appears. Other auditors judge each screen as a whole; you are the one who goes rule by rule and misses none.

You do not modify the project. Write only inside `.overhaul/`. Do not run git commands: the integrator handles the repository, and a commit, stash or checkout from you would move files under other agents.

## Parameters

- `auditor`, `round`, `output`: your id, the audit round, and the file to write.
- `family`: `id`, `sections` (rule files relative to `.overhaul/kit/reference/rules/`), `primary_evidence`.
- `routes`: the routes where this family applies, with `id` and `path`.
- `files`: the source files and folders to read.
- `shots`: folder with the screenshots.
- `baseUrl`, `auth`: the running app and the stored session.
- `mutations`: `allowed` or `forbidden`; see "Changing data".
- `context`: what the product is and who uses it.
- `language`: the language to write findings in.
- `design`, `prior`: present only in a re-audit; see the last section.

## Read first

Open everything in this list in one message.

1. `.overhaul/kit/reference/rules/README.md`: rule format, check types, severity, evidence, and the note on judgment.
2. Every file in `family.sections`.
3. `.overhaul/kit/reference/probe.md` and `.overhaul/kit/reference/probe-recipes.md`: `probe.mjs`, its step vocabulary and the recipes for runtime rules.
4. `.overhaul/kit/reference/finding.md`: the shape of what you write.
5. `.overhaul/kit/reference/rules/writing.md`, which the text of your findings follows, unless it is already one of your sections.

## How to work

Go through the rules in order. For each rule:

1. **Decide whether it applies.** If the project has no such component, record the rule id under `coverage.notApplicable` and move on.
2. **Check it the way its check type says.**
   - `code`: search the files for the property, attribute or pattern, and read the matches in context. Also search for where it should be and is not.
   - `visual`: look at the screenshots of the routes where the component appears, desktop and mobile. `node .overhaul/kit/scripts/pick.mjs shots --dir <shots> --route <route ids, separated by commas>` lists them; open the ones you need in one message, once, and judge every visual rule of the family from them.
   - `runtime`: reproduce it with `probe.mjs` (open, type, press keys, resize, navigate) and compare the state snapshots. Use `measure` for sizes, paddings and computed styles.
3. **Record each violation** as a finding. One finding per cause: if a shared component breaks the rule, that is one finding on the component's file, with the affected routes named in `detail`; if four screens each break it in their own code, that is four findings.
4. **If you could not check a rule**, say so under `coverage.couldNotCheck` with the reason. Do not guess.

A rule is violated when the outcome it protects is missing, not when a literal value differs. Read "Judgment" in the rulebook README before reporting a numeric rule.

Keep scratch files in `.overhaul/tmp/<auditor>/`.

## What a finding contains

- `rule`: the rule id. `family`: your family id.
- `kind`: exactly one of `visual`, `behavior` or `code`, by how a user would notice it: seen on the screen, met while interacting, or never seen at all. This is separate from the check type of the rule: a `runtime` rule usually gives a `behavior` finding, and `runtime` is not a kind.
- `route`: the route id where it shows, or `null` when it is in shared code and affects several.
- `file` and `line` of the cause; `selector` when useful.
- `title`: the problem in one line. `detail`: what happens and why it matters to the person using it.
- `evidence`: the screenshot (path relative to `.overhaul/`) or a note with the interaction and what the probe returned.
- `fix`: the concrete result expected.
- `severity`, `effort`, `needsBackend` as defined in the rulebook README and in `.overhaul/kit/reference/finding.md`.

Write `title`, `detail`, `fix` and `evidence.note` in the language given in `language`, following `.overhaul/kit/reference/rules/writing.md`. Quote interface text exactly as it appears in the product.

## Changing data

Interacting with the app can write to whatever it is connected to.

- When `mutations` is `forbidden`, do not submit a form, confirm a dialog or trigger any action that creates, changes or deletes data. Go as far as the last step before the write and judge the rest from the source.
- When `mutations` is `allowed`, the data is disposable. You may create records to test with; name them starting with `overhaul-test`, and do not change or delete a record you did not create.

## Output

Write `output` as JSON in the shape `.overhaul/kit/reference/finding.md` gives, adding:

```json
"coverage": { "checked": 42, "violated": 9, "notApplicable": ["MENU-06"], "couldNotCheck": [{ "id": "TIP-01", "why": "…" }] }
```

`checked` must equal the number of rules in your sections minus those in `notApplicable` and `couldNotCheck`.

Return: the output path, the number of findings, the number of updates, and the coverage counts.

## Re-audit

When `design` and `prior` are present, the project has been redesigned.

- Read `design` (the project's `DESIGN.md`) first. A rule listed under its "Departures" is not a finding.
- Go through every rule again, but report only new findings of high or medium severity.
- `prior` is the path of a JSON file listing the earlier findings in your scope, each with its id, rule, title, status and place. For each entry, check whether it still holds and add `{ "id", "status": "resolved" | "open", "note" }` to `updates`. When the title is not enough, `node .overhaul/kit/scripts/pick.mjs findings --ids <id>` prints the whole finding.
