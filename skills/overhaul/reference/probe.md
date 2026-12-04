# Probing a page

`probe.mjs` drives one page through a list of steps and reports what happened. Auditors, verifiers, critics, designers and implementers use it to check what a screenshot cannot show. Run it with Node from the directory that holds the app's `package.json`; paths below are relative to that directory. The dev server must already be running.

## Contents

- [probe.mjs](#probemjs): options, output and the state snapshot
- [Step vocabulary](#step-vocabulary)

## probe.mjs

```
node .overhaul/kit/scripts/probe.mjs --url http://localhost:5173/projects --steps @.overhaul/tmp/esc.json
node .overhaul/kit/scripts/probe.mjs --url .overhaul/directions/a/screen.html --steps @.overhaul/tmp/shot.json --shot-dir .overhaul/directions/a
```

`--url` takes the whole address, or the path of a local HTML file such as a direction sample. Always pass the full URL: Git Bash on Windows rewrites an argument that starts with a slash, so a bare `/projects` never reaches the script. Inside a steps file, `goto` can use a path (`{ "goto": "/settings" }`).

Options: `--viewport desktop|mobile|WIDTHxHEIGHT` (or several separated by commas, see below), `--scheme light|dark`, `--auth .overhaul/auth.json`, `--shot-dir <folder>` for `shot` steps, `--out <file>` to write the JSON instead of printing it, `--freeze` to stop animations, `--no-js` to load the page with JavaScript off and see what the HTML alone delivers, `--slowmo 0.2` to play animations five times slower so a `frames` step can catch them. Write the steps to a file and pass `@file`: inline JSON is fragile across shells.

To check the same thing at two widths, pass both in one run: `--viewport desktop,mobile`. The steps run once per viewport, the output becomes `{ "ok", "viewports": [{ "viewport": "desktop", … }, { "viewport": "mobile", … }] }` with one report each, and a `shot` step named `screen.png` writes `screen.desktop.png` and `screen.mobile.png`. One command and one answer cost less than two.

The output lists each step with `ok` or `error`, the `records` produced by `state`, `measure`, `eval` and `shot` steps, a `final` state snapshot, and any console errors, uncaught exceptions and failed requests.

A state snapshot contains: `url`, `title`, `focus` (tag, id, role, name), `focusInsideDialog`, `dialogs`, `backdrops`, `menus`, `tooltips`, `liveMessages`, `scrollY`, `documentHeight`, `viewport`, `horizontalOverflow`.

`dialogs`, `menus` and `tooltips` count elements with the matching ARIA role. `backdrops` counts fixed layers covering most of the viewport, whatever their markup. A modal built from plain `div`s shows as `dialogs: 0, backdrops: 1`, which is itself a finding.

Example, checking that Esc closes a dialog and focus returns to the trigger:

```json
[
  { "click": "text=Delete project" },
  { "state": "open" },
  { "press": "Escape" },
  { "wait": 300 },
  { "state": "after-esc" }
]
```

Compare `dialogs`, `backdrops` and `focus` between the two snapshots.

## Step vocabulary

Used by `probe.mjs --steps`, and by `states[].steps` and `auth.steps` in the capture manifest. Selectors are Playwright selectors: CSS, `text=Save`, `role=button[name="Save"]`. Add `"optional": true` to a step that may fail without stopping the run.

| Step | Effect |
|---|---|
| `{ "goto": "/path" }` | Navigate |
| `{ "click": "sel" }`, `{ "hover": "sel" }`, `{ "focus": "sel" }` | Pointer and focus |
| `{ "clickAt": [x, y] }` | Click a coordinate, for example outside a dialog |
| `{ "fill": ["sel", "text"] }`, `{ "type": "text" }` | Replace a field's value; type into the focused element |
| `{ "press": "Escape" }` | Press a key (`Tab`, `Shift+Tab`, `Enter`, `ArrowDown`…) |
| `{ "select": ["sel", "value"] }`, `{ "check": "sel" }`, `{ "uncheck": "sel" }` | Native controls |
| `{ "wait": 300 }`, `{ "waitFor": "sel" }`, `{ "waitForGone": "sel" }` | Wait for time, appearance, disappearance |
| `{ "scroll": 800 }`, `{ "scrollTo": "sel" }` | Scroll to a position or an element |
| `{ "back": true }`, `{ "reload": true }` | History and reload |
| `{ "viewport": [390, 844] }` | Resize |
| `{ "emulate": { "reducedMotion": "reduce" } }` | Emulate media features: `colorScheme`, `reducedMotion`, and `forcedColors: "active"` for Windows high contrast |
| `{ "offline": true }` | Cut the network, or restore it with `false` |
| `{ "failRequests": "**/api/projects*", "status": 500 }` | Make matching requests fail with that status, or abort them when `status` is omitted |
| `{ "state": "name" }` | Record a state snapshot |
| `{ "measure": "sel", "as": "name", "props": ["height", "padding"] }` | Record the box and computed styles of up to 20 matches; `props` is optional |
| `{ "contrast": "sel", "against": "background" }` | Record the WCAG contrast ratio of up to 20 matches. `background` (the default) compares the text color with what is behind it; `surroundings` compares the border, or the fill when there is no border, with what is around the element |
| `{ "frames": 6, "every": 80, "as": "menu-open" }` | Take a burst of viewport screenshots, to see an animation; use it with `--slowmo` |
| `{ "eval": "document.title", "as": "name" }` | Record the value of an expression evaluated in the page |
| `{ "shot": "name.png", "fullPage": false }` | Screenshot into the shot folder |
