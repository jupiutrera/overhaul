# Phase 2: Audit

Goal: a verified list of everything wrong with the UI, the UX and the frontend code, each item with a rule, a place and evidence.

Three kinds of auditor look at the project from different sides. Route auditors judge each screen as a whole, the way a designer would. Family auditors check one group of rules across the whole project. The code auditor reads the frontend for practices that users never see. The overlap is intended: duplicates are merged afterwards.

## Steps

1. **Plan the auditors.** Build the list from the inventory:

   | Auditor id | Brief | Tier | Parameters specific to it |
   |---|---|---|---|
   | `route-<route id>` (one per template) | `audit-route` | hard | `route` (the inventory entry), `rules` (rule files for its surface) |
   | `family-<family id>` | `audit-family` | simple | `family` (the entry from `families.json`), `routes` (ids and paths where it applies), `files` (source files to read) |
   | `code` | `audit-code` | hard | `stack`, `files` (the UI layer), `practices` (`.overhaul/kit/reference/code/frontend-practices.md`) |

   Rule files for a route: for `app`, `rules/app/01-anti-slop.md`, `rules/app/26-first-screen-scroll.md` and `rules/writing.md`; for `landing`, those three plus every file in `rules/landing/`. The first-screen section belongs to no family: it asks what a screen shows before scrolling, and only an auditor looking at the whole screen can answer that. Family auditors receive the files listed in their family. All paths are relative to `.overhaul/kit/reference/`.

2. **Run the fan-out.** Write the plan once to `.overhaul/audit/plan.json`, in this shape:

   ```
   {
     "appDir": "<state.app.dir>",
     "language": "<state.language>",
     "baseUrl": "<state.app.baseUrl>",
     "auth": ".overhaul/auth.json" or null,
     "mutations": "<state.app.mutations>",
     "context": "<three or four sentences: what the product is, who uses it, the stack>",
     "shots": ".overhaul/shots/baseline",
     "design": null,
     "auditors": [{ "id": "route-projects", "brief": "audit-route", "model": "opus", "params": { … } }, { "id": "family-forms", "brief": "audit-family", "model": "sonnet", "effort": "<state.effort.auditFamily>", "params": { … } }, …],
     "verifyModel": "sonnet",
     "verifyEffort": "<state.effort.verifyFindings>",
     "agentTypes": <state.agentTypes>
   }
   ```

   An auditor carries `effort` only when `state.json` names a level for its role; leave the key out otherwise.

   Then prepare the round:
   ```
   node .overhaul/kit/scripts/args.mjs audit --state .overhaul --round 0
   ```
   It writes each auditor's parameters to `.overhaul/audit/round-0/<id>.params.json` and prints the Workflow args on its last line: the shared values and, per auditor, only its id, brief, model and effort. Call the Workflow tool with `scriptPath: ".overhaul/kit/workflows/audit.js"` and those args as they are. The plan's parameters never pass through your context again, and the re-audit rounds are prepared from the same plan.

   Each auditor writes `.overhaul/audit/round-0/<id>.raw.json`; a verifier then tries to refute every finding and writes the survivors to `<id>.verified.json`.

   The result lists the auditors that did not finish under `failed`. Run the workflow once more with the args `args.mjs audit --round 0 --only <their ids>` prints. Start a new run for this instead of resuming the first one: resuming replays from the first failed call and would repeat auditors that already finished.

3. **Merge.**
   ```
   node .overhaul/kit/scripts/merge-findings.mjs --state .overhaul --round 0
   ```
   Read what it rejected. An entry rejected for a missing field is an auditor that did not follow its brief; fix the entry by hand if the finding is real.

4. **Consolidate by cause.** Auditors look from different sides, so one defect arrives several times under different rules: a broken dark theme is a text-contrast finding, a card finding, a table finding and a code finding at once. Left as they are, the count overstates the work and the report reads as padded.
   ```
   node .overhaul/kit/scripts/consolidate.mjs --state .overhaul --digest
   ```
   Read `.overhaul/audit/digest.tsv` and group the findings that one change would fix. Two findings belong together when they have the same cause, not when they merely share a rule, a file or a screen. For each group choose as primary the finding with the best evidence and the most complete account, write the groups to `.overhaul/audit/clusters.json`, and apply them:
   ```
   node .overhaul/kit/scripts/consolidate.mjs --state .overhaul --apply .overhaul/audit/clusters.json
   ```
   When the digest is too long to hold in view at once (several hundred lines), do it one route at a time.

5. **Review the result yourself.** Verification by agents is not the last check.
   - Check every high-severity finding against its source line or its screenshot; `node .overhaul/kit/scripts/pick.mjs findings --severity high` prints them, and `pick.mjs evidence --state .overhaul --ids <ids>` prints the cited lines. Open a screenshot only for a finding with no source line. Check a sample of the rest, taking ids from the digest. Delete what is wrong. Do not load `findings.json` whole: what you read stays in your context for the rest of the run.
   - Check coverage: every route has findings or you can say why it is clean; every family that was launched reported something or you can say why not. An auditor that returned nothing on a visibly flawed screen did not do its job; run it again.
   - Look for what no auditor is positioned to see: inconsistency between routes (the same component looking different on two screens), and problems of the product as a whole (navigation that does not match the tasks, a screen with no clear purpose). Add those findings yourself with `rule` set to the closest rule or `null`.
   - Collect the `keep` lists from the route auditors' verified files into `inventory.json`, under each route as `keep`. They go to the designers and to every task that touches that route.
   - Mark as `needsBackend` any finding whose fix cannot be done in the frontend.

6. **Report progress** in two lines: how many findings by severity after consolidation, and the three that matter most.

## Mode endings

- `audit`: write the labels file if the user's language is not English, build the findings report (no directions), open it, summarize it for the user, run `node .overhaul/kit/scripts/state.mjs advance --to finished`, and stop.
- `review` and `redesign`: continue to the direction phase.

## Manual orchestration

Without the Workflow tool, launch the auditors with the Agent tool, all in one message, each with its `model`, its `effort` when `state.json` names one for its role, and, when available, `subagent_type` set to the auditor agent type. The prompt for each is:

```
Work in the directory "<state.app.dir>": every path in the brief and in the parameters is relative to it, and commands run from there.

Read .overhaul/kit/reference/briefs/<brief>.md and carry it out exactly. It tells you what to read, how to work and what to write.

Make tool calls together whenever one does not depend on the result of another: every file the brief lists under "Read first" in one message, the screenshots of a screen in one message, the edits of one pass in one message. Each message you send reads the whole conversation again, so the number of messages is most of what this job costs.

Parameters:
<JSON: the auditor's params plus "auditor", "round", "language", "baseUrl", "auth", "mutations", "context", "shots", "design", and "output": ".overhaul/audit/round-0/<id>.raw.json">
```

When all have finished, launch one verifier per auditor that wrote findings, again in a single message, at the effort in `state.effort.verifyFindings`, with brief `verify-findings` and parameters `auditor`, `input` (the raw file), `output` (the same path ending in `.verified.json`), `baseUrl`, `auth`, `mutations`, `shots`, `design`. Then continue from step 3.

## Done when

- `findings.json` exists and you have checked every high-severity finding.
- Every launched auditor has a verified file, or the gap is noted in `state.json`.

Then move the phase on with `node .overhaul/kit/scripts/state.mjs advance --to direction`, and offer to continue in a fresh session (SKILL.md, "Your own context").
