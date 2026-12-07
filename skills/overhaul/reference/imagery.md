# Imagery on a landing

Read by the designers of a landing and by the implementers who place its images. What an image has to do is in the rules: `rules/landing/05-media.md` (MEDIA) and HERO-04 and HERO-08 in `rules/landing/01-hero.md`. This file says how a direction decides its imagery and where the files come from.

It applies to landings. Nothing here adds an image to an app screen.

## What counts as an image

An image is a photograph, a reproduction of an artwork or a document (an engraving, a map, a print), a capture of the product, a render of a real object, or film. It is a file.

Graphics the page draws in code are part of the layout: dots, charts, diagrams, shapes, a canvas scene. They can be the signature piece of a direction (`landing-craft.md`), and they are not imagery. A lens that leads with them leads with graphics, and for the count below it leads with type.

## Imagery is a decision of the direction

A visitor decides in seconds, and an image is read before any sentence. A landing with no image has to win that moment with type alone, so that is a choice a direction makes on purpose, not the default.

A direction states three things, in its lens and then in `direction.json`:

- **Subject:** what the images show. The product on screen, the people it is for at their task, the place, the material, the result.
- **Role,** for each image:
  - `lead`: one of the first two things seen in the first viewport, or an image that carries a section at full width.
  - `support`: an image inside a section, beside its text.
  - `atmosphere`: a plane behind the content, under a veil of the background token, that gives a topic its place. One per topic, and the text over it keeps its measured contrast (MEDIA-09).
  - `material`: the photographs the signature piece is built from, such as the sides of an object.
- **Treatment:** one for the whole page (MEDIA-07), in values: the aspect ratios, the crop, the radius, and any tint or duotone with the tokens it uses. The signature piece may have its own.

Of the three directions of a landing, at least two lead with imagery: each has an image in the `lead` role. The one that leads with type says so and says what it gains; its images, if it has any, stay small on purpose.

## Who may rule a source out

Only the user. What they said they dislike about one asset does not ban its kind: "no generated videos" rules out generated videos, and leaves photographs, engravings and film where they were. When the user left a choice to the directions, the three take different values on it. The integrator writes into `context` what the user said, in their words, and adds no restriction of its own.

## Where an image comes from

Take the first source that can supply the subject.

1. **A real capture of the product.** For software this comes first (HERO-04, MEDIA-01). When the landing sells an app of the same repository, the baseline screenshots of its routes are in `.overhaul/shots/baseline/<route>/`: copy the one that makes the point and crop it with `object-fit` and `object-position`. Choose a screen with real data on it, and show the part that carries the claim instead of the whole window at thumbnail size.
2. **A file the project already has:** product photographs, the team, the premises, press pictures. Search the static folders, and open each candidate to look at it before using it.
3. **An openly licensed image,** for a subject that is not the product itself: the setting, the material, people at the task, and the objects and artworks a brand takes its name or its idea from. See "Finding an image".
4. **A slot,** when the image has to be the owner's own: their team, their premises, their physical product, their customers. No photograph of someone else stands in for these (MEDIA-13). See "A slot".

Illustration drawn for the occasion and generated images are not sources.

## Finding an image

```
node .overhaul/kit/scripts/image.mjs search --query "potter hands on wheel" --out <output>/img --shape wide
node .overhaul/kit/scripts/image.mjs search --source commons --query "botanical engraving fern frond" --out <output>/img --min-width 2000
node .overhaul/kit/scripts/image.mjs get --id <id> --out <output>/img --name hero
```

`search` prints up to six candidates and saves a thumbnail of each in `<output>/img/candidates/`. `get` saves the chosen one as `<output>/img/<name>.<ext>`, prints the width and height of the saved file, and records its source, author and license in `<output>/img/credits.json`. Both print `"available": false` with a `reason` when the source cannot be reached: leave a slot and carry on.

Three sources, chosen with `--source`:

| `--source` | What it holds | Use it for |
|---|---|---|
| `openverse` (the default) | Photographs from many open collections | People at a task, places, materials |
| `commons` | Wikimedia Commons: reproductions of engravings, maps, paintings and documents, and photographs of monuments and objects | A plane of atmosphere, a period, a place with a name |
| `met` | The open-access collection of The Metropolitan Museum of Art, all CC0: photographed objects, often from several sides | An object for the signature piece: a vessel, a tool, an instrument, a textile |

- **The query names what is in the frame,** in two to five English words: the subject, the action, the setting. For a reproduction, the author and the title of the work are part of the frame. It goes to an outside service, so it never carries the name of the product, of the company or of a person connected to them.
- **Open every thumbnail of a search in one message** and choose against MEDIA-02 and MEDIA-12: this product's own subject, a crop that leaves the subject where the layout needs it, light and color the treatment can absorb. Posed people smiling at a screen, a handshake and a laptop on a desk fail whatever the license. So does a snapshot of private people who can be recognized, and any of minors: a license covers the photograph, and says nothing about the consent of who is in it. Prefer hands, backs, a crowd, or a historical photograph.
- **Two searches in each source that fits the subject.** If none finds an image that passes, the image becomes a slot.
- **Show an image no wider than its file.** Openverse hands out files about 1000 px wide. That fills a column; an image at full width on a 1440 px screen needs 1600 px or more, and a plane of atmosphere needs 2000. Ask for the size with `--min-width`, which leaves narrower candidates out, and take wide images from `commons` or `met`. When the saved file is narrower than the box, put it in a narrower box or choose another. `credits.json` keeps the page of each image, where its full size can be downloaded.
- **An object for the piece is material, not a finished image.** `get --image 2` saves the second photograph of a museum object, such as its other side. `--max-mb` raises the size limit for a file that will be cut out or processed before it ships; say in `direction.json` what the processing is.
- **A license that asks for credit** (`"credit": "required"`) is honored on a credits page linked from the footer, not in text on the image (SECT-09).

## Files

- In a sample, images live in `<output>/img/` and the page refers to them by relative path. Never inline one as base64 or as a data URI: every agent that opens `screen.html` would read all of it. Delete `<output>/img/candidates/` when you have chosen.
- Every `img` carries `width` and `height` (IMG-01) and its text alternative (IMG-07). The hero image is not lazy-loaded (HERO-08); the ones below the first viewport are (MEDIA-05).
- In the project, images live in the folder the "Imagery" section of `DESIGN.md` names, under the same file names, with `credits.json` beside them.

## A slot

A slot holds the place of an image only the owner can supply.

- **In a sample:** a box with the aspect ratio of the image, filled with a surface token, and one line inside it that briefs the photograph: subject, framing and light. For example: "The two founders at the workbench, waist up, window light from the left. 3:2."
- **In the project:** an `img` with its dimensions that points to a file in the imagery folder. Until the owner supplies the photograph, that file is an SVG of the same proportions filled with the surface color. The owner replaces the file and its name in that one `src`.

Each slot is listed in `direction.json` and then in `DESIGN.md` with its brief, so the user is asked for the file at the direction gate and reminded of it in the final report.
