# Imagination level

How far a redesign may move from the product as it is. The user chooses one of three levels before the run starts. It is stored in `.overhaul/state.json` as `imagination`, and the designers and their critics receive it as a parameter. It applies to `redesign` mode only.

A level is defined by what it may change, so it can be checked: a critic can say whether a sample stayed inside its level and whether it used it.

## The three levels

| | `conservative` | `balanced` | `bold` |
|---|---|---|---|
| Identity: type, color, surface, density, shape, motion | changes | changes | changes, and commits |
| Imagery, on a landing: what its images show, where one leads, and their treatment | changes | changes | changes, and commits |
| Signature piece, on a landing: the object, scene or moment the page is built around, and its medium | the one the page has, done again | at least two media among the three | three media, one with volume or tied to the scroll |
| Composition: where navigation sits, what leads the screen, how its content is grouped | stays | may change | differs in all three directions |
| Representation: how the main content is shown (table, list, board, timeline, split view) | stays | stays | may change |
| Form rules of the rulebook | followed | may be departed from, with a reason | at least one departure is expected |

- **`conservative`:** the product keeps its skeleton, and someone who uses it every day finds everything where it was. The three directions are three identities for one structure.
- **`balanced`:** the screen may be recomposed around what its users come to do. It is the level when nobody chose one.
- **`bold`:** each direction starts from its own idea of what the screen is, and may show the same content in another form.

To commit, at `bold`, is to take at least one identity decision far enough that it costs something: a type scale with real contrast between its steps, color across a third or more of the surface, a density far from the middle. A direction in which every decision is the moderate one has not used the level.

## What holds at every level

- **Every function, field and piece of data** the product has today stays, unless a finding identifies it as filler.
- **A new representation uses only the data the screen already has and offers the actions it already offers.** A board grouped by status is the same list arranged by a field it already shows. Dragging a card between columns would be a new feature, and no level adds features.
- **The content is the product's own.** No invented figure, testimonial, customer, logo or screenshot. On a landing, a photograph chosen under the MEDIA rules is art direction, not invented content, as long as it claims nothing (MEDIA-13).
- **The `keep` list and what the user said must not change.**
- **Accessibility:** contrast, visible focus, keyboard operation, touch targets, reduced motion, zoom.
- **The writing rules and the anti-slop rules.** A bolder direction has a different structure and firmer decisions. It does not have gradients, glows or motion on everything. On a landing, the signature piece is the one place where a direction may depart from some of them, within the limits `landing-craft.md` lists.
- **Standard controls stay recognizable** (SLOP-53). A button, a field, a checkbox and a menu look and behave like what they are. What a higher level changes is how the screen is arranged and how its content is shown.

## Which rules a direction may depart from

- A rule that protects an outcome for the user holds at every level: legibility, operability, feedback, honest content. TEXT-11 (text contrast), BTN-13 (visible focus) and NAV-01 (showing where the user is) are of this kind.
- A rule that fixes a convention of form may be departed from at `balanced` and `bold`, when the departure is a decision of the direction and is held on every screen. BADGE-01 (pill radius), PAGE-02 (maximum content width), TEXT-10 (one fixed type scale) and SLOP-14 (left alignment) are of this kind.

Every departure is listed under "Departures" in `DESIGN.md` with its reason. Auditors and verifiers do not report a listed departure.

## Axes of difference

A lens states its value on each axis, in this order:

1. **Composition:** where navigation sits, what leads the screen, how its content is grouped.
2. **Representation** of the main content.
3. **Type personality.**
4. **Color:** temperature, accent and dosage. The dosage is restrained, committed (a third or more of the surface) or a full palette.
5. **Surface:** what separates one region from the next. Rules, tonal planes, cards, or space alone.
6. **Density.**
7. **Shape.**
8. **Motion.**
9. **Light or dark.**
10. **Imagery,** on a landing only: what the images show (the product on screen, its people at their task, the place, the result), where an image leads, and their one treatment. An image leads when it is one of the first two things seen in the first viewport, or when it carries a section at full width. A lens that leads with type says so and says what it gains. Graphics drawn in code are not imagery (`imagery.md`, "What counts as an image").
11. **Signature piece,** on a landing only: what it is, what of the product it stands for, its medium (`object`, `scene`, `type`, `picture` or `demo`), and the model of motion of the page (free scroll with entrances, a scrubbed scene, or stops). `landing-craft.md` defines them.

When the user left an axis to the directions ("let each one decide"), the three lenses take three different values on it. Three lenses that settle it the same way have answered for the user.

## Minimum difference between the three

Three colorways of one layout are one direction, not three.

- **On a landing, at every level:** at least two of the three directions lead with imagery, and no two share both the subject and the treatment of their images. At `conservative` an image enters a region the page already has; it does not move one. Every direction names its signature piece, and how far the three pieces spread is set by the level: one medium redone at `conservative`, at least two at `balanced`, three at `bold` with at least one `object` or `scene`.
- **`conservative`:** composition and representation are the product's own in all three. Any two directions differ on at least three of axes 3 to 8.
- **`balanced`:** at least two compositions among the three. No two directions share both type personality and surface. At least two color dosages.
- **`bold`:** three compositions. At least two representations of the main content; when the content admits only one, the lens says why and the compositions differ further. Three surfaces, three type personalities and three color dosages.

## How the three lenses spread

Lens A is the direction a cautious owner would approve inside the level. Lenses B and C use all the room the level gives. On a landing, A is cautious in its structure and still has a signature piece that uses the level: most owners choose A, and at `bold` they asked for more than a tidy page.

- **`conservative`:** A refines what the product already is. B gives the same skeleton a stronger identity. C reads the product differently, starting from what its content or its users are like.
- **`balanced`:** A keeps the composition and changes the identity. B recomposes the screen around its main task. C reads the product differently and composes from that reading.
- **`bold`:** three premises. Each lens opens by naming the main object of the screen and the form it takes. One lens may go against one preference the user stated in the interview, and says which, so the user sees the road they did not ask for next to the one they did.

## Using the level and staying inside it

- **Below its level.** The sample does not deliver the composition or the representation its lens states, or falls back to the stock frame of its category when the lens asked for another one. For an admin app that frame is a side navigation, a header with search, bell and avatar, and a table in the middle. This is a high-severity issue. At `bold`, the sample also leaves something a viewer could describe an hour later, and that thing comes from the product (its content, its users, its task), not from an effect. An object or a motion that stands for something of the product is not an effect: on a landing it is the signature piece, and a sample without one is below its level at `balanced` and `bold`.
- **Above its level.** At `conservative`, navigation moved or the representation changed. At `balanced`, the representation changed. Also a high-severity issue: the user chose how far to go.
- **The swap test,** for `balanced` and `bold`. Picture each sample wearing the tokens of another. If it would pass for that other sample, the two are one direction in two colorways, and one of them goes back to its designer.
