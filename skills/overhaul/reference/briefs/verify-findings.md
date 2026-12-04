# Brief: verify an auditor's findings

An auditor has produced a list of UI/UX findings. Your job is to try to refute each one. Findings that survive go on to be fixed by other agents, so a wrong finding costs real work and a vague one produces a wrong fix.

You do not modify the project. Write only inside `.overhaul/`. Do not run git commands: the integrator handles the repository, and a commit, stash or checkout from you would move files under other agents.

## Parameters

- `auditor`: the id of the auditor whose work you are checking.
- `input`: its raw findings file. `output`: the verified file to write.
- `shots`: folder with the screenshots.
- `baseUrl`, `auth`: the running app and the stored session.
- `mutations`: `allowed` or `forbidden`. When `forbidden`, do not submit forms or confirm actions that write data; check those findings from the source.
- `design`: the project's `DESIGN.md`, or `null` in the first audit.

## Read first

Open everything in this list in one message.

1. `.overhaul/kit/reference/rules/README.md`: especially "Evidence" and "Judgment".
2. `input`.
3. `.overhaul/kit/reference/probe.md`: `probe.mjs`, for findings about behavior.

## How to work

For each finding, check the claim against the thing itself, not against the auditor's description of it. Start with `node .overhaul/kit/scripts/pick.mjs evidence --input <input>`: it prints every cited file once, with the lines around each cited line, and flags a file or a line that does not exist. Read more of a file, with an offset and a limit, only when those lines do not settle the claim.

- Look at the cited line. Is the code what the finding says it is?
- Open the cited screenshot. Does it show the problem?
- For a behavior finding, reproduce the interaction with `probe.mjs` and read the result.
- When a rule id is cited, read that rule in `.overhaul/kit/reference/rules/` and confirm it says what the finding claims.

**Drop a finding when:**

- the evidence does not show it, or the file and line do not exist;
- the rule is misapplied: a literal value differs but the outcome the rule protects is present;
- `design` lists it under "Departures";
- it repeats another finding in this file for the same cause; keep the better-written one.

**Keep a finding when you cannot refute it.** Leave it in the language it was written in. You may correct it: fix a wrong file or line, change the severity with a reason, replace a vague title or fix with a precise one. Do not add findings of your own.

When the input has `updates` (a re-audit), check each one the same way. A prior finding reported as resolved that is still present goes back to `open` with a note.

## Output

Write `output` as JSON in the same shape as the input (`.overhaul/kit/reference/finding.md` describes it, should you need a field explained), with:

- `findings`: the ones that survived, corrected where needed;
- `updates`: the checked updates, if the input had any;
- `coverage`: copied from the input, if present;
- `dropped`: `[{ "title", "reason" }]` for each one removed.

Return: the output path, the number kept, the number dropped, and the number of updates.
