# Phase 6: Re-audit and report

Goal: catch what the implementation introduced or missed, fix it within a fixed budget, and hand the user a report they can verify against.

## Re-audit

At most two rounds. The limit exists because every correction can introduce something new; past two rounds the run costs more than it returns, and what remains is better judged by the user.

1. **Run the auditors again** on the new state, with the same auditor list as the first audit. Leave out the code auditor when no code finding was open. Use the audit workflow with these changes to its `args`:
   - `"round": 1`
   - `"shots": ".overhaul/shots/after"`
   - `"design": "DESIGN.md"`
   - in each auditor's `params`, add `"prior"`: the path of the file that lists the earlier findings in its scope. Write those files first with `node .overhaul/kit/scripts/prior.mjs --state .overhaul --round 1`; it produces `.overhaul/audit/round-1/<auditor id>.prior.json` for every route, family and the code auditor.

   With `design` and `prior` present, the auditor briefs switch to re-audit behavior: report only new findings of high or medium severity, and report on each prior finding as resolved or still open.

2. **Merge** with `--round 1`, consolidate, and review the new findings yourself as in the audit phase.

3. **Fix** every open finding of high or medium severity. Up to about five, fix them yourself. More than that, group them by the files they touch and give each group to its own hard-tier agent on the `implement-task` brief: the groups in shared files first, one after another, then the route groups through the implementation workflow. Several short agents cost less than one that owns the whole UI layer, because each call an agent makes reads its whole conversation again. Then run the checks and capture `.overhaul/shots/after` again.

4. **Second round only if the first one found high or medium findings,** and only for the auditors that have something left to check. Run `prior.mjs` with `--round 2`: its last line names the auditors with an open finding in their scope, which are the ones whose area the corrections touched. Launch those with `"round": 2` and leave the rest out. A regression the corrections caused in an area that came out clean is not looked for again, so say in the report which auditors ran in each round. After it, fix what is quick and stop. Whatever is still open stays open in the report with its evidence. Record the number of rounds in `state.json` under `reauditRounds`.

## Report

   After the last correction, bring `DESIGN.md` up to date with every value and behavior the corrections changed, under a section "Amendments after the re-audit", and correct the reference samples' token file if it now differs. The committed contract describes the product that ships, not the plan it started from.

5. **Final checks.** Run build, typecheck, lint, tests and smoke tests one last time and write each result to `state.json` under `checks[].after`.

6. **Write `.overhaul/final.json`** in the user's language (shape in `.overhaul/kit/reference/state.md`):
   - `summary`: what changed and why, then what is still open. Two short paragraphs with numbers.
   - `changes`: one entry per body of work (refactor, tokens and shared components, behavior added, routes converted).
   - `checklist`: what the user should verify by hand. One item per main flow, one per behavior that was added (undo, unsaved-changes warning, URL state), and one for anything agents could not check: a real device, production data, routes behind permissions the test account lacks.

7. **Build and open the report.**
   ```
   node .overhaul/kit/scripts/build-report.mjs --kind final --state .overhaul --out .overhaul/report/final.html --labels <labels file>
   ```
   Open it yourself first and check that the before/after pairs load for every route.

## Gate 3: user verification

8. **Hand over.** Tell the user: the report path, the branch name, how many findings were resolved, how many are open or deferred, and which checks pass. Ask them to go through the verification list in the report and tell you what fails.
9. **Fix what they report.** Make targeted fixes, run the checks, capture the affected routes again into `.overhaul/shots/after` with `--only`, rebuild the report, and ask again.
10. **Close.** When the user confirms, set `phase` to `finished`. Remind them once that the branch is theirs to review and merge, and that `.overhaul/` can be deleted once they have what they need from the report.

## Done when

- The final report is built and the user has confirmed the result, or has said which open items they accept.
