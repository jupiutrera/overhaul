# Kit scripts

Run every script with Node from the directory that holds the app's `package.json`, so Playwright resolves from the project. All paths below are relative to that directory. The dev server must already be running.

`probe.mjs`, which drives one page and reports what happened, has its own file because subagents read it: [probe.md](probe.md). The step vocabulary that the capture manifest shares with it is there too.

## Contents

- [capture.mjs](#capturemjs): screenshots of every route
- [sweep.mjs](#sweepmjs): every route at twelve widths
- [diff.mjs](#diffmjs): pixel comparison of two capture folders
- [merge-findings.mjs](#merge-findingsmjs): merge auditor output into `findings.json`
- [consolidate.mjs](#consolidatemjs): group findings that share one cause
- [prior.mjs](#priormjs): earlier findings for each auditor of a re-audit
- [pick.mjs](#pickmjs): findings, screenshots, evidence lines, file outlines and task summaries as short text
- [args.mjs](#argsmjs): the args of an audit round from the auditor plan
- [findings.mjs](#findingsmjs): finding statuses from verdicts, or set by hand
- [state.mjs](#statemjs): read and change `state.json` one field at a time
- [build-report.mjs](#build-reportmjs): HTML reports
- [decide.mjs](#decidemjs): the direction gate on the report page
- [platform.mjs](#platformmjs): what the web platform offers today
- [image.mjs](#imagemjs): openly licensed images for a landing
- [directions-check.mjs](#directions-checkmjs): what the directions of a landing declare, checked against their files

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
- A state may carry a `"title"` in the language of the report (`{ "id": "row-menu", "title": "Row menu open", … }`). The final report names the state with it in its before/after comparison; without one it shows a readable form of the id.
- In a full-page screenshot, sticky and fixed elements are drawn where they sit with the page scrolled to the top, so a sticky action bar appears across the middle of a long form. That is how the capture works, not a defect of the page; check such bars with a viewport-sized state.
- Before a full-page screenshot the script scrolls through the page once, so lazy images and sections revealed on scroll are in the picture.
- For a state that loads data, end its steps with `waitFor` or `waitForGone` on what appears or disappears, not with a fixed `wait`: a fixed delay captures the loading state on some runs and the result on others, and the pixel comparison then reports a change nobody made.
- `baseUrl` also accepts a local folder, which is opened as static files.
- Route `id` is the same `id` used in `inventory.json`.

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

Writes `.overhaul/audit/round-<n>/<auditor id>.prior.json` for every route, every rule family and the code auditor: the open and resolved findings each one has to re-check. `args.mjs` passes each file to its auditor as `prior`. Its last line, `with open findings: …`, names the auditors that still have an open finding in their scope; the second re-audit round launches only those.

## pick.mjs

```
node .overhaul/kit/scripts/pick.mjs findings --state .overhaul --ids F-021,F-022
node .overhaul/kit/scripts/pick.mjs findings --state .overhaul --route projects
node .overhaul/kit/scripts/pick.mjs findings --state .overhaul --severity high
node .overhaul/kit/scripts/pick.mjs shots --dir .overhaul/shots/baseline --route projects
node .overhaul/kit/scripts/pick.mjs evidence --input .overhaul/audit/round-0/route-projects.raw.json
node .overhaul/kit/scripts/pick.mjs evidence --state .overhaul --ids F-021,F-022 --context 20
node .overhaul/kit/scripts/pick.mjs outline --files src/pages/Projects.tsx,src/pages/Projects.css
node .overhaul/kit/scripts/pick.mjs summary --state .overhaul --wave W1
```

Prints, as short text, what an agent would otherwise load whole. It needs no browser.

- `findings` prints each finding as a few lines: id, severity, kind, rules, status, route, family and effort, then title, place, detail, fix and evidence. `--ids` prints those ids whatever their status. `--route` and `--severity` print open findings; add `--status all` or a status name for the others. Exit code 1 means an id was not found or nothing matched.
- `shots` prints one line per screenshot of the route, from the capture index: its path, whether it is a full page or the viewport, and what went wrong in it (a failed shot, horizontal overflow, console errors, uncaught exceptions, failed requests). Several routes can be given, separated by commas; without `--route` it lists every shot.
- `evidence` lists the findings of an auditor's file (`--input`) or the ids given, each with the place it cites, then prints every cited file once with the lines around each cited line (`--context`, 12 by default); a line marked `>3` is the one finding 3 cites. Windows that overlap are merged, and a file they mostly cover is printed whole. A file or a line that does not exist is said so. Paths are relative to the current directory.
- `outline` prints each file's length and estimated tokens, and its top-level blocks (functions, components, classes, CSS rules and at-rules, the sections of a Vue or Svelte file) with their line ranges, grouped so it never runs past about 60 lines. Read the blocks you need with an offset and a limit.
- `summary` prints one line per task of a wave (or of `--tasks`) from its result and verdict files: pass or fail, the files changed, the findings left open with the reason, the defects of high and medium severity; then the shared requests sorted by file and the implementers' notes.

Use it yourself when you check a handful of findings; `findings.json` on a real project runs to hundreds of kilobytes, and what you load stays in your context for the rest of the run.

## args.mjs

```
node .overhaul/kit/scripts/args.mjs audit --state .overhaul --round 0
node .overhaul/kit/scripts/args.mjs audit --state .overhaul --round 1
node .overhaul/kit/scripts/args.mjs audit --state .overhaul --round 0 --only route-projects,family-forms
```

Reads the auditor plan, `.overhaul/audit/plan.json` (the round-0 args, every auditor with its `params`), writes each auditor's full parameters to `.overhaul/audit/round-<n>/<id>.params.json`, and prints on its last line the args for the audit workflow: the shared values, `paramsFromFiles: true`, and per auditor only `id`, `brief`, `model` and `effort`. Pass that line to the Workflow tool as it is.

From round 1 on it sets `shots` to `.overhaul/shots/after` and `design` to `DESIGN.md` (`--shots` and `--design` change them) and gives each auditor its `prior` file, which `prior.mjs` must have written. It leaves out the auditors whose prior file has nothing open: in round 1 only the code auditor, in round 2 any of them. `--only` keeps the auditors named, to run again those that failed.

## findings.mjs

```
node .overhaul/kit/scripts/findings.mjs apply --state .overhaul --wave W1
node .overhaul/kit/scripts/findings.mjs apply --state .overhaul --tasks T-07,T-08
node .overhaul/kit/scripts/findings.mjs set --state .overhaul --ids F-012,F-013 --status deferred --note "Needs a new API field."
```

`apply` gives each finding of a task the status its verdict reports (`resolved` or `open`, with the note), and the task the status `done` when the verdict passed or `needs-integrator` when it did not. A task with no verdict falls back to its result file, said as such in the output. `set` gives the findings named one status: `open`, `resolved`, `deferred` or `wontfix`; `deferred` needs `--note`, which becomes the `deferredReason`. Both print one line per finding changed; exit code 1 means an id, a task or a file was not found.

## state.mjs

```
node .overhaul/kit/scripts/state.mjs get --key app.baseUrl
node .overhaul/kit/scripts/state.mjs set reauditRounds=1 "direction.name=Quiet ledger"
node .overhaul/kit/scripts/state.mjs advance --to direction
node .overhaul/kit/scripts/state.mjs check --name Build --after pass --note "…"
```

Changes `state.json` one field at a time. `set` takes `key=value` pairs with dotted keys; a value that reads as JSON is stored as such, anything else as text. `phase` changes only through `advance`, which also appends the phase that ended to `done`. `check` records a check's `before`, `after` (`pass`, `fail` or `null`) and `note`, adding the check when it is new. `--state` defaults to `.overhaul`.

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

## image.mjs

```
node .overhaul/kit/scripts/image.mjs search --query "potter hands on wheel" --out .overhaul/directions/a/img --shape wide
node .overhaul/kit/scripts/image.mjs search --source commons --query "botanical engraving fern frond" --out .overhaul/directions/a/img --min-width 2000
node .overhaul/kit/scripts/image.mjs get --id <id> --out .overhaul/directions/a/img --name hero
```

Finds images under an open license for a landing and saves the chosen ones with their credit. `--source` chooses where a search looks: `openverse` (the default), photographs from many open collections; `commons`, Wikimedia Commons, for reproductions of engravings, maps and paintings and for monuments and objects; `met`, the open-access collection of The Metropolitan Museum of Art, for objects photographed from several sides. None needs a key. Only CC0, the public domain and CC BY are accepted, because they allow commercial use and modification. This script needs no browser and no dev server. When to use an image and how to choose one is in `.overhaul/kit/reference/imagery.md`.

Every command prints one JSON object and exits 0. `"available": false` with a `reason` means the source could not be reached (no network, no answer within `--timeout` seconds, default 30, or its limit of 1,000 requests a day): leave a slot and carry on.

- `search` returns `candidates`, each with `n`, `id`, `thumb`, `title`, `author`, `license`, `source`, and the `width` and `height` the source declares (`null` from the Met, which declares none). A Met object with several photographs also has `views`. The thumbnails are in `<out>/candidates/`, which each search empties first. `--shape` is `wide`, `tall` or `square`, and is not applied to the Met; `--count` is 6 by default and 12 at most; `--min-width` leaves out the candidates declared narrower. The query travels to an outside service: it describes the subject and never names the product, the company or a person.
- `get` saves the photo as `<out>/<name>.<ext>` and returns `file`, the `width` and `height` measured from the saved file, `bytes`, `license`, `author` and `credit` (`required` for CC BY). The id says which source it came from. It adds the photo to `<out>/credits.json` with its source page, where the full size can be downloaded. Openverse hands out a file about 1000 px wide; a file from Wikimedia Commons comes at `--width` (default 1920, and 3840 at most); the Met sends its original. `--image 2` saves the second photograph of a Met object, such as its other side. A second `get` with the same `--name` replaces the first. A file over 3 MB is refused; `--max-mb` raises the limit for material that is cut out or processed before it ships.

## directions-check.mjs

```
node .overhaul/kit/scripts/directions-check.mjs --state .overhaul
```

Checks what the directions of a landing declare in `direction.json` against the files beside it, before the integrator looks at the samples. It needs no browser. The surface comes from the key screen in `inventory.json` and the level from `state.json`; `--surface`, `--imagination` and `--ids a,b,c` replace them. On an app screen it checks nothing.

For each direction: every image file listed in `images` is inside the direction's folder, exists, has a role, and `screen.html`, `tokens.css` or `piece.js` refers to it; a slot has a brief; `signature` names the piece, what it stands for, its medium and the model of motion; `further` has at least two entries. An entry of `images` that is a part of the page (`screen.html#scene`), a drawing or a mark in SVG is not imagery: it is named under `notImagery` and counts for nothing. Across the three: at least two lead with imagery, and the media of the pieces spread as the level asks.

It prints `{ ok, surface, imagination, directions: [{ id, leads, images, slots, notImagery, medium, motion, problems }], problems }` and exits with 1 when there is any problem, 2 when an input is missing.
