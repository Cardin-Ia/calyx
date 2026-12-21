import { layer, limit, maxFontSize, fonts, styles, type Layer, type Kind } from './arrangement.ts'
import {
  partShapes,
  materials,
  effectNames,
  validatePart,
  clean,
  clamp,
  hex,
  pick,
  vec,
  type PartShape,
  type PartSpec,
  type Vec3,
} from './part.ts'
export { partShapes, materials, effectNames, validatePart, clean, type PartShape, type PartSpec, type Vec3 }

// A compact, versioned scene recipe. Local rules or an online planner emit
// one; it is validated here, then compiled into ordinary arrangement layers so
// every node can be selected, dragged, resized, stacked, saved and shared.
// A recipe is data only: no code, markup, shaders or URLs are ever executed.
export const recipeVersion = 1
export const nodeKinds = ['flower', 'vase', 'holder', 'ribbon', 'card', 'charm', 'part'] as const
export const anchors = ['origin', 'base', 'mouth', 'floor', 'front', 'top', 'center'] as const
export type NodeKind = (typeof nodeKinds)[number]
export type Anchor = (typeof anchors)[number]
export type RecipeNode = {
  id: string
  kind: NodeKind
  name?: string
  parent?: string
  anchor?: Anchor
  attach?: Anchor
  at?: Vec3
  rot?: Vec3
  scale?: number
  layer?: number
  count?: number
  spread?: number
  color?: string
  style?: number
  prompt?: string
  part?: PartSpec
  text?: string
  ink?: string
  accent?: string
  font?: number
  fontSize?: number
}
export type Recipe = {
  v: typeof recipeVersion
  units: 'calyx'
  seed: number
  title: string
  camera?: { pitch: number; yaw: number; zoom: number }
  nodes: RecipeNode[]
}
export const limits = {
  nodes: limit,
  depth: 4,
  count: 12,
  profile: 16,
  path: 8,
  partCount: 48,
  text: 300,
  prompt: 200,
  title: 80,
  bytes: 24000,
}

// Validate an untrusted recipe. Unknown keys are dropped, numbers clamped
// and references checked. Structural problems reject the whole recipe so a
// broken plan never turns into an unrelated flower.
export function validateRecipe(raw: unknown): { recipe?: Recipe; errors: string[] } {
  const errors: string[] = []
  const fail = (e: string) => ({ errors: [...errors, e] })
  let text: string
  try {
    text = typeof raw === 'string' ? raw : JSON.stringify(raw)
  } catch {
    return fail('not serializable')
  }
  if (!text || text.length > limits.bytes) return fail('too large')
  let r: Record<string, unknown>
  try {
    r = typeof raw === 'string' ? JSON.parse(raw) : (raw as Record<string, unknown>)
  } catch {
    return fail('invalid JSON')
  }
  if (!r || typeof r !== 'object' || Array.isArray(r)) return fail('not an object')
  if (r.v !== recipeVersion) return fail('unsupported version')
  if (!Array.isArray(r.nodes) || !r.nodes.length) return fail('no nodes')
  if (r.nodes.length > limits.nodes) return fail('too many nodes')
  const ids = new Set<string>()
  const nodes: RecipeNode[] = []
  for (const item of r.nodes) {
    if (!item || typeof item !== 'object') return fail('bad node')
    const n = item as Record<string, unknown>
    const id = typeof n.id === 'string' && /^[a-z][a-z0-9-]{0,23}$/.test(n.id) ? n.id : undefined
    const kind = pick(n.kind, nodeKinds)
    if (!id || ids.has(id)) return fail('bad or duplicate id')
    if (!kind) return fail('unknown kind ' + String(n.kind).slice(0, 20))
    ids.add(id)
    const node: RecipeNode = { id, kind }
    const name = clean(n.name, 32)
    if (name) node.name = name
    if (typeof n.parent === 'string') node.parent = n.parent
    node.anchor = pick(n.anchor, anchors)
    node.attach = pick(n.attach, anchors)
    if (!node.anchor) delete node.anchor
    if (!node.attach) delete node.attach
    const at = vec(n.at, 4),
      rot = vec(n.rot, 180)
    if (at) node.at = at
    if (rot) node.rot = rot
    if (n.scale !== undefined) node.scale = clamp(n.scale, 0.12, 2, 1)
    if (n.layer !== undefined) node.layer = Math.round(clamp(n.layer, -limit, limit, 0))
    if (n.count !== undefined) node.count = Math.round(clamp(n.count, 1, limits.count, 1))
    if (n.spread !== undefined) node.spread = clamp(n.spread, 0, 3, 0.6)
    const color = hex(n.color)
    if (color) node.color = color
    if (n.style !== undefined && kind !== 'flower' && kind !== 'part') {
      const max = styles[kind as Kind].length - 1
      node.style = Math.round(clamp(n.style, 0, max, 0))
    }
    if (kind === 'flower') {
      const prompt = clean(n.prompt, limits.prompt)?.trim()
      if (!prompt) return fail('flower without prompt')
      node.prompt = prompt
    }
    if (kind === 'part') {
      const part = validatePart(n.part)
      if (!part) return fail('invalid part')
      node.part = part
    }
    if (kind === 'card') {
      node.text = clean(n.text, limits.text) ?? ''
      const ink = hex(n.ink),
        accent = hex(n.accent)
      if (ink) node.ink = ink
      if (accent) node.accent = accent
      if (n.font !== undefined) node.font = Math.round(clamp(n.font, 0, fonts.length - 1, 1))
      if (n.fontSize !== undefined) node.fontSize = clamp(n.fontSize, 24, maxFontSize, 82)
    }
    nodes.push(node)
  }
  for (const node of nodes) {
    if (node.parent !== undefined && !ids.has(node.parent)) return fail('unknown parent')
    let depth = 0
    for (let p = node.parent; p; p = nodes.find((x) => x.id === p)!.parent)
      if (++depth > limits.depth) return fail('cycle or nesting too deep')
  }
  const total = nodes.reduce((s, n) => s + (n.count ?? 1), 0)
  if (total > limit) return fail('too many items after repetition')
  const cam = r.camera as Record<string, unknown> | undefined
  return {
    errors,
    recipe: {
      v: recipeVersion,
      units: 'calyx',
      seed: Math.round(clamp(r.seed, 0, 2 ** 31, 179)),
      title: clean(r.title, limits.title)?.trim() || 'Untitled scene',
      ...(cam && typeof cam === 'object'
        ? {
            camera: {
              pitch: clamp(cam.pitch, -1.6, 1.6, 0),
              yaw: clamp(cam.yaw, -6.3, 6.3, 0),
              zoom: clamp(cam.zoom, 0.56, 3.8, 1),
            },
          }
        : {}),
      nodes,
    },
  }
}

