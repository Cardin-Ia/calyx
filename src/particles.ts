import {
  InterleavedBuffer,
  InterleavedBufferAttribute,
  BufferGeometry,
  BufferAttribute,
  Vector3,
} from 'three'

export const v = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export type V = Vector3
export const { sin, cos, pow, sqrt, abs, PI } = Math,
  tau = PI * 2
export const sat = (x: number) => Math.max(0, Math.min(x, 1))
export function smooth(a: number, b: number, x: number) {
  const f = sat((x - a) / (b - a))
  return f * f * (3 - 2 * f)
}
// Colors are authored in display space, with headroom for the bloom pass.
export function rgb(hex: number) {
  return v(hex >> 16, (hex >> 8) & 255, hex & 255).multiplyScalar(1 / 255)
}
export function frame(axis: V) {
  const n = axis.clone().normalize()
  const x = v()
    .crossVectors(abs(n.y) > 0.97 ? v(0, 0, 1) : v(0, 1, 0), n)
    .normalize()
  const y = v().crossVectors(n, x)
  const ray = (a: number) => x.clone().multiplyScalar(cos(a)).addScaledVector(y, sin(a))
  return { n, x, y, ray }
}
type Vertex = { p: V; c: V; part: number }
// Collects surfaces into one indexed mesh with smooth normals.
export class Caster {
  vertex?: Vertex
  private position: number[] = []
  private tint: number[] = []
  private st: number[] = []
  private pigment: number[] = []
  private normal: number[] = []
  private index: number[] = []
  private detail: number
  // Broad surfaces repeat the veins, so they stay fine at any size.
  veins = 1
  constructor(detail = 1) {
    this.detail = detail
  }
  surface(count: number, at: (u: number, v: number) => Vertex | undefined) {
    // Spend the cells where the surface is long.
    const reach = (along: boolean) => {
      let sum = 0
      for (const side of [0.3, 0.7]) {
        let before: V | undefined
        for (let i = 0; i <= 8; i++) {
          const f = 0.001 + (0.998 * i) / 8
          const q = (along ? at(f, side) : at(side, f))?.p
          if (q && before) sum += q.distanceTo(before)
          before = q
        }
      }
      return sum + 1e-6
    }
    const cells = Math.max(30, Math.min(14000, count * 0.34)) * this.detail
    const ratio = Math.max(0.3, Math.min(3.4, Math.sqrt(reach(true) / reach(false))))
    const nu = Math.max(4, Math.round(Math.sqrt(cells) * ratio)),
      nv = Math.max(4, Math.round(Math.sqrt(cells) / ratio))
    this.grid(nu, nv, at)
  }
  grid(nu: number, nv: number, at: (u: number, v: number) => Vertex | undefined) {
    const start = this.position.length / 3
    const row = nv + 1
    const whole = new Uint8Array((nu + 1) * row)
    const near = (x: number) => Math.max(0.0004, Math.min(0.9996, x))
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nv; j++) {
        const q = at(near(i / nu), near(j / nv))
        const fine = !!q && Number.isFinite(q.p.x + q.p.y + q.p.z + q.c.x + q.c.y + q.c.z)
        whole[i * row + j] = +fine
        this.position.push(...(fine ? [q.p.x, q.p.y, q.p.z] : [0, 0, 0]))
        this.tint.push(...(fine ? [sat(q.c.x), sat(q.c.y), sat(q.c.z)] : [0, 0, 0]))
        this.st.push(i / nu, (j / nv) * this.veins)
        this.pigment.push(q?.part ?? 0)
      }
    const p = this.position
    const sum = new Float64Array(whole.length * 3)
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const a = i * row + j,
          b = a + 1,
          c = a + row,
          d = c + 1
        if (!(whole[a] && whole[b] && whole[c] && whole[d])) continue
        const [k, l, m, n] = [a, b, c, d].map((q) => (q + start) * 3)
        // Across both diagonals, so a square counts once.
        const x1 = p[n] - p[k], y1 = p[n + 1] - p[k + 1], z1 = p[n + 2] - p[k + 2]
        const x2 = p[l] - p[m], y2 = p[l + 1] - p[m + 1], z2 = p[l + 2] - p[m + 2]
        const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2
        for (const q of [a, b, c, d]) {
          sum[q * 3] += x
          sum[q * 3 + 1] += y
          sum[q * 3 + 2] += z
        }
        this.index.push(a + start, c + start, b + start, b + start, c + start, d + start)
      }
    const apart = (a: number, b: number) => {
      const [k, l] = [(a + start) * 3, (b + start) * 3]
      return Math.abs(p[k] - p[l]) + Math.abs(p[k + 1] - p[l + 1]) + Math.abs(p[k + 2] - p[l + 2])
    }
    const share = (list: number[]) => {
      const t = [0, 0, 0]
      for (const q of list) for (let j = 0; j < 3; j++) t[j] += sum[q * 3 + j]
      for (const q of list) for (let j = 0; j < 3; j++) sum[q * 3 + j] = t[j]
    }
    // Tubes close on themselves, and tips and poles are one point.
    const middle = nu >> 1,
      center = nv >> 1
    const close = 0.012 * (apart(0, whole.length - 1) + apart(middle * row, middle * row + center)) + 1e-5
    if (apart(middle * row, middle * row + nv) < close) for (let i = 0; i <= nu; i++) share([i * row, i * row + nv])
    if (apart(center, nu * row + center) < close) for (let j = 0; j <= nv; j++) share([j, nu * row + j])
    for (const i of [0, nu]) if (apart(i * row, i * row + center) < close) share(Array.from({ length: row }, (_, j) => i * row + j))
    for (const j of [0, nv]) if (apart(j, middle * row + j) < close) share(Array.from({ length: nu + 1 }, (_, i) => i * row + j))
    for (let i = 0; i < whole.length; i++) {
      const l = Math.hypot(sum[i * 3], sum[i * 3 + 1], sum[i * 3 + 2])
      if (l > 1e-14) this.normal.push(sum[i * 3] / l, sum[i * 3 + 1] / l, sum[i * 3 + 2] / l)
      else this.normal.push(0, 0, 1)
    }
  }
  geometry() {
    const g = new BufferGeometry()
    const add = (name: string, list: number[], size: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(list), size))
    add('position', this.position, 3)
    add('normal', this.normal, 3)
    add('tint', this.tint, 3)
    add('st', this.st, 2)
    add('pigment', this.pigment, 1)
    g.setIndex(new BufferAttribute(new Uint32Array(this.index), 1))
    return g
  }
}
// Let particles be drawn again as a solid when it is first asked for.
export function castable(g: BufferGeometry, run: Cloud, again: (c: Cloud) => void, blank: () => Cloud) {
  g.userData.cast = (detail = 1) => {
    const c = blank().castFrom(run, detail)
    again(c)
    return c.solid()
  }
  return g
}
export class Cloud {
  private data: Float32Array
  private pigment: Uint8Array
  private offset = 0
  density: number
  private seed: number
  // The same description also makes a solid. While the particles are drawn, the
  // random state after every block is written down. A second run replays those
  // states and lays each block out as a fine surface instead, so both looks
  // show one and the same flower.
  private marks: number[] = []
  private caster?: Caster
  private script?: number[]
  private step = 0
  constructor(density = 1, seed = 179, capacity = 524288) {
    this.density = density
    this.seed = seed
    this.data = new Float32Array(capacity * 8)
    this.pigment = new Uint8Array(capacity)
  }
  rand = () => {
    if (this.script) return this.step < this.script.length ? this.script[this.step++] : 0.5
    return (this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0) / 4294967296
  }
  jitter = () => this.rand() * 2 - 1
  get casting() {
    return !!this.caster
  }
  // Draw the solid of an earlier particle run.
  castFrom(run: Cloud, detail = 1) {
    this.marks = run.marks.slice()
    this.caster = new Caster(detail)
    return this
  }
  solid() {
    return this.caster!.geometry()
  }
  private block(loose: () => void, firm: (into: Caster) => void) {
    if (!this.caster) {
      loose()
      this.marks.push(this.seed)
      return
    }
    firm(this.caster)
    this.seed = this.marks.shift() ?? this.seed
  }
  // A surface. The body places one particle, and the first two random numbers
  // it draws are the position on that surface.
  sheet(count: number, body: (i: number) => void, script = (u: number, v: number) => [u, v], veins = 1) {
    this.block(
      () => {
        for (let i = 0; i < count; i++) body(i)
      },
      (into) => {
        into.veins = veins
        into.surface(count, (u, v) => {
          this.script = script(u, v)
          this.step = 0
          into.vertex = undefined
          body(0)
          this.script = undefined
          return into.vertex
        })
        into.veins = 1
      },
    )
  }
  // Loose light with no surface of its own, such as a flame.
  mist(count: number, body: (i: number) => void) {
    this.block(
      () => {
        for (let i = 0; i < count; i++) body(i)
      },
      () => {},
    )
  }
  put(p: V, c: V, r = 1, l = 1, part?: 'petal' | 'stem' | 'wing') {
    if (this.caster) {
      if (this.script) this.caster.vertex ??= { p: p.clone(), c: c.clone().multiplyScalar(l), part: part === 'wing' ? 2 : part ? 1 : 0 }
      else this.rand()
      return
    }
    // Write straight into GPU-ready storage to avoid a second copy of every particle.
    const i = this.offset
    if (i === this.data.length) {
      const larger = new Float32Array(i * 2)
      larger.set(this.data)
      this.data = larger
      const pigment = new Uint8Array(larger.length / 8)
      pigment.set(this.pigment)
      this.pigment = pigment
    }
    if (part) this.pigment[i / 8] = part === 'wing' ? 2 : 1
    const data = this.data
    data[i] = p.x
    data[i + 1] = p.y
    data[i + 2] = p.z
    data[i + 3] = c.x * l
    data[i + 4] = c.y * l
    data[i + 5] = c.z * l
    data[i + 6] = r
    data[i + 7] = this.rand()
    this.offset += 8
  }
  dust(p: V, c: V, dist: number) {
    if (this.script) return
    const s = dist * pow(this.rand(), 2.2)
    const q = p.clone().addScaledVector(v(this.jitter(), this.jitter(), this.jitter()), s)
    this.put(q, c, this.rand() < 0.03 ? -1.2 : 0.32 + this.rand() * 0.68, 0.78 + this.rand() * 0.52)
  }
  // Evenly sampled skin of an ellipsoid, including the long pollen sacs.
  oval(p: V, axis: V, length: number, radius: number, color: V, count: number) {
    const { n, ray } = frame(axis)
    this.sheet(count * this.density, () => {
      const t = this.jitter(),
        a = tau * this.rand(),
        w = sqrt(1 - t * t)
      const pos = ray(a)
        .multiplyScalar(w * radius)
        .addScaledVector(n, t * length)
        .add(p)
      this.put(
        pos,
        color,
        0.65 + this.rand() * 0.64,
        0.69 + 0.32 * this.rand() + 0.24 * sin(a) * w + 0.14 * t,
      )
    })
  }
  geometry() {
    const g = new BufferGeometry()
    const buffer = new InterleavedBuffer(this.data.subarray(0, this.offset), 8)
    g.setAttribute('position', new InterleavedBufferAttribute(buffer, 3, 0))
    g.setAttribute('tint', new InterleavedBufferAttribute(buffer, 3, 3))
    g.setAttribute('info', new InterleavedBufferAttribute(buffer, 2, 6))
    g.setAttribute('pigment', new BufferAttribute(this.pigment.subarray(0, this.offset / 8), 1))
    return g
  }
}
