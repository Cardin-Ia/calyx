// Flowers described as curved surfaces rather than loose dots. Every petal knows
// its closed and its open shape, so one description serves the wrapped bouquet
// (solid petals) and the love letter (rows of typed letters that bloom).
import { Matrix4, Quaternion, Vector3 } from 'three'
import { rgb, sat, smooth, tau, PI, type V } from './particles.ts'

type Pair = [bud: number, bloom: number]
type Tone = (u: number, v: number) => V
export type Patch = {
  // u runs across and v from base to tip, both 0 to 1.
  at(u: number, v: number, open: 0 | 1): V
  tone: Tone
  // Mesh cells across and along.
  grid: [number, number]
  // Where it stands in the opening sequence, 0 first.
  order: number
}
// A ready-made surface, one unit tall and standing at the origin.
export type Skin = { position: Float32Array; normal: Float32Array; tint: Float32Array; index: Uint32Array }
export type Leaf = 'rose' | 'oval' | 'strap' | 'fine' | 'none'
export type Bloom = {
  id: string
  name: string
  // The color the whole keepsake is steeped in, and the green of the stem.
  hue: number
  stem: number
  leaf: Leaf
  // Head radius in the letter, and how the bouquet is filled.
  size: number
  heads: number
  scale: number
  // How far the face turns to the viewer, 0 looks straight up.
  tilt: number
  head(): Patch[]
  // Flowers from the visitor's gallery have a surface instead of petals.
  skin?(most: number): Skin
}

const c = (hex: number) => rgb(hex)
const mix = (a: V, b: V, t: number) => a.clone().lerp(b, sat(t))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const deg = PI / 180
const golden = 2.39996
// Repeatable variation, so a flower never changes between visits.
const chance = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return x - Math.floor(x)
}

const outline = {
  round: (v: number) => Math.pow(v, 0.52) * Math.sqrt(Math.max(0, 1 - v ** 7)),
  soft: (v: number) => 1.08 * Math.pow(v, 0.55) * Math.sqrt(Math.max(0, 1 - v ** 2.8)),
  oval: (v: number) => Math.pow(Math.max(0, Math.sin(PI * Math.pow(v, 0.82))), 0.72),
  point: (v: number) => 1.72 * Math.pow(v, 0.62) * Math.pow(1 - v, 0.6),
  strap: (v: number) => Math.min(1, 0.42 + v * 1.5) * Math.sqrt(Math.max(0, 1 - v ** 9)),
  heart: (v: number) => Math.pow(v, 0.7) * Math.sqrt(Math.max(0, 1 - v ** 9)),
}
type PetalShape = {
  yaw: number
  // Attachment: distance from the axis and height.
  r?: number | Pair
  y?: number | Pair
  length: number | Pair
  width: number | Pair
  // Angle above the horizon in degrees, and how it changes toward the tip.
  lift: number | Pair
  curl?: number | Pair
  // Extra bend in the last part of the petal.
  flick?: number | Pair
  cup?: number | Pair
  // How much the cup opens out again toward the tip.
  lip?: number
  shape?: keyof typeof outline
  ruffle?: number
  waves?: number
  notch?: number
  twist?: number
  tone: Tone
  grid?: [number, number]
  order?: number
}
const pick = (x: number | Pair | undefined, open: number, none = 0) =>
  x === undefined ? none : typeof x === 'number' ? x : x[open]
