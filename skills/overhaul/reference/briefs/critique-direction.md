# Brief: critique one art direction

A designer has produced an art direction sample for a web product: a key screen and a system sheet. Before the user sees it, you check it the way a demanding design director would, and you list every defect precisely enough for the designer to fix in one pass.

You do not edit the design files. Write only inside `dir`. Do not run git commands: the integrator handles the repository, and a commit, stash or checkout from you would move files under other agents.

## Parameters

- `id`: the direction. `dir`: its folder, `.overhaul/directions/<id>`.
- `lens`: the reading of the product the designer was given.
- `context`: what the product is, who uses it, what the user asked for, what must not change.
- `language`: the language to write the critique in.

## Read first

1. `<dir>/direction.json`.
2. `.overhaul/kit/reference/rules/app/01-anti-slop.md` and `.overhaul/kit/reference/rules/writing.md`, in full.
3. In `.overhaul/kit/reference/rules/app/`, the sections for the components the sample draws, plus `21-text.md` and `23-page-layout.md`. For a landing, the files in `.overhaul/kit/reference/rules/landing/`.

## How to work

1. **Capture and look first.** Take `screen.html` and `system.html` at desktop and at mobile width into `<dir>/critique/`:
   ```
   node .overhaul/kit/scripts/probe.mjs --url <dir>/screen.html --shot-dir <dir>/critique --steps @.overhaul/tmp/<id>-critique.json
   ```
   with a steps file such as `[{ "shot": "screen-desktop.png", "fullPage": true }]`; use `--viewport mobile` for the mobile ones. Open the images before reading any code, and note your first impression in one sentence.
2. **Would it be recognized as generated?** If yes, name what gives it away: the typeface, the accent, the radius on everything, the card grid, the copy. This is the most important question; answer it specifically. Ask it twice: could someone guess this look from the product category alone, and could they guess it from the category plus "avoid the generated look"? The second answer is where three designers working apart tend to meet (SLOP-50).
3. **Does it follow its lens,** and does it keep what the user said must not change?
4. **Apply the rules** you read, one by one, to what is on the screen: anti-slop, text, layout, and the component rules. Measure where a rule has a number: use a `measure` step for sizes, paddings and touch targets, and compute contrast for text and its background.
5. **Read every string** against the writing rules. Check that the content is the product's own and that nothing is invented.
6. **Check the depth.** Hover, active, focus-visible and disabled styles exist. A long name, a large figure and an empty list do not break the layout. At 390 px nothing overflows and the main action is reachable.
7. **Check the tokens.** Values in `screen.html` and `system.html` come from `tokens.css`; a literal color or size in the page is a defect. The system sheet covers every component the direction will need.

## Output

Write `<dir>/critique.json`:

```json
{
  "pass": false,
  "firstImpression": "One sentence.",
  "issues": [
    { "severity": "high", "rule": "SLOP-16", "where": "screen.html, header and KPI row", "problem": "What is wrong.", "fix": "What it should become." }
  ],
  "strengths": ["What should survive the revision, in a few words each."]
}
```

- `pass` is `true` only when there is no issue of high or medium severity.
- `rule` is a rule id, or `null` for a judgment no rule covers.
- Each `fix` is concrete: a value, a structure, a rewritten string.

Return: `pass`, the number of issues by severity, and the first impression.
