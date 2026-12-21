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
export class Cloud {
  private data: Float32Array
  private pigment: Uint8Array
  private offset = 0
  density: number
  private seed: number
  constructor(density = 1, seed = 179, capacity = 524288) {
    this.density = density
    this.seed = seed
    this.data = new Float32Array(capacity * 8)
    this.pigment = new Uint8Array(capacity)
  }
  rand = () => (this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0) / 4294967296
  jitter = () => this.rand() * 2 - 1
  put(p: V, c: V, r = 1, l = 1, part?: 'petal' | 'stem' | 'wing') {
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
    const s = dist * pow(this.rand(), 2.2)
    const q = p.clone().addScaledVector(v(this.jitter(), this.jitter(), this.jitter()), s)
    this.put(q, c, this.rand() < 0.03 ? -1.2 : 0.32 + this.rand() * 0.68, 0.78 + this.rand() * 0.52)
  }
  // Evenly sampled skin of an ellipsoid, including the long pollen sacs.
  oval(p: V, axis: V, length: number, radius: number, color: V, count: number) {
    const { n, ray } = frame(axis)
    for (let i = 0; i < count * this.density; i++) {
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
    }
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
