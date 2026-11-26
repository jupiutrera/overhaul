# Kit scripts

Run every script with Node from the directory that holds the app's `package.json`, so Playwright resolves from the project. All paths below are relative to that directory. The dev server must already be running.

## Contents

- [capture.mjs](#capturemjs): screenshots of every route
- [probe.mjs](#probemjs): drive one page and report what happened
- [sweep.mjs](#sweepmjs): every route at twelve widths
- [diff.mjs](#diffmjs): pixel comparison of two capture folders
- [merge-findings.mjs](#merge-findingsmjs): merge auditor output into `findings.json`
- [consolidate.mjs](#consolidatemjs): group findings that share one cause
- [prior.mjs](#priormjs): earlier findings for each auditor of a re-audit
- [build-report.mjs](#build-reportmjs): HTML reports
- [decide.mjs](#decidemjs): the direction gate on the report page
- [platform.mjs](#platformmjs): what the web platform offers today
- [Recipes for runtime rules](#recipes-for-runtime-rules)
- [Step vocabulary](#step-vocabulary)

## capture.mjs

```
node .overhaul/kit/scripts/capture.mjs --manifest .overhaul/capture.json --out .overhaul/shots/baseline
node .overhaul/kit/scripts/capture.mjs --manifest .overhaul/capture.json --out .overhaul/shots/tasks/T-07 --only projects,project-detail
```

Writes `<out>/<route>/<state>.<viewport>.<theme>.png` and `<out>/index.json`. Each index entry carries `key`, `ok`, `error`, `consoleErrors`, `pageErrors`, `failedRequests`, `pageHeight`, `horizontalOverflow` and `perf`: layout shift while loading (`cls`), largest contentful paint (`lcpMs`), response bytes by type (`bytes`) and the font faces loaded (`fonts`). Compare `cls` and `fonts` between baseline and after on any server; compare script bytes only on a production build, because a dev server ships unminified code. Exit code 1 means some shots failed; read `index.json` for which and why.

Manifest:

```json
{
  "baseUrl": "http://localhost:5173",
  "viewports": [
    { "id": "desktop", "width": 1440, "height": 900 },
    { "id": "mobile", "width": 390, "height": 844, "mobile": true }
  ],
  "themes": [
    { "id": "light", "colorScheme": "light" },
    { "id": "dark", "colorScheme": "dark", "initScript": "localStorage.setItem('theme','dark')" }
  ],
  "auth": {
    "storageState": ".overhaul/auth.json",
    "path": "/login",
    "steps": [{ "fill": ["#email", "demo@example.com"] }, { "fill": ["#password", "demo"] }, { "click": "button[type=submit]" }, { "waitFor": "nav" }]
  },
  "fixedTime": "2025-01-15T10:00:00Z",
  "mask": [".live-clock"],
  "routes": [
    {
      "id": "projects",
      "path": "/projects",
      "surface": "app",
      "waitFor": "table",
      "states": [
        { "id": "default" },
        { "id": "row-menu", "fullPage": false, "steps": [{ "click": "tbody tr:first-child button[aria-haspopup]" }] },
        { "id": "empty", "steps": [{ "fill": ["input[type=search]", "zzzz"] }, { "wait": 400 }] }
      ]
    }
  ]
}
```

- `viewports` and `themes` are optional; the defaults are desktop plus mobile, light only. List a dark theme only when the project ships one.
- `auth` is optional. The sign-in steps run once and the session is stored at `storageState`; delete that file to sign in again.
- Before each screenshot the script stops animations: new ones get zero duration and those already running are jumped to their end, so two captures of the same code are identical. A state that is only visible mid-animation cannot be captured this way; use `probe.mjs` without `--freeze` for that.
- `fixedTime` freezes the clock so relative dates do not change between runs. `mask` covers elements that change on every load.
- A state with `"fullPage": false` captures only the viewport; use it when the state opens an overlay.
- In a full-page screenshot, sticky and fixed elements are drawn where they sit with the page scrolled to the top, so a sticky action bar appears across the middle of a long form. That is how the capture works, not a defect of the page; check such bars with a viewport-sized state.
- Before a full-page screenshot the script scrolls through the page once, so lazy images and sections revealed on scroll are in the picture.
- For a state that loads data, end its steps with `waitFor` or `waitForGone` on what appears or disappears, not with a fixed `wait`: a fixed delay captures the loading state on some runs and the result on others, and the pixel comparison then reports a change nobody made.
- `baseUrl` also accepts a local folder, which is opened as static files.
- Route `id` is the same `id` used in `inventory.json`.

## probe.mjs

```
node .overhaul/kit/scripts/probe.mjs --url http://localhost:5173/projects --steps @.overhaul/tmp/esc.json
node .overhaul/kit/scripts/probe.mjs --url .overhaul/directions/a/screen.html --steps @.overhaul/tmp/shot.json --shot-dir .overhaul/directions/a
```

`--url` takes the whole address, or the path of a local HTML file such as a direction sample. Always pass the full URL: Git Bash on Windows rewrites an argument that starts with a slash, so a bare `/projects` never reaches the script. Inside a steps file, `goto` can use a path (`{ "goto": "/settings" }`).

Options: `--viewport desktop|mobile|WIDTHxHEIGHT`, `--scheme light|dark`, `--auth .overhaul/auth.json`, `--shot-dir <folder>` for `shot` steps, `--out <file>` to write the JSON instead of printing it, `--freeze` to stop animations, `--no-js` to load the page with JavaScript off and see what the HTML alone delivers, `--slowmo 0.2` to play animations five times slower so a `frames` step can catch them. Write the steps to a file and pass `@file`: inline JSON is fragile across shells.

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

## sweep.mjs

```
node .overhaul/kit/scripts/sweep.mjs --manifest .overhaul/capture.json --out .overhaul/sweep/after
node .overhaul/kit/scripts/sweep.mjs --manifest .overhaul/capture.json --out .overhaul/sweep/T-07 --only projects
```

Screenshots cover two widths, and layouts usually break between them. The sweep loads each route at 320, 375, 414, 600, 768, 834, 1024, 1180, 1280, 1366, 1536 and 1920 px (change the list with `--widths`), records horizontal overflow and the elements that stick out, and takes a screenshot only where something is wrong. It writes `<out>/sweep.json` and exits 1 when any width has a problem.

## diff.mjs

```
node .overhaul/kit/scripts/diff.mjs --a .overhaul/shots/baseline --b .overhaul/shots/refactor --out .overhaul/diff/refactor --images --fail-over 0
```

Matches shots by `key` and writes `<out>/diff.json` with a `summary` (`compared`, `identical`, `changed`, `missing`, `maxRatio`) and one result per shot (`ratio`, `changedPixels`, `sizeChanged`, `diffImage`). `--images` writes a picture per changed shot with the changed pixels in magenta. `--fail-over <ratio>` makes the script exit 1 when any shot changes more than that fraction or is missing on one side; `--fail-over 0` demands identical screenshots. `--tolerance` (default 16 of 255 per channel) absorbs font anti-aliasing noise. `--common` compares only the shots present on both sides, for checking a few routes against a full baseline.

## merge-findings.mjs

```
node .overhaul/kit/scripts/merge-findings.mjs --state .overhaul --round 0
```

Reads every `.overhaul/audit/round-<n>/*.verified.json`, drops duplicates, assigns ids (`F-001`…), applies status updates to earlier findings, and writes `.overhaul/findings.json`. It prints the totals by severity and lists any entry it rejected and why.

## consolidate.mjs

```
node .overhaul/kit/scripts/consolidate.mjs --state .overhaul --digest
node .overhaul/kit/scripts/consolidate.mjs --state .overhaul --apply .overhaul/audit/clusters.json
```

`--digest` writes `.overhaul/audit/digest.tsv`, one line per open finding sorted by file: id, severity, rule, route, file and title. Read it to spot findings that describe the same cause.

`--apply` takes a JSON array of clusters:

```json
[{ "primary": "F-014", "members": ["F-125", "F-342", "F-450"], "title": "Optional better title for the primary" }]
```

The primary stays open, takes the highest severity of the group and lists the members' rule ids under `alsoRules`. Each member gets `status: "merged"` and `mergedInto`. Reports and task plans count only open findings, so each problem appears once. The script refuses a file that names an unknown id or puts one finding in two clusters.

## prior.mjs

```
node .overhaul/kit/scripts/prior.mjs --state .overhaul --round 1
```

Writes `.overhaul/audit/round-<n>/<auditor id>.prior.json` for every route, every rule family and the code auditor: the open and resolved findings each one has to re-check. Pass the path as `prior` in the auditor's parameters.

## build-report.mjs

```
node .overhaul/kit/scripts/build-report.mjs --kind findings --state .overhaul --out .overhaul/report/findings.html
node .overhaul/kit/scripts/build-report.mjs --kind final --state .overhaul --out .overhaul/report/final.html --labels .overhaul/report/labels.json
```

`--labels` replaces the English interface text. `.overhaul/kit/templates/labels.es.json` is ready for Spanish; for another language, translate `labels.en.json` into `.overhaul/report/labels.json`. Keep the report inside `.overhaul/`: it links screenshots and direction samples by relative path.

## decide.mjs

```
node .overhaul/kit/scripts/decide.mjs --state .overhaul --open
```

Serves the findings report at a local address and waits for the user to press one of its buttons: choose a direction, or ask for three new ones. Run it as a background command. It prints the address, opens it in the browser with `--open`, and ends with exit code 0 when `.overhaul/directions/decision.json` is written. Exit code 3 means nobody decided within `--timeout` minutes (default 240).

- The pages are served by a second process, which stays up for `--linger` minutes (default 30) after the decision so the report the user is reading keeps loading. Its address and process id are in `.overhaul/report/decide.json`; stop it by that id when the user answers in the conversation instead.
- Only this machine can reach the address, and it carries a random token. The server hands out the `report`, `shots`, `directions`, `diff` and `sweep` folders and nothing else in `.overhaul/`: `auth.json` and `state.json` are never served.
- A report opened as a file works too. With no session behind it, its buttons show a message for the user to paste into the conversation.

## platform.mjs

```
node .overhaul/kit/scripts/platform.mjs check
node .overhaul/kit/scripts/platform.mjs search --query "light dismiss dialog"
node .overhaul/kit/scripts/platform.mjs retrieve --ids light-dismiss-a-dialog,html
node .overhaul/kit/scripts/platform.mjs scan --path src
```

Looks up current web platform practice in the `modern-web-guidance` package, published by the Chrome team with the Edge, Firefox and MDN teams. This script needs no browser and no dev server. When and how to use what it returns is in `.overhaul/kit/reference/code/modern-web.md`.

Every command prints one JSON object and exits 0. `"available": false` with a `reason` means the package could not be reached (Node below 22, no network, no answer within `--timeout` seconds, default 120): carry on without it.

- `check` reports the package version. Setup records the answer in `state.json` under `platform.guidance`; the other commands use that version, and answer `"available": false` at once when setup recorded it so.
- `search` returns `results`, each with an `id` and a `description`. The query is two to five English words; letters, digits, spaces, commas, dots and hyphens only.
- `retrieve` saves each guide to `.overhaul/guides/<id>.md` and returns `guides` (`id`, `file`, `bytes`) and `failed` (`id`, `reason`). Read the file with the file-reading tool; some guides are over 30 KB. A guide already saved is not fetched again.
- `scan` looks for outdated patterns in a folder. It writes the full result to `.overhaul/audit/legacy-scan.json` (change it with `--out` when scanning a second folder) and returns the totals. In that file each rule carries its findings (`file` relative to the scanned folder, `line`, `message`) and a `verifierRubric` with `keepWhen` and `dropWhen`.

The package runs through `npx` with its telemetry switched off.

## Recipes for runtime rules

Short step lists for checks that a screenshot cannot show.

- **Focus after a failed submit (FORM-11):** `click` the submit button of an empty form, then `state`; `focus` should name the first invalid field or the error summary.
- **Focus after navigation (NAV-12):** `click` a navigation link, then `state`; `focus` should be the new heading or main region, not the link left behind.
- **Announcements (TOAST-10):** trigger the message, then `state`; it should appear in `liveMessages`.
- **Sticky bars over focus (BAR-07):** `press` Tab until the control next to the bar has focus, then `measure` the control and the bar and compare their boxes.
- **Contrast (TEXT-11, PAGE-13, INP-18):** `contrast` on the text selector, and `contrast` with `"against": "surroundings"` on field borders, switch tracks and standalone icons; repeat with `--scheme dark`.
- **Failed and slow requests (LOAD-07, EMPTY-04):** `failRequests` with the API pattern before the `goto` or the action, then a `shot`.
- **High contrast (PAGE-19):** `emulate` with `forcedColors: "active"`, `press` Tab, then a `shot`: the focus ring and control borders must still show.
- **First screen (FOLD-01, FOLD-02):** take a `shot` with `"fullPage": false` on desktop and with `--viewport mobile`, and look at it alone: it shows what the user sees before scrolling. To place the primary action, `measure` it and compare its box with `viewport` in a `state` snapshot.
- **Target size and spacing (BTN-14, BTN-24):** `measure` the controls of a toolbar, a row or a pager with `--viewport mobile`; compare each box with 44 and 24 px, and the gap between neighbors with 8 px.
- **Hover content (TIP-09):** `hover` the trigger, `press` Escape without moving the pointer, then `state`: `tooltips` should be empty.
- **Motion (MENU-02 to MENU-04, PAGE-16, PAGE-17):** run with `--slowmo 0.2` and put a `frames` step right after the click that opens the element.

## Step vocabulary

Used by `states[].steps` and `auth.steps` in the capture manifest and by `probe.mjs --steps`. Selectors are Playwright selectors: CSS, `text=Save`, `role=button[name="Save"]`. Add `"optional": true` to a step that may fail without stopping the run.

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
