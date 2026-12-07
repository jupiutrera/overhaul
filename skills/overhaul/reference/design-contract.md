# The design contract: DESIGN.md

`DESIGN.md` lives at the app root and is committed. Every implementer and verifier reads it and nothing else about the design, so a decision that is not written here will be made differently on every route.

Write values, not adjectives. "Calm" cannot be checked; "one accent, used only on interactive elements" can. Write it in the language of the project's other documentation.

## Sections

1. **Thesis.** Two or three sentences: the idea, who it is for, what it gives up.
2. **Principles.** Three to five decisions held everywhere, each one specific enough to settle an argument. Example: "Numbers are the content: every figure is tabular, right-aligned, and one weight heavier than its label."
3. **Color.** Every token with its value and its use, for light and, if the project has one, dark. Neutrals, the accent and its hover and active steps, semantic colors, borders, focus ring. State what the accent is reserved for.
4. **Typography.** Families and where each is used, the size scale with its ratio, weights, line heights, tracking, and numerals. Name the font source and license.
5. **Space and layout.** The spacing scale, content widths, page gutters, the density of rows and controls, breakpoints and what changes at each. When the direction changes the composition of a screen or the form its main content takes, one line per route template of the inventory: where navigation sits, what leads the screen, and how the main content is shown.
6. **Shape.** The radius scale and which level of element gets which step, with the nesting rule.
7. **Elevation.** The shadow or surface steps and which elements use them.
8. **Motion.** Durations, easings, what animates and what never does, and reduced-motion behavior. Name the easing curves as tokens (a strong ease-out for entering and leaving), give the exit as a fraction of the enter, and list the actions that never animate: anything started from the keyboard or repeated dozens of times a day.
9. **Components.** One block per component the product uses: button, input, select and menu, checkbox and switch, dialog, table, list row, card, badge, toast, tooltip, tabs, navigation, empty state, loading state. Each block gives sizes, padding, the variants and every state, in numbers.
10. **Voice.** How the product speaks: the terms it uses for its own concepts, how it phrases actions, errors and empty states, with two or three real examples from the product.
11. **Imagery.** For a product with a landing; for any other, one line saying the product shows no images beyond its own content. What the images show and what they never show. The one treatment, in values: aspect ratios, crop, radius, and any tint with the tokens it uses. For each landing template, where an image leads, or that type leads the hero and what that gains (MEDIA-08). The folder of the project where the images live. Then one row per image: the file, what it shows, its role (`lead`, `support`, `atmosphere` or `material`), where it is used, and its source: a capture of a named route, a file of the project, an open image with its license, or a slot with its brief.
12. **Signature piece.** For a product with a landing; `.overhaul/kit/reference/landing-craft.md` defines it. What the piece is and what of the product it stands for. Its medium and the model of motion of the page, with the pace in values: the duration and easing of a step or an entrance, and the time the first view takes to settle. What it does on load, under the pointer, on scroll and on leaving, in numbers an implementer can build from. The planes of the first view and which element overlaps which. What the visitor gets with reduced motion, with JavaScript off and when the piece cannot run. Its weight budget: script and files, in KB. The dependency it needs, if the user agreed to one. For any other product, one line saying there is none.
13. **Departures.** Rulebook rules this design overrides on purpose, each with its reason. A departure of the signature piece also states what still holds, from the table of the landing-craft reference. Auditors and verifiers do not report a listed departure.

## Reference samples

The chosen direction's `tokens.css`, `screen.html` and `system.html` stay in `.overhaul/directions/<id>/` for the rest of the run, and the last section of `DESIGN.md` names them. `DESIGN.md` states the decisions; the CSS of the samples is the exact specification of each component, and implementers copy values from it instead of approximating them. When the two disagree, `DESIGN.md` is right and the sample is corrected.

## Tokens

Alongside `DESIGN.md`, the tokens exist in the project's own format: CSS custom properties, the Tailwind theme, or the styling library's theme object. `DESIGN.md` names that file. The two must agree; when they differ, the token file is wrong.

## Review mode

In `review` mode the contract documents the identity the product already has, with its scales cleaned up. The thesis describes what is there, and a section "Normalized" lists what was merged (for example, eleven grays reduced to a scale of seven) so the change is reviewable.
