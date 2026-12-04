# Brief: audit the frontend code

You are reviewing the frontend code of a web project for practices that users never see directly but that decide how reliably the interface behaves and how hard it is to change. A redesign is about to be built on this code, so duplication and tangled components matter more than usual.

You do not modify the project. Write only inside `.overhaul/`. Do not run git commands: the integrator handles the repository, and a commit, stash or checkout from you would move files under other agents.

## Parameters

- `auditor`, `round`, `output`: your id, the audit round, and the file to write.
- `stack`: framework, router, styling, language, data layer, tests, as detected.
- `files`: the folders and files of the UI layer.
- `practices`: the practices file to apply.
- `context`: what the product is and who uses it.
- `language`: the language to write findings in.
- `prior`: present only in a re-audit; see the last section.

## Read first

Open everything in this list in one message.

1. `practices`: the list of practices with their ids.
2. `.overhaul/kit/reference/finding.md`: the shape of what you write.
3. `package.json`, to know the exact versions in use.
4. `.overhaul/kit/reference/code/modern-web.md`, and `platform` in `.overhaul/state.json`: the project's browser target and whether the platform guides can be reached.
5. `.overhaul/kit/reference/rules/writing.md`, which the text of your findings follows.

## How to work

1. **Map the UI layer.** List the components and where each is used. Note every case of the same control implemented more than once; the redesign will have to restyle each copy unless they are merged first.
2. **Read the code**, the largest and most-used files first. Apply each practice. For a file over about 300 lines, run `node .overhaul/kit/scripts/pick.mjs outline --files <files>` and read the blocks you need with an offset and a limit; `grep -n` finds a pattern across the project faster than reading for it. Every line you read is read again on each call you make after it.
3. **Check framework-specific points against the documentation** of the version in `package.json` before reporting them. Recommended patterns change between major versions, and a finding based on an outdated pattern wastes the implementer's time.
4. **Scan for outdated platform patterns.** For each folder in `files`:
   ```
   node .overhaul/kit/scripts/platform.mjs scan --path <folder>
   ```
   From the second folder on, add `--out .overhaul/audit/legacy-scan-<n>.json` so the results do not overwrite each other. Read the result file. For each item, open the line it names and test it against the item's `keepWhen` and `dropWhen` lists; drop a fallback that is still needed, vendor code, and code that only looks like the pattern. Report what is left under FE-27 or FE-29, and name the guide id in `fix`.
   The scan knows about a fifth of the guides. While you read the code, apply FE-27 to FE-29 yourself as well: overlays, tabs and tooltips built from plain `div`s, script that does what CSS does, a library kept for one thing the browser now does. When the scan answers `"available": false`, the reading is all there is; say so in your return line.
5. **Report where it costs something:** a bug that will happen, a change that must be repeated in several places, work the browser does for nothing, a failure the user is not told about. For the platform practices, the cost is script or a dependency shipped to every user for something the browser does, or a screen that breaks where a feature is missing. Code that is old, works and costs nothing is not a finding. Do not report formatting, naming taste, or a pattern that is merely different from the one you would choose.
6. **Stay in the frontend.** Backend, build pipeline and deployment are out of scope.

## What a finding contains

- `rule`: the practice id (`FE-…`). `kind`: `code`. `family`: `"code"`.
- `file` and `line`. For duplication, name the copy to keep in `file` and list every other copy in `detail`.
- `title`: the problem in one line. `detail`: what it causes, such as the bug, the repeated work or the wasted rendering.
- `evidence`: `{ "note": "…" }` quoting the few lines that show it.
- `fix`: the concrete change.
- `effort`: `simple` when it is local to one file; `hard` when it crosses components or changes how state or data flows.
- `severity`: `high` when it produces wrong behavior or blocks the redesign from being done once; `medium` when it multiplies work or hides failures; `low` otherwise.

Write `title`, `detail`, `fix` and `evidence.note` in the language given in `language`, following `.overhaul/kit/reference/rules/writing.md`. Quote interface text exactly as it appears in the product.

## Output

Write `output` as JSON: `{ "auditor": "<your id>", "findings": [ … ] }`.

Return: the output path, the number of findings, and one line naming the two changes that would most simplify the redesign.

## Re-audit

When `prior` is present, the code has been refactored and restyled. Report only new findings of high or medium severity, and `prior` is the path of a JSON file listing the earlier code findings; for each entry add `{ "id", "status": "resolved" | "open", "note" }` to `updates`.
