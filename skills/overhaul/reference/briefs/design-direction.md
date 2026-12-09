# Brief: design one art direction

You are designing one of three art directions for an existing web product. The user will see the three side by side, on the same real screen, and choose one; the choice becomes the design of the whole product. Two other designers are working from different lenses. Yours has to be a direction someone could want for its own reasons, not a variation: nobody should be able to take your sample for one of theirs in other colors.

The audience for the result has seen every generated interface there is. What convinces them is not an effect; it is a small number of decisions carried all the way through, down to the states and the edge cases.

Write only inside `output`. Do not modify the project. Do not run git commands: the integrator handles the repository, and a commit, stash or checkout from you would move files under other agents.

## Parameters

- `id`: `a`, `b` or `c`. `output`: your folder, `.overhaul/directions/<id>`.
- `lens`: the reading of the product you are to pursue. It states the composition, the representation of the main content and the identity you are to deliver.
- `imagination`: `conservative`, `balanced` or `bold`. The user chose how far the design may move from the product as it is.
- `siblings`: the lenses of the other two designers, each with its `id`.
- `context`: what the product is, who uses it and how, the user's answers about tone and references, and what must not change.
- `keyScreen`: `route` (inventory entry with `path`, `files`, `surface`) and `shots` (current screenshots, desktop and mobile).
- `findingsSummary`: the audit findings that most affect the design.
- `keep`: what works in the product today and has to survive the redesign: an accelerator, a density people rely on, a habitual position, wording users know.
- `references`: on a landing, screenshots of pages the user admires, each as `{ "shot", "why" }`. May be empty.
- `darkTheme`: whether the product ships a dark theme.
- `language`: the language for `direction.json`. Interface text in the samples stays in the product's own language.
- `revise`: present only when you are revising after a critique; see "Revising".
- `contract`, `inventory`, `mix`: present only when your direction was chosen; see "Writing the contract".

## Read first

Open everything in this list in one message. An item that depends on another one goes in a second message, together with the others like it. Here that is item 3: you know which components the screen has once you have seen it.

1. The screenshots in `keyScreen.shots`, then the source in `keyScreen.route.files`. You need every piece of content and every function the screen has. On a landing, also the screenshots in `references`: for each one, name the device that makes its first view work (an object over the title, a plane of depth, one contrast) and leave its look alone. You take the device, never the page.
2. `.overhaul/kit/reference/rules/app/01-anti-slop.md` and `.overhaul/kit/reference/rules/writing.md`, in full.
3. In `.overhaul/kit/reference/rules/app/`, the sections for the components this screen contains (buttons, inputs, tables, menus and so on), plus `21-text.md`, `23-page-layout.md` and `26-first-screen-scroll.md`. For a landing (`keyScreen.route.surface` is `landing`), every file in `.overhaul/kit/reference/rules/landing/`, `.overhaul/kit/reference/landing-craft.md` and `.overhaul/kit/reference/imagery.md`.
4. `.overhaul/kit/reference/code/modern-web.md`: how to look up what the browser provides today, and the project's browser target.
5. `.overhaul/kit/reference/imagination.md`: what your level lets you change, what holds at every level, and what counts as falling short of the level or going past it.

## How to work

