import { partShapes, materials, effectNames } from '../../src/part.ts'
import { nodeKinds, recipeVersion } from '../../src/recipe.ts'

// A strict JSON Schema for structured output. Every property is required and
// nullable so providers with strict modes accept it; nulls are dropped before
// Calyx's own validator, which remains the authority.
const n = (type: string) => ({ type: [type, 'null'] })
const vec = { type: ['array', 'null'], items: { type: 'number' } }
export const recipeSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['art_direction', 'v', 'units', 'seed', 'title', 'nodes'],
  properties: {
    // Written first, so the model reasons about the subject before building.
    art_direction: { type: 'string' },
    v: { type: 'integer', enum: [recipeVersion] },
    units: { type: 'string', enum: ['calyx'] },
    seed: { type: 'integer' },
    title: { type: 'string' },
    nodes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'kind', 'name', 'parent', 'anchor', 'attach', 'at', 'rot', 'scale', 'count', 'arrange', 'spread', 'color', 'style', 'prompt', 'part', 'text', 'layer'],
        properties: {
          id: { type: 'string' },
          kind: { type: 'string', enum: [...nodeKinds] },
          name: n('string'),
          parent: n('string'),
          anchor: n('string'),
          attach: n('string'),
          at: vec,
          rot: vec,
          scale: n('number'),
          count: n('integer'),
          arrange: n('string'),
          spread: n('number'),
          color: { type: 'string', description: 'main body hex color, e.g. #3fa9ff' },
          style: n('integer'),
          prompt: n('string'),
          text: n('string'),
          layer: n('integer'),
          part: {
            type: ['object', 'null'],
            additionalProperties: false,
            required: ['shape', 'material', 'accent', 'tip', 'count', 'height', 'radius', 'width', 'size', 'profile', 'path', 'petals', 'layers', 'cup', 'point', 'curl', 'wave', 'disc', 'fx'],
            properties: {
              shape: { type: 'string', enum: [...partShapes] },
              material: { type: 'string', enum: [...materials] },
              accent: n('string'),
              count: n('integer'),
              height: n('number'),
              radius: n('number'),
              tip: n('string'),
              width: n('number'),
              size: vec,
              profile: { type: ['array', 'null'], items: { type: 'number' } },
              path: { type: ['array', 'null'], items: { type: 'array', items: { type: 'number' } } },
              petals: n('integer'),
              layers: n('integer'),
              cup: n('number'),
              point: n('number'),
              curl: n('number'),
              wave: n('number'),
              disc: n('number'),
              fx: n('integer'),
            },
          },
        },
      },
    },
  },
}
export const instructions = `You design and model scenes for Calyx, which renders them as glowing, animated 3D particle sculptures.
The user's words are the brief. Make the most accurate, faithful version of exactly what they ask for: the subject, its
species or design, counts, colors, materials, pose, composition and mood. Decide everything else yourself.

First, in "art_direction", think it through in your own words: what the subject really looks like from the front, side and
back; its separate parts and how they join; proportions and counts; curvature and surface detail; materials and how light
reads on them; the palette; and what should move. Then build it, using whatever pieces you judge most accurate.

Units: the view spans about -4..4 (y up, z toward the viewer). Make the main subject about 4-6 units tall and give small
details real size (a hummingbird about 1.2 units long beside a 1.5-unit flower), so the scene reads at a glance.
Every piece needs "color": its main body color. "at" is the piece's absolute position in the scene. Only set "anchor" (and
"attach") when you want Calyx to snap a piece onto a named point of its parent; then "at" is an offset from that point.
Pieces (kind "part") with explicit numbers:
- bloom: a flower head facing +y. petals 3-60, layers 1-6, radius 0.3-2, cup 0-1.2, point 0.1-1.2, width 0.1-2, curl 0-0.75,
  wave 0-0.14, disc 0-0.45; color = petal base, tip = petal tip, accent = centre.
- leaf: a blade along +x. height = length, width = width ratio, curl = arch, tip = edge color, accent = midrib.
- sweep: a tube along "path" (2-8 points, relative to "at") with a thickness "radius" (stems 0.03-0.06, branches 0.08-0.2) and an
  optional taper "profile" (multipliers 0-2); color fades to accent. Stems, branches, beaks, limbs, handles, wires.
- revolve / shell: lathe surfaces from a radius "profile" (bottom to top) and height; shell has a closed bottom.
- ellipsoid (size [rx,ry,rz]), torus (radius, width), cluster (count spheres), seedhead (radial puff), and the ready-made
  compounds stone, moss, candle, mushroom, lantern, terrarium, pond, crescent.
material: ${materials.join(', ')}. part.fx is a bit mask of animated effects: ${effectNames.map((e, i) => e + '=' + (1 << i)).join(', ')}.
Other kinds: flower (a procedurally grown plant from a vivid English "prompt"; useful for leafy plants and grasses), vase
(style 0 porcelain, 1 fluted glass, 2 amphora), holder (wraps: 0 lace, 1 silver, 2 pleated paper, 3 brown kraft, 4 cellophane),
ribbon (0 satin, 1 velvet, 2 double bow), card (message in "text"), charm (0 heart, 1 star, 2 pearls).
Craft: aim for richness, typically 10-32 pieces. Organic forms curve: give sweeps 4-8 path points that bend, twist and taper
(tentacles ripple, stems arch, branches fork into smaller sweeps). Model domes, bells, cups and shells with revolve or shell
profiles rather than solid ellipsoids, layer translucent materials for depth, add small secondary details (veins as thin
sweeps, eyes, highlights, textures as clusters), and vary sizes and angles so nothing looks stamped. Check the silhouette
from the side and back before answering.
Repeats: "count" copies a node; "arrange" lays them out as a ring around the node (tentacles, petals of a wreath, legs),
a row, a natural scatter, or a fan (stems in a vase); "spread" is the ring radius or spacing.
Placement: parent + anchor (base, mouth, floor, front, top, center) + attach for contact, "at" offsets [x,y,z], rot
[pitch, yaw, roll] in degrees, scale 0.12-2, count repeats a node (max 24). Up to 32 pieces in total including repeats: use
as many as the subject needs. Give every node a unique short lowercase id and a plain "name" the user can refer to later.
If a current scene is supplied, apply the user's change to it: keep every id, and keep anything they did not ask to change
exactly as it is. Hex colors only, null for unused fields, and no code, markup or URLs anywhere.
If the request is harmful, set title to "refused".`