export function petal(p: PetalShape): Patch {
  const steps = 44
  const spine = ([0, 1] as const).map((open) => {
    const rows: [number, number, number][] = []
    let r = pick(p.r, open),
      y = pick(p.y, open)
    const length = pick(p.length, open)
    const slope = (v: number) => (pick(p.lift, open) + pick(p.curl, open) * v + pick(p.flick, open) * v ** 4) * deg
    for (let i = 0; i <= steps; i++) {
      const v = i / steps
      rows.push([r, y, slope(v)])
      const a = slope(v + 0.5 / steps)
      r += (Math.cos(a) * length) / steps
      y += (Math.sin(a) * length) / steps
    }
    return rows
  })
  const width = outline[p.shape ?? 'oval']
  const sinYaw = Math.sin(p.yaw),
    cosYaw = Math.cos(p.yaw)
  const phase = chance(p.yaw * 3.7) * tau
  return {
    tone: p.tone,
    grid: p.grid ?? [6, 8],
    order: p.order ?? 0,
    at(u, v, open) {
      const x = u * 2 - 1
      // A notch pulls the middle of the tip back, as on a cherry petal.
      const along = v * (1 - (p.notch ?? 0) * v ** 5 * Math.exp(-x * x * 14))
      const k = Math.min(steps - 1e-6, along * steps),
        i = Math.floor(k),
        f = k - i
      const a = spine[open][i],
        b = spine[open][i + 1]
      const angle = (pick(p.lift, open) + pick(p.curl, open) * along + pick(p.flick, open) * along ** 4) * deg
      const w = pick(p.width, open) * width(v)
      const cup = pick(p.cup, open) * (1 - (open ? (p.lip ?? 0) : 0) * smooth(0.35, 0.95, v))
      const bend = cup * x
      const side = Math.abs(cup) < 0.01 ? w * x : (w * Math.sin(bend)) / cup
      let rise = Math.abs(cup) < 0.01 ? 0 : (w * (1 - Math.cos(bend))) / cup
      const loose = open ? 1 : 0.3
      rise += (p.ruffle ?? 0) * loose * Math.sin((p.waves ?? 5) * x + phase + v * 2) * v * v * ((1.1 * x * x) / (x * x + 0.1)) * ((1.2 * width(v)) / (width(v) + 0.2))
      rise += (p.twist ?? 0) * loose * side * v
      // A cubic through the spine, so a large petal shows no facets.
      const step = pick(p.length, open) / steps
      const bent = (k: 0 | 1, slope: (x: number) => number) =>
        lerp(a[k], b[k], f * f * (3 - 2 * f)) + step * f * (1 - f) * ((1 - f) * slope(a[2]) - f * slope(b[2]))
      const r = bent(0, Math.cos) - Math.sin(angle) * rise
      const y = bent(1, Math.sin) + Math.cos(angle) * rise
      return new Vector3(r * cosYaw - side * sinYaw, y, r * sinYaw + side * cosYaw)
    },
  }
}
// A small rounded piece: florets, anthers, seeds and buds.
function bead(at: V | [V, V], radius: number, color: V, order = 0, long = 1, axis = new Vector3(0, 1, 0), grid: [number, number] = [5, 3]): Patch {
  const [closed, open] = Array.isArray(at) ? at : [at, at]
  const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis.clone().normalize())
  const light = mix(color, new Vector3(1, 1, 1), 0.2)
  return {
    grid,
    order,
    tone: (_, v) => mix(color.clone().multiplyScalar(0.62), light, v),
    at(u, v, o) {
      const s = Math.sin(v * PI) * radius
      return new Vector3(Math.cos(u * tau) * s, -Math.cos(v * PI) * radius * long, Math.sin(u * tau) * s)
        .applyQuaternion(turn)
        .add(o ? open : closed)
    },
  }
}
// A filament that arches from one point to another.
function thread(from: V, to: [V, V], bow: V, radius: number, tone: Tone, order = 0.6, along = 7): Patch {
  const across = new Vector3().subVectors(to[1], from).cross(new Vector3(0.31, 0.2, 0.93)).normalize()
  const other = new Vector3().subVectors(to[1], from).cross(across).normalize()
  return {
    grid: [3, along],
    order,
    tone,
    at(u, v, open) {
      const p = from.clone().lerp(to[open], v)
      p.addScaledVector(bow, 4 * v * (1 - v) * (open ? 1 : 0.25))
      return p.addScaledVector(across, Math.cos(u * tau) * radius).addScaledVector(other, Math.sin(u * tau) * radius)
    },
  }
}
function placed(patches: Patch[], where: [Matrix4, Matrix4], order = 0, span = 1): Patch[] {
  return patches.map((p) => ({
    ...p,
    order: order + p.order * span,
    at: (u, v, open) => p.at(u, v, open).applyMatrix4(where[open]),
  }))
}
// Point a small flower along a direction.
function facing(position: V, direction: V, size: number, spin = 0) {
  const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize())
  q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), spin))
  return new Matrix4().compose(position, q, new Vector3(size, size, size))
}
// Dark at the throat, full color through the blade, light on the lip.
const graded =
  (deep: number, body: number, tip: number, start = 0.12, lip = 0.8): Tone =>
  (_, v) =>
    v < 0.6
      ? mix(c(deep), c(body), smooth(start * 0.2, 0.6, v))
      : mix(c(body), c(tip), smooth(lip - 0.2, 1, v))
const ring = (n: number, make: (i: number, yaw: number) => Patch, offset = 0) =>
  Array.from({ length: n }, (_, i) => make(i, offset + (i * tau) / n))

