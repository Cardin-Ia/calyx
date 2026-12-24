import { deflateSync, inflateSync, strToU8, strFromU8 } from 'fflate'
import { validateShape } from './design.ts'
import { bloomOf } from './dye.ts'
import { validatePart, clean, type PartSpec } from './part.ts'
import type { Scene } from './gallery'

export const arrangementId = 13
export const limit = 32
// Older links used at most 144. Larger sizes fill the card and are shrunk only to fit.
export const maxFontSize = 300
export const styles = {
  flower: [] as string[],
  photo: [] as string[],
  vase: ['Porcelain', 'Fluted glass', 'Amphora'],
  holder: ['Gilded lace', 'Victorian silver', 'Pleated paper', 'Brown kraft paper', 'Clear cellophane'],
  ribbon: ['Satin bow', 'Velvet tails', 'Double bow'],
  card: ['Botanical', 'Gilt frame', 'Hearts', 'Constellation', 'Plain'],
  charm: ['Heart', 'Star', 'Pearl strand'],
  part: ['Object'],
}
export const typeNames = {
  flower: 'Flower',
  photo: 'Gallery image',
  vase: 'Vase',
  holder: 'Tussy-mussy',
  ribbon: 'Ribbon',
  card: 'Card',
  charm: 'Charm',
  part: 'Object',
}
export const fonts = ['Cormorant Garamond', 'Dancing Script', 'Great Vibes', 'Manrope Variable', 'monospace']
export type Kind = keyof typeof styles
export type Layer = {
  kind: Kind
  style: number
  x: number
  y: number
  z: number
  angle: number
  scale: number
  color: string
  prompt?: string
  shape?: number[]
  order?: number
  pitch?: number
  yaw?: number
  hue?: number
  dye?: string
  depth?: number
  photo?: Pick<Scene, 'photo' | 'made' | 'cut' | 'mask' | 'method' | 'depthMap'>
  text?: string
  ink?: string
  font?: number
  fontSize?: number
  accent?: string
  // Stable recipe identity for conversational edits. Optional for older items.
  id?: string
  name?: string
  parent?: string
  part?: PartSpec
}
export function layer(kind: Kind, style = 0): Layer {
  const result: Layer = { kind, style, x: 0, y: 0, z: 0, angle: 0, scale: 1, color: '#ffe2c2' }
  switch (kind) {
    case 'flower':
    case 'photo':
      return { ...result, y: 0.78, scale: 0.71 }
    case 'vase':
      return { ...result, y: -2.38, color: ['#418d89', '#9ebcea', '#ecaaa0'][style] }
    case 'holder':
      return { ...result, y: -2.25, color: ['#e6b96e', '#b0b7ce', '#edb9cb', '#c9935d', '#d9f4ff'][style] }
    case 'ribbon':
      return { ...result, y: -1.53, z: 1.25, color: '#b43257' }
    case 'card':
      return {
        ...result,
        x: 1.26,
        y: -1.95,
        z: 1.85,
        angle: -9,
        color: '#fff0d7',
        ink: '#53243c',
        accent: '#b26968',
        text: 'With love',
        font: 1,
        fontSize: 82,
      }
    case 'charm':
      return { ...result, y: -1.96, z: 1.65, color: '#ffd388' }
    case 'part':
      return { ...result, color: '#d9c7a4', part: { shape: 'stone', material: 'matte' } }
  }
}
export function initialBouquet(): Layer[] {
  return [
    { ...layer('flower', 5), x: -1.13, y: 1.24, z: -0.47, angle: 26, scale: 0.63 },
    { ...layer('flower', 9), x: 1.14, y: 1.43, z: -0.43, angle: -22, scale: 0.66 },
    { ...layer('flower', 1), y: 0.43, scale: 0.65 },
    layer('vase'),
    layer('ribbon'),
  ]
}
export function fromGallery(s: Scene): Layer[] {
  if (s.layers) return structuredClone(s.layers)
  const picture = !!(s.photo || s.made)
  const item = layer(picture ? 'photo' : 'flower', picture ? 0 : s.specimen === 11 ? 10 : s.specimen)
  if (s.made) {
    item.photo = { made: s.made, cut: false }
    item.name = s.title.slice(0, 32)
  }
  if (s.photo) item.photo = { photo: s.photo, depthMap: s.depthMap, mask: s.mask, method: s.method, cut: s.cut }
  item.prompt = s.prompt
  item.shape = s.shape
  item.pitch = s.rotation[0]
  item.yaw = s.rotation[1]
  item.hue = Number(s.settings.hue) || 0
  const dye = !s.prompt && !picture && s.dyes?.[bloomOf[item.style]]
  if (dye) item.dye = dye
  item.depth = Number(s.settings.depth) / 100 || 1
  return [item]
}
// Send only display data. A gallery object may contain an original photo,
// a name and a brush mask. Never serialize these into a public link.
export function encodeLayers(items: Layer[]) {
  if (items.some((l) => l.kind === 'photo' || l.photo)) throw Error('Photo in arrangement')
  const raw = items.map((l) => [
    l.kind,
    l.style,
    l.x,
    l.y,
    l.z,
    l.angle,
    l.scale,
    l.color,
    l.prompt,
    l.shape,
    l.pitch,
    l.yaw,
    l.hue,
    l.depth,
    l.text,
    l.ink,
    l.accent,
    l.font,
    l.fontSize,
    l.order,
    l.id,
    l.name,
    l.part,
    l.parent,
    ...(l.dye ? [l.dye] : []),
  ])
  return btoa(String.fromCharCode(...deflateSync(strToU8(JSON.stringify(raw)))))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}