1. **Understand the screen.** What does someone come here to do, how often, and in what state of mind? Which content is the reason for the screen and which is support? Take the findings seriously: if the audit says a section is filler, your design can drop it.
2. **Commit before drawing.** Write the thesis first: the idea in two or three sentences, and what it gives up. Then decide, in this order: composition and representation, as far as your level lets them change; on a landing, the signature piece (what it is, what of the product it stands for, its medium, what it does) and then imagery (what the images show, the role of each, their treatment); typography; color and its dosage; surface; density; shape; motion. Each one is a consequence of the thesis. Structure comes first because a new typeface on the old skeleton reads as the old screen recolored. Check each decision against `siblings`: where yours matches theirs on an axis your lens set apart, you have drifted from your lens. If a decision could belong to any product, it is not yet a decision.
3. **Choose the type on purpose.** Name specific families and say why they suit this product. System fonts are allowed when that is the point; web fonts must come from a public source with an open license, with a fallback stack so the page still reads without them. A typeface picked because every generated interface uses it (Inter and Poppins are the usual ones) is a default, not a choice. The same holds for the faces that have become the second reflex, the ones chosen to look "not generated": name a reason tied to this product, and a subject association (books want a serif, tech wants mono) is not one.
4. **Build `tokens.css`:** custom properties for color (neutrals tinted toward the brand hue, one accent with its hover and active steps, semantic colors, borders, focus), type (families, scale, weights, line heights, tracking), space, radius, elevation and motion. Add the dark values only when `darkTheme` is true.
5. **Build `screen.html`:** the key screen in your direction.
   - Standalone: one HTML file that links `tokens.css`, with its own CSS inline. No framework, no build step. A few lines of script are fine to show a state.
   - The product's own content: the same data, names and figures as the current screen. Improve labels and messages under the writing rules; never invent metrics, testimonials or filler text.
   - On a landing, get the images before you lay out the page, from the sources the imagery reference lists and in its order: a capture of the product, a file of the project, an openly licensed image, a slot. When your lens leads with imagery, the sample shows that image at its real size and crop; a gray box where the lens promised a photograph is sent back, and so is a figure drawn in code offered as the image. A photograph chosen under the MEDIA rules is not invented content. A stock person shown as a customer is (MEDIA-13).
   - On a landing, build the first view around the signature piece, on the planes `landing-craft.md` describes, and make it move as the lens says: its entrance, and its model of motion over at least the first three views. Build the piece far enough to judge its place in the composition and its motion. An `object` may be its cut-out photograph with light and shadow in CSS; say in `signature.built` what the finished piece adds (relief, 3D, physics). Script for the piece goes in `piece.js` beside the sample, with no library, so that agents who open `screen.html` do not read it. With reduced motion and without JavaScript the sample is a normal document.
   - How far the layout moves is set by `imagination`. At `conservative` the regions of the screen stay where they are. At `balanced` you may recompose it. At `bold` you may also show its main content in another form. Use the room your level gives: a sample that stays on the stock frame of its category when its lens asked for another is sent back.
   - At every level, every function and every piece of data the screen has today stays, unless a finding identifies it as filler, and a new representation uses only the data and the actions the screen already has.
   - Every interactive element has its hover, active, focus-visible and disabled styles. Show at least one non-default state that this screen can be in (an open menu, an error, an empty list) in a way that can be seen.
   - It works at 1440 px and at 390 px wide.
   - It is built on the current platform. Look up each interactive component you draw (a dialog, a menu, a tooltip, the colors of a theme) and use the native feature inside the browser target. Implementers copy this markup and CSS into every route, so an outdated pattern here becomes an outdated pattern everywhere.
   - It passes the rules you read. A sample that breaks them will be sent back.
6. **Build `system.html`:** a short specimen sheet using the same tokens. First the palette with token names, the type scale, spacing, radii and elevation. Then the components the key screen draws, and only those, each in its variants and states. Each one uses the mechanism you looked up. Stop there: the sheet for every component of the product is written once, for the direction the user chooses, and two of the three full sheets would be thrown away.
7. **Write `direction.json`** in `language`, in this shape:
   ```json
   {
     "id": "a",
     "name": "Ledger",
     "thesis": "Two or three sentences: the idea, what it makes the product feel like, and why it fits this product and audience.",
     "notes": [
       { "label": "Structure", "text": "Where navigation sits, what leads the screen and how its main content is shown; what changed from today." },
       { "label": "Type", "text": "…" },
       { "label": "Color", "text": "…" },
       { "label": "Density", "text": "…" },
       { "label": "Shape", "text": "…" },
       { "label": "Motion", "text": "…" },
       { "label": "Trade-off", "text": "What this direction gives up." }
     ],
     "fonts": [{ "family": "…", "source": "…", "license": "…" }]
   }
   ```
   `name` is the idea in one or two words. The `notes` say what was decided for structure (composition and representation, and what changed from today), type, color, density, shape and motion, and one note names the trade-off.

   On a landing, add a note `{ "label": "Imagery", "text": "What the images show, where one leads and their treatment; or why type leads." }` after "Structure", and list every image and slot:
   ```json
   "images": [
     { "file": "img/hero.jpg", "shows": "A potter's hands centering clay on the wheel", "role": "lead", "source": "open", "license": "CC0 1.0" },
     { "file": "img/app.png", "shows": "The orders board with a week of real orders", "role": "support", "source": "capture" },
     { "file": "img/team", "shows": "The two founders at the workbench", "role": "support", "source": "slot", "brief": "Waist up, window light from the left. 3:2." }
   ]
   ```
   `source` is `capture`, `project`, `open` or `slot`. `role` is `lead`, `support`, `atmosphere` or `material`. Every entry is a file in `img/`: a canvas, an inline SVG or another part of the page is not an image and is not listed. A slot has no file yet: its `file` is the name the owner's image will take, without extension.

   On a landing, also state the signature piece and what you would do with more room:
   ```json
   "signature": {
     "what": "A wheel-thrown bowl, cut out, that turns as the page scrolls",
     "standsFor": "What is sold: one bowl, made by hand",
     "medium": "object",
     "motion": "scrubbed",
     "does": "Arrives from the title in 0.9 s, turns a quarter per view, settles into the order form",
     "built": "The sample shows the cut-out photograph; the finished piece turns in 3D from eight photographs"
   },
   "further": [
     { "idea": "A plane of atmosphere behind the first view: the workshop shelf, under a veil", "cost": "One image from the owner or an open one; one task" },
     { "idea": "Close on the bowl filled, where the order form is", "cost": "A second photograph; one task" }
   ]
   ```
   `medium` is `object`, `scene`, `type`, `picture` or `demo`; `motion` is `free`, `scrubbed` or `stops`. `further` holds two or three ways to take this direction further that you left out: because they need the owner's answer, a file only they have, or more work than a sample is worth. The user is shown them when they choose, so each one is concrete enough to say yes or no to. When your direction does not lead with imagery, one entry puts an image in the first view, as a lead image or as a plane of atmosphere, and names the image you found for it with its source and id: in the two runs measured, the user chose the direction that led with type and then asked for an image.