const rose = () => {
  const n = 36
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1),
      j = chance(i)
    const deep = mix(c(0x3a0312), c(0x6d0a24), t),
      body = mix(c(0x8c0f2e), c(0xc41740), t),
      lip = mix(c(0xc92348), c(0xff4c74), t)
    return petal({
      yaw: i * golden,
      r: [0.015 + 0.13 * t, 0.02 + 0.17 * t],
      y: [0.02, lerp(0.16, -0.04, t)],
      length: [0.72 + 0.16 * t, lerp(0.42, 1.02, t ** 0.8) * (0.95 + 0.1 * j)],
      width: [0.22 + 0.24 * t, lerp(0.18, 0.6, t ** 0.75)],
      lift: [88 - 5 * t, lerp(88, 26, t ** 1.15) + 5 * j],
      curl: [lerp(24, 10, t), lerp(30, -14, t)],
      flick: [-6 * t, lerp(-8, -66, t)],
      cup: [1.75, lerp(1.75, 0.62, t)],
      shape: 'round',
      ruffle: 0.05 * t,
      waves: 4,
      order: 1 - t,
      grid: [7, 8],
      tone: (u, v) => {
        const base = v < 0.55 ? mix(deep, body, v / 0.55) : mix(body, lip, (v - 0.55) / 0.45)
        // Bright rims over dark hollows separate the many layers.
        const rim = Math.max(smooth(0.84, 0.97, v), smooth(0.84, 0.98, Math.abs(u * 2 - 1)) * smooth(0.3, 0.8, v))
        return base.multiplyScalar(0.42 + 0.44 * smooth(0.15, 0.85, v) + 0.42 * rim)
      },
    })
  })
}
const lily = () => {
  const petals = ring(6, (i, yaw) => {
    const wide = i % 2 === 0
    return petal({
      yaw: yaw + 0.26,
      r: 0.05,
      y: wide ? 0.02 : 0,
      length: [1.02, 1.28],
      width: [0.16, wide ? 0.36 : 0.26],
      lift: [87, wide ? 44 : 38],
      curl: [4, -52],
      flick: [-4, -58],
      cup: [2.1, 0.5],
      shape: 'point',
      ruffle: 0.045,
      waves: 6,
      order: wide ? 0.4 : 0,
      grid: [8, 12],
      tone: (u, v) => {
        const x = Math.abs(u * 2 - 1)
        const blade = mix(c(0x8d1240), c(0xe63a77), smooth(0, 0.35, v))
        const edge = mix(blade, c(0xffe3ee), smooth(0.55, 1, x) * smooth(0.05, 0.4, v))
        // The dark freckles of a stargazer, near the throat.
        const freckle = Math.sin(u * 41 + v * 9) * Math.sin(v * 47 + u * 13) > 0.62 && v > 0.1 && v < 0.55 && x < 0.6
        return freckle ? c(0x5c0a2b) : mix(edge, c(0x9a1546), Math.exp(-x * x * 90) * 0.55)
      },
    })
  })
  const stamens = Array.from({ length: 6 }, (_, i) => {
    const a = (i * tau) / 6,
      tip = new Vector3(Math.cos(a) * 0.36, 0.86, Math.sin(a) * 0.36)
    const shut = new Vector3(Math.cos(a) * 0.05, 0.62, Math.sin(a) * 0.05)
    return [
      thread(new Vector3(0, 0.08, 0), [shut, tip], new Vector3(Math.cos(a) * -0.05, 0, Math.sin(a) * -0.05), 0.014, () => c(0xd8e8a0)),
      bead([shut, tip], 0.036, c(0xc4581a), 0.8, 2.4, new Vector3(-Math.sin(a), 0.2, Math.cos(a))),
    ]
  }).flat()
  const pistil = thread(new Vector3(0, 0.06, 0), [new Vector3(0, 0.7, 0), new Vector3(0.05, 1, 0.04)], new Vector3(0, 0, 0), 0.022, (_, v) => mix(c(0x9fc070), c(0xf7b3ca), v))
  return [...petals, ...stamens, pistil]
}
const spider = () => {
  const one = (seed: number) => [
    ...ring(6, (i, yaw) =>
      petal({
        yaw: yaw + seed,
        r: 0.02,
        length: [0.62, 0.96],
        width: [0.05, 0.085],
        lift: [87, 58],
        curl: [2, -150],
        flick: [0, -70],
        cup: [1.6, 0.7],
        shape: 'strap',
        ruffle: 0.03,
        waves: 5,
        twist: 0.25 * Math.sin(i * 2.1),
        order: 0.3,
        grid: [2, 12],
        tone: graded(0x7a0a10, 0xe8261d, 0xff7a4a),
      }),
    ),
    ...ring(4, (i, yaw) => {
      const a = yaw + seed * 2 + 0.4
      const tip = new Vector3(Math.cos(a) * 0.62, 1.12 + 0.1 * chance(i + seed), Math.sin(a) * 0.62)
      return thread(new Vector3(0, 0.05, 0), [new Vector3(0, 0.66, 0), tip], new Vector3(Math.cos(a) * 0.24, -0.22, Math.sin(a) * 0.24), 0.011, (_, v) => mix(c(0xd2221c), c(0xff9d6e), v), 0.7, 9)
    }),
    ...ring(4, (i, yaw) => {
      const a = yaw + seed * 2 + 0.4
      const tip = new Vector3(Math.cos(a) * 0.62, 1.12 + 0.1 * chance(i + seed), Math.sin(a) * 0.62)
      return bead([new Vector3(0, 0.66, 0), tip], 0.026, c(0xffc23c), 0.85, 1.6)
    }),
  ]
  return Array.from({ length: 8 }, (_, i) => {
    const a = i * golden,
      up = i === 7 ? 1.2 : 0.36 + 0.3 * chance(i)
    const dir = new Vector3(Math.cos(a), up, Math.sin(a)).normalize()
    return placed(one(i * 1.3), [
      facing(dir.clone().multiplyScalar(0.05), new Vector3(dir.x * 0.35, 1, dir.z * 0.35), 0.86),
      facing(dir.clone().multiplyScalar(0.16), dir, 0.92),
    ])
  }).flat()
}
// Seeds on a dome, wound the way a flower winds them.
function disc(n: number, radius: number, height: number, size: number, tone: (t: number) => V) {
  const dome: Patch = {
    grid: [14, 4],
    order: 0.05,
    tone: () => tone(0.4).multiplyScalar(0.35),
    at(u, v) {
      const r = radius * (1 - v)
      return new Vector3(Math.cos(u * tau) * r, height * (1 - (1 - v) ** 2) - 0.02, Math.sin(u * tau) * r)
    },
  }
  return [
    dome,
    ...Array.from({ length: n }, (_, i) => {
      const t = Math.sqrt((i + 0.5) / n),
        a = i * golden,
        r = radius * t
      return bead(new Vector3(Math.cos(a) * r, height * (1 - t * t), Math.sin(a) * r), size, tone(t), 0.1 + 0.2 * t, 1.25, undefined, [4, 2])
    }),
  ]
}
const sunflower = () => [
  ...[0, 1].flatMap((layer) =>
    ring(
      20,
      (i, yaw) =>
        petal({
          yaw: yaw + 0.05 * (chance(i + layer * 40) - 0.5),
          r: [0.34, 0.46],
          y: -0.03 * layer,
          length: [0.5, 0.78 + 0.1 * chance(i * 3 + layer)],
          width: [0.09, 0.13],
          lift: [118, layer ? 6 : 20],
          curl: [26, -10],
          flick: [0, 14 - 40 * chance(i + 9)],
          cup: [0.9, 0.55],
          shape: 'point',
          order: layer ? 0 : 0.4,
          grid: [4, 8],
          tone: (u, v) => mix(graded(0xa84c08, 0xf6ae14, 0xffdc55)(u, v), c(0xb86608), Math.exp(-((u * 2 - 1) ** 2) * 60) * 0.4),
        }),
      layer * 0.157,
    ),
  ),
  ...disc(150, 0.48, 0.13, 0.034, (t) => (t < 0.45 ? mix(c(0x4a2408), c(0x7a3d10), t * 2) : mix(c(0x7a3d10), c(0xe08a1c), (t - 0.45) * 1.8))),
]
const lavender = () => {
  const out: Patch[] = []
  const rows = 19
  for (let k = 0; k < rows; k++) {
    const t = k / (rows - 1)
    // Whorls stacked like beads, with the gap growers call the collar.
    const y = t * 1.78 + (k === 0 ? -0.09 : 0),
      radius = 0.098 * Math.sin(PI * (0.24 + 0.66 * t)) ** 0.8 + 0.012
    const n = k === rows - 1 ? 3 : 6
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n + k * 0.52
      const dir = new Vector3(Math.cos(a), 0.3, Math.sin(a))
      const at = new Vector3(Math.cos(a) * radius, y + 0.012 * chance(k * 9 + i), Math.sin(a) * radius)
      const color = mix(c(0x3a1fc4), c(0x6f55ff), chance(k * 7 + i * 3) * 0.6 + t * 0.3)
      out.push(bead([at.clone().multiply(new Vector3(0.55, 0.92, 0.55)), at], 0.052 - 0.012 * t, color, t, 1.2, dir))
    }
  }
  out.push({
    grid: [4, 8],
    order: 0,
    tone: () => c(0x1c1650),
    at: (u, v) => new Vector3(Math.cos(u * tau) * 0.055, v * 1.7 - 0.1, Math.sin(u * tau) * 0.055),
  })
  return out
}
const hydrangea = () => {
  const floret = (tint: V, pale: V) => [
    ...ring(4, (_, yaw) =>
      petal({
        yaw,
        r: 0.015,
        length: [0.1, 0.2],
        width: [0.04, 0.115],
        lift: [70, 12],
        curl: [0, -14],
        cup: [1.2, 0.35],
        shape: 'round',
        grid: [3, 3],
        tone: (_, v) => mix(tint, pale, v * 0.8),
      }),
    ),
    bead(new Vector3(0, 0.025, 0), 0.026, c(0xe8f0ff), 0.5, 1, undefined, [4, 2]),
  ]
  const n = 74
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - 1.72 * ((i + 0.5) / n),
      a = i * golden,
      r = Math.sqrt(1 - y * y)
    const dir = new Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
    const blend = chance(i)
    return placed(
      floret(mix(c(0x2f52c4), c(0x7a4fd0), blend), mix(c(0x8fb4ff), c(0xd0a4ff), blend)),
      [facing(dir.clone().multiplyScalar(0.42).add(new Vector3(0, 0.45, 0)), dir, 0.7, i), facing(dir.clone().multiplyScalar(0.84).add(new Vector3(0, 0.62, 0)), dir, 1.12, i)],
      (1 - y) / 2.4,
      0.2,
    )
  }).flat()
}
const lotus = () => [
  ...[
    [6, 88, 0.62, 0.17],
    [8, 70, 0.84, 0.22],
    [9, 47, 1, 0.24],
    [10, 22, 1.08, 0.25],
  ].flatMap(([n, lift, length, width], layer) =>
    ring(
      n,
      (i, yaw) =>
        petal({
          yaw,
          r: [0.05 + 0.02 * layer, 0.1 + 0.035 * layer],
          y: 0.06 - 0.03 * layer,
          length: [0.86, length * (0.96 + 0.08 * chance(i + layer * 11))],
          width: [0.17, width],
          lift: [87, lift],
          curl: [6, 18],
          flick: [0, -10],
          cup: [1.5, 0.95],
          shape: 'point',
          order: 1 - layer / 3,
          grid: [6, 8],
          tone: (u, v) => mix(graded(0x1c4d9e, 0x7cc0ff, 0xf2fbff, 0.1, 0.7)(u, v), c(0xffffff), 0.3 * smooth(0.6, 1, Math.abs(u * 2 - 1))),
        }),
      layer * 0.37,
    ),
  ),
  ...Array.from({ length: 30 }, (_, i) => {
    const a = i * golden,
      r = 0.05 + 0.17 * Math.sqrt(i / 30)
    return thread(new Vector3(Math.cos(a) * 0.05, 0.03, Math.sin(a) * 0.05), [new Vector3(Math.cos(a) * r * 0.4, 0.26, Math.sin(a) * r * 0.4), new Vector3(Math.cos(a) * r, 0.36 - 0.3 * r, Math.sin(a) * r)], new Vector3(), 0.013, (_, v) => mix(c(0xd08a18), c(0xffe678), v), 0.9, 3)
  }),
]
const poppy = () => [
  ...[0, 1].flatMap((layer) =>
    ring(
      layer ? 4 : 3,
      (i, yaw) =>
        petal({
          yaw,
          r: 0.05,
          y: layer * -0.02,
          length: [0.78, layer ? 1.05 : 0.9],
          width: [0.36, layer ? 0.78 : 0.62],
          lift: [86, layer ? 24 : 42],
          curl: [8, 4],
          flick: [0, -20],
          cup: [1.7, 0.75],
          shape: 'round',
          ruffle: 0.075,
          waves: 11,
          order: layer ? 0 : 0.35,
          grid: [14, 9],
          tone: (u, v) => {
            // Creases like crushed silk.
            const crease = 0.86 + 0.14 * Math.sin(u * 46 + Math.sin(v * 9 + i) * 2)
            return graded(0x6e1204, 0xf0481a, 0xffa35c)(u, v).multiplyScalar(crease)
          },
        }),
      layer * 0.8,
    ),
  ),
  bead(new Vector3(0, 0.16, 0), 0.13, c(0xb5c46a), 0.1, 1.1, undefined, [9, 5]),
  ...Array.from({ length: 46 }, (_, i) => {
    const a = i * golden,
      r = 0.2 + 0.12 * chance(i)
    const tip = new Vector3(Math.cos(a) * r, 0.24 + 0.1 * chance(i * 5), Math.sin(a) * r)
    return [
      thread(new Vector3(Math.cos(a) * 0.06, 0.04, Math.sin(a) * 0.06), [new Vector3(Math.cos(a) * 0.1, 0.3, Math.sin(a) * 0.1), tip], new Vector3(), 0.007, () => c(0xf4d36a), 0.8, 2),
      bead([new Vector3(Math.cos(a) * 0.1, 0.3, Math.sin(a) * 0.1), tip], 0.025, c(0xffcf38), 0.85, 1.2, undefined, [4, 2]),
    ]
  }).flat(),
]
const tulip = () =>
  ring(6, (i, yaw) => {
    const outer = i % 2 === 0
    return petal({
      yaw,
      r: [0.05, outer ? 0.12 : 0.09],
      length: [1.02, outer ? 1.2 : 1.16],
      width: [0.3, 0.42],
      lift: [68, outer ? 50 : 56],
      curl: [44, outer ? 52 : 48],
      flick: [6, outer ? -34 : -14],
      cup: [1.55, 1.12],
      shape: 'oval',
      ruffle: 0.02,
      order: outer ? 0 : 0.4,
      grid: [9, 11],
      tone: (u, v) => {
        const x = Math.abs(u * 2 - 1)
        const silk = 0.9 + 0.1 * Math.sin(u * 38)
        return mix(graded(0x4c1570, 0xa347dd, 0xe2a8ff)(u, v), c(0xffeefc), smooth(0.72, 1, x) * smooth(0.3, 0.9, v) * 0.85).multiplyScalar(silk)
      },
    })
  })
