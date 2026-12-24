import { Vector3 } from 'three'
import { blooms, findBloom, mixed, type Bloom } from './blooms.ts'
import { ownKey } from './own.ts'

// Pastel colors chosen for flowers, by flower. Written as six hex digits.
// The key "mixed" colors every flower in a bouquet that has no color itself.
export type Dyes = Record<string, string>
type V = Vector3

// The flower that each number of the garden shows.
export const bloomOf: Record<number, string> = {
  0: 'lily', 1: 'rose', 2: 'spider-lily', 3: 'sunflower', 4: 'lavender', 5: 'hydrangea', 6: mixed, 7: 'lotus', 8: 'poppy', 9: 'tulip', 10: 'princess',
  16: 'sego-lily', 17: 'peony', 18: 'daisy', 19: 'iris', 20: 'cherry-blossom', 21: 'dahlia', 22: 'calla',
}
// Links and saved scenes are data from outside.
export function validDyes(raw: unknown): Dyes | undefined {
  const pairs: [string, unknown][] = typeof raw === 'string' ? raw.slice(0, 600).split(',').map((s) => s.split('.') as [string, string]) : raw && typeof raw === 'object' ? Object.entries(raw) : []
  const dyes: Dyes = {}
  for (const id of [...blooms.map((b) => b.id), mixed]) {
    const color = pairs.find(([key]) => key === id)?.[1]
    if (typeof color === 'string' && /^[0-9a-f]{6}$/i.test(color)) dyes[id] = color.toLowerCase()
  }
  // Flowers from the visitor's own gallery.
  for (const [id, color] of pairs) if (ownKey.test(id) && typeof color === 'string' && /^[0-9a-f]{6}$/i.test(color)) dyes[id] = color.toLowerCase()
  return Object.keys(dyes).length ? dyes : undefined
}
export const dyeText = (dyes: Dyes) => Object.entries(dyes).map(([id, color]) => id + '.' + color).join(',')

const byte = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0')
export const colorOf = (hex: string) => new Vector3(...[0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255))
// The wheel. Hue runs around it, strength from the middle outward. All colors
// are equally light to the eye (OKLCH), which is what makes them pastels.
export function pastel(turn: number, strength: number) {
  const a = turn * 2 * Math.PI,
    s = Math.max(0, Math.min(1, strength))
  const l = 0.975 - 0.135 * s,
    x = 0.118 * s * Math.cos(a),
    y = 0.118 * s * Math.sin(a)
  const p = (l + 0.3963377774 * x + 0.2158037573 * y) ** 3,
    q = (l - 0.1055613458 * x - 0.0638541728 * y) ** 3,
    r = (l - 0.0894841775 * x - 1.291485548 * y) ** 3
  const show = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)
  return [4.0767416621 * p - 3.3077115913 * q + 0.2309699292 * r, -1.2684380046 * p + 2.6097574011 * q - 0.3413193965 * r, -0.0041960863 * p - 0.7034186147 * q + 1.707614701 * r].map((v) => byte(show(Math.max(0, v)))).join('')
}
// Where a color sits on the wheel.
export function spotOf(hex: string): [turn: number, strength: number] {
  const c = colorOf(hex)
  let best: [number, number] = [0, 0],
    least = 9
  for (let i = 0; i < 72; i++)
    for (let j = 0; j <= 10; j++) {
      const d = colorOf(pastel(i / 72, j / 10)).distanceTo(c)
      if (d < least) [least, best] = [d, [i / 72, j / 10]]
    }
  return best
}

// Which hues, in degrees, are pollen, a center or bark and keep their own color,
// once they are strong enough. A pale flower takes the whole dye. Others keep
// their white edges lighter.
type Kept = [low: number, high: number, pale: number, strong: number]
const kept: Record<string, Kept> = {
  sunflower: [-8, 27, 0, 0.5],
  poppy: [39, 68, 0, 0.5],
  'spider-lily': [36, 68, 0, 0.5],
  dahlia: [0, 0, 0, 0.5],
  peony: [24, 68, 0.85, 0.5],
  'cherry-blossom': [345, 372, 0.85, 0.32],
  daisy: [24, 68, 1, 0.5],
  calla: [24, 68, 1, 0.5],
  'sego-lily': [24, 68, 1, 0.5],
  princess: [24, 68, 1, 0.5],
  [mixed]: [0, 0, 0.6, 0.5],
}
export const keptIn = (id: string): Kept => kept[id] ?? [24, 68, ownKey.test(id) ? 0.9 : 0, 0.5]

