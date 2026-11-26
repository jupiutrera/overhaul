# State folder

Everything a run knows lives in `.overhaul/` at the root of the app (the directory with its `package.json`). The folder is listed in `.gitignore`. Agents exchange work through these files; return values stay short. After a context compaction or a new session, re-read `state.json` and continue from `phase`.

## Contents

- [Layout](#layout)
- [state.json](#statejson)
- [inventory.json](#inventoryjson)
- [findings.json and auditor output](#findingsjson-and-auditor-output)
- [directions](#directions)
- [tasks.json and task results](#tasksjson-and-task-results)
- [final.json](#finaljson)

## Layout

```
.overhaul/
  kit/                      copy of the skill's reference/, scripts/, templates/, workflows/
  state.json                run ledger
  inventory.json            routes, components, stack
  capture.json              capture manifest
  auth.json                 browser session (never commit)
  findings.json             merged findings
  audit/round-<n>/          <auditor>.raw.json, <auditor>.verified.json
  audit/legacy-scan.json    outdated patterns found by platform.mjs scan
  guides/<id>.md            platform guides retrieved during the run
  directions/axes.md        the three lenses compared axis by axis, written before the designers start
  directions/decision.json  the user's answer at the direction gate, sent from the report page
  directions/rejected/round-<n>/   directions the user turned down, kept for reference
  directions/<a|b|c>/       direction.json, tokens.css, screen.html, system.html, screen.png
  shots/baseline|refactor|pilot|after|round-<n>|tasks/<task>/   capture folders
  diff/<name>/              diff.json and diff images
  tasks.json                implementation plan
  tasks/<task>.result.json, <task>.verdict.json
  final.json                text for the final report
  report/findings.html, final.html, labels.json
  report/decide.json        address and process id of the page server while the direction gate is open
  tmp/                      scratch for probe steps and ad hoc shots
```

Files that belong to the project and are committed: `DESIGN.md`, the token file in the project's own format, and the smoke tests.

## state.json

```json
{
  "version": 1,
  "project": "Acme Console",
  "mode": "redesign",
  "imagination": "balanced",
  "language": "es",
  "startedAt": "2025-01-15",
  "reportDate": "2025-01-15",
  "branch": "overhaul/2025-01-15",
  "phase": "audit",
  "done": ["setup"],
  "orchestration": "workflow",
  "agentTypes": { "auditor": "overhaul:auditor", "designer": "overhaul:designer", "implementer": "overhaul:implementer", "verifier": "overhaul:verifier" },
  "models": { "simple": "sonnet", "hard": "opus" },
  "platform": {
    "browsers": "Baseline Widely available features need no fallback. Anything newer ships with the fallback its guide gives.",
    "source": "default",
    "guidance": { "available": true, "version": "1.0.2" }
  },
  "app": {
    "dir": ".",
    "baseUrl": "http://localhost:5173",
    "mutations": "forbidden",
    "dev": "npm run dev",
    "build": "npm run build",
    "typecheck": "npx tsc --noEmit",
    "lint": "npm run lint",
    "test": "npm test",
    "smoke": "npx playwright test e2e/smoke.spec.ts"
  },
  "checks": [
    { "name": "Build", "before": "pass", "after": null, "note": "" },
    { "name": "Smoke tests", "before": "pass", "after": null, "note": "6 flows" }
  ],
  "interview": { "audience": "", "tone": "", "references": [], "untouchable": [], "density": "" },
  "direction": { "id": "b", "name": "", "mixNotes": "" },
  "estimates": [{ "phase": "audit", "agents": { "opus": 7, "sonnet": 17 }, "approved": true }],
  "directionRounds": 0,
  "reauditRounds": 0
}
```

- `phase` is one of `setup`, `audit`, `direction`, `foundations`, `implement`, `reaudit`, `report`, `finished`. Update it and append to `done` as each phase completes.
- `mode` is `redesign`, `review` or `audit`.
- `imagination` is `conservative`, `balanced` or `bold` in `redesign` mode and `null` in the others. `.overhaul/kit/reference/imagination.md` says what each level may change.
- `orchestration` is `workflow` or `manual`. `agentTypes` is `null` when the plugin's agents are not installed.
- `platform.browsers` is the browser target as one sentence, and `platform.source` says where it came from: the file that states it, or `default`. Agents that write or judge code read it from here. `platform.guidance` is the answer of `platform.mjs check`: `{ "available": true, "version" }` or `{ "available": false, "reason" }`.
- `app.dir` is the app directory as agents should reach it: `.` when it is the session's working directory, otherwise an absolute path. Workflows receive it as `appDir`.
- `app.mutations` is `allowed` when the running app writes only to disposable data (mocks, a local development database), otherwise `forbidden`. Agents that drive the app receive it and stop before any write when it is `forbidden`.
- A command that does not exist in the project is `null`; its check is recorded as not run.
- `directionRounds` counts the times the user turned down all three directions and asked for new ones.
- `checks[].before` and `after` are `"pass"`, `"fail"` or `null` (not run). A check that already failed before the run stays attributed to the baseline in `note`.

## inventory.json

```json
{
  "stack": { "framework": "React 18", "router": "react-router 6", "styling": "CSS modules", "language": "TypeScript", "ui": null, "data": "fetch in hooks", "tests": "Vitest", "packageManager": "npm" },
  "darkTheme": false,
  "keyScreen": "projects",
  "routes": [
    {
      "id": "projects",
      "path": "/projects",
      "title": "Projects",
      "surface": "app",
      "template": "projects",
      "files": ["src/pages/Projects.tsx", "src/pages/Projects.css"],
      "components": ["DataTable", "Button", "SearchBox", "RowMenu"],
      "states": ["default", "row-menu", "empty", "loading"],
      "families": ["anti-slop", "buttons-controls", "forms", "overlays", "data-display", "loading-empty", "text", "layout-color-motion"]
    }
  ],
  "shared": [
    { "file": "src/components/Button.tsx", "usedBy": ["projects", "project-new", "settings"] }
  ],
  "flows": [
    { "id": "create-project", "steps": "Projects → New project → fill the form → submit → the project appears in the list" }
  ],
  "families": ["anti-slop", "buttons-controls", "forms", "overlays", "data-display", "navigation-chrome", "loading-empty", "text", "layout-color-motion"]
}
```

- `surface` is `app` or `landing`.
- `template` groups routes rendered by the same component with different data; audit one route per template.
- `files` are the files only this route uses. A file used by two or more routes goes in `shared`.
- `keyScreen` is the route that best represents the product: the one the direction samples and the pilot use.
- `families` at the top level is the union of the route families and decides which family auditors run.
- Each route may carry `keep`: what the route auditors said works today and must survive, as `[{ "what", "evidence" }]`. The integrator collects it after the audit.
- `external` at the top level lists what other systems read: analytics libraries and the attributes they select on, test hooks, anchor ids and form field names that must keep their values.

## findings.json and auditor output

An auditor writes `.overhaul/audit/round-<n>/<auditor>.raw.json`; the verifier writes the survivors to `<auditor>.verified.json` in the same shape. `merge-findings.mjs` assigns `id`, `status`, `round` and `source`.

```json
{
  "auditor": "route-projects",
  "findings": [
    {
      "rule": "TABLE-07",
      "family": "data-display",
      "kind": "visual",
      "severity": "high",
      "route": "projects",
      "file": "src/pages/Projects.css",
      "line": 88,
      "selector": ".row-actions",
      "title": "Row actions appear only on hover",
      "detail": "The edit and delete buttons have opacity 0 until the row is hovered, so they do not exist on touch and cannot be discovered by keyboard.",
      "evidence": { "shot": "shots/baseline/projects/default.desktop.light.png", "note": "No action column is visible in any row." },
      "fix": "Show the actions in a fixed last column at all times; move delete into the row menu, separated and last.",
      "effort": "simple",
      "needsBackend": false
    }
  ],
  "updates": [{ "id": "F-012", "status": "resolved", "note": "Focus now returns to the trigger." }],
  "dropped": [{ "title": "…", "reason": "The value is intentional and documented in DESIGN.md." }]
}
```

- `rule` is a rulebook id, a frontend practice id (`FE-…`), or `null` for an aesthetic judgment no rule covers.
- `kind`: `visual` (seen in a screenshot), `behavior` (seen by interacting), `code` (seen in the source and invisible to the user).
- `evidence.shot` is relative to `.overhaul/`.
- `effort`: `simple` when the fix is local and mechanical, `hard` when it touches shared components, layout structure, state, data or logic.
- `needsBackend` is true when the fix cannot be done in the frontend alone.
- `updates` appears only in re-audit rounds. `dropped` appears only in verified files.
- Route auditors add `keep`: up to three things that work on the screen and must survive the redesign.
- Family auditors add `coverage`: how many rules they checked, which did not apply, and which they could not check.
- Status values: `open`, `resolved`, `deferred` (with `deferredReason`), `wontfix` (the user chose to keep it), `merged` (folded into the finding named in `mergedInto`).
- A finding that absorbed others carries `alsoRules` (their rule ids) and `mergedIds`.

## directions

`.overhaul/directions/<id>/direction.json`:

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

`.overhaul/directions/decision.json`, written by `decide.mjs` when the user presses a button on the report page, is one of:

```json
{ "action": "choose", "id": "b", "note": "with the typeface of A", "at": "2025-01-15T10:00:00.000Z" }
{ "action": "retry", "steer": "less like a spreadsheet, closer to a magazine", "imagination": "bold", "at": "2025-01-15T10:00:00.000Z" }
```

`note` may be empty. `imagination` is the level the user set for the new round.

Next to `direction.json`: `tokens.css` (custom properties for color, type, space, radius, elevation, motion; light and, if the project has one, dark), `screen.html` (the key screen, standalone, real content), `system.html` (palette, type scale, buttons, inputs, card, table row, menu, dialog, badge, states), and `screen.png` (captured by the integrator).

## tasks.json and task results

```json
{
  "waves": [
    {
      "id": "W1",
      "kind": "restyle",
      "tasks": [
        {
          "id": "T-07",
          "title": "Projects list",
          "kind": "restyle",
          "tier": "simple",
          "routes": ["projects"],
          "owns": ["src/pages/Projects.tsx", "src/pages/Projects.css"],
          "findings": ["F-021", "F-022", "F-030"],
          "notes": "",
          "status": "pending"
        }
      ]
    }
  ]
}
```

- `kind`: `refactor` (no visual change allowed), `restyle`, `behavior`.
- `tier`: `simple` or `hard`; it selects the model through `state.json.models`.
- `owns` lists the only files the task may edit. No file appears in two tasks of the same wave.
- `status`: `pending`, `done`, `needs-integrator`.

The implementer writes `.overhaul/tasks/<id>.result.json`:

```json
{ "task": "T-07", "changed": ["src/pages/Projects.css"], "findings": [{ "id": "F-021", "status": "resolved", "note": "" }], "sharedRequests": [{ "file": "src/components/Button.tsx", "change": "Needs a quiet variant without border.", "why": "Row actions" }], "notes": "" }
```

The verifier writes `.overhaul/tasks/<id>.verdict.json`:

```json
{ "task": "T-07", "pass": false, "findings": [{ "id": "F-022", "status": "open", "note": "Header is still centered while the column is right-aligned." }], "defects": [{ "severity": "medium", "detail": "Horizontal overflow at 390 px.", "file": "src/pages/Projects.css", "shot": "shots/tasks/T-07/projects/default.mobile.light.png" }] }
```

## final.json

Written by the integrator before building the final report, in the user's language:

```json
{
  "summary": ["One paragraph on what changed and why.", "One paragraph on what is still open."],
  "changes": [{ "title": "Tokens and shared components", "detail": "What was done, in one or two sentences." }],
  "checklist": [{ "id": "c1", "route": "projects", "text": "Create a project and confirm it appears first in the list." }]
}
```
