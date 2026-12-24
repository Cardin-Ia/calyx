// Wax seals for the love letter. Each is described by how high the wax stands
// at a point, so one description draws the seal and its button.
export type Seal = {
  id: string
  name: string
  wax: [number, number, number]
  // Height from 0 to 1 inside the outline, below 0 outside it.
  height(x: number, y: number): number
  // Wax of another color, such as the middle of a blossom.
  tone?(x: number, y: number): [number, number, number] | undefined
  // A pattern pressed into the wax, from 0 to 1.
  relief?(x: number, y: number): number
  // What the wax shows, for the words that come with a link.
  shows?: string
}
export const sealGroups: Record<string, string[]> = {
  Classic: ['heart', 'round', 'blossom', 'star', 'moon', 'sun', 'leaf', 'feather', 'key', 'wave', 'butterfly', 'clover'],
  Holidays: ['snowflake', 'tree', 'bell', 'gift', 'candy-cane', 'menorah', 'diya', 'egg', 'pumpkin'],
}
const TAU = Math.PI * 2
const polar = (x: number, y: number) => [Math.hypot(x, y), Math.atan2(y, x)] as const
const oval = (x: number, y: number, cx: number, cy: number, rx: number, ry: number, turn = 0) => {
  const c = Math.cos(turn),
    s = Math.sin(turn)
  const dx = x - cx,
    dy = y - cy
  return 1 - ((dx * c + dy * s) / rx) ** 2 - ((dy * c - dx * s) / ry) ** 2
}
const heart = (x: number, y: number) => {
  const a = x * x + y * y - 1
  return -(a * a * a - x * x * y * y * y)
}
// Distance inside a line with round ends, below 0 outside it.
const bar = (x: number, y: number, ax: number, ay: number, bx: number, by: number, r: number) => {
  const dx = bx - ax,
    dy = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return r - Math.hypot(x - ax - dx * t, y - ay - dy * t)
}
const box = (x: number, y: number, cx: number, cy: number, w: number, h: number) => Math.min(w - Math.abs(x - cx), h - Math.abs(y - cy))
const raised = (d: number, soft = 0.05) => {
  const t = Math.max(0, Math.min(1, d / soft + 0.5))
  return t * t * (3 - 2 * t)
}
// A round pool of wax with a raised rim, pressed with an emblem.
const pressed = (id: string, name: string, wax: Seal['wax'], emblem: (x: number, y: number) => number, shows?: string): Seal => ({
  id,
  name,
  wax,
  shows,
  height(x, y) {
    const [r, a] = polar(x, y)
    return Math.min(0.42, (1.2 + 0.05 * Math.sin(5 * a + 1) + 0.04 * Math.sin(3 * a + 2.4) - r) * 3)
  },
  relief: (x, y) => Math.max(raised(emblem(x, y)), 0.9 * raised(0.045 - Math.abs(Math.hypot(x, y) - 0.98))),
})
const tiers = (x: number, y: number) => {
  let best = -1
  for (const [top, foot, w] of [
    [1.02, 0.28, 0.5],
    [0.62, -0.26, 0.74],
    [0.14, -0.86, 0.96],
  ]) {
    const t = (top - y) / (top - foot)
    best = Math.max(best, Math.min((w * t - Math.abs(x)) * 0.8, y - foot + 0.09 * Math.cos((x / w) * 9)))
  }
  return best
}
const loops = (x: number, y: number) => {
  const m = Math.abs(x)
  return Math.max(0.1 - Math.abs(Math.hypot((m - 0.3) / 1.25, y - 0.86 - (m - 0.3) * 0.35) - 0.17), bar(x, y, 0, 0.72, 0, 0.78, 0.12))
}
const hook = (x: number, y: number) => {
  const arch = y > 0.5 ? 0.21 - Math.abs(Math.hypot(x - 0.02, y - 0.5) - 0.5) : -1
  return Math.max(arch, bar(x, y, 0.52, 0.5, 0.52, -1.05, 0.21), bar(x, y, -0.48, 0.5, -0.48, 0.3, 0.21))
}
const flame = (x: number, y: number, cx: number, cy: number, s: number) => {
  const t = (y - cy) / s
  return t < 0 || t > 1 ? -1 : 0.34 * s * Math.sin(Math.PI * t ** 0.62) - Math.abs(x - cx)
}
const ribbonOn = (x: number, y: number) => loops(x, y) > 0 || (Math.abs(x) < 0.15 && y < 0.7)
const eggWidth = (y: number) => {
  const t = y / 1.24
  return Math.abs(t) >= 1 ? -1 : 0.92 * Math.sqrt(1 - t * t) * (1 - 0.2 * t)
}
export const seals: Seal[] = [
  { id: 'heart', name: 'Heart', wax: [0.62, 0.05, 0.17], height: (x, y) => heart(x, y) * 1.15 },
  {
    id: 'blossom',
    name: 'Blossom',
    wax: [0.74, 0.2, 0.42],
    height(x, y) {
      const [r, a] = polar(x, y)
      const edge = 0.72 + 0.44 * Math.abs(Math.cos(2.5 * (a - Math.PI / 2)))
      return r < 0.27 ? 0.5 + 2.5 * (0.27 - r) : (edge - r) * 1.7 * (0.35 + 0.65 * Math.abs(Math.cos(2.5 * (a - Math.PI / 2)))) + 0.02 * Math.sign(edge - r)
    },
    tone: (x, y) => (Math.hypot(x, y) < 0.27 ? [0.8, 0.5, 0.1] : undefined),
  },
  {
    id: 'star',
    name: 'Star',
    wax: [0.72, 0.42, 0.07],
    height(x, y) {
      const [r, a] = polar(x, y)
      // Straight edges between five long and five short points.
      const w = Math.abs(((((a - Math.PI / 2) % (TAU / 5)) + TAU / 5 + TAU / 10) % (TAU / 5)) - TAU / 10)
      const px = r * Math.cos(w),
        py = r * Math.sin(w)
      const ix = 0.56 * Math.cos(TAU / 10),
        iy = 0.56 * Math.sin(TAU / 10)
      const nx = iy,
        ny = 1.24 - ix
      return ((nx * (1.24 - px) - ny * py) / Math.hypot(nx, ny)) * 1.9
    },
  },
  {
    id: 'moon',
    name: 'Moon',
    wax: [0.5, 0.56, 0.92],
    height: (x, y) => Math.min(1.14 - Math.hypot(x - 0.1, y), Math.hypot(x - 0.62, y - 0.22) - 0.8) * 2,
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    wax: [0.18, 0.4, 0.86],
    height(x, y) {
      const m = Math.abs(x)
      return Math.max(oval(m, y, 0.68, 0.42, 0.68, 0.46, 0.5), oval(m, y, 0.48, -0.46, 0.44, 0.5, -0.5), oval(m, y, 0, -0.04, 0.13, 0.8))
    },
    tone: (x, y) => (oval(x, y, 0, -0.04, 0.13, 0.8) > 0 ? [0.2, 0.16, 0.24] : undefined),
  },
  {
    id: 'clover',
    name: 'Clover',
    wax: [0.1, 0.56, 0.26],
    height(x, y) {
      // Four hearts that meet in the middle, and a short stalk.
      let best = -1
      for (let k = 0; k < 4; k++) {
        const a = (k * TAU) / 4 + TAU / 8
        const u = x * Math.cos(a) + y * Math.sin(a),
          v = -x * Math.sin(a) + y * Math.cos(a)
        best = Math.max(best, heart(v / 0.45, (u - 0.62) / 0.52))
      }
      const stalk = y < 0 && y > -1.25 ? 0.12 - Math.abs(x - 0.16 * y * y) : -1
      return Math.max(best, stalk * 3)
    },
  },
  pressed('round', 'Classic', [0.5, 0.07, 0.11], (x, y) => {
    const [r, a] = polar(x, y)
    return Math.max(0.055 - Math.abs(r - 0.52 - 0.19 * Math.cos(6 * a)), 0.13 - r)
  }, 'classic round seal'),
  {
    id: 'sun',
    name: 'Sun',
    wax: [0.86, 0.5, 0.06],
    height(x, y) {
      const [r, a] = polar(x, y)
      const ray = Math.abs(((((a / TAU) * 12) % 1) + 1) % 1 - 0.5) * 2
      return Math.max((0.72 - r) * 2.4, r > 0.5 ? (0.76 + 0.5 * (1 - ray) - r) * (1.6 - ray) * 1.8 : -1)
    },
    relief: (x, y) => raised(0.05 - Math.abs(Math.hypot(x, y) - 0.46)),
  },
  {
    id: 'leaf',
    name: 'Leaf',
    wax: [0.3, 0.42, 0.16],
    height(x, y) {
      const u = (x + y) * Math.SQRT1_2,
        w = (y - x) * Math.SQRT1_2
      const t = (u + 1.05) / 2.45
      const blade = t > 0 && t < 1 ? 0.72 * Math.sin(Math.PI * t ** 0.8) ** 0.85 * (1 + 0.05 * Math.sin(t * 40)) - Math.abs(w) : -1
      return Math.max(blade * 1.8, bar(u, w, -1.62, 0, -0.9, 0, 0.085) * 5)
    },
    relief(x, y) {
      const u = (x + y) * Math.SQRT1_2,
        w = Math.abs(y - x) * Math.SQRT1_2
      const vein = Math.abs((((u - w * 0.9) / 0.32) % 1) + (u - w * 0.9 < 0 ? 1 : 0) - 0.5) * 0.32
      return Math.max(raised(0.045 - w), u > -0.95 ? 0.75 * raised(0.028 - vein) : 0)
    },
  },
  pressed('feather', 'Feather', [0.2, 0.26, 0.42], (x, y) => {
    const u = x * 0.5 + y * 0.866,
      w = y * 0.5 - x * 0.866 + 0.09 * Math.sin(u * 2.4)
    const t = (u + 0.52) / 1.32
    const vane = t > 0 && t < 1 ? 0.3 * Math.sin(Math.PI * t ** 0.62) ** 0.7 - Math.abs(w) : -1
    const slit = Math.abs((((u - Math.abs(w) * 1.1) / 0.17) % 1) + (u - Math.abs(w) * 1.1 < 0 ? 1 : 0) - 0.5) * 0.17
    return Math.max(Math.min(vane, slit - 0.012, Math.abs(w) - 0.016), bar(u, w, -0.86, 0, -0.42, 0, 0.034))
  }),
  pressed('key', 'Key', [0.6, 0.39, 0.12], (x, y) =>
    Math.max(0.085 - Math.abs(Math.hypot(x, y - 0.42) - 0.27), bar(x, y, 0, 0.12, 0, -0.76, 0.075), bar(x, y, 0, -0.48, 0.27, -0.48, 0.065), bar(x, y, 0, -0.7, 0.23, -0.7, 0.065)),
  ),
  pressed('wave', 'Wave', [0.08, 0.36, 0.5], (x, y) => {
    const edge = 0.78 - Math.hypot(x, y)
    let best = -1
    for (const at of [-0.4, 0, 0.4]) best = Math.max(best, 0.075 - Math.abs(y - at - 0.11 * Math.sin(x * 7.5 + at * 4)) * 0.8)
    return Math.min(best, edge)
  }),
  {
    id: 'snowflake',
    name: 'Snowflake',
    wax: [0.42, 0.66, 0.9],
    height(x, y) {
      const [r, a] = polar(x, y)
      const f = Math.abs(((((a - TAU / 4) / (TAU / 6)) % 1) + 1.5) % 1 - 0.5) * (TAU / 6)
      const u = r * Math.cos(f),
        w = r * Math.sin(f)
      return Math.max(bar(u, w, 0, 0, 1.2, 0, 0.095), bar(u, w, 0.5, 0, 0.72, 0.34, 0.078), bar(u, w, 0.84, 0, 1.0, 0.25, 0.07), 0.27 - r) * 7
    },
  },
  {
    id: 'tree',
    name: 'Christmas tree',
    wax: [0.06, 0.4, 0.18],
    shows: 'Christmas tree',
    height(x, y) {
      const [r, a] = polar(x, y - 1.05)
      const star = 0.15 + 0.1 * Math.cos(5 * (a - TAU / 4)) - r
      return Math.max(tiers(x, y) * 2.6, box(x, y, 0, -1.02, 0.16, 0.24) * 5, star * 5)
    },
    relief: (x, y) => [[-0.12, 0.42], [0.2, 0.1], [-0.3, -0.08], [0.06, -0.3], [-0.52, -0.62], [0.46, -0.56], [-0.06, -0.68]].reduce((m, [a, b]) => Math.max(m, raised(0.085 - Math.hypot(x - a, y - b))), 0),
    tone(x, y) {
      if (Math.hypot(x, y - 1.05) < 0.25 && y > 0.86) return [0.9, 0.62, 0.12]
      if (y < -0.86) return [0.34, 0.18, 0.09]
      const at = [[-0.12, 0.42], [0.2, 0.1], [-0.3, -0.08], [0.06, -0.3], [-0.52, -0.62], [0.46, -0.56], [-0.06, -0.68]].findIndex(([a, b]) => Math.hypot(x - a, y - b) < 0.095)
      return at < 0 ? undefined : at % 2 ? [0.92, 0.66, 0.16] : [0.82, 0.07, 0.1]
    },
  },
  {
    id: 'bell',
    name: 'Bell',
    wax: [0.84, 0.55, 0.1],
    height(x, y) {
      const t = (y + 0.72) / 1.62
      const side = t > 0 && t < 1 ? 0.6 * Math.sqrt(1 - t ** 3.2) + 0.42 * (1 - t) ** 4 - Math.abs(x) : -1
      return Math.max(side * 2, bar(x, y, -0.95, -0.72, 0.95, -0.72, 0.13) * 5, (0.21 - Math.hypot(x, y + 0.98)) * 4, (0.08 - Math.abs(Math.hypot(x, y - 1.0) - 0.15)) * 7)
    },
    relief: (x, y) => (Math.abs(x) < 0.8 ? Math.max(raised(0.04 - Math.abs(y + 0.4)), raised(0.03 - Math.abs(y + 0.27))) : 0),
  },
  {
    id: 'gift',
    name: 'Gift',
    wax: [0.7, 0.05, 0.12],
    height: (x, y) => Math.max(Math.min(0.75, box(x, y, 0, -0.44, 0.84, 0.72) * 4), Math.min(0.95, box(x, y, 0, 0.44, 0.98, 0.24) * 5), loops(x, y) * 8),
    relief: (x, y) => (y < 0.7 ? raised(0.15 - Math.abs(x)) : 0),
    tone: (x, y) => (ribbonOn(x, y) ? [0.92, 0.7, 0.24] : undefined),
  },
  {
    id: 'candy-cane',
    name: 'Candy cane',
    wax: [0.9, 0.86, 0.84],
    height: (x, y) => hook(x, y) * 4.6,
    tone(x, y) {
      const along = y > 0.5 ? (Math.atan2(y - 0.5, x - 0.02) * 0.5) / 0.44 + (Math.hypot(x - 0.02, y - 0.5) - 0.5) * 1.4 : ((x > 0 ? y - 0.5 : 0.5 - y + Math.PI * 0.5) / 0.44) + (x > 0 ? x - 0.52 : -0.48 - x) * 1.4
      return (((along % 1) + 1) % 1) < 0.5 ? [0.8, 0.05, 0.1] : undefined
    },
  },
  pressed('menorah', 'Menorah', [0.12, 0.27, 0.62], (x, y) => {
    let best = Math.max(bar(x, y, 0, -0.76, 0, 0.36, 0.045), bar(x, y, -0.27, -0.76, 0.27, -0.76, 0.055), flame(x, y, 0, 0.44, 0.27))
    for (const r of [0.18, 0.36, 0.54, 0.72]) best = Math.max(best, y < 0.12 ? 0.038 - Math.abs(Math.hypot(x, y - 0.12) - r) : -1, flame(Math.abs(x), y, r, 0.18, 0.22))
    return best
  }),
  {
    id: 'diya',
    name: 'Diya lamp',
    wax: [0.72, 0.28, 0.1],
    shows: 'glowing diya lamp',
    height(x, y) {
      const bowl = y < 0 ? 1 - (x / 1.2) ** 2 - (y / 0.86) ** 2 : -1
      return Math.max(Math.min(bowl * 1.2, -y * 6), bar(x, y, -1.14, -0.05, 1.14, -0.05, 0.11) * 6, bar(x, y, -0.4, -0.86, 0.4, -0.86, 0.1) * 6, flame(x, y, 0, 0.12, 1.12) * 3.4)
    },
    relief: (x, y) => (y < -0.2 ? raised(0.06 - Math.abs(((x + 3) % 0.36) - 0.18 + (y + 0.42) * 0)) * raised(0.12 - Math.abs(y + 0.42)) : 0),
    tone: (x, y) => (y > 0.08 ? (flame(x, y, 0, 0.16, 0.7) > 0 ? [1, 0.86, 0.42] : [0.98, 0.56, 0.1]) : undefined),
  },
  {
    id: 'egg',
    name: 'Easter egg',
    wax: [0.62, 0.5, 0.86],
    shows: 'painted egg',
    height: (x, y) => (eggWidth(y) - Math.abs(x)) * 1.6,
    relief: (x, y) => Math.max(raised(0.05 - Math.abs(y - 0.1 * Math.abs((((x / 0.36) % 1) + 1) % 1 - 0.5) * 4 + 0.1)), ...[-0.5, 0, 0.5].map((a) => raised(0.1 - Math.hypot(x - a, y + 0.56)))),
    tone: (x, y) => (Math.abs(y + 0.0) < 0.27 ? [0.96, 0.74, 0.36] : [-0.5, 0, 0.5].some((a) => Math.hypot(x - a, y + 0.56) < 0.1) ? [0.98, 0.92, 0.95] : y > 0.62 ? [0.96, 0.52, 0.68] : undefined),
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    wax: [0.88, 0.36, 0.04],
    height(x, y) {
      let best = -1
      for (const [a, w, h] of [[0, 0.42, 0.86], [0.46, 0.42, 0.84], [0.8, 0.42, 0.7]]) best = Math.max(best, oval(Math.abs(x), y, a, -0.18, w, h))
      return Math.max(best, bar(x, y, 0, 0.6, 0.16, 1.02, 0.12) * 5)
    },
    tone: (x, y) => (y > 0.52 && bar(x, y, 0, 0.6, 0.16, 1.02, 0.15) > 0 ? [0.24, 0.4, 0.1] : undefined),
  },
]
export const findSeal = (id: unknown) => seals.find((s) => s.id === id)
const sat = (x: number) => Math.max(0, Math.min(1, x))
const bodies = new Map<Seal, (u: number, t: number) => number>()
const dome = (s: Seal, x: number, y: number) => {
  const span = 1.4,
    n = 100
  let body = bodies.get(s)
  if (!body) bodies.set(s, (body = waxBody(s, n, span)))
  // Smooth between the points of the stored shape.
  const u = sat((x / span + 1) / 2) * n,
    t = sat((y / span + 1) / 2) * n
  const i = Math.min(n - 1, Math.floor(u)),
    j = Math.min(n - 1, Math.floor(t))
  const at = (a: number, b: number) => body(a / n, b / n)
  const mix = (a: number, b: number, f: number) => a + (b - a) * f
  return mix(mix(at(i, j), at(i + 1, j), u - i), mix(at(i, j + 1), at(i + 1, j + 1), u - i), t - j)
}
// The wax as a soft, rounded body. Depth comes from how far a point lies from
// the edge, so no shape has flat spots or creases it should not have.
export function waxBody(s: Seal, n: number, span: number) {
  const size = n + 1
  const inside = new Uint8Array(size * size)
  const place = (i: number) => (i / n) * 2 * span - span
  const edge: number[] = []
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) inside[j * size + i] = +(s.height(place(i), place(j)) > 0)
  for (let j = 1; j < n; j++)
    for (let i = 1; i < n; i++) {
      const at = j * size + i
      if (!inside[at] && (inside[at - 1] || inside[at + 1] || inside[at - size] || inside[at + size])) edge.push(place(i), place(j))
    }
  let z = new Float32Array(size * size)
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      if (!inside[j * size + i]) continue
      const x = place(i),
        y = place(j)
      let d = 9
      for (let k = 0; k < edge.length; k += 2) d = Math.min(d, (edge[k] - x) ** 2 + (edge[k + 1] - y) ** 2)
      // Broad shapes rise quickly, then swell gently toward the middle.
      d = Math.sqrt(d)
      const near = 1 - Math.min(1, d / 0.3)
      z[j * size + i] = 0.17 * Math.sqrt(1 - near * near) + 0.13 * (1 - Math.exp(-d * 1.8))
    }
  for (let pass = 0; pass < 3; pass++) {
    const next = z.slice()
    for (let j = 1; j < n; j++)
      for (let i = 1; i < n; i++) {
        const at = j * size + i
        if (inside[at]) next[at] = (z[at] * 2 + z[at - 1] + z[at + 1] + z[at - size] + z[at + size]) / 6
      }
    z = next
  }
  if (s.relief) for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) if (inside[j * size + i]) z[j * size + i] += 0.085 * s.relief(place(i), place(j))
  return (u: number, t: number) => z[Math.round(t * n) * size + Math.round(u * n)]
}
// Color of the wax at a point, lit from the upper left.
export function waxAt(s: Seal, x: number, y: number) {
  const z = dome(s, x, y)
  const nx = -(dome(s, x + 0.03, y) - z) / 0.03,
    ny = -(dome(s, x, y + 0.03) - z) / 0.03
  const n = Math.hypot(nx, ny, 1),
    l = Math.hypot(0.42, 0.52, 0.74)
  const key = Math.max(0, (-0.42 * nx + 0.52 * ny + 0.74) / n / l)
  const rim = sat(z / 0.16)
  const shine = 0.75 * key ** 14 * rim
  const base = s.tone?.(x, y) ?? s.wax
  return { z, color: base.map((c, i) => c * (0.2 + 1.25 * key * rim) + [1, 0.72 + 0.2 * +(s.id !== 'heart'), 0.74 + 0.2 * +(s.id !== 'heart')][i] * shine) }
}
export function drawSeal(canvas: HTMLCanvasElement, s: Seal, size = 72) {
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(size, size)
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) / size - 0.5) * 2.7,
        y = (0.5 - (j + 0.5) / size) * 2.7
      const h = s.height(x, y)
      if (h <= 0) continue
      const { color } = waxAt(s, x, y)
      // How many pixels away the outline is, for a clean edge.
      const e = 0.004
      const slope = Math.hypot(s.height(x + e, y) - h, s.height(x, y + e) - h) / e
      const away = (h / Math.max(slope, 1e-3)) * (size / 2.7)
      image.data.set([...color.map((c) => 255 * sat(0.06 + c * 1.12)), 255 * sat(away + 0.25)], (j * size + i) * 4)
    }
  ctx.putImageData(image, 0, 0)
}