// The same rule twice: for the garden on the graphics card, and for the petals
// of a keepsake while they are built.
export const dyeGLSL = `
uniform vec4 dye,dyeKeep;
vec3 dyed(vec3 t){
  if(dye.w<.5)return t;
  float m=max(t.r,max(t.g,t.b)),d=m-min(t.r,min(t.g,t.b));
  if(m<.001)return t;
  float s=d/m;
  float h=d<.0001?0.:m==t.r?mod((t.g-t.b)/d,6.):m==t.g?(t.b-t.r)/d+2.:(t.r-t.g)/d+4.;
  h*=60.;
  float leaf=smoothstep(66.,76.,h)*smoothstep(184.,172.,h)*smoothstep(.12,.26,s);
  float in_=mod(h-dyeKeep.x+180.,360.)-180.,span=dyeKeep.y-dyeKeep.x;
  float gold=span>0.?smoothstep(-3.,3.,in_)*smoothstep(span+4.,span-4.,in_)*smoothstep(dyeKeep.w-.08,dyeKeep.w+.08,s):0.;
  vec3 body=mix(vec3(1.),dye.rgb,max(smoothstep(0.,.5,s),dyeKeep.z));
  vec3 c=pow(max(body,.001),vec3(1.+.75*(1.-min(m,1.))))*pow(m,.6);
  return mix(c,t,max(leaf,gold));
}`
const step = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// A saved flower may be teal itself, so less counts as a leaf there.
export function dyed(t: V, dye: V, [low, high, pale, strong]: Kept, leafy = 184) {
  const m = Math.max(t.x, t.y, t.z),
    d = m - Math.min(t.x, t.y, t.z)
  if (m < 0.001) return t
  const s = d / m
  const h = 60 * (d < 0.0001 ? 0 : m === t.x ? ((t.y - t.z) / d + 6) % 6 : m === t.y ? (t.z - t.x) / d + 2 : (t.x - t.y) / d + 4)
  const leaf = step(66, 76, h) * step(leafy, leafy - 12, h) * step(0.12, 0.26, s)
  const inside = ((h - low + 900) % 360) - 180,
    span = high - low
  const gold = span > 0 ? step(-3, 3, inside) * step(span + 4, span - 4, inside) * step(strong - 0.08, strong + 0.08, s) : 0
  const full = Math.max(step(0, 0.5, s), pale)
  const deep = 1 + 0.75 * (1 - Math.min(m, 1))
  const one = (x: number) => Math.max(1 + (x - 1) * full, 0.001) ** deep * m ** 0.6
  return new Vector3(one(dye.x), one(dye.y), one(dye.z)).lerp(t, Math.max(leaf, gold))
}

// Paper, ribbon and letters follow the flower, a little stronger than its petals.
export const steep = (hex: string) => {
  const c = colorOf(hex)
  return parseInt([c.x, c.y, c.z].map((x) => byte(x ** 1.9)).join(''), 16)
}
export function tinted(bloom: Bloom, dyes?: Dyes, together = false): Bloom {
  const hex = dyes?.[bloom.id] ?? (together ? dyes?.[mixed] : undefined)
  if (!hex) return bloom
  const color = colorOf(hex),
    keep = keptIn(bloom.id)
  const { skin } = bloom
  if (skin)
    return {
      ...bloom,
      hue: steep(hex),
      skin(most) {
        const own = skin(most)
        const tint = own.tint.slice(),
          c = new Vector3()
        for (let i = 0; i < tint.length; i += 3) dyed(c.fromArray(tint, i), color, keep, 170).toArray(tint, i)
        return { ...own, tint }
      },
    }
  return { ...bloom, hue: steep(hex), head: () => bloom.head().map((p) => ({ ...p, tone: (u: number, v: number) => dyed(p.tone(u, v), color, keep) })) }
}
export const dyedBloom = (id: string, dyes?: Dyes) => {
  const b = findBloom(id)
  return b && tinted(b, dyes)
}
