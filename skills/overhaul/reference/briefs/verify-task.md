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

1. `design`, in full, and the reference samples its last section names: they show what each component must look like.
2. The findings listed in `task.findings`, from `.overhaul/findings.json`.
3. `.overhaul/tasks/<task id>.result.json`: what the implementer says it did.
4. `.overhaul/kit/reference/tools.md`.

## How to work

1. **Capture the task's routes:**
   ```
   node .overhaul/kit/scripts/capture.mjs --manifest <manifest> --out .overhaul/shots/tasks/<task id> --only <route ids, comma-separated>
   ```
   Read `index.json` there. A failed shot, a console error, an uncaught exception or horizontal overflow on mobile that the baseline (`.overhaul/shots/baseline/index.json`) did not have is a defect.
2. **For a `refactor` task, compare with the baseline** and stop there if it differs:
   ```
   node .overhaul/kit/scripts/diff.mjs --a .overhaul/shots/baseline --b .overhaul/shots/tasks/<task id> --out .overhaul/diff/<task id> --common --images --fail-over 0
   ```
   Any changed shot is a high-severity defect; cite the diff image.
3. **Look at every screenshot** (each state, desktop and mobile) next to the baseline screenshot of the same state.
   - Against `DESIGN.md`: colors, type sizes and weights, spacing, radii, component specifications. Use a `measure` step when a value is in doubt.
   - Against the baseline: every action, field, column and piece of data that was there is still there, unless a finding asked for its removal.
   - As a screen: one clear first thing, edges aligned, consistent rhythm, nothing left in the old style.
4. **Check each finding in `task.findings`.** Look at the screenshot for a visual one, read the source for a code one, reproduce the interaction with `probe.mjs` for a behavior one. Mark it `resolved` only when you saw it resolved.
5. **Read the diff** of the owned files (`git diff -- <files>`). Literal colors or sizes instead of tokens, a second implementation of a shared component, a new dependency, or removed functionality are defects.
6. **Check the states** the implementer may have skipped: focus-visible on every control, disabled, loading, empty, error.

## Verdict

`pass` is `true` when no finding of high or medium severity in the task is still open and there is no defect of high or medium severity. A finding the implementer could not resolve inside its own files, with a valid reason in its result, stays `open` but does not fail the task. Low-severity defects are listed and do not fail it.

Describe each defect so it can be fixed without asking you: what is wrong, where, what it should be, and the screenshot that shows it.

## Output

Write `.overhaul/tasks/<task id>.verdict.json` in the shape under "tasks.json and task results" in `.overhaul/kit/reference/state.md`.

Return: the task id, `pass`, the number of findings still open, and the number of defects by severity.
