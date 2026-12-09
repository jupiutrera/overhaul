# Phase 4: Foundations

Goal: clean the frontend without changing a pixel, then lay the new design's base (tokens, shared components, behavior primitives) and prove it on one real screen before spending the fan-out.

The two halves are kept apart on purpose. If the refactor and the restyle landed together, a regression could not be traced to either.

## Part A: Refactor with no visual change

1. **Select the work.** Take the open findings of kind `code`, plus whatever the restyle needs to be done once instead of many times: duplicated components consolidated into one, shared primitives extracted, repeated literal values moved to variables with the same value. A code finding whose fix changes what the user sees or does is not refactor work: a hand-built modal replaced by a native `dialog` (FE-27) stays open for step 8.
2. **Do it in tasks of kind `refactor`.** You, or one hard-tier agent at a time, handle anything that touches shared files. Route-local refactors can run in parallel through the implementation workflow described in the implementation phase file, with `kind: "refactor"`.
3. **Prove nothing changed.**
   ```
   node .overhaul/kit/scripts/capture.mjs --manifest .overhaul/capture.json --out .overhaul/shots/refactor
   node .overhaul/kit/scripts/diff.mjs --a .overhaul/shots/baseline --b .overhaul/shots/refactor --out .overhaul/diff/refactor --images --fail-over 0
   ```
   First capture the untouched app twice and compare the two folders: if they differ, the capture is not stable yet (content that changes on every load, a state captured before its data arrives) and no refactor could pass. Fix the manifest until two baselines match, then capture the refactor. Every shot must be identical. For each one that is not, open its diff image, find the change that caused it, and fix or revert that change. Accept a difference only when it comes from content that varies between runs; then add the element to `mask` in the manifest and capture both sides again.
4. **Run the checks:** build, typecheck, lint, tests, smoke tests. All that passed at baseline must pass now.
5. **Commit** with a `refactor:` message per coherent change. Mark the findings resolved in `findings.json`.

## Part B: Design foundations

Work serially here: these files are shared by every route. Steps 6 to 9 are three tasks on the `implement-task` brief, each for a new hard-tier agent, one after another:

| Task | Steps | Owns |
|---|---|---|
| `F1` | 6, and the shell of step 7 | the token file, global styles, navigation, header, page container, the imagery folder |
| `F2` | the components of step 7, and step 8 | the shared components and the new primitives |
| `F3` | 9 | the files of the key screen |

Do not give the three to one agent. Every call an agent makes reads its whole conversation again, so one long agent costs far more than the same work in three: in a measured run a single foundations agent made 107 calls and ended at 490,000 tokens of context, against 53 calls and 291,000 for a route task. Between tasks, read the result file, run the checks, commit, and pass forward in `context` what the next one builds on: the old-to-new token names after `F1`, what each shared component and primitive offers after `F2`. On a project with many shared components, split `F2` into groups that share no file and run them through the implementation workflow.

The pilot no longer shapes the components while they are built, so what it finds comes back in the `sharedRequests` of `F3`. Resolve them yourself before the pilot is verified. A component the pilot asks to change in several ways was specified wrong: correct `DESIGN.md` as well, or every route task will meet the same gap.

Tell each task which files the route tasks will own, so that it keeps those compiling with the smallest edits and leaves the rest to them.

In a project with global stylesheets, the foundations style every component of the contract, including those only other routes use: a route task owns its page files and cannot add CSS.

