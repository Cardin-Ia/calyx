import { CatmullRomCurve3 } from 'three'
import { Cloud, v, sin, cos, PI, tau, abs, sat, pow, type V } from './particles.ts'
import type { PartSpec } from './part.ts'

// Cubic Hermite interpolation with slopes limited at extrema. Avoids hard
// rings and negative radii on profiles that taper to a point.
export function profileAt(p: number[], t: number) {
  const u = sat(t) * (p.length - 1),
    i = Math.min(p.length - 2, Math.floor(u)),
    f = u - i
  const a = p[i],
    b = p[i + 1],
    d = b - a
  const slope = (x: number) => (x * d <= 0 ? 0 : (2 * x * d) / (x + d))
  const m = i ? slope(a - p[i - 1]) : d
  const n = i + 2 < p.length ? slope(p[i + 2] - b) : d
  return a + f * (m + f * (3 * d - 2 * m - n + f * (m + n - 2 * d)))
}

// A moving cross-section along an arbitrary spline, with a parallel-
// transported frame so a vertical tangent never flips the surface.
export function loft(c: Cloud, s: PartSpec, base: V, accent: V) {
  const path = (
    s.path ?? [
      [0, 0, 0],
      [0.2, 0.6, 0],
      [0, 1.2, 0.1],
    ]
  ).map((p) => v(...p).multiplyScalar(s.height ?? 1))
  const curve = new CatmullRomCurve3(path)
  const length = curve.getLength()
  if (length < 0.0001) return
  const R = s.radius ?? 0.045,
    steps = 192
  const { normals, binormals } = curve.computeFrenetFrames(steps, false)
  const points = curve.getSpacedPoints(steps)
  const profile = s.profile ?? [1, 0.92, 0.69, 0.29]
  const axis = s.width ?? 1,
    twist = (s.curl ?? 0) * tau,
    flutes = s.petals ?? 6
  const light = v(-0.54, 0.65, 0.62).normalize()
  const count = Math.min(120000, Math.max(1200, Math.ceil(length * (940 + 36500 * R))))
  for (let i = 0; i < count; i++) {
    const t = c.rand(),
      u = t * steps,
      j = Math.floor(u),
      a = tau * c.rand()
    const mix = (ps: V[]) => ps[j].clone().lerp(ps[j + 1], u - j)
    const N = mix(normals),
      B = mix(binormals)
    const phase = twist * t
    const rib = cos(a * flutes + phase * 2)
    const r = R * profileAt(profile, t) * (1 + (s.wave ?? 0) * rib)
    const x = cos(a),
      y = sin(a),
      co = cos(phase),
      si = sin(phase)
    const p = mix(points)
      .addScaledVector(N, r * (x * co - y * axis * si))
      .addScaledVector(B, r * (x * si + y * axis * co))
    const normal = N.multiplyScalar(x * co - (y / axis) * si)
      .addScaledVector(B, x * si + (y / axis) * co)
      .normalize()
    const sheen = pow(sat(normal.dot(light)), 9)
    const color = base
      .clone()
      .lerp(accent, t * t * 0.79)
      .addScalar(sheen * 0.15)
    const shade =
      0.52 + 0.28 * normal.dot(light) + 0.18 * c.rand() + 0.055 * rib + 0.17 * pow(1 - abs(normal.z), 3)
    c.put(p, color, 0.55 + 0.56 * c.rand(), shade * (s.material === 'glow' ? 1.31 : 1))
  }
}

// A ruled surface between two independent cubic Bézier edges. The two
// sides meet along both edges. Local derivatives give the bulge direction.
export function membrane(c: Cloud, s: PartSpec, base: V, accent: V) {
  const controls = (
    s.path?.length === 8
      ? s.path
      : [
          [-1, -1, 0],
          [-1.6, -0.2, 0],
          [-0.6, 0.8, 0],
          [0, 1, 0],
          [-1, -1, 0],
          [0.3, -1, 0],
          [1.5, 0.3, 0],
          [0, 1, 0],
        ]
  ).map((p) => v(p[0], p[1], p[2]))
  const edge = (k: number, t: number) => {
    const a = 1 - t
    return v()
      .addScaledVector(controls[k], a * a * a)
      .addScaledVector(controls[k + 1], 3 * a * a * t)
      .addScaledVector(controls[k + 2], 3 * a * t * t)
      .addScaledVector(controls[k + 3], t * t * t)
  }
  const light = v(-0.43, 0.72, 0.56).normalize(),
    rib = s.petals ?? 8
  const segments = 96
  const rows = Array.from({ length: segments + 1 }, (_, i) => [edge(0, i / segments), edge(4, i / segments)])
  const total = rows.reduce(
    (sum, row, i) =>
      i
        ? sum +
          row[0].distanceTo(row[1]) *
            (row[0].distanceTo(rows[i - 1][0]) + row[1].distanceTo(rows[i - 1][1])) *
            0.5
        : 0,
    0,
  )
  const count = Math.max(3800, Math.min(70000, Math.round(total * 7800)))
  for (let i = 0; i < count; i++) {
    const t = c.rand() * segments,
      j = Math.floor(t),
      u = c.rand(),
      q = t / segments
    const [a, b] = rows[j],
      [d, e] = rows[j + 1]
    const tangent = d.clone().sub(a).lerp(e.clone().sub(b), u)
    const across = b.clone().sub(a)
    const normal = tangent.cross(across).normalize()
    const p = a
      .clone()
      .lerp(b, u)
      .lerp(d.clone().lerp(e, u), t - j)
    const vein = sin(u * PI * rib + q * (s.curl ?? 0) * tau)
    const bow = sin(PI * u) * across.length()
    const side = c.jitter() < 0 ? -1 : 1
    p.addScaledVector(normal, bow * ((s.cup ?? 0.1) + side * (s.radius ?? 0.05) + (s.wave ?? 0.017) * vein))
    const highlight = Math.pow(Math.abs(normal.dot(light)), 5)
    const tint = base
      .clone()
      .lerp(accent, q * q * 0.93)
      .addScalar(0.19 * highlight + 0.18 * Math.pow(1 - Math.abs(vein), 7))
    c.put(
      p,
      tint,
      0.71 + c.rand() * 0.47,
      (0.66 + 0.33 * c.rand() + 0.12 * vein) * (s.material === 'glow' ? 1.4 : 1),
    )
  }
}