const princess = () => [
  ...ring(5, (i, yaw) =>
    petal({
      yaw: yaw + 0.31,
      r: 0.05,
      y: 0.02 * (i % 2),
      length: [0.98, 1.2],
      width: [0.2, 0.4],
      lift: [87, 40],
      curl: [4, -18],
      flick: [0, -26],
      cup: [1.9, 0.62],
      shape: 'point',
      ruffle: 0.03,
      order: 0.2 * (i % 2),
      grid: [9, 11],
      tone: (u, v) => {
        const x = Math.abs(u * 2 - 1)
        // Sky blue pours out of the throat and leaves a white border.
        const pool = (1 - smooth(0.18, 0.74, v)) * (1 - 0.72 * smooth(0.35, 1, x))
        const vein = Math.exp(-x * x * 50) * (1 - smooth(0.5, 0.95, v)) * 0.5
        return mix(c(0xf6fbff), mix(c(0x37a8f4), c(0x0e55b8), 1 - smooth(0, 0.3, v)), Math.max(pool, vein))
      },
    }),
  ),
  ...ring(5, (i, yaw) => {
    const tip = new Vector3(Math.cos(yaw) * 0.24, 0.62 + 0.08 * chance(i), Math.sin(yaw) * 0.24),
      shut = new Vector3(Math.cos(yaw) * 0.04, 0.5, Math.sin(yaw) * 0.04)
    return thread(new Vector3(0, 0.05, 0), [shut, tip], new Vector3(), 0.012, (_, v) => mix(c(0x5ad0d8), c(0xffe9a0), v))
  }),
  ...ring(5, (i, yaw) => {
    const tip = new Vector3(Math.cos(yaw) * 0.24, 0.62 + 0.08 * chance(i), Math.sin(yaw) * 0.24),
      shut = new Vector3(Math.cos(yaw) * 0.04, 0.5, Math.sin(yaw) * 0.04)
    return bead([shut, tip], 0.042, c(0xffc23e), 0.85, 1.5)
  }),
]
const peony = () => {
  const n = 58
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1),
      j = chance(i * 3)
    return petal({
      yaw: i * golden + j * 0.3,
      r: [0.02 + 0.1 * t, 0.03 + 0.22 * t],
      y: [0, lerp(0.14, -0.03, t)],
      length: [0.66 + 0.1 * t, lerp(0.5, 1, t ** 1.2) * (0.9 + 0.2 * j)],
      width: [0.26, lerp(0.2, 0.52, t)],
      lift: [87, lerp(92, 24, t ** 1.4) - 8 * j],
      curl: [22, lerp(26, 34, t)],
      flick: [0, lerp(-40, -34, t)],
      cup: [1.8, lerp(1.1, 0.9, t)],
      lip: 0.9,
      shape: 'soft',
      ruffle: 0.06,
      waves: 8 + 5 * j,
      order: 1 - t,
      grid: [8, 6],
      tone: graded(0xa82c5a, 0xff8fb4, 0xffd6e4, 0.1, 0.8),
    })
  })
}
const daisy = () => [
  ...[0, 1].flatMap((layer) =>
    ring(
      14,
      (i, yaw) =>
        petal({
          yaw: yaw + 0.06 * (chance(i + layer * 20) - 0.5),
          r: [0.16, 0.24],
          y: -0.02 * layer,
          length: [0.5, 0.76 + 0.06 * chance(i + 4)],
          width: [0.07, 0.115],
          lift: [104, layer ? 4 : 13],
          curl: [14, -8],
          flick: [0, -10],
          cup: [1, 0.5],
          shape: 'strap',
          order: layer ? 0 : 0.3,
          grid: [4, 6],
          tone: (u, v) => mix(c(0x9fa6d8), c(0xffffff), smooth(0, 0.45, v)).multiplyScalar(0.93 + 0.07 * Math.cos(u * 19)),
        }),
      layer * 0.224,
    ),
  ),
  ...disc(80, 0.27, 0.13, 0.03, (t) => mix(c(0xe58a10), c(0xffd84a), t)),
]
const iris = () => [
  ...ring(3, (_, yaw) =>
    petal({
      yaw: yaw + PI / 2,
      r: 0.04,
      length: [0.9, 1.3],
      width: [0.16, 0.44],
      lift: [87, 46],
      curl: [0, -104],
      flick: [0, -26],
      cup: [1.9, -0.42],
      shape: 'round',
      ruffle: 0.07,
      waves: 9,
      order: 0,
      grid: [11, 12],
      tone: (u, v) => {
        const x = Math.abs(u * 2 - 1)
        const blade = mix(c(0x2a1c8c), c(0x6a5cf0), smooth(0.1, 0.8, v))
        // The golden beard, then dark veins fanning from it.
        const beard = Math.exp(-x * x * 40) * (1 - smooth(0.32, 0.52, v))
        const veins = 0.86 + 0.14 * Math.sin(x * 34 + v * 3)
        return mix(mix(blade, c(0xc3bcff), smooth(0.86, 1, Math.max(x, v)) * 0.7).multiplyScalar(veins), c(0xffc02e), beard)
      },
    }),
  ),
  ...ring(3, (_, yaw) =>
    petal({
      yaw: yaw + PI / 2 + PI / 3,
      r: 0.05,
      y: 0.02,
      length: [0.98, 1.16],
      width: [0.18, 0.42],
      lift: [87, 66],
      curl: [6, 58],
      flick: [0, 26],
      cup: [1.8, 0.95],
      shape: 'round',
      ruffle: 0.06,
      waves: 8,
      order: 0.45,
      grid: [10, 10],
      tone: graded(0x3b2aa6, 0x9184ff, 0xdcd8ff, 0.1, 0.75),
    }),
  ),
  ...ring(3, (_, yaw) =>
    petal({ yaw: yaw + PI / 2, r: 0.03, y: 0.05, length: [0.4, 0.52], width: [0.05, 0.1], lift: [87, 58], curl: [0, -44], flick: [0, 60], cup: [1, 0.8], shape: 'strap', order: 0.7, grid: [4, 6], tone: graded(0x6a5cf0, 0xcfc8ff, 0xffffff) }),
  ),
]
export const cherryBlossom = (seed: number): Patch[] => [
    ...ring(5, (_, yaw) =>
      petal({
        yaw: yaw + seed,
        r: 0.03,
        length: [0.26, 0.44],
        width: [0.1, 0.225],
        lift: [84, 24],
        curl: [10, 2],
        flick: [0, -14],
        cup: [1.7, 0.6],
        shape: 'heart',
        notch: 0.16,
        ruffle: 0.02,
        order: 0.2,
        grid: [6, 6],
        tone: graded(0xd44a82, 0xffb8d2, 0xfff2f7, 0.1, 0.62),
      }),
    ),
    ...ring(7, (i, yaw) => {
      const tip = new Vector3(Math.cos(yaw) * 0.13, 0.15 + 0.04 * chance(i + seed), Math.sin(yaw) * 0.13)
      return bead([new Vector3(0, 0.12, 0), tip], 0.017, c(0xffd06a), 0.8, 1.2, undefined, [4, 2])
    }),
    thread(new Vector3(0, -0.2, 0), [new Vector3(0, 0, 0), new Vector3(0, 0, 0)], new Vector3(0.02, 0, 0), 0.016, () => c(0x9c3f56), 0, 2),
]
const cherry = () => {
  const out: Patch[] = []
  // A flowering twig: blossoms crowd around it all the way up.
  const n = 13
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1),
      a = i * golden
    const wide = 0.36 * (1 - 0.55 * t) * (0.8 + 0.4 * chance(i))
    const at = new Vector3(Math.cos(a) * wide, t * 1.7 - 0.05, Math.sin(a) * wide)
    const dir = new Vector3(Math.cos(a), 0.45 + 0.9 * t, Math.sin(a))
    out.push(...placed(cherryBlossom(i), [facing(at, dir, 0.7), facing(at, dir, 1.02 - 0.25 * t)], t * 0.7, 0.3))
  }
  out.push({
    grid: [5, 8],
    order: 0,
    tone: (_, v) => mix(c(0x4a2a2c), c(0x7c4650), v),
    at: (u, v) => {
      const r = 0.05 * (1 - 0.7 * v)
      return new Vector3(Math.cos(u * tau) * r + 0.06 * Math.sin(v * 6), v * 1.75 - 0.25, Math.sin(u * tau) * r)
    },
  })
  return out
}
// Three broad petals in a bowl, gold at the throat under a wine-red crescent,
// with a slim green sepal in each gap.
const sego = (): Patch[] => [
  ...ring(3, (_, yaw) =>
    petal({
      yaw,
      r: 0.05,
      y: 0.02,
      length: [0.98, 1.16],
      width: [0.3, 0.76],
      lift: [87, 58],
      curl: [8, -30],
      flick: [0, -20],
      cup: [1.7, 0.72],
      shape: 'heart',
      ruffle: 0.022,
      waves: 5,
      order: 0.3,
      grid: [12, 13],
      tone: (u, v) => {
        const x = u * 2 - 1,
          m = Math.abs(x)
        const silk = mix(c(0xe9e2f0), c(0xffffff), smooth(0.3, 0.85, v)).multiplyScalar(0.98 + 0.02 * Math.cos(x * 44))
        const blade = mix(silk, c(0xd9b9e6), 0.34 * smooth(0.72, 1, m) * (1 - smooth(0.75, 1, v)))
        const gold = 1 - smooth(0.25, 0.34, v + 0.05 * m)
        const throat = mix(c(0xe08a12), c(0xffd94a), smooth(0.08, 0.24, v))
        const arc = (v - 0.375 + 0.09 * x * x) / 0.036
        const crescent = Math.exp(-arc * arc) * (1 - smooth(0.55, 0.92, m))
        return mix(mix(blade, throat, gold), c(0x7d1238), crescent * 0.96)
      },
    }),
  ),
  ...ring(
    3,
    (_, yaw) =>
      petal({
        yaw,
        r: 0.04,
        length: [1.02, 1.02],
        width: [0.12, 0.13],
        lift: [87, 44],
        curl: [4, -30],
        cup: [1.6, 0.9],
        shape: 'point',
        order: 0,
        grid: [4, 9],
        tone: (u, v) => mix(c(0x6f9a58), c(0xe6e6c4), 0.75 * smooth(0.35, 1, Math.abs(u * 2 - 1)) + 0.2 * v),
      }),
    PI / 3,
  ),
  ...ring(6, (_, yaw) => {
    const tip = new Vector3(Math.cos(yaw) * 0.17, 0.33, Math.sin(yaw) * 0.17),
      shut = new Vector3(Math.cos(yaw) * 0.05, 0.3, Math.sin(yaw) * 0.05)
    return thread(new Vector3(0, 0.05, 0), [shut, tip], new Vector3(Math.cos(yaw) * 0.02, 0, Math.sin(yaw) * 0.02), 0.013, () => c(0xf3e6b4), 0.6, 5)
  }),
  ...ring(6, (_, yaw) => {
    const tip = new Vector3(Math.cos(yaw) * 0.17, 0.38, Math.sin(yaw) * 0.17),
      shut = new Vector3(Math.cos(yaw) * 0.05, 0.35, Math.sin(yaw) * 0.05)
    return bead([shut, tip], 0.034, c(0xf0c9a4), 0.8, 2.6, new Vector3(Math.cos(yaw) * 0.35, 1, Math.sin(yaw) * 0.35))
  }),
  thread(new Vector3(0, 0.04, 0), [new Vector3(0, 0.4, 0), new Vector3(0, 0.46, 0)], new Vector3(), 0.042, (_, v) => mix(c(0x8fb060), c(0xf4efc8), v), 0.6, 5),
  ...ring(3, (_, yaw) => bead([new Vector3(0, 0.42, 0), new Vector3(Math.cos(yaw) * 0.05, 0.48, Math.sin(yaw) * 0.05)], 0.034, c(0xfff0c4), 0.8, 1)),
]
const dahlia = () => {
  const n = 104
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1)
    return petal({
      yaw: i * golden,
      r: [0.03, 0.05 + 0.16 * t],
      y: [0.02, lerp(0.34, 0, t)],
      length: [0.5, lerp(0.2, 0.92, t ** 0.72)],
      width: [0.08, lerp(0.07, 0.17, t ** 0.8)],
      lift: [87, lerp(90, 2, t ** 0.92)],
      curl: [4, lerp(20, 14, t)],
      flick: [0, 6],
      cup: [1.6, 1.25],
      shape: 'point',
      order: 1 - t,
      grid: [4, 5],
      tone: (u, v) => mix(graded(0x7e1420, 0xff5a3c, 0xffc27a, 0.1, 0.66)(u, v), c(0xffe2b0), 0.25 * smooth(0.7, 1, Math.abs(u * 2 - 1)) * v),
    })
  })
}
const calla = () => {
  const spathe: Patch = {
    grid: [26, 16],
    order: 0,
    tone: (u, v) => {
      const x = Math.abs(u * 2 - 1)
      const ivory = mix(c(0x9fb45a), c(0xfff6e2), smooth(0, 0.42, v))
      return mix(ivory, c(0xffffff), smooth(0.85, 1, v) * 0.6).multiplyScalar(0.9 + 0.1 * Math.cos(x * 16))
    },
    // One sheet rolled around the spadix. Its two edges overlap in front and
    // the lip is drawn out to a point at the back.
    at(u, v, open) {
      const x = u * 2 - 1
      const turn = open ? 1.1 : 1.5
      const a = -PI / 2 + x * PI * turn
      const back = Math.cos((x * PI) / 2) ** 2
      const lip = open ? smooth(0.45, 1, v) : 0
      const r = (open ? 0.085 + 0.24 * v ** 1.5 + 0.3 * lip * lip * (0.5 + 0.8 * back) : 0.07 + 0.1 * Math.sin(PI * v ** 0.8)) * (1 - 0.13 * x)
      const y = v * (open ? 0.94 + 0.52 * back : 1.1 + 0.32 * back) - 0.18 * lip * (1 - back)
      const lean = open ? 0.34 * back * v ** 5 : 0
      return new Vector3(Math.cos(a) * r, y - 0.1, Math.sin(a) * r - lean)
    },
  }
  const spadix: Patch = {
    grid: [8, 8],
    order: 0.7,
    tone: (u, v) => mix(c(0xd88a10), c(0xffd84a), v).multiplyScalar(0.86 + 0.14 * Math.sin(u * 40) * Math.sin(v * 60)),
    at: (u, v, open) => {
      const r = 0.055 * Math.sqrt(Math.max(0, 1 - v ** 6)),
        h = open ? 0.92 : 0.66
      return new Vector3(Math.cos(u * tau) * r, 0.1 + v * h, Math.sin(u * tau) * r)
    },
  }
  return [spathe, spadix]
}