// Named attachment points in each kind's local, unscaled units.
const partFrames: Record<PartShape, Partial<Record<Anchor, Vec3>>> = {
  mushroom: { base: [0, 0, 0], top: [0, 0.9, 0] },
  lantern: { base: [0, 0, 0], top: [0, 1.75, 0], center: [0, 0.8, 0] },
  terrarium: { base: [0, -1.3, 0], floor: [0, -1.05, 0], top: [0, 1.9, 0], front: [0, -0.6, 1.25] },
  pond: { base: [0, 0, 0], floor: [0, 0.02, 0], front: [0, 0, 1.3] },
  crescent: { base: [0, -1.45, 0], mouth: [0, 1.25, 0], floor: [0, -1.2, 0], front: [0, -0.4, 0.45] },
  stone: { base: [0, 0, 0], top: [0, 0.3, 0] },
  moss: { base: [0, 0, 0], top: [0, 0.12, 0] },
  candle: { base: [0, 0, 0], top: [0, 1, 0] },
  revolve: { base: [0, -0.5, 0], top: [0, 0.5, 0], mouth: [0, 0.5, 0] },
  sweep: { base: [0, 0, 0] },
  cluster: { base: [0, 0, 0] },
  seedhead: { base: [0, -2.4, 0], top: [0, 0.6, 0] },
  shell: { base: [0, -0.5, 0], mouth: [0, 0.5, 0], floor: [0, -0.45, 0] },
}
const kindFrames: Record<Exclude<NodeKind, 'part'>, Partial<Record<Anchor, Vec3>>> = {
  flower: { base: [0, -3.85, 0], top: [0, 2.7, 0], center: [0, 0.8, 0] },
  vase: { base: [0, -1.49, 0], mouth: [0, 1.38, 0], floor: [0, -1.3, 0], front: [0, -0.1, 1.08] },
  holder: { base: [0, -1.65, 0], mouth: [0, 1.25, 0], front: [0, -0.62, 0.66] },
  ribbon: { base: [0, -0.2, 0], center: [0, 0, 0.3] },
  card: { base: [0, -0.93, 0], top: [0, 0.93, 0] },
  charm: { base: [0, -0.5, 0], top: [0, 0.6, 0] },
}
export function anchorPoint(node: Pick<RecipeNode, 'kind' | 'part'>, name: Anchor = 'origin'): Vec3 {
  if (name === 'origin') return [0, 0, 0]
  const frames = node.kind === 'part' ? partFrames[node.part!.shape] : kindFrames[node.kind]
  const height = node.kind === 'part' ? (node.part!.height ?? 1) : 1
  const p = frames[name] ?? (name === 'center' ? [0, 0, 0] : frames.base) ?? [0, 0, 0]
  return [p[0], p[1] * height, p[2]]
}

