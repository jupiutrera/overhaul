# Phase 5: Implementation

Goal: every route converted to the new design with its findings resolved, each task checked by an agent that did not write it, and the whole integrated and passing.

## Plan the tasks

Write `.overhaul/tasks.json` (shape in `.overhaul/kit/reference/state.md`).

- **One task per route template** not yet converted. Its `owns` list is the route's own files from the inventory; its `findings` are every open finding on that route, visual and behavior alike, because they live in the same files. Merged findings are not assigned: their primary carries them.
- **No file belongs to two tasks in the same wave.** If two routes share a file that is not in the inventory's `shared` list, give both routes to one task.
- **Shared files belong to you.** Before the wave, make the changes to shared components that the route findings call for, so no task has to ask.
- **Carry the foundations forward.** The foundations tasks leave shared requests addressed to the routes (which primitive to use where, what to drop). Put each one in the `notes` of the task that owns that file, and describe in `context` what the shared code now offers, so each route is built from it instead of beside it.
- **Carry forward what works.** Put each route's `keep` list from the inventory in the notes of the task that converts it.
- **Tier:** `simple` when the task is replacing tokens and restyling one route or a leaf component; `hard` when it restructures layout, or touches state, data or logic. A task with any hard finding is hard.
- **Deferred:** a finding marked `needsBackend` is deferred with `node .overhaul/kit/scripts/findings.mjs set --ids <ids> --status deferred --note <what it would take>`. It is not assigned to a task.
- **A landing that shows the product waits for it.** When the "Imagery" section of `DESIGN.md` lists a capture of an app route, that image still shows the old design. Put the landing's task in a second wave, after the route is converted, add the image file to its `owns`, and say in its `notes` which route to capture again and into which file.
- One wave is normal. Use a second wave only when tasks depend on each other's output.

## Run the wave

With the Workflow tool:

```
scriptPath: ".overhaul/kit/workflows/implement.js"
args: {
  "appDir": "<state.app.dir>",
  "baseUrl": "<state.app.baseUrl>",
  "auth": ".overhaul/auth.json" or null,
  "mutations": "<state.app.mutations>",
  "design": "DESIGN.md",
  "context": "<what the product is, the stack, the old-to-new token names>",
  "manifest": ".overhaul/capture.json",
  "tasks": [{ "id": "T-07", "title": "…", "kind": "restyle", "tier": "simple", "model": "sonnet", "routes": ["projects"], "owns": ["…"], "findings": ["F-021", "F-022"], "notes": "" }, …],
  "agentTypes": <state.agentTypes>
}
```

A task may carry `"effort"` when the user asked for a level on it; without it its agents are launched with no level set.

Each task is implemented, then verified by a second agent on the same tier. A failed verification goes back to an implementer once; a second failure comes to you as `needs-integrator`. Keep the dev server running throughout: implementers and verifiers take screenshots from it.

## Integrate

After the wave returns:

1. **Take in the results and verdicts.** `node .overhaul/kit/scripts/findings.mjs apply --state .overhaul --wave <wave id>` sets each finding's status from the verdicts and each task's status in `tasks.json`; `node .overhaul/kit/scripts/pick.mjs summary --state .overhaul --wave <wave id>` prints one line per task, the findings left open with the reason, the defects, and the shared requests grouped by file. Open a result or verdict file only for a task the summary does not explain.
2. **Resolve shared requests.** For each `sharedRequests` entry decide: make the change in the shared component, or solve it in the route with what the shared component already offers. Requests from several tasks for the same thing are a missing variant; add it once.
3. **Finish the `needs-integrator` tasks yourself.** Read the verdict, fix the defects, and verify with a fresh capture of the route.
4. **Run the checks:** build, typecheck, lint, tests, smoke tests. When one fails, find the task that caused it from the files in the failure and fix it there. Update a smoke test only when a label it relies on was changed on purpose, and note that in the final report.
5. **Capture everything:**
   ```
   node .overhaul/kit/scripts/capture.mjs --manifest .overhaul/capture.json --out .overhaul/shots/after
   ```
   Repair any state whose steps no longer find their element before judging the result. Read `index.json`: no failed shots, no console errors or uncaught exceptions that the baseline did not have, no horizontal overflow on mobile.
   Then sweep the widths between the captured ones (`node .overhaul/kit/scripts/sweep.mjs --manifest .overhaul/capture.json --out .overhaul/sweep/after`) and compare `perf` in the after index with the baseline: layout shift on load, and font files or weights the design does not use.
6. **Review consistency across routes yourself.** Agents each saw one route; you are the only one who sees them all. Look at the after screenshots route by route and check: the same component looks the same everywhere, page titles and spacing follow one rhythm, no route still speaks the old visual language. Then search the source for leftovers: old token names, hard-coded colors and sizes outside the token file, old class names.
7. **Commit** per wave, listing the routes.

## Manual orchestration

Launch the implementers in one message with the Agent tool, each with its `model` and the implementer agent type when available:

```
Work in the directory "<state.app.dir>": every path in the brief and in the parameters is relative to it, and commands run from there.

Read .overhaul/kit/reference/briefs/implement-task.md and carry it out exactly. It tells you what to read, how to work and what to write.

Make tool calls together whenever one does not depend on the result of another: every file the brief lists under "Read first" in one message, the screenshots of a screen in one message, the edits of one pass in one message. Each message you send reads the whole conversation again, so the number of messages is most of what this job costs.

Parameters:
<JSON: "task" (the task object), "baseUrl", "auth", "mutations", "design", "context", "manifest">
```

When all have finished, launch one verifier per task in one message with brief `verify-task` and the same parameters. For each verdict with `"pass": false`, launch the implementer once more with the added parameter `"retry": ".overhaul/tasks/<id>.verdict.json"`, then verify again. A task that fails twice is yours.

## Done when

- Every task is `done`, or finished by you.
- All checks that passed at baseline pass.
- `.overhaul/shots/after` is complete and you have reviewed every route.

Then move the phase on with `node .overhaul/kit/scripts/state.mjs advance --to reaudit`, and offer to continue in a fresh session (SKILL.md, "Your own context").