// In the order of the collection.
export const blooms: Bloom[] = [
  { id: 'lily', name: 'Lily', hue: 0xf0508c, stem: 0x3f8a5c, leaf: 'strap', size: 1.75, heads: 17, scale: 0.98, tilt: 1.02, head: lily },
  { id: 'rose', name: 'Rose', hue: 0xe0234f, stem: 0x2f7a4c, leaf: 'rose', size: 2.02, heads: 24, scale: 0.86, tilt: 0.42, head: rose },
  { id: 'spider-lily', name: 'Spider Lily', hue: 0xf03a28, stem: 0x4f8a48, leaf: 'none', size: 1.72, heads: 14, scale: 1, tilt: 0.35, head: spider },
  { id: 'sunflower', name: 'Sunflower', hue: 0xf5a81c, stem: 0x5c8f3a, leaf: 'oval', size: 1.62, heads: 13, scale: 1.02, tilt: 1.16, head: sunflower },
  { id: 'lavender', name: 'Lavender', hue: 0x5a48e8, stem: 0x5468a8, leaf: 'fine', size: 1.95, heads: 54, scale: 1.32, tilt: 0, head: lavender },
  { id: 'hydrangea', name: 'Hydrangea', hue: 0x5c7cf0, stem: 0x3f8468, leaf: 'oval', size: 1.42, heads: 11, scale: 0.94, tilt: 0.25, head: hydrangea },
  { id: 'lotus', name: 'Lotus', hue: 0x58a8f8, stem: 0x3c8a7c, leaf: 'none', size: 1.75, heads: 14, scale: 0.94, tilt: 0.55, head: lotus },
  { id: 'poppy', name: 'Poppy', hue: 0xf4581e, stem: 0x5a8a4a, leaf: 'fine', size: 1.72, heads: 18, scale: 0.88, tilt: 0.85, head: poppy },
  { id: 'tulip', name: 'Tulip', hue: 0xa04be0, stem: 0x4c9060, leaf: 'strap', size: 1.62, heads: 24, scale: 1.02, tilt: 0.1, head: tulip },
  { id: 'princess', name: 'Silent Princess', hue: 0x4ab0f6, stem: 0x3c9a78, leaf: 'oval', size: 1.72, heads: 19, scale: 0.98, tilt: 0.92, head: princess },
  { id: 'sego-lily', name: 'Sego Lily', hue: 0xe6b4d4, stem: 0x5f9468, leaf: 'fine', size: 1.8, heads: 23, scale: 0.94, tilt: 0.95, head: sego },
  { id: 'peony', name: 'Peony', hue: 0xff86ae, stem: 0x4c8c58, leaf: 'oval', size: 1.82, heads: 17, scale: 0.98, tilt: 0.55, head: peony },
  { id: 'daisy', name: 'Daisy', hue: 0xb4b8f0, stem: 0x5a9654, leaf: 'fine', size: 1.62, heads: 34, scale: 0.72, tilt: 0.95, head: daisy },
  { id: 'iris', name: 'Iris', hue: 0x6656f0, stem: 0x4c9068, leaf: 'strap', size: 1.62, heads: 17, scale: 0.96, tilt: 0.18, head: iris },
  { id: 'cherry-blossom', name: 'Cherry Blossom', hue: 0xff9cc0, stem: 0x8c5058, leaf: 'none', size: 1.95, heads: 30, scale: 1.02, tilt: 0, head: cherry },
  { id: 'dahlia', name: 'Dahlia', hue: 0xff6a44, stem: 0x4c8a50, leaf: 'oval', size: 1.82, heads: 19, scale: 0.92, tilt: 0.9, head: dahlia },
  { id: 'calla', name: 'Calla Lily', hue: 0xe8d9a8, stem: 0x6a9a4c, leaf: 'strap', size: 1.6, heads: 24, scale: 1.04, tilt: 0.3, head: calla },
]
export const mixed = 'mixed'
// Saved flowers that have been brought in, by key.
export const guests = new Map<string, Bloom>()
export const findBloom = (id: string) => blooms.find((b) => b.id === id) ?? guests.get(id)

