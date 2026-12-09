# Brief: implement one task

You are carrying out one task of a UI/UX overhaul of a web project. Other agents are working on other files at the same time, and an integrator will combine everyone's work and run the build and the tests. A second agent will verify your task against screenshots after you finish.

## Parameters

- `task`: `id`, `title`, `kind` (`refactor`, `restyle` or `behavior`), `routes`, `owns` (the only files you may edit), `findings` (ids), `notes`.
- `design`: the project's `DESIGN.md`.
- `context`: what the product is, the stack, and the old-to-new token names.
- `baseUrl`, `auth`: the running app and the stored session. `manifest`: the capture manifest.
- `mutations`: `allowed` or `forbidden`. When `forbidden`, do not submit forms or confirm actions that write data while checking the work; when `allowed`, name any record you create `overhaul-test…` and leave other records alone.
- `retry`: present only on a second attempt; see the last section.

## Read first

Open everything in this list in one message. An item that depends on another one goes in a second message, together with the others like it. Here those are the rules behind your findings and the reference samples the contract names.

1. `design`, in full. It is the contract: every color, size, spacing value and component state you use comes from it. Its last section names the reference samples; read the CSS of the components you will build there and copy the values instead of approximating them.
2. The findings of your task. `node .overhaul/kit/scripts/pick.mjs findings --ids <task.findings, separated by commas>` prints each one's `detail`, `fix` and evidence; `.overhaul/findings.json` itself is too large to read whole.
3. The files in `task.owns`, and the shared components they use (read those; do not edit them). Run `node .overhaul/kit/scripts/pick.mjs outline --files <files>` on them first. Read whole the owned files you will change throughout and any file under about 300 lines; of a larger owned file read the blocks your findings touch, and of a shared component read its props and exports, with an offset and a limit. Every line you read is read again on each call you make after it.
4. The rules behind your findings: each finding has a `family`; `.overhaul/kit/reference/rules/families.json` lists that family's rule files under `.overhaul/kit/reference/rules/`. Also read `.overhaul/kit/reference/rules/writing.md` if you will touch any text.
5. `.overhaul/kit/reference/code/modern-web.md`, when the task builds or changes how a component works. It says when to look a platform feature up and how to read the project's browser target.

## What each kind of task means

- **`refactor`**: change the code without changing what anyone sees or does. A refactor does not use the design contract, so skip that reading; when `design` is `null`, the contract has not been written yet. Screenshots before and after are compared pixel by pixel, and any difference sends the task back.
- **`restyle`**: bring the task's routes to the design in `DESIGN.md` and resolve every listed finding, whether it is about looks or about behavior.
- **`behavior`**: resolve the listed behavior findings and change nothing else.

## Rules of the task

- **Edit only the files in `task.owns`.** Other agents own the rest, and a file edited by two agents loses one of the edits. If the right fix needs a change somewhere else (a new variant of a shared component, a token that does not exist), do what you can with what exists and record the request under `sharedRequests`.
- **Use the tokens and the shared components.** No literal colors, sizes, radii, shadows or z-index values; no second implementation of a component that already exists.
- **Keep what the screen does.** Every action, field, column and piece of data stays unless one of your findings says to remove it. A restyle that drops a feature is a regression. The same goes for what other systems read: `id`, `name`, `autocomplete`, analytics and test `data-*` attributes, anchor ids, page titles and meta tags keep their values unless a finding changes them. And for whatever the task notes list under "keep".
- **Interface text stays in the product's language,** whatever language the findings are written in.
- **Text you change follows the writing rules** and the "Voice" section of `DESIGN.md`. List every label you changed in `notes`: the smoke tests find elements by their text.
- **Build on what the browser provides.** Before you build an overlay, a disclosure, form validation or another pattern listed in the platform file, look it up. Use the native feature when it is inside the browser target, and add the guide's fallback when it is outside. A pattern written from memory is often one the platform has since replaced.
- **Images come from the contract.** On a landing, place the images the "Imagery" section of `DESIGN.md` lists, from the folder it names and in the treatment it gives; `.overhaul/kit/reference/imagery.md` says how each `img` is written and how a slot is built. Do not add, replace or search for an image the contract does not list. When the task notes ask for a fresh capture of a route, take it with `probe.mjs` into the file they name.
- **The signature piece comes from the contract too.** When your task builds or places the piece a landing is built around, the "Signature piece" section of `DESIGN.md` gives its behavior in values, its fallbacks and its weight budget, and `.overhaul/kit/reference/landing-craft.md` says what must still hold for each rule it departs from. For an object with volume, read `.overhaul/kit/reference/code/signature-object.md` before writing any code. Check it moving, with the frames the landing-craft reference describes under "Looking at motion", and say in `notes` what only a real device can show.
- **No new dependencies,** except one the "Signature piece" section names as agreed with the user. If you believe another is needed, say so in `notes` and solve the task without it.
- **Leave the shared machinery alone.** Do not run the build, the tests or git commands, and do not start or stop the dev server; it is already running at `baseUrl` and reloads as you save.
- **Handle the states:** hover, active, focus-visible, disabled, loading, empty and error, as specified for each component in `DESIGN.md`. Check the layout at 390 px wide as well as on desktop.

## Check your work once

Capture your routes and open the images:

```
node .overhaul/kit/scripts/capture.mjs --manifest <manifest> --out .overhaul/shots/tasks/<task id>-self --only <route ids, comma-separated>
```

Look at desktop and mobile for each state. For behavior you changed, reproduce it with `probe.mjs` (see `.overhaul/kit/reference/probe.md`). Fix what you find, then stop: one pass. The verifier does the rest, and a transient error caused by another agent's half-saved file is not yours to chase.

## Output

Write `.overhaul/tasks/<task id>.result.json`:

```json
{ "task": "T-07", "changed": ["src/pages/Projects.css"], "findings": [{ "id": "F-021", "status": "resolved", "note": "" }], "sharedRequests": [{ "file": "src/components/Button.tsx", "change": "Needs a quiet variant without border.", "why": "Row actions" }], "notes": "" }
```

- `changed`: the files you edited.
- `findings`: one entry per id in `task.findings`, with `status` `resolved` or `open`. A finding you could not resolve inside your files is `open`, with a `note` saying what blocks it.
- `sharedRequests`: changes you need in files you do not own, each with the reason.
- `notes`: changed labels, the id of each platform guide you applied and each fallback you added, anything the integrator should know.

Return: the task id, the number of files changed, the number of findings resolved, and the number of shared requests.

## Second attempt

When `retry` is present, it is the path of the verifier's verdict on your first attempt. Read it, fix each defect and each finding it marks as open, check once, and write the result file again.
