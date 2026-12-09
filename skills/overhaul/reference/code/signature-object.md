# Building a signature piece with volume

Read by the implementer whose task builds the signature piece of a landing, when that piece is an object: something real, shown with volume, that the visitor can move. What the piece is and how it behaves is in the "Signature piece" section of `DESIGN.md`; this file says how to build it so that it loads fast, falls back, and can be verified.

## Choose the lightest technique that delivers the contract

| The contract asks for | Build it with | Cost |
|---|---|---|
| The object in place, lit, casting a shadow | Its photograph cut out along its outline (WebP with alpha), with the light and the shadow in CSS | One image |
| A tilt toward the pointer, a slow turn of a flat or nearly flat object | The cut-out on a CSS 3D transform (`perspective`, `rotateX`, `rotateY`), a second image for the back | Two images, a few lines of script |
| Relief that catches the light as it turns: a medal, a seal, a carved or embossed surface | WebGL 2 written by hand: a thin mesh with the outline of the object, the photograph as color and a height map for the relief | About 8 KB of script compressed, and four textures |
| A full 3D form: a bottle, a tool, a product | A `.glb` model the owner supplies, in `<model-viewer>` or three.js | A dependency, which needs the user's agreement |

Take the first row that delivers what the contract says. A library is the last resort: one object with one light needs a mesh, two shaders and a render call, and fits in a file an implementer can read.

No model is generated or invented. The object is a real one: the owner's product, or a museum object under an open license (`image.mjs --source met`, as `.overhaul/kit/reference/imagery.md` describes).

## Relief from photographs

This is the technique for an object whose two faces were photographed flat and lit from the side.

1. **Material.** Both faces at 2000 px or more, from the same source. Keep the originals outside the folder that ships, and record them in `credits.json`.
2. **Prepare the textures** with a script kept in the project's tools, so the result can be made again:
   - Cut each face out along its outline and square it. Save the color as WebP, about 1280 px.
   - Derive a height map, one channel, about 1536 px: the luminance blurred at several scales, corrected for the direction the photograph was lit from. Save it as WebP.
   - Sample the outline as a list of radii, 256 around the circle, so the mesh has the real edge of the object and not a perfect disc.
3. **Mesh.** Two faces and an edge built from the outline, with the thickness the real object has and a rounded rim.
4. **Shader.** Normals from the height map, one light whose direction is a uniform, and the color texture. No environment map. A rim light or a halo in the accent color only when the contract lists SLOP-05 among its departures.
5. **A still image of the piece,** rendered from the piece itself with a headless browser and saved as WebP with alpha. It is what the page shows wherever the piece does not run.

## What every built piece has

- **A still fallback.** With `prefers-reduced-motion`, with JavaScript off, without WebGL 2, after a shader or a texture fails, and after the context is lost, the page shows the still image in the same place and at the same size. Detect each case; do not assume the context exists.
- **Text first.** The piece never holds back the text of the first view. Preload one texture at most, fetch the rest after the first paint, and give the entrance a limit: the contract states how long the name may wait, and 1.2 s is the most.
- **A loop that stops.** Render only while something moves. Stop when the piece is off-screen, when the tab is hidden and when the page's motion control is paused.
- **A cap on pixels.** Limit the device pixel ratio to 2, and to 1.5 on narrow screens.
- **Slow, damped physics.** A spring with a period above one second and no visible bounce, at most half a turn per second when thrown, and a sway under 0.05 rad. An object that turns fast reads as nervous.
- **Pointer and touch.** The cursor says the piece can be grabbed. On touch, a drag along the scroll axis scrolls the page and never the piece. The piece is not the only way to anything: it carries no action a keyboard user needs.
- **A handoff with no jump,** when the piece becomes another element as the page scrolls (a product that settles into the order form, a title that becomes the header). Compute both from the same scroll position and cross them at one frame.
- **A bench:** a page in the project's tools that shows the piece alone, with controls for its values. The owner tunes pace and light there, and the verifier captures it.

## What a headless browser cannot tell you

A headless browser draws WebGL in software, at a few frames per second. Frames taken there show that the piece is in place, lit and handed off correctly. They do not show its speed or its smoothness, and timings measured there are several times too slow. Say so in the task result, and leave in `notes` what the owner should check on a real device: the frame rate, the feel of the drag, a phone, and Safari and Firefox.