6. **Tokens.** Implement the tokens from `DESIGN.md` in the project's own format: CSS custom properties, the Tailwind theme, or the theme object of its styling library. Replace the old tokens instead of adding a second set, and keep a note of old-to-new names for the implementers. When the "Imagery" section of `DESIGN.md` lists images, copy them and `credits.json` from `.overhaul/directions/<id>/img/` to the folder that section names, and write the placeholder file of each slot as `.overhaul/kit/reference/imagery.md` describes under "A slot". `.overhaul/` is not committed, so an image left there does not ship.
7. **Shared components and the shell.** Restyle each shared component to its specification in `DESIGN.md`, including every state: hover, active, focus, disabled, loading, error. Apply the rulebook section for that component while you are in it; a button rebuilt without its focus ring or touch target is rebuilt twice. For a component with behavior of its own (a dialog, a menu, a tooltip, a select), look its mechanism up first, as `.overhaul/kit/reference/code/modern-web.md` describes: every route inherits what is built here. Restyle the app shell: navigation, header, page container.
8. **Behavior primitives.** For the open behavior findings, build each mechanism once in shared code: undo after a destructive action, list state in the URL, a guard for unsaved changes, focus trapping and return for dialogs, debounced search. Before adding anything, look the mechanism up in the platform guides and use what the browser and the stack already provide: the native `dialog` element, the router's search params, a library the project already depends on. A native feature outside the browser target gets the fallback its guide gives. A new dependency needs the user's agreement. Add a unit test for each primitive when the project has unit tests.
9. **Pilot.** Convert the key screen completely: its restyle and all of its findings. On a landing, the pilot includes the signature piece, built as the "Signature piece" section of `DESIGN.md` specifies. When the piece is an object with volume or has script of its own, give it a task of its own before `F3`, on the same brief, with `.overhaul/kit/reference/code/signature-object.md` named in its notes. Resolve its shared requests, then have a separate agent verify it with the `verify-task` brief (task id `F3`), and fix what it reports.
10. **Check and capture.** Run every check, then capture all routes to `.overhaul/shots/pilot`. Repair in the capture manifest any state whose steps no longer find their element, keeping the state ids: the final report pairs screenshots by route, state, viewport and theme. The other routes will look half-converted, because the shared components changed under them; that is expected, and it tells you how much work each route needs.
11. **Commit** tokens, shared components, primitives and the pilot.

## Gate 2: pilot and estimate B

12. **Plan the implementation** so the estimate is real: build `tasks.json` as the implementation phase file describes.
13. **Show the user the pilot.** Give them the before and after screenshots of the key screen on desktop and mobile, and the URL to try it in the running app. Say what the pilot proves and what it does not: the other routes are not converted yet.
14. **When the pilot is a landing, propose before you ask whether to go on.** Lead with the URL: pace and feel are judged by driving the page, and no screenshot or headless browser shows them. Then ask, as questions with choices:
    - **Pace:** whether the steps and the entrance are too fast, right or too slow. The answer is a value to change in the "Signature piece" section of `DESIGN.md`.
    - **The first view:** whether it is what they would show someone, and if not, what is missing.
    - **What to add,** as choices that can be combined, each with its cost in tasks. Offer what the pilot lacks, from the entries of `further` the user has not seen built and from this list: a piece with more volume (a relief or a 3D object, `.overhaul/kit/reference/code/signature-object.md`; say whether it needs a dependency and ask for it here), a plane of atmosphere behind a view, an opening cover or a closing moment, two other compositions of the first view to compare with this one, and the text of the page gathered in one file the owner can edit.
    - **A trial panel,** when the user hesitates over a matter of taste. Build a temporary control on the page, behind a query parameter, that switches live between three to five display typefaces, three palettes, or two paces. List it under "Departures" as a tool of the owner that auditors do not report, and remove it when they choose.

    Each thing they accept is a task on the `implement-task` brief, verified like any other, after `DESIGN.md` says what it is. Show the pilot again after each round.
15. **Show estimate B:** the tasks by tier and model, one verifier per task, and the re-audit that follows (the same auditors as the first audit, run at most twice).
16. **Ask:** proceed, adjust the direction, or stop here. If they want adjustments, update `DESIGN.md`, the tokens and the pilot, show it once more, and ask again. Do not recommend proceeding while an answer of step 14 says something is missing.

## Done when

- The refactor diff shows no changed shot, and every check that passed at baseline passes.
- Tokens, shared components and primitives are committed.
- The user approved the pilot and estimate B.

Then move the phase on with `node .overhaul/kit/scripts/state.mjs advance --to implement`, and offer to continue in a fresh session (SKILL.md, "Your own context").