// Greenery for the single stem that rises out of the letter.
export function leaves(kind: Leaf, stem: (t: number) => V, color: number): Patch[] {
  const green = c(color)
  const blade = (length: number, width: number, lift: number, curl: number, order: number, shape: keyof typeof outline, veins = true): Patch =>
    petal({
      yaw: 0,
      r: 0.02,
      length: [length * 0.3, length],
      width: [width * 0.3, width],
      lift: [78, lift],
      curl: [0, curl],
      cup: [1.2, 0.5],
      shape,
      ruffle: 0.02,
      waves: 5,
      order,
      grid: [6, 9],
      tone: (u, v) => {
        const x = Math.abs(u * 2 - 1)
        const rib = Math.exp(-x * x * 160)
        const side = veins ? 0.9 + 0.1 * Math.sin(v * 44 - x * 9) : 1
        return green.clone().multiplyScalar((0.62 + 0.34 * x) * side + 0.4 * rib)
      },
    })
  // Roll turns the upper side of a blade toward the viewer.
  const on = (patches: Patch[], t: number, yaw: number, roll = 0) => {
    const at = stem(t)
    const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -yaw)
    turn.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), roll * Math.sign(Math.cos(yaw))))
    const m = new Matrix4().compose(at, turn, new Vector3(1, 1, 1))
    return placed(patches, [m, m], 0, 1)
  }
  if (kind === 'rose')
    // Three leaflets on a short stalk, twice.
    return [
      [0.5, PI * 0.96, 0],
      [0.3, 0.08, 0.35],
    ].flatMap(([t, yaw, order]) => {
      const end = new Vector3(0.62, 0.12, 0)
      const stalk = thread(new Vector3(), [end.clone().multiplyScalar(0.4), end], new Vector3(0, 0.05, 0), 0.028, () => green, order)
      const leaflet = (at: V, turn: number, size: number) => {
        const m = new Matrix4().compose(at, new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), turn).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 1.15)), new Vector3(size, size, size))
        const tucked = new Matrix4().compose(at.clone().multiplyScalar(0.4), new Quaternion(), new Vector3(size * 0.2, size * 0.2, size * 0.2))
        return placed([blade(1.05, 0.36, 4, -6, order, 'oval')], [tucked, m])
      }
      return on([stalk, ...leaflet(end, -0.12, 1), ...leaflet(end.clone().multiplyScalar(0.8), 1.35, 0.74), ...leaflet(end.clone().multiplyScalar(0.72), -1.5, 0.7)], t, yaw)
    })
  if (kind === 'oval')
    return [...on([blade(1.5, 0.46, 40, -46, 0, 'oval')], 0.36, 0.2, 0.95), ...on([blade(1.32, 0.42, 42, -48, 0.3, 'oval')], 0.56, PI * 0.93, 0.95)]
  if (kind === 'strap')
    return [
      ...on([blade(3.3, 0.3, 80, -44, 0, 'point', false)], 0.05, 0.85),
      ...on([blade(2.9, 0.29, 78, -50, 0.2, 'point', false)], 0.04, PI * 0.74),
      ...on([blade(1.6, 0.22, 66, -50, 0.5, 'point', false)], 0.42, 0.5, 0.5),
    ]
  if (kind === 'fine')
    return [0.16, 0.26, 0.36, 0.46, 0.56].flatMap((t, i) => on([blade(1.05 - i * 0.1, 0.12, 48, -34, i / 6, 'point', false)], t, i % 2 ? PI * 0.95 : 0.12, 0.8))
  return []
}
