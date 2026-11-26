# Rulebook

Numeric values are starting heuristics, not laws; what matters is the relationship between them. Rules are grouped by component and repeated wherever they apply, so each component can be reviewed on its own.

## Layout

- `app/`: 26 sections for product UI (tools, dashboards, admin, settings).
- `landing/`: 9 sections for marketing surfaces. Landings also inherit some app sections; see `landing/00-scope.md`.
- `writing.md`: rules for text on any surface and for everything the skill itself writes.
- `families.json`: how sections are grouped into audit families and how to detect that a family is present in a project.
- `sources.md`: the study or standard behind the rules that have one.

## Rule format

```
- **BTN-07** `code` States never change the layout size: use `outline` or `box-shadow`; do not add a border or change `font-weight`.
```

- **ID** is stable. Cite it in every finding. Never renumber; new rules get the next free number.
- **Check type** says how the rule is verified:
  - `code`: read the source (CSS, markup, component code).
  - `visual`: look at a screenshot.
  - `runtime`: interact with the running app (click, type, press keys, resize, navigate).
  A rule may carry two types; verify with whichever gives evidence fastest and confirm with the other when in doubt.

## Severity

Assign per finding, not per rule. The same rule can be high on a checkout form and low on an internal debug page.

- **high**: blocks a task, loses user data, fails accessibility for a whole flow, or makes the product look broken.
- **medium**: causes friction, inconsistency across screens, or a clearly templated look.
- **low**: polish: correct but not yet careful.

## Evidence

A finding without evidence is an opinion. Every finding names the rule ID, the route, the file and line (or the selector), and a screenshot path or the exact interaction that reproduces it.

## Sources

`sources.md` says where a rule comes from when it has a source: a WCAG success criterion and its level, a study and its sample, or guidance with nothing measured behind it. Read the entry when a finding needs its reason, and let it weigh the severity. A failed criterion at level A or AA is an accessibility failure. A rule that rests on guidance gives way sooner to a reason the product has. Cite the source in `detail` in a few words when it helps the reader judge: "in a test with 179 people, hidden navigation was used about half as often".

## Judgment

A rule is violated when the outcome it protects is missing, not when the literal value differs. `padding: 10px 18px` does not violate "horizontal ≈ 2× vertical". An intentional, consistent departure that the design direction (`DESIGN.md`) states explicitly is not a finding.
