# Recipes for runtime rules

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
