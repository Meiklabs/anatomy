# Organic figures: plants and animals

A machine is drawn from turned parts, rails and plates. A plant or an animal is drawn the same way, but with a different vocabulary: **swept surfaces** instead of stepped prisms, **materials** instead of a single paper ramp, and **declared contacts** instead of flush machine joints. Everything else — camera, painter's order, card, verification — carries over unchanged.

Read `references/craft.md` first; this file only covers what is different.

## When an organic figure earns its place

Use it when the subject is the organism itself: a flower's parts, a leaf's veins, a bird's wing, a fish's body, a seed's dispersal. Use a machine when the idea is a process that happens to involve living things (a greenhouse controller, a seed bank, a tide gauge).

Two failures to avoid, both seen in the prototype:

- **A silhouette with no volume.** A flat cut-out of a leaf pasted on a card is a diagram, not a figure. Give every organ thickness, a lens cross-section and a visible edge.
- **A machine wearing a plant.** A stem made of flanges and collars reads as plumbing. Limbs taper, bend and meet in knuckles, not in fittings.

## The parts

| What | How |
|---|---|
| Stem, trunk, limb, tail, neck, tentacle | `limbRings(points, radii, { smooth })` from `kit/organic.mjs`, swept with `loftPieces`. `smooth` runs a Catmull-Rom curve through the control points so the limb bends instead of kinking. |
| Leaf, petal, sepal, fin | `leafRings({ at, along, up, length, width, thickness, bend, curl })`, swept with `loftPieces`. The cross-section is a lens that tapers to nothing at both ends. `bend` lifts the tip, `curl` rolls the section along its length. |
| Flower bell, bud, fruit, shell | `G.lathe` with a smooth meridian (a body of revolution). `G.ribsOf(F, s0, s1, (s) => bellR(s), 6, P, { fade, seams })` follows a changing radius instead of floating on a cone. |
| Eye, joint, seed | `G.sphereOf`. |
| Body panels, elytra, bark plates | `G.prismOf` for convex plates, `loftPieces` for curved ones. |
| Veins, ribs, hair strokes | Lines, not solids: every one ends on the leaf margin, a seam or a dot. `fadeLineSvg` only for a texture that must dissolve. |

Rings must all have the same point count and the same winding. Build them with `ringAt`, `limbRings` or `leafRings`; don't mix.

## Materials

The kit shades every solid in one four-tone ramp. A plant or an animal needs its own colour, so a solid takes `material` and the page resolves seven tones for it: `fill`, four shades and `top`, plus a `line` for creases and edges.

```js
S(G.lathe(bell, F, P, { steps: 44 }), { tone: "mid", material: "petal" });
```

Shipped materials: `leaf`, `stem`, `petal`, `shell`, `wood`, `brass`, `skin`, `water`. Add one in `kit/iso.css` and the matching block in `ISO_CSS` — a material with fewer than seven tones fails `scripts/material.test.mjs`.

Rules:

- **Colour means species, not decoration.** A red bell is a copihue, not "warm accent". If the colour carries no information, leave the material off.
- **Keep the ramp order.** Shade 0 is the face turned away, 3 the face toward the light, `top` faces up. A material that inverts the ramp reads as painted cardboard.
- **Tone hierarchy still holds.** Base and structure are `lo` and `mid`; the organ the reader should watch is the only one at `hi` or lit.

## Contacts: `meld`

The machine audit forbids a part sunk into another. An organism grows out of itself, so an organic figure declares those contacts:

```js
import { meld } from "../../kit/organic-audit.mjs";
const parts = [{ name: "receptacle", rings: ... }, { name: "petal", rings: ... }];
const melds = [meld("receptacle", "petal", { note: "petal grows out of the receptacle" })];
```

Each melded child is declared once. `organicAudit(parts, { melds })` checks the sweeps (equal rings, no pinched interior ring, no stacked rings, capped ends unless declared open, monotone radius where asked) and that every meld names real parts. `organicAuditOrExit` does the same from a build script and exits non-zero.

Melds are a declaration, not a permission to hide a mistake: a part that meets nothing is still loose, and the visual checks still apply.

## Build

```js
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { leafRings, limbRings } from "../../kit/organic.mjs";

const rings = leafRings({ at: [0, 0, 40], along: [1, 0, 0], length: 26, width: 6 });
const leaf = G.loftPieces(rings, P)
  .map(({ paths }) => k.solidSvg(paths, { tone: "mid", material: "leaf" }))
  .join("");
```

`loftPieces` returns the bands sorted far to near, so the joined string paints correctly. Collect `{ depth, html }` for every organ, sort the list and emit it in order; `examples/copihue/` is the reference.

## Verify

1. `node build.mjs` and read the card at 1×. The organism has to be unmistakable before any detail check.
2. `node build.mjs --organic` (the example's flag) runs `organicAuditOrExit` over every swept part.
3. `node scripts/lines.mjs page.html`: veins, ribs and strokes must all end on something. `line ends: 0`.
4. `capture.mjs` 4× close-ups of every joint — petal to receptacle, leaf to stem, limb to body — and of every end: no open ring, no paper gap between bands.
5. Both themes, and 390 px wide.
6. Compare the shadow side to the light side: a swept surface must not show a tone staircase. If it does, the rings are too far apart; add sections, not shading.

## Limits

- No fur, feathers, scales or raster texture. Detail comes from geometry and lines.
- No faces and no expression: an animal reads from silhouette, pose and material.
- No skeletal deformation. Limbs move as rigid groups with hinges (`kit/turn.mjs`), and a 3D turn needs convex parts.
- A lofted surface is not modelled by `kit/audit.mjs`; the organic checks replace it. A figure that mixes machines and organisms runs both audits, each on its own parts.
- Rendering is a faceted model, not a naturalistic illustration. Say so when the user asks for the latter.
