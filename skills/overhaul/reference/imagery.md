# Imagery on a landing

Read by the designers of a landing and by the implementers who place its images. What an image has to do is in the rules: `rules/landing/05-media.md` (MEDIA) and HERO-04 and HERO-08 in `rules/landing/01-hero.md`. This file says how a direction decides its imagery and where the files come from.

It applies to landings. Nothing here adds an image to an app screen.

## Imagery is a decision of the direction

A visitor decides in seconds, and an image is read before any sentence. A landing with no image has to win that moment with type alone, so that is a choice a direction makes on purpose, not the default.

A direction states three things, in its lens and then in `direction.json`:

- **Subject:** what the images show. The product on screen, the people it is for at their task, the place, the material, the result.
- **Role:** where an image leads. An image leads when it is one of the first two things seen in the first viewport, or when it carries a section at full width.
- **Treatment:** one for the whole page (MEDIA-07), in values: the aspect ratios, the crop, the radius, and any tint or duotone with the tokens it uses.

Of the three directions of a landing, at least two lead with imagery. The one that leads with type says so and says what it gains; its images, if it has any, stay small on purpose.

## Where an image comes from

Take the first source that can supply the subject.

1. **A real capture of the product.** For software this comes first (HERO-04, MEDIA-01). When the landing sells an app of the same repository, the baseline screenshots of its routes are in `.overhaul/shots/baseline/<route>/`: copy the one that makes the point and crop it with `object-fit` and `object-position`. Choose a screen with real data on it, and show the part that carries the claim instead of the whole window at thumbnail size.
2. **A file the project already has:** product photographs, the team, the premises, press pictures. Search the static folders, and open each candidate to look at it before using it.
3. **An openly licensed photograph,** for a subject that is not the product itself: the setting, the material, people at the task. See "Finding a photograph".
4. **A slot,** when the image has to be the owner's own: their team, their premises, their physical product, their customers. No photograph of someone else stands in for these (MEDIA-13). See "A slot".

Illustration drawn for the occasion and generated images are not sources.

## Finding a photograph

```
node .overhaul/kit/scripts/image.mjs search --query "potter hands on wheel" --out <output>/img --shape wide
node .overhaul/kit/scripts/image.mjs get --id <id> --out <output>/img --name hero
```

`search` prints up to six candidates and saves a thumbnail of each in `<output>/img/candidates/`. `get` saves the chosen one as `<output>/img/<name>.<ext>`, prints the width and height of the saved file, and records its source, author and license in `<output>/img/credits.json`. Both print `"available": false` with a `reason` when the source cannot be reached: leave a slot and carry on.

- **The query names what is in the frame,** in two to five English words: the subject, the action, the setting. It goes to an outside service, so it never carries the name of the product, of the company or of a person.
- **Open every thumbnail of a search in one message** and choose against MEDIA-02 and MEDIA-12: this product's own subject, a crop that leaves the subject where the layout needs it, light and color the treatment can absorb. Posed people smiling at a screen, a handshake and a laptop on a desk fail whatever the license.
- **Two searches for one image at most.** If the second finds nothing that passes, the image becomes a slot.
- **Show a photo no wider than its file.** Most sources hand out a file about 1000 px wide. That fills a column; an image at full width on a 1440 px screen needs 1600 px or more. When the saved file is narrower than the box, put it in a narrower box or choose another. `credits.json` keeps the page of each photo, where its full size can be downloaded.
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
