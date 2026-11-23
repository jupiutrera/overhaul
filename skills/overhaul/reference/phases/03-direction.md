# Phase 3: Direction

Goal: the user chooses how the product will look from three working samples, and that choice becomes a written contract every later agent follows.

In `review` mode the identity stays, so there are no samples: go to [Review mode](#review-mode).

## Steps

1. **Interview the user.** Ask at most four questions, in their language, and skip any the repository already answers (brand assets, an existing `DESIGN.md` or product description):
   - Who uses it and in what situation (all day at a desk, a quick check on a phone, a first visit).
   - How it should feel, as a choice between opposites that both have a cost: calm or energetic, dense or airy, warm or precise.
   - Products or sites they admire, and ones they do not want to resemble.
   - What must not change: logo, brand color, typeface, component library.

   Save the answers in `state.json` under `interview`.

2. **Write three lenses.** A lens is one paragraph that tells a designer which reading of the product to pursue. The three must differ in at least three of: type personality, color temperature and accent, density, shape language, motion. Three colorways of one layout are one direction, not three.
   - Lens A stays closest to what the user described.
   - Lens B takes the same intent further than the user would have asked.
   - Lens C reads the product differently, starting from what its content or its users are like.

   Name each lens after its idea, not after adjectives. All three keep what the user said must not change, and none may be the stock look of the project's UI library.

3. **Run the fan-out.** With the Workflow tool:

   ```
   scriptPath: ".overhaul/kit/workflows/directions.js"
   args: {
     "appDir": "<state.app.dir>",
     "context": "<what the product is, who uses it, the interview answers, what must not change>",
     "keyScreen": { "route": <the inventory entry of keyScreen>, "shots": [".overhaul/shots/baseline/<route>/default.desktop.light.png", "…mobile…"] },
     "findingsSummary": "<the ten findings that most shape the design, one line each>",
     "darkTheme": <inventory.darkTheme>,
     "language": "<state.language>",
     "directions": [{ "id": "a", "lens": "…" }, { "id": "b", "lens": "…" }, { "id": "c", "lens": "…" }],
     "models": { "design": "opus", "critique": "opus" },
     "agentTypes": <state.agentTypes>
   }
   ```

   Each designer writes `direction.json`, `tokens.css`, `screen.html` and `system.html` in `.overhaul/directions/<id>/`. A critic then checks the sample against the rulebook and its lens, and the designer revises once if the critic found problems.

4. **Capture and judge the samples yourself.**
   ```
   node .overhaul/kit/scripts/probe.mjs --url .overhaul/directions/a/screen.html --shot-dir .overhaul/directions/a --steps @.overhaul/tmp/shot.json
   ```
   with `.overhaul/tmp/shot.json` containing `[{ "shot": "screen.png", "fullPage": true }]`; repeat for `b` and `c`. Look at the three images side by side. Send a sample back to its designer, with a sharper lens, if:
   - two samples could be mistaken for each other;
   - one breaks the anti-slop rules or would be recognized as a template;
   - one uses invented content instead of the product's own;
   - one ignores something the user said must not change.

5. **Build and open the findings report.**
   ```
   node .overhaul/kit/scripts/build-report.mjs --kind findings --state .overhaul --out .overhaul/report/findings.html --labels <labels file>
   ```
   Use `.overhaul/kit/templates/labels.es.json` for Spanish; for another language translate `labels.en.json` into `.overhaul/report/labels.json`; omit `--labels` for English. Open the file in the user's browser and give them its path.

6. **Gate 1.** Ask the user to choose a direction, or to name what to combine ("B with the type of A"). Also ask whether any finding is intentional and should stay; mark those `wontfix`. If they ask for changes, have the chosen sample revised once and show it again. Record the choice in `state.json` under `direction`.

7. **Have the contract written.** The designer of the chosen direction knows its decisions best, so launch it once more (hard tier, with the Agent tool) on the `design-direction` brief, with its original parameters plus:
   - `"contract": "DESIGN.md"`
   - `"inventory": ".overhaul/inventory.json"`
   - `"mix"`: what the user asked to combine or change, or an empty string.

   It completes the system sheet for every component the product uses, on every route, and writes `DESIGN.md` at the app root. If a `DESIGN.md` already exists it is replaced; the old one remains in git history.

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

Read .overhaul/kit/reference/briefs/design-direction.md and carry it out exactly.

Parameters:
<JSON: "id", "lens", "context", "keyScreen", "findingsSummary", "darkTheme", "language", "output": ".overhaul/directions/<id>">
```

Then three critics in one message with brief `critique-direction` and parameters `id`, `lens`, `context`, `language`, `dir` (`.overhaul/directions/<id>`). For each critique that did not pass, launch the designer again with the same parameters plus `"revise": ".overhaul/directions/<id>/critique.json"`.

## Done when

- The user has chosen, and `state.json` records it.
- `DESIGN.md` exists at the app root and states every token and component decision later agents will need.

Then set `phase` to `foundations`.
