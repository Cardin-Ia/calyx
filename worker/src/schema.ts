import { partShapes, materials, effectNames } from '../../src/part.ts'
import { nodeKinds, anchors, recipeVersion } from '../../src/recipe.ts'

// A strict JSON Schema for structured output. Every property is required and
// nullable so providers with strict modes accept it; nulls are dropped before
// Calyx's own validator, which remains the authority.
const n = (type: string) => ({ type: [type, 'null'] })
const vec = { type: ['array', 'null'], items: { type: 'number' }, minItems: 3, maxItems: 3 }
export const recipeSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['v', 'units', 'seed', 'title', 'nodes'],
  properties: {
    v: { type: 'integer', enum: [recipeVersion] },
    units: { type: 'string', enum: ['calyx'] },
    seed: { type: 'integer' },
    title: { type: 'string' },
    nodes: {
      type: 'array',
      minItems: 1,
      maxItems: 16,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'kind', 'name', 'parent', 'anchor', 'attach', 'at', 'rot', 'scale', 'count', 'color', 'style', 'prompt', 'part', 'text', 'layer'],
        properties: {
          id: { type: 'string', pattern: '^[a-z][a-z0-9-]{0,23}$' },
          kind: { type: 'string', enum: [...nodeKinds] },
          name: n('string'),
          parent: n('string'),
          anchor: { type: ['string', 'null'], enum: [...anchors, null] },
          attach: { type: ['string', 'null'], enum: [...anchors, null] },
          at: vec,
          rot: vec,
          scale: n('number'),
          count: n('integer'),
          color: { type: ['string', 'null'], pattern: '^#[0-9a-fA-F]{6}$' },
          style: n('integer'),
          prompt: n('string'),
          text: n('string'),
          layer: n('integer'),
          part: {
            type: ['object', 'null'],
            additionalProperties: false,
            required: ['shape', 'material', 'accent', 'count', 'height', 'radius', 'profile', 'fx'],
            properties: {
              shape: { type: 'string', enum: [...partShapes] },
              material: { type: 'string', enum: [...materials] },
              accent: { type: ['string', 'null'], pattern: '^#[0-9a-fA-F]{6}$' },
              count: n('integer'),
              height: n('number'),
              radius: n('number'),
              profile: { type: ['array', 'null'], items: { type: 'number' }, maxItems: 16 },
              fx: n('integer'),
            },
          },
        },
      },
    },
  },
}
export const instructions = `You plan 3D particle scenes for Calyx. Reply with one JSON recipe only.
Units: the view spans about -4..4. A flower node is a full plant, stem base at local y=-3.85, head near y=0.9, so scale 0.3-0.8.
kinds: flower (any flower or plant; put a vivid English description incl. colors, petal shape and effects in "prompt"),
vase (style 0 porcelain,1 fluted glass,2 amphora), holder (wrap: 0 gilded lace,1 silver,2 pleated paper,3 brown kraft,4 cellophane),
ribbon (0 satin,1 velvet,2 double bow), card (put the message in "text"), charm (0 heart,1 star,2 pearls), part (an object).
part.shape: ${partShapes.join(', ')}. Use revolve/shell with a radius "profile" (bottom to top, 0..2) and height for any lathe-like
object (teapot body, bowl, bottle, lamp), sweep for curved tubes, cluster for many small spheres, seedhead for radial puffs.
part.fx is a bit mask: ${effectNames.map((e, i) => e + '=' + (1 << i)).join(', ')}.
Attach children with parent + anchor (parent point: base, mouth, floor, front, top, center) and attach (own point, usually base).
"at" is an extra offset [x,y,z]; rot is [pitch,yaw,roll] degrees; count repeats a node in a fan (max 12). Max 16 items total.
Ids are short lowercase words with hyphens, unique. Use hex colors. Use null for unused fields. Never include code, markup or URLs.
If the request is harmful or not about a visual scene, return {"v":1,"units":"calyx","seed":0,"title":"refused","nodes":[{"id":"refused","kind":"flower","prompt":"refused", ...nulls}]}.`
