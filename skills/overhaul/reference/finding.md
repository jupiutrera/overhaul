# The shape of a finding

What an auditor writes to its output file, and what a verifier writes back in the same shape.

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
- `family` is the id of the audit family when you were given one, `"code"` for a frontend practice, otherwise `null`.
- `kind`: `visual` (seen in a screenshot), `behavior` (seen by interacting), `code` (seen in the source and invisible to the user).
- `severity`: `high`, `medium` or `low`, as the rulebook README defines them.
- `route` is the route id from the inventory, or `null` when the cause is in shared code and shows on several routes.
- `selector` is optional. `evidence.shot` is relative to `.overhaul/`.
- `effort`: `simple` when the fix is local and mechanical, `hard` when it touches shared components, layout structure, state, data or logic.
- `needsBackend` is true when the fix cannot be done in the frontend alone.
- `updates` appears only in re-audit rounds. `dropped` appears only in verified files.
- Route auditors add `keep`: up to three things that work on the screen and must survive the redesign.
- Family auditors add `coverage`: how many rules they checked, which did not apply, and which they could not check.

Do not write `id`, `status`, `round` or `source`: `merge-findings.mjs` assigns them.
