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
]
export const findSeal = (id: unknown) => seals.find((s) => s.id === id)
const sat = (x: number) => Math.max(0, Math.min(1, x))
const dome = (s: Seal, x: number, y: number) => 0.27 * Math.sqrt(sat(s.height(x, y)))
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
      image.data.set([...color.map((c) => 255 * sat(0.06 + c * 1.12)), 255 * sat(h * 14)], (j * size + i) * 4)
    }
  ctx.putImageData(image, 0, 0)
}
