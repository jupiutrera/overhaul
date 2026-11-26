# Frontend practices (FE)

What the code auditor checks. These are independent of framework; before reporting something specific to a framework, read the official documentation for the version in `package.json`, because recommended patterns change between major versions.

Report a practice only where it costs something: a bug waiting to happen, a change that must be made in several places, work the browser does for nothing. Style preferences are not findings.

## Structure

- **FE-01** One implementation per component. Several hand-rolled versions of the same control (three buttons, two modals) are consolidated into one with variants.
- **FE-02** A component does one job. A file that fetches, transforms, holds state and renders several unrelated regions is split along those lines.
- **FE-03** Shared values come from tokens. No literal colors, sizes, radii, shadows or z-index values in component code.
- **FE-04** Styles live in the project's styling system, not in inline style attributes, except for values computed at run time.
- **FE-05** No dead code: unused components, exports, styles, dependencies and commented-out blocks are removed.

## State and data

- **FE-06** State lives at the lowest level that needs it. Values passed untouched through several levels move to composition, context or the project's store.
- **FE-07** Derived values are computed, not stored and synchronized.
- **FE-08** State that describes the view (filters, sort order, page, selected tab, open detail) lives in the URL.
- **FE-09** Data fetching goes through one mechanism for the whole app, with loading, error and empty handled in every use, and no duplicated request logic per screen.
- **FE-10** Asynchronous work is cancelled or ignored when its component goes away or its inputs change, so a slow response cannot overwrite a newer one.
- **FE-11** Mutations give feedback and recover: the control is disabled while pending, failure restores the previous state and says what happened.

## Rendering

- **FE-12** List items have stable keys from the data, never the array index when the list can reorder, filter or change length.
- **FE-13** Effects are for synchronizing with something outside the component. Logic that responds to an event runs in the event handler.
- **FE-14** Expensive work is not repeated on every render, and large lists are paginated or virtualized.
- **FE-15** Images and fonts are sized, compressed and loaded with the right priority; code for routes not yet visited is loaded on demand.

## Markup and accessibility

- **FE-16** Elements are what they do: buttons are `button`, links are `a` with an `href`, form fields have labels, headings follow one hierarchy, landmarks exist.
- **FE-17** Everything reachable by pointer is reachable and operable by keyboard, with a visible focus.
- **FE-18** Custom widgets follow the ARIA pattern for their role, or use the native element that already does.
- **FE-19** Form fields declare `type`, `name` and `autocomplete`.

## Platform

The browser target is `platform.browsers` in `.overhaul/state.json`; `.overhaul/kit/reference/code/modern-web.md` explains how to read it and how to look a feature up.

- **FE-27** What the browser already does is not rebuilt in script or pulled in as a dependency. When a native element, attribute, CSS feature or API inside the browser target covers a behavior, the code uses it: a modal is a `dialog` opened with `showModal()`, not a `div` with a hand-written focus trap.
- **FE-28** A feature outside the browser target sits behind detection (`@supports`, an `in` check) and has a fallback, so the screen still works where the feature is missing. An enhancement that only adds polish needs no fallback.
- **FE-29** No compatibility code for browsers outside the target: vendor prefixes, polyfills and workarounds that every targeted browser has outgrown are removed.

## Types and safety

- **FE-20** In a typed project, no `any` or unchecked casts at the boundaries where data enters: API responses, form values, route params.
- **FE-21** Errors are caught where the user can be told something useful, and an error boundary keeps one broken region from blanking the page.
- **FE-22** Nothing from the user or the network is inserted as raw HTML.

## What other systems read

- **FE-25** Attributes and texts that other systems read keep their values unless a finding changes them: `id`, `name`, `autocomplete`, analytics and test `data-*` attributes, anchor ids, route paths, `<title>`, meta tags and structured data.
- **FE-26** No control leads nowhere (`href="#"`, an empty handler), and errors and confirmations never use the native `alert()` or `confirm()`.

## Tests

- **FE-23** The main flows have at least one end-to-end test that selects by role and text.
- **FE-24** Shared logic with branches (formatting, validation, state transitions) has unit tests.
