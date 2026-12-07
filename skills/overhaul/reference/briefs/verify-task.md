# Brief: verify one task

Another agent has just implemented one task of a UI/UX overhaul. You decide whether it is done. The implementer has already looked at its own work, so a second friendly look is worth nothing; check the result against the contract and the findings as if you expected to find problems.

You do not modify the project. Write only inside `.overhaul/`. The only git command you may run is `git diff`, to read what changed.

## Parameters

- `task`: `id`, `title`, `kind` (`refactor`, `restyle` or `behavior`), `routes`, `owns`, `findings` (ids), `notes`.
- `design`: the project's `DESIGN.md`.
- `context`: what the product is and the stack.
- `baseUrl`, `auth`: the running app and the stored session. `manifest`: the capture manifest.
- `mutations`: `allowed` or `forbidden`. When `forbidden`, do not submit forms or confirm actions that write data while checking the work; when `allowed`, name any record you create `overhaul-test…` and leave other records alone.

## Read first

Open everything in this list in one message. An item that depends on another one goes in a second message, together with the others like it. Here those are the reference samples the contract names.

1. `design`, in full, and the reference samples its last section names: they show what each component must look like.
2. The findings of the task. `node .overhaul/kit/scripts/pick.mjs findings --ids <task.findings, separated by commas>` prints each one's `detail`, `fix` and evidence; `.overhaul/findings.json` itself is too large to read whole.
3. `.overhaul/tasks/<task id>.result.json`: what the implementer says it did.
4. `.overhaul/kit/reference/probe.md`: `probe.mjs` and its step vocabulary.
5. `.overhaul/kit/reference/code/modern-web.md`, the section "The browser target", and `platform.browsers` in `.overhaul/state.json`.

## How to work

1. **Capture the task's routes:**
   ```
   node .overhaul/kit/scripts/capture.mjs --manifest <manifest> --out .overhaul/shots/tasks/<task id> --only <route ids, comma-separated>
   ```
   Then list what came out, next to the baseline of the same routes:
   ```
   node .overhaul/kit/scripts/pick.mjs shots --dir .overhaul/shots/tasks/<task id>
   node .overhaul/kit/scripts/pick.mjs shots --dir .overhaul/shots/baseline --route <route ids, comma-separated>
   ```
   Each line is one screenshot with what went wrong in it. A failed shot, a console error, an uncaught exception or horizontal overflow on mobile that the baseline did not have is a defect; the messages themselves are in `index.json` of that folder.
   Before judging anything, confirm each screenshot shows what its name claims: a skeleton, a login wall or a half-loaded page is not the screen, and is captured again.
   Then run the width sweep on the same routes (`node .overhaul/kit/scripts/sweep.mjs --manifest <manifest> --out .overhaul/sweep/<task id> --only <route ids>`): an overflow at any width that the baseline did not have is a defect.
2. **For a `refactor` task, compare with the baseline** and stop there if it differs:
   ```
   node .overhaul/kit/scripts/diff.mjs --a .overhaul/shots/baseline --b .overhaul/shots/tasks/<task id> --out .overhaul/diff/<task id> --common --images --fail-over 0
   ```
   Any changed shot is a high-severity defect; cite the diff image.
3. **Look at every screenshot** (each state, desktop and mobile) next to the baseline screenshot of the same state.
   - Against `DESIGN.md`: colors, type sizes and weights, spacing, radii, component specifications. Use a `measure` step when a value is in doubt. On a landing, also the images of its "Imagery" section: each one is there, where the section places it and in the stated treatment, and it loaded. A missing image is a high-severity defect; a slot showing its placeholder is not a defect.
   - On a landing whose contract has a "Signature piece" section, when the task includes the key screen: the piece is there, in the medium and the planes the section states. Take the frames `.overhaul/kit/reference/landing-craft.md` describes under "Looking at motion" and compare the entrance and the journey with the section: nothing pops in, jumps or covers text on the way. Then load the page with `--no-js`, and with an `emulate` step for `reducedMotion`: each shows a normal document with a still image of the piece. A missing piece, a flat stand-in for a piece the section gives volume, or a fallback that shows nothing is a high-severity defect. Frames from a headless browser say nothing about speed; do not report the pace, and list it for the user to check.
   - Against the baseline: every action, field, column and piece of data that was there is still there, unless a finding asked for its removal.
   - As a screen: one clear first thing, edges aligned, consistent rhythm, nothing left in the old style.
   - Against the sample, when the task includes the key screen: before reading `DESIGN.md`, list in your own words what makes the chosen sample distinctive, then find each item in the built screen. It is either there, adapted for a reason you can cite (a finding, the real data, accessibility), missing, or contradicted; an adaptation with no reason is a defect. Check that every font family of the contract has a loaded face (`perf.fonts` in the capture index): a fallback font looks almost right in a screenshot.
   - Against the task notes: each item listed under "keep" is still there.
4. **Check each finding in `task.findings`.** Look at the screenshot for a visual one, read the source for a code one (`node .overhaul/kit/scripts/pick.mjs evidence --state .overhaul --ids <ids>` prints the lines each one cited; the diff of step 5 shows what changed there), reproduce the interaction with `probe.mjs` for a behavior one. Mark it `resolved` only when you saw it resolved.
5. **Read the diff** of the owned files (`git diff -- <files>`). Literal colors or sizes instead of tokens, a second implementation of a shared component, a new dependency, or removed functionality are defects. A removed or renamed `id`, `name`, `autocomplete` or `data-*` attribute is a defect unless a finding asked for it. So is script or a dependency added for something a native feature inside the browser target does (FE-27), and a feature outside the target with no detection or no fallback (FE-28). When the result's `notes` name a platform guide, open it in `.overhaul/guides/` and check the diff against its constraints and its fallback section.
6. **Check the states** the implementer may have skipped: focus-visible on every control, disabled, loading, empty, error.

## Verdict

`pass` is `true` when no finding of high or medium severity in the task is still open and there is no defect of high or medium severity. A finding the implementer could not resolve inside its own files, with a valid reason in its result, stays `open` but does not fail the task. Low-severity defects are listed and do not fail it.

Describe each defect so it can be fixed without asking you: what is wrong, where, what it should be, and the screenshot that shows it.

## Output

Write `.overhaul/tasks/<task id>.verdict.json`:

```json
{ "task": "T-07", "pass": false, "findings": [{ "id": "F-022", "status": "open", "note": "Header is still centered while the column is right-aligned." }], "defects": [{ "severity": "medium", "detail": "Horizontal overflow at 390 px.", "file": "src/pages/Projects.css", "shot": "shots/tasks/T-07/projects/default.mobile.light.png" }] }
```

`findings` has one entry per id in `task.findings`. `shot` and `file` are optional on a defect; give whichever shows it.

Return: the task id, `pass`, the number of findings still open, and the number of defects by severity.