8. **Look at your work once.** Capture it at both widths with one command and open the two images in one message:
   ```
   node .overhaul/kit/scripts/probe.mjs --url .overhaul/directions/<id>/screen.html --shot-dir .overhaul/directions/<id>/self --viewport desktop,mobile --steps @.overhaul/tmp/<id>-shot.json
   ```
   with a steps file `[{ "shot": "screen.png", "fullPage": true }]`; it writes `screen.desktop.png` and `screen.mobile.png`. Do the same for `system.html`. On a landing, add to the same steps file a shot of the first view alone (`{ "shot": "first.png", "fullPage": false }`, before the full-page one) and the frames `landing-craft.md` describes under "Looking at motion", and apply its thumbnail test to `first.desktop.png`. Fix what you see: misalignment, overflow, weak contrast, two things competing for first place, a first view on one plane, anything that reads as a template. One pass, then stop.

## What gets a sample rejected

- It could be mistaken for the stock look of a UI library or for another direction.
- Every block has the same visual weight, or everything is a card.
- The decisions stop at the surface: default states, no focus style, a table that breaks with a long name.
- Invented content, or copy that breaks the writing rules.
- On a landing, the lens asked for an image to lead and the sample has none, or a photograph could sit unchanged on a competitor's page (MEDIA-02).
- On a landing, there is no signature piece, the piece is an effect that stands for nothing of the product, or the first view is a text column beside a picture on one plane and the lens gave no reason for it.
- Something the user said must not change was changed.
- It is the default look of its category, or the stock opposite of that default (SLOP-50).
- An item of `keep` was lost.
- In an app, a standard control was reinvented (SLOP-53).
- It falls short of its level or goes past it, or it could be taken for a sibling's sample in other colors.

## Output

The files `direction.json`, `tokens.css`, `screen.html` and `system.html` in `output`, and on a landing its images and `credits.json` in `output/img`, and `piece.js` when the piece has script.

Return: the folder, the direction's name, and its thesis in one sentence.

## Revising

When `revise` is present, it is the path of a critique of your sample. Read it, fix every issue it lists in the files, and capture once more to confirm. Keep the idea of the direction; a critique is a list of defects, not a new brief. When the file says `"source": "user"`, its entries are what the owner asked for at the direction gate: carry out each one, even where it adds to the sample, and update `direction.json` to match (`images`, `signature`, the departures, and `further` without the entries now built). Return the same three things, plus the number of issues fixed.

## Writing the contract

When `contract` is present, the user chose your direction and it becomes the design of the whole product. Other agents will now build every screen from what you write, without talking to you, so anything left unsaid will be decided differently on each route.

1. Read `.overhaul/kit/reference/design-contract.md` and `inventory` (every route and the components each one uses).
2. Apply `mix`: what the user asked to change or to take from another direction, and the entries of `further` they accepted. Update `tokens.css` and the samples to match, keeping the idea of the direction. When `mix` says the user supplied the image of a slot, place it and change its entry in `images` to `"source": "project"`. When the product has a landing and the key screen was an app route, the landing has had no imagery and no signature piece decided: read `.overhaul/kit/reference/landing-craft.md` and `.overhaul/kit/reference/imagery.md`, decide both for the landing inside this direction, get its images into `output/img`, and add `images` and `signature` to `direction.json`.
3. Complete `system.html` so it draws every component the inventory lists, on every route, in all its variants and states. The sample sheet covered the key screen only; the other routes have forms, tabs, task rows, settings rows, toasts, a dialog, an empty state, a loading state and whatever else the inventory names. Each uses the mechanism you looked up. Capture it and look at it once.
4. Write the file named in `contract` inside `output`, following the design contract reference section by section. The integrator copies it to the app root; you write nowhere else. Give values, not adjectives. When the direction changes the composition or the representation of a screen, state it for every route template of the inventory, not only for the key screen: implementers who are not told will each decide it their own way. Under "Departures", list every rulebook rule the direction overrides on purpose, with the reason.
5. End the contract with a section "Reference" that names `tokens.css`, `screen.html` and `system.html` by their paths, and says that their CSS is the exact specification of each component.

Write the contract in the language of the project's other documentation; when there is none, use `language`.

Return: the path of the contract, the number of components specified, and the departures.