function number(x: unknown, min: number, max: number, def = 0) {
  return typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : def
}
function hex(x: unknown, def: string) {
  return typeof x === 'string' && /^#[a-f0-9]{6}$/i.test(x) ? x : def
}
export function decodeLayers(encoded: string): Layer[] | undefined {
  try {
    if (!encoded || encoded.length > 48000) return
    const data = Uint8Array.from(atob(encoded.replaceAll('-', '+').replaceAll('_', '/')), (c) =>
      c.charCodeAt(0),
    )
    const bytes = inflateSync(data, { out: new Uint8Array(131072) })
    if (bytes.length >= 131072) return
    const raw = JSON.parse(strFromU8(bytes))
    if (!Array.isArray(raw) || !raw.length || raw.length > limit) return
    return raw.map((row) => {
      const [
        kind,
        style,
        x,
        y,
        z,
        angle,
        scale,
        color,
        prompt,
        shape,
        pitch,
        yaw,
        hue,
        depth,
        text,
        ink,
        accent,
        font,
        fontSize,
        order,
        id,
        name,
        part,
        parent,
        dye,
      ] = row
      if (
        typeof kind !== 'string' ||
        kind === 'photo' ||
        !Object.hasOwn(styles, kind) ||
        !Number.isInteger(style) ||
        style < 0
      )
        throw Error()
      if (
        kind === 'flower'
          ? style > 10 && !(style >= 16 && style <= 22) && (style !== 12 || typeof prompt !== 'string' || !prompt.trim())
          : style >= styles[kind as Kind].length
      )
        throw Error()
      const l = layer(kind as Kind, style)
      if (order) l.order = Math.trunc(number(order, -limit, limit))
      if (pitch) l.pitch = number(pitch, -2, 2)
      l.x = number(x, -4, 4)
      l.y = number(y, -4, 4)
      l.z = number(z, -3, 3)
      l.angle = number(angle, -180, 180)
      l.scale = number(scale, 0.12, 2, 1)
      l.color = hex(color, l.color)
      if (kind === 'flower') {
        if (style === 12) {
          l.prompt = prompt.slice(0, 200)
          l.shape = validateShape(shape)
        }
        l.pitch = number(pitch, -2, 2)
        l.yaw = number(yaw, -1e5, 1e5)
        l.hue = number(hue, -180, 180)
        l.depth = number(depth, 0.1, 2.2, 1)
        if (style !== 12 && typeof dye === 'string' && /^[0-9a-f]{6}$/.test(dye)) l.dye = dye
      }
      if (typeof id === 'string' && /^[a-z][a-z0-9-]{0,27}$/.test(id)) l.id = id
      const label = clean(name, 32)
      if (label) l.name = label
      if (typeof parent === 'string' && /^[a-z][a-z0-9-]{0,23}$/.test(parent)) l.parent = parent
      if (kind === 'part') {
        const spec = validatePart(part)
        if (!spec) throw Error()
        l.part = spec
      }
      if (kind === 'card') {
        l.text = typeof text === 'string' ? text.slice(0, 300) : ''
        l.ink = hex(ink, l.ink!)
        l.accent = hex(accent, l.accent!)
        l.font = Math.floor(number(font, 0, fonts.length - 1))
        l.fontSize = number(fontSize, 24, maxFontSize, 76)
      }
      return l
    })
  } catch {
    return
  }
}

// Collapse gaps to keep stacking bounded even after repeated edits.
export function stack(items: Layer[], index: number, front: boolean) {
  const rest = items.filter((_, i) => i !== index)
  const levels = [...new Set([0, ...rest.map((l) => l.order ?? 0)])].sort((a, b) => a - b)
  const mid = levels.indexOf(0)
  for (const l of rest) if (l.order) l.order = levels.indexOf(l.order) - mid
  items[index].order = front ? levels.length - mid : -mid - 1
}
