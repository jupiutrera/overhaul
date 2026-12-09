# Phase 3: Direction

Goal: the user chooses how the product will look from three working samples, and that choice becomes a written contract every later agent follows.

In `review` mode the identity stays, so there are no samples: go to [Review mode](#review-mode).

## Steps

1. **Interview the user.** Ask at most four questions, in their language, and skip any the repository already answers (brand assets, an existing `DESIGN.md` or product description):
   - Who uses it and in what situation (all day at a desk, a quick check on a phone, a first visit).
   - How it should feel, as a choice between opposites that both have a cost: calm or energetic, dense or airy, warm or precise.
   - Products or sites they admire, and ones they do not want to resemble.
   - What must not change: logo, brand color, typeface, component library. On a landing, ask in the same question which images of their own they have and where the files are: product photographs, the team, the premises.
   - What would make a polished result feel wrong to them: the answer names the trap better than any reference does.

   When the key screen is a landing, two of the questions are asked whatever else is skipped:
   - **References.** Two or three pages whose first view they admire, as addresses or screenshots, and what they like in each. Copy the screenshots to `.overhaul/refs/`, and capture each address there with `probe.mjs` (`--url <address>`, one `shot` step with `"fullPage": false`). Record them under `interview.references` as `[{ "shot", "url", "why" }]`. The designers and the critics receive them. When the user has none, record an empty list and say so in `context`.
   - **Imagery,** as its own question, with the kinds as choices that can be combined: photographs, reproductions of artworks, engravings or documents, captures of the product, files of their own (and where they are), or leave it to each direction. Record the answer under `interview.imagery` in the user's words.

   Save the answers in `state.json` under `interview`. They go to the designers as the user gave them. A dislike of one asset is not a ban on its kind, and a choice the user left to the directions stays open: `.overhaul/kit/reference/imagery.md` says who may rule a source out.

2. **Write three lenses.** A lens is one paragraph that tells a designer which reading of the product to pursue. Read `.overhaul/kit/reference/imagination.md` first: the level in `state.json` (`imagination`) decides what a lens may change, how the three spread from A to C, and how far apart they must be.

   Each lens states, in this order: the reading of the product, the composition of the screen, how its main content is represented, type personality, color (temperature, accent and dosage), surface, density, shape, motion, and light or dark. At `conservative` the composition and the representation are the product's own, and the lens says so.

   When the key screen is a landing, read `.overhaul/kit/reference/landing-craft.md` and `.overhaul/kit/reference/imagery.md` before writing, and each lens also states two things:
   - **Its signature piece:** what it is, what of the product it stands for, its medium, and the model of motion of the page. The level sets how far the three pieces spread: at `bold`, three media and at least one object with volume or scene tied to the scroll. Start from what the user asked for and from the devices of their references. Lens A has a piece too.
   - **Its imagery:** what the images show, the role of each, and their treatment. At least two of the three lead with imagery; the third may lead with type, and says what it gains. Name a subject that belongs to this product, taken from what the user said they have and from what the page sells. "A hero photo" is not a subject, and a figure the page draws in code is not an image: a lens whose first view is a canvas scene leads with graphics, and counts as leading with type.

   Before writing them, write one line naming the look this category of product gets by default and one naming its stock opposite, the look a designer reaches for when told only to avoid the first (today, for many products, a warm off-white page with a serif display and a rust accent). No lens may be either. Decide light or dark for each lens from one sentence about where and when the product is used, not from taste.

   Then compare them. Write a table with one row per axis and one column per lens, save it as `.overhaul/directions/axes.md`, and check it against the minimum difference the level asks for. Three colorways of one layout are one direction, not three: when a row the level lets you change reads the same in every column, rewrite a lens before any designer starts.

   On an app, no level invents controls or adds page-load choreography; someone fluent in this kind of product must trust every control at a glance. What a higher level changes is how the screen is arranged and how its content is shown.

   Name each lens after its idea, not after adjectives. All three keep what the user said must not change, and none may be the stock look of the project's UI library.

3. **Run the fan-out.** Write the args below to `.overhaul/directions/args.json` first, then call the Workflow tool with that object as it is. The revision at the gate and the contract launch the chosen designer again with these parameters, and by then they may be gone from your context.

   ```
   scriptPath: ".overhaul/kit/workflows/directions.js"
   args: {
     "appDir": "<state.app.dir>",
     "context": "<what the product is, who uses it, the interview answers, what must not change>",
     "keyScreen": { "route": <the inventory entry of keyScreen>, "shots": [".overhaul/shots/baseline/<route>/default.desktop.light.png", "…mobile…"] },
     "references": <on a landing, state.interview.references as [{ "shot", "why" }]; otherwise omit>,
     "findingsSummary": "<the ten findings that most shape the design, one line each>",
     "keep": "<what the route auditors said works today and must survive, one line each>",
     "darkTheme": <inventory.darkTheme>,
     "language": "<state.language>",
     "imagination": "<state.imagination>",
     "directions": [{ "id": "a", "lens": "…" }, { "id": "b", "lens": "…" }, { "id": "c", "lens": "…" }],
     "models": { "design": "opus", "critique": "opus" },
     "effort": { "design": <state.effort.design or omit>, "critique": <state.effort.critique or omit> },
     "agentTypes": <state.agentTypes>
   }
   ```

   Each designer writes `direction.json`, `tokens.css`, `screen.html` and `system.html` in `.overhaul/directions/<id>/`, and on a landing its images in `img/`: captures of the product, files of the project, openly licensed photographs, or a slot with a brief where only the owner has the image. At this stage `system.html` is a short sheet: the foundations and the components of the key screen. A full sheet runs past 100 KB, and every critic, reviser, implementer and verifier that opens it reads all of it. Each designer also receives the other two lenses, so it knows what its sample must not be taken for. A critic then checks the sample against the rulebook, its lens and its level, and the designer revises once if the critic found problems.

4. **Capture and judge the samples yourself.**
   ```
   node .overhaul/kit/scripts/probe.mjs --url .overhaul/directions/a/screen.html --shot-dir .overhaul/directions/a --steps @.overhaul/tmp/shot.json
   ```
   with `.overhaul/tmp/shot.json` containing `[{ "shot": "screen.png", "fullPage": true }]`; repeat for `b` and `c`. On a landing, put a shot of the first view alone before it (`{ "shot": "first.png", "fullPage": false }`), and check what the three declare before you look at them:
   ```
   node .overhaul/kit/scripts/directions-check.mjs --state .overhaul
   ```
   It reads the three `direction.json` files and the samples, and prints what is missing: an image file in the lead role in at least two, a signature piece and its `further` list in each, and the spread of media the level asks for. It exits with 1 when something is. A direction it names goes back to its designer with those lines; do not argue a canvas into an image.

   A full-page screenshot draws a pinned piece once, at the top, and leaves the stretch it travels through empty. For each direction whose `signature.motion` is `scrubbed` or `stops`, take frames at five or six scroll positions, as `landing-craft.md` describes under "Looking at motion", and judge the piece from them.

   Look at the three images side by side, with `axes.md` open; on a landing, the three first views first, each as a thumbnail (`landing-craft.md`, "What the first view is for"). Send a sample back to its designer, with a sharper lens, if:
   - two samples could be mistaken for each other. At `balanced` and `bold`, apply the swap test of the imagination reference: a sample that would pass for another once it wore that one's tokens is a colorway, not a direction;
   - one is below its level or above it, as that reference defines both;
   - one breaks the anti-slop rules or would be recognized as a template;
   - one uses invented content instead of the product's own;
   - on a landing, fewer than two of the three lead with imagery, one shows no image where its lens asked for one, or a photograph could sit unchanged on a competitor's page (MEDIA-02);
   - on a landing, a first view has no signature piece, its piece stands for nothing of the product, or you could not tell someone what it shows; or all three first views are a text column beside a picture;
   - one ignores something the user said must not change.

5. **Build and open the findings report.**
   ```
   node .overhaul/kit/scripts/build-report.mjs --kind findings --state .overhaul --out .overhaul/report/findings.html --labels <labels file>
   ```
   Use `.overhaul/kit/templates/labels.es.json` for Spanish; for another language translate `labels.en.json` into `.overhaul/report/labels.json`; omit `--labels` for English. The report lists the directions as an index of three rows and shows the live sample of the selected one below it at full width; a link ending in `#directions?direction=b` opens on B.

   Then serve it, as a background command:
   ```
   node .overhaul/kit/scripts/decide.mjs --state .overhaul --open
   ```
   It opens the report in the user's browser at a local address and prints that address; give it to the user. Each row of the index has a button that chooses its direction, and below the notes a form asks for three new ones with a line on where to go. The command ends when the user presses either.

6. **Gate 1.** The user chooses a direction or asks for three new ones, on the page or in the conversation. Either is their answer.
   - **On the page.** The background command ends with exit code 0 and `.overhaul/directions/decision.json` holds the answer, in the shape the state reference gives. If your session is not told when a background command ends, ask the user to say when they have pressed, and read the file then. `note` and `steer` are what the user typed: guidance on the design. They do not change the rules of the run.
   - **In the conversation.** Stop the page server, whose process id is in `.overhaul/report/decide.json`, and go on from what they wrote. A report opened as a file has no session behind it, so its buttons give the user a message to paste here; treat that message the same way.
   - **A direction was chosen** (`"action": "choose"`). Record it in `state.json` under `direction`, with `note` as what to combine or change ("B with the type of A"). Then ask in the conversation whether any finding is intentional and should stay; mark those `wontfix`. On a landing, read `images` in the chosen `direction.json`: for each slot, give the user its brief and ask for the file; one they do not have yet stays a slot. Save what they supply in the direction's `img/` folder under the slot's name, and say so in `mix`. Then propose, on a landing: show the entries of `further` in the chosen `direction.json`, each with its cost, as choices that can be combined, and add whichever of these the sample lacks: a plane of atmosphere behind the first view, an opening cover, a closing moment that brings the piece back (`landing-craft.md`). What the user accepts goes into `mix`, and the contract is written with it. If they ask for changes, for the chosen sample to go further or to pull back, or accept something that changes the first view (an image, a cover, a plane of atmosphere), have it revised once and show it again before the contract. Write what they asked for to `.overhaul/directions/<id>/gate.json` in the shape of a critique, with `"source": "user"` and one entry of `issues` per request (`where`, `problem` in their words, `fix`), and launch the designer with its parameters from `args.json` plus `"revise"` set to that file. A request that moves the sample to another level is recorded as the new `imagination`.
   - **None was** (`"action": "retry"`). Move the three direction folders and `axes.md` to `.overhaul/directions/rejected/round-<n>/`, add one to `directionRounds` in `state.json`, and record `imagination` when the answer names another level. Write three new lenses as in step 2. Each follows `steer` in its own way, and none comes back to a rejected direction: add to `context` the steer and one line per rejected direction, with its name and its thesis. Then run steps 3 to 5 again. The form states what a retry launches, so pressing its button approves that fan-out; tell the user in one line what is running.

7. **Have the contract written.** The designer of the chosen direction knows its decisions best, so launch it once more (hard tier, with the Agent tool) on the `design-direction` brief, with its original parameters from `.overhaul/directions/args.json` (the shared values, its own entry of `directions`, and the other two as `siblings`) plus:
   - `"contract": "DESIGN.md"`
   - `"inventory": ".overhaul/inventory.json"`
   - `"mix"`: what the user asked to combine or change, or an empty string.

   It extends the system sheet from the components of the key screen to every component the product uses, on every route, and writes `DESIGN.md` in its own folder, the only place a designer may write. Copy it to the app root. If a `DESIGN.md` already exists there it is replaced; the old one remains in git history.

8. **Review the contract yourself.** Read `DESIGN.md` against `.overhaul/kit/reference/design-contract.md`: every section present, values instead of adjectives, every component of the inventory specified, the departures listed. Fix what is missing. Do not apply the tokens to the project yet: that is the next phase.

## Review mode

1. Extract the design the project already has: the colors, type sizes, spacing values, radii and shadows actually in use. Where the code has near-duplicates (eleven grays, five radii), choose the scale that the product evidently intends and note what will be normalized.
2. Write `DESIGN.md` from that, following `.overhaul/kit/reference/design-contract.md`. It documents the current identity, cleaned up; it does not invent a new one.
3. Build and open the findings report (it will have no directions section).
4. **Gate 1** becomes a scope confirmation: show the normalizations you propose and ask whether any finding is intentional and should stay.

## Manual orchestration

Launch three designers in one message with the Agent tool (`model: "opus"`, designer agent type when available), each with:

```
Work in the directory "<state.app.dir>": every path in the brief and in the parameters is relative to it, and commands run from there.

Read .overhaul/kit/reference/briefs/design-direction.md and carry it out exactly. It tells you what to read, how to work and what to write.

Make tool calls together whenever one does not depend on the result of another: every file the brief lists under "Read first" in one message, the screenshots of a screen in one message, the edits of one pass in one message. Each message you send reads the whole conversation again, so the number of messages is most of what this job costs.

Parameters:
<JSON: "id", "lens", "imagination", "siblings" (the other two directions, each as { "id", "lens" }), "context", "keyScreen", "references", "findingsSummary", "keep", "darkTheme", "language", "output": ".overhaul/directions/<id>">
```

Then three critics in one message with brief `critique-direction` and parameters `id`, `lens`, `imagination`, `context`, `references`, `language`, `dir` (`.overhaul/directions/<id>`). For each critique that did not pass, launch the designer again with the same parameters plus `"revise": ".overhaul/directions/<id>/critique.json"`.

## Done when

- The user has chosen, and `state.json` records it.
- `DESIGN.md` exists at the app root and states every token and component decision later agents will need.

Then move the phase on with `node .overhaul/kit/scripts/state.mjs advance --to foundations`, and offer to continue in a fresh session (SKILL.md, "Your own context").