// Expand repetitions, resolve parents and anchors into absolute transforms.
// Deterministic: the same recipe always yields the same layers and seeds.
export function compileRecipe(recipe: Recipe): Layer[] {
  const out: Layer[] = []
  const placed = new Map<string, { x: number; y: number; z: number; scale: number; node: RecipeNode }>()
  let seed = recipe.seed || 179
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pending = [...recipe.nodes]
  for (let guard = 0; pending.length && guard < 64; guard++) {
    const i = pending.findIndex((n) => !n.parent || placed.has(n.parent))
    if (i < 0) break
    const node = pending.splice(i, 1)[0]
    const scale = node.scale ?? 1
    const parent = node.parent ? placed.get(node.parent) : undefined
    let [x, y, z] = node.at ?? [0, 0, 0]
    if (parent) {
      const a = anchorPoint(parent.node, node.anchor ?? 'center'),
        b = anchorPoint(node, node.attach ?? 'base')
      x += parent.x + a[0] * parent.scale - b[0] * scale
      y += parent.y + a[1] * parent.scale - b[1] * scale
      z += parent.z + a[2] * parent.scale - b[2] * scale
    }
    placed.set(node.id, { x, y, z, scale, node })
    const n = node.count ?? 1
    for (let k = 0; k < n; k++) {
      const kind: Kind = node.kind === 'part' ? 'part' : node.kind
      const l = layer(kind, node.kind === 'flower' ? 12 : (node.style ?? 0))
      const f = n === 1 ? 0 : k / (n - 1) - 0.5
      const spread = node.spread ?? 0.62
      l.id = n === 1 ? node.id : node.id + '-' + (k + 1)
      if (node.name) l.name = node.name
      if (node.parent) l.parent = node.parent
      l.x = round(x + f * spread * n * 0.9 * scale, 4)
      l.y = round(y - Math.abs(f) * spread * 0.55 * scale + (n > 1 ? (rand() - 0.5) * 0.12 : 0), 4)
      l.z = round(z + (n > 1 ? (k % 2 ? 0.18 : -0.12) * spread + (rand() - 0.5) * 0.1 : 0), 3)
      l.scale = round(scale, 2, 0.12)
      const [pitch, yaw, roll] = node.rot ?? [0, 0, 0]
      l.angle = round(roll - f * (n > 1 ? 34 * Math.min(1, spread * 1.6) : 0), 180, -180)
      if (pitch) l.pitch = Math.max(-2, Math.min(2, (pitch * Math.PI) / 180))
      if (yaw) l.yaw = (yaw * Math.PI) / 180
      if (node.layer) l.order = node.layer
      if (node.color) l.color = node.color
      if (node.kind === 'flower') {
        l.prompt = node.prompt
        l.hue = 0
        l.depth = 1
      }
      if (node.kind === 'part') l.part = structuredClone(node.part!)
      if (node.kind === 'card') {
        l.text = node.text ?? l.text
        if (node.ink) l.ink = node.ink
        if (node.accent) l.accent = node.accent
        if (node.font !== undefined) l.font = node.font
        if (node.fontSize !== undefined) l.fontSize = node.fontSize
      }
      out.push(l)
    }
  }
  return frameLayers(out)
}
// Approximate vertical extent of each kind in local units, for framing.
const extent: Record<string, [number, number]> = {
  flower: [-3.85, 2.9],
  vase: [-1.5, 1.5],
  holder: [-1.65, 1.75],
  ribbon: [-2.4, 0.75],
  card: [-0.95, 0.95],
  charm: [-0.6, 0.7],
  part: [-0.2, 1.2],
}
const partExtent: Partial<Record<string, [number, number]>> = {
  terrarium: [-1.3, 1.95],
  pond: [-0.15, 0.2],
  crescent: [-1.5, 1.3],
  lantern: [0, 1.8],
  seedhead: [-2.4, 0.6],
}
// Fit the whole composition into the default view (about ±3.6 units) so a
// generated scene is never cropped, then keep it centred slightly high.
export function frameLayers(items: Layer[]) {
  if (!items.length) return items
  let lo = Infinity,
    hi = -Infinity
  for (const l of items) {
    const [a, b] = (l.part && partExtent[l.part.shape]) ?? extent[l.kind] ?? [-1, 1]
    const h = l.kind === 'part' ? (l.part?.height ?? 1) : 1
    lo = Math.min(lo, l.y + a * h * l.scale)
    hi = Math.max(hi, l.y + b * h * l.scale)
  }
  const f = Math.min(1, 7 / Math.max(0.01, hi - lo))
  const shift = 0.15 - (lo + hi) / 2
  for (const l of items) {
    l.x = round(l.x * f, 4)
    l.y = round((l.y + shift) * f, 4)
    l.z = round(l.z * f, 3)
    l.scale = round(l.scale * f, 2, 0.12)
  }
  return items
}
function round(x: number, max: number, min = -max) {
  return Number(Math.min(max, Math.max(min, x)).toFixed(3))
}
