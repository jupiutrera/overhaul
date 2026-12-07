# The first view of a landing

Read by the integrator when it writes the lenses of a landing, by the designers and critics of a landing, and by whoever implements or verifies its key screen. The rules say what a landing must not do. This file says what its first view has to achieve and how far a design may go to get there.

It applies to landings. Nothing here applies to an app screen.

## What the first view is for

A visitor gives a landing a few seconds. In that time the first view has to show them something the other pages of the category do not have, and that something has to be about this product. A first view with no defect and nothing to remember has failed, and no rule reports it.

Test it on the 1440 px screenshot, looked at as a thumbnail. Say what is seen first, and what a visitor would tell someone else about the page an hour later. "A dark page with a headline on the left and a shape on the right" describes half the pages of any category.

## The signature piece

Every direction of a landing names one piece: the object, scene or moment the page is built around. A lens states three things about it, and `direction.json` repeats them under `signature`.

- **What it is and what it stands for.** It stands for something of the product: what is sold, who uses it, the idea in its name. On the page of a potter, a thrown bowl that turns as the page scrolls is a piece. A particle field is an effect. If the piece could move to a competitor's page and mean the same there, it is an effect too.
- **Its medium,** one of five:
  - `object`: a real object with volume. A photograph cut out along its outline, a relief, or a 3D object the visitor can turn.
  - `scene`: a drawn or filmed scene that changes with the scroll position.
  - `type`: type that moves, or type set so large that it is the image.
  - `picture`: a photograph, a reproduction or a film at full bleed.
  - `demo`: the product itself, working in the page.
- **What it does:** how it arrives when the page loads, how it answers the pointer or the scroll, and how it leaves when the visitor moves on.

How far the three directions spread:

- **`bold`:** three media, and at least one is `object` or `scene`.
- **`balanced`:** at least two media, and at least one piece has volume or answers the visitor.
- **`conservative`:** the piece is the image or the type the page already leads with, done again.

The piece is one. A second thing that glows, moves on its own or asks for attention competes with it, and is removed (MOTION-04).

## Depth

A first view reads as flat when everything sits on one plane: a background color, a column of text and a picture beside it. Give it up to three planes.

- **Atmosphere,** at the back: an image of the place or the material, under a veil of the background token. It says where the piece is and never competes with it. Measure the contrast of any text over it (TEXT-11). `imagery.md` calls this role `atmosphere`.
- **Subject:** the piece, lit from one side, the same side on the whole page.
- **Type,** which may sit behind the subject. A name set large with the piece overlapping it reads as one composition; a headline beside a picture reads as two columns. The overlapped text stays whole in the HTML, and the letters around the piece are enough to read it.

One contrast carries the view: one accent against the neutrals, or one lit object against a dark field. A view where three things contrast has none.

A text column on one side and the image on the other is the stock composition of a landing. A direction uses it only when its lens gives the reason.

## Opening and closing

A landing may open on a cover: the name of the house with the piece, before the claim. The claim, its audience and the main action then come in the next view, one scroll step away, and the cover shows that the page continues: an arrow, a ruler, the navigation with the main action in it. The two views together meet HERO-01, and the departure from HERO-05 is listed.

It may close on a moment that brings the piece back: the object returns to where it began, or the scene comes to rest on the mark.

Both are made of what the brand already has: its name, its mark, its images. They are art direction, like a photograph (MEDIA-13), and ground rule 9 does not bar them. A new claim, a new section of content and a new feature stay out.

## Motion

On a landing, motion is a material, like type and color. A lens chooses one model for the page and the contract gives its values.

- **Free scroll with entrances:** the page scrolls natively and each section brings in one or two elements (MOTION-01). The right model for a page people scan.
- **Scrubbed scene:** the piece is a function of the scroll position. Every position is a frame, nothing plays on its own, and when the scroll stops the picture stops.
- **Stops:** the page is a sequence of full views, and one gesture moves to the next. For a page read once and in order, like a short film.

State the pace in values: the duration of a step or an entrance, its easing, and how long the page takes to settle into its first view. A heavy object moves slowly, and a turn that takes less than a second reads as nervous. Pace is the first thing an owner corrects, so the sample already moves, and the pilot is shown moving.

## What the piece may depart from

The piece, and nothing else on the page, may depart from these form rules when its lens asks for it. Each departure goes under "Departures" in `DESIGN.md` with its reason and with what still holds.

| Rule | What the piece may do | What still holds |
|---|---|---|
| MOTION-01, PAGE-10 | Steps and entrances longer than 400 ms, tied to the scroll | The text is whole when the page is at rest |
| MOTION-03, FOLD-04 | Stops: one gesture, one view | Touch and the scrollbar stay native, a new gesture interrupts a step, and a view taller than the window scrolls inside |
| HERO-05 | A first view of full height | The view shows that the page continues |
| HERO-07, MOTION-02 | An entrance when the page loads | Everything is in the HTML, the entrance ends within 1.5 s and waits at most 1.2 s for a file, and the claim and the main action wait for nothing |
| SLOP-05 | One light on the piece: a rim, or a halo that follows its outline | Nothing else on the page glows |
| SLOP-29, MOTION-05, MOTION-08 | The physics of an object that is touched: a spring, a slow sway | It is slow and damped, a control that is always in view pauses it, and it stops when off-screen |
| MEDIA-07 | A treatment of its own | The other images share one |

Whatever the piece and the level:

- With `prefers-reduced-motion`, with JavaScript off, and when the piece cannot run (no WebGL, a file that failed), the page is a normal document and the piece is a still image of itself.
- Contrast, focus, keyboard operation and touch targets are what the rules say.
- The piece has a weight budget in the contract, and its files never hold back the text.

## Looking at motion

A full-page screenshot shows a moving page stopped, so a sample or a pilot that moves is judged from frames. Take them with `probe.mjs` and without `--freeze`:

```json
[
  { "reload": true },
  { "frames": 6, "every": 300, "as": "load" },
  { "scroll": 450 }, { "wait": 500 }, { "shot": "f01.png" },
  { "scroll": 900 }, { "wait": 500 }, { "shot": "f02.png" }
]
```

`frames` shows the entrance, as `load-01.png` to `load-06.png`. The scroll steps show the journey: one shot at rest in each view and one halfway between two views, where a text that overlaps a picture or a figure that pops in would show. Open the frames of one viewport in one message.

Frames show the order and the composition of motion. They do not show its speed or how it feels to drive, and a headless browser draws WebGL in software, far slower than a real one. Only the user can judge those, on their own machine.
