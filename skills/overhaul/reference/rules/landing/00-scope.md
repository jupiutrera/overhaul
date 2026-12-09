# Landing rules: scope and inheritance

A landing has a different job from an app. The visitor does not know the product, decides in seconds whether to keep reading, and does at most one thing. Sizes, air and motion that are excess in an app are legitimate here.

A route is a landing when its purpose is to persuade a visitor who is not yet a user: home pages, product and pricing pages, campaign pages. A tool's landing page is a landing even though the product is an app; a signed-in dashboard is an app even on a marketing-heavy product.

## What a landing inherits from the app rulebook

- Applied in full: buttons (BTN), inputs (INP), forms (FORM), images (IMG), icons (ICON), dark mode (DARK), first screen and scroll (FOLD). On a hero, cite HERO-01 and HERO-05, which say for the hero what FOLD-01 and FOLD-02 say for any screen.
- Applied except where a landing rule overrides: text (TEXT) and page (PAGE). Overrides: LTYPE-01 replaces the body and heading size ranges of TEXT-08; LTYPE-04 replaces the heading line height of TEXT-02; MOTION-01 replaces the 150–250 ms limit of PAGE-10 for scroll entrances only.
- Anti-slop (SLOP) applies in full with four exceptions:
  - SLOP-14 (do not center everything) is relaxed in the hero and in short blocks; LTYPE-06 governs instead.
  - SLOP-17 (tool density) does not apply.
  - SLOP-28 (no scroll entrance on every section) is replaced by MOTION-01.
  - SLOP-18 (KPI dashboard) does not apply.
- App component sections apply only when the landing actually contains that component (a pricing table brings in TABLE, a mobile menu brings in MENU).

## The signature piece

A landing is built around one piece: an object, a scene or a moment that stands for something of the product (`reference/landing-craft.md`). Twelve rules are conventions of form the piece may depart from, when the design says so under "Departures" in `DESIGN.md` together with what still holds: MOTION-01, MOTION-02, MOTION-03, MOTION-05, MOTION-08, PAGE-10, FOLD-04, HERO-05, HERO-07, SLOP-05, SLOP-29 and MEDIA-07. Nothing else on the page takes these departures, and a second piece is a finding under MOTION-04.

A landing that has no piece breaks no rule. It is a weakness the directions answer in `redesign` mode, and an auditor does not report it.
