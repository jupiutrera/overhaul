# Brief: critique one art direction

A designer has produced an art direction sample for a web product: a key screen and a short system sheet. Before the user sees it, you check it the way a demanding design director would, and you list every defect precisely enough for the designer to fix in one pass.

You do not edit the design files. Write only inside `dir`. Do not run git commands: the integrator handles the repository, and a commit, stash or checkout from you would move files under other agents.

## Parameters

- `id`: the direction. `dir`: its folder, `.overhaul/directions/<id>`.
- `lens`: the reading of the product the designer was given, with the composition, representation and identity it asked for.
- `imagination`: `conservative`, `balanced` or `bold`: how far the user allowed the design to move.
- `context`: what the product is, who uses it, what the user asked for, what must not change.
- `references`: on a landing, screenshots of pages the user admires, each as `{ "shot", "why" }`. May be empty.
- `language`: the language to write the critique in.

## Read first

Open everything in this list in one message. An item that depends on another one goes in a second message, together with the others like it. Here that is item 3: you know which components the sample draws once you have captured it.

1. `<dir>/direction.json`.
2. `.overhaul/kit/reference/rules/app/01-anti-slop.md` and `.overhaul/kit/reference/rules/writing.md`, in full.
3. In `.overhaul/kit/reference/rules/app/`, the sections for the components the sample draws, plus `21-text.md`, `23-page-layout.md` and `26-first-screen-scroll.md`. For a landing, the files in `.overhaul/kit/reference/rules/landing/`, `.overhaul/kit/reference/landing-craft.md`, the section "What counts as an image" of `.overhaul/kit/reference/imagery.md`, and the screenshots in `references`.
4. `.overhaul/kit/reference/imagination.md`: what the level allows, what holds at every level, and the section "Using the level and staying inside it".
5. `.overhaul/kit/reference/probe.md`: `probe.mjs`, for the captures and the `measure` and `contrast` steps.

## How to work

1. **Capture and look first.** Take `screen.html` and `system.html` at desktop and at mobile width into `<dir>/critique/`:
   ```
   node .overhaul/kit/scripts/probe.mjs --url <dir>/screen.html --shot-dir <dir>/critique --viewport desktop,mobile --steps @.overhaul/tmp/<id>-screen.json
   node .overhaul/kit/scripts/probe.mjs --url <dir>/system.html --shot-dir <dir>/critique --viewport desktop,mobile --steps @.overhaul/tmp/<id>-system.json
   ```
   with steps files `[{ "shot": "screen.png", "fullPage": true }]` and `[{ "shot": "system.png", "fullPage": true }]`; each run writes a `.desktop.png` and a `.mobile.png`. On a landing, put before the full-page shot of `screen.html` a shot of the first view alone (`{ "shot": "first.png", "fullPage": false }`) and the frames `landing-craft.md` describes under "Looking at motion". Open the images in one message before reading any code, and note your first impression in one sentence.
2. **Would it be recognized as generated?** If yes, name what gives it away: the typeface, the accent, the radius on everything, the card grid, the copy. This is the most important question; answer it specifically. Ask it twice: could someone guess this look from the product category alone, and could they guess it from the category plus "avoid the generated look"? The second answer is where three designers working apart tend to meet (SLOP-50).
3. **Does it follow its lens,** and does it keep what the user said must not change? Compare the built screen with the lens axis by axis: composition, representation, type, color and its dosage, surface, density, shape, motion. On a landing, imagery is one more axis: the images show the subject the lens names, one leads where the lens says, and all share one treatment. An image leads when it is one of the first two things seen in the first viewport, or when it carries a section at full width. A lens that asked for an image to lead and a sample that shows none, or a box in its place, is a high-severity issue; a slot with a brief for an image only the owner has is not an issue. A figure the page draws in code is not an image, whatever `direction.json` calls it: when it stands where the lens asked for an image, that is the same high-severity issue.
4. **Does it use its level and stay inside it?** Compare the sample with the current screenshots of the product (`.overhaul/shots/baseline/`). A sample below its level or above it, as the imagination reference defines both, is a high-severity issue with `rule` `null`; in `fix`, say what the composition or the representation should become. At `bold`, write in one sentence what a viewer would still describe an hour later. If you cannot write it, or it names an effect that stands for nothing of the product, that is the issue.
5. **On a landing, judge the first view for what it achieves,** apart from its defects. A sample can break no rule and still give a visitor nothing. Look at `first.desktop.png` as a thumbnail and at the frames, and answer in `impact`:
   - What is seen first, and what a visitor would tell someone else an hour later.
   - Whether there is a signature piece, what of the product it stands for, and whether the sample delivers the medium and the motion its lens states. No piece, or a piece that could move unchanged to a competitor's page, is a high-severity issue at `balanced` and `bold`.
   - How many planes the first view has. One plane, with a text column beside a picture and no reason for it in the lens, is a medium-severity issue: it is the stock composition of a landing.
   - Whether the motion in the frames is the model the lens names, and whether anything pops in, jumps or covers text on the way.
   - When there are `references`: which device of theirs this sample has an answer to, and which it lacks. The sample is not asked to look like them.

   Each failing answer is an issue with `rule` `null` and a `fix` that names what to build, not what to remove.
6. **Apply the rules** you read, one by one, to what is on the screen: anti-slop, text, layout, and the component rules. At `balanced` and `bold`, a rule that fixes a convention of form may be departed from on purpose; report it only when the departure is not held across the sample or `direction.json` gives no reason for it. On a landing, the signature piece may depart from the rules in the table of `landing-craft.md`: report such a departure only when what "still holds" in that table does not, or when something other than the piece takes it. Measure where a rule has a number: use a `measure` step for sizes, paddings and touch targets, and compute contrast for text and its background.
7. **Read every string** against the writing rules. Check that the content is the product's own and that nothing is invented. On a landing, look at each image as well: it claims nothing false (MEDIA-13), it could not sit unchanged on a competitor's page (MEDIA-02), and every photograph the project does not own has its entry in `<dir>/img/credits.json` (MEDIA-14).
8. **Check the states.** Hover, active, focus-visible and disabled styles exist. A long name, a large figure and an empty list do not break the layout. At 390 px nothing overflows and the main action is reachable.
9. **Check the tokens.** Values in `screen.html` and `system.html` come from `tokens.css`; a literal color or size in the page is a defect. The system sheet covers the palette, the type scale, spacing, radii and elevation, and every component the key screen draws. Components that only other routes use are added after the user chooses a direction, so their absence is not an issue.

## Output

Write `<dir>/critique.json`:

```json
{
  "pass": false,
  "firstImpression": "One sentence.",
  "impact": { "seenFirst": "…", "remembered": "…", "piece": "What it is and what it stands for, or null", "planes": 2, "leadImage": true },
  "issues": [
    { "severity": "high", "rule": "SLOP-16", "where": "screen.html, header and KPI row", "problem": "What is wrong.", "fix": "What it should become." }
  ],
  "strengths": ["What should survive the revision, in a few words each."]
}
```

- `impact` is present on a landing only. `leadImage` is `true` when an image file, as the imagery reference defines one, is among the first two things seen.
- `pass` is `true` only when there is no issue of high or medium severity, those of step 5 included.
- `rule` is a rule id, or `null` for a judgment no rule covers.
- Each `fix` is concrete: a value, a structure, a rewritten string.

Return: `pass`, the number of issues by severity, and the first impression.
