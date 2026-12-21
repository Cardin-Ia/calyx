import { Cloud, v, cos, sin, tau, rgb, sat, frame, type V } from './particles.ts'
import type { PartSpec } from './part.ts'

const pearl = rgb(0xfff4d9),
  ink = rgb(0x110e25),
  night = rgb(0x27203f)
const hex = (s: string) => rgb(parseInt(s.slice(1), 16))
function eye(c: Cloud, p: V, side: number, r: number) {
  const n = v(0, 0, side)
  c.oval(p, n, r * 0.6, r * 1.23, pearl, 770)
  c.oval(p.clone().addScaledVector(n, r * 0.28), n, r * 0.67, r, ink, 850)
  c.oval(p.clone().add(v(0.29, 0.35, side * 0.89).multiplyScalar(r)), n, r * 0.13, r * 0.21, pearl, 120)
}
function bird(c: Cloud, s: PartSpec, base: V, accent: V) {
  const humming = s.shape === 'hummingbird',
    beak = (humming ? 1.63 : 0.53) * (s.point ?? 1)
  const throat = s.tip ? hex(s.tip) : humming ? rgb(0xf02456) : pearl
  const back = base.clone().lerp(night, 0.44)
  const axis = v(0.84, 0.54, 0),
    { ray } = frame(axis)
  // Tapered breast, iridescent mantle and a scalloped gorget
  for (let i = 0; i < 33900; i++) {
    const u = c.jitter(),
      a = c.rand() * tau
    const n = ray(a),
      r = Math.sqrt(1 - u * u) * (0.63 + 0.14 * u) * (humming ? 1 : 1.19)
    const p = v(-0.19, -0.25, 0)
      .addScaledVector(axis, u * 1.54)
      .addScaledVector(n, r)
    const t = Math.cos(a * 19 + Math.sin(37 * u)) * 0.018
    const col = base
      .clone()
      .lerp(pearl, sat((-n.y - 0.14) * 1.7))
      .lerp(back, sat(0.12 - u) * 0.44)
    if (n.y < -0.17 + t && u > 0.44 + t + 0.14 * Math.abs(n.z)) col.copy(throat)
    c.put(p, col, 0.82 + c.rand() * 0.41, 0.73 + 0.21 * n.y + 0.31 * c.rand() + t * 4)
  }
  const head = v(0.83, 0.54, 0)
  for (let i = 0; i < 14200; i++) {
    const a = c.rand() * tau,
      y = c.jitter(),
      r = Math.sqrt(1 - y * y),
      n = v(r * cos(a), y, r * sin(a))
    const p = head.clone().addScaledVector(n, 0.528)
    const col = y < -0.27 && n.x > -0.58 ? throat : y < -0.07 && y > -0.23 && n.x < -0.08 ? pearl : base
    c.put(p, col, 0.94, 0.64 + 0.32 * y + 0.45 * c.rand() + 0.23 * Math.max(0, n.x))
  }
  for (const sign of [-1, 1]) eye(c, v(0.94, 0.616, 0.494 * sign), sign, 0.101)
  for (let i = 0; i < 6000; i++) {
    const t = c.rand(),
      a = c.rand() * tau,
      r = (0.114 + 0.095 * Number(!humming)) * (1 - t) ** 0.78
    const p = v(1.23 + t * beak, 0.51 + t * 0.12 - 0.18 * t * t + r * cos(a), r * sin(a))
    c.put(p, night.clone().lerp(pearl, 0.15 + 0.27 * Math.max(0, cos(a))), 0.9, 0.75 + c.rand() * 0.42)
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const f = j / 4
      c.oval(
        v(-1.56 - 0.17 * f, -1.05 - 0.33 * f, sign * (0.08 + 0.17 * f)),
        v(-1, -0.31 - 0.7 * f, sign * 0.19),
        1.04,
        0.108,
        j === 4 ? base : back,
        1190,
      )
    }
    // Individual vanes laid across a curved airfoil with a light central shaft.
    for (let j = 0; j < 17; j++) {
      const f = j / 16
      const root = v(0.13 - 0.96 * f, 0.26 - 0.33 * f, 0.23 * sign)
      const tip = v(-1.03 - 1.69 * sin(f * 1.75), 2.96 - 2.59 * f ** 1.37, sign * (1.9 - 0.75 * f))
      if (sign < 0) {
        tip.x += 0.92
        tip.y += 0.12
      }
      const along = tip.sub(root).multiplyScalar(s.width ?? 1)
      const normal = v(-along.y, along.x, 0).normalize()
      for (let i = 0; i < 2270; i++) {
        const t = c.rand(),
          cross = c.jitter()
        const p = root
          .clone()
          .addScaledVector(along, t)
          .addScaledVector(normal, cross * 0.216 * sin(Math.PI * t) ** 0.48)
        p.y += 0.31 * sin(t * Math.PI)
        p.z += sign * (0.29 * sin(t * Math.PI) + 0.037 * cross)
        const col = base
          .clone()
          .lerp(accent, sat(t * 1.42))
          .lerp(night, 0.34 * t + 0.22 * f)
        const shaft = Math.abs(cross) < 0.042
        if (shaft) col.lerp(pearl, 0.5)
        const rib = 0.09 * sin(280 * t + 12 * Math.abs(cross))
        c.put(
          p,
          col,
          0.81 + c.rand() * 0.35,
          0.86 + rib + 0.17 * cross + 0.29 * c.rand() - (sign < 0 ? 0.25 : 0),
          'wing',
        )
      }
    }
  }
}
function butterfly(c: Cloud, s: PartSpec, base: V, accent: V) {
  const moth = s.shape === 'moth'
  c.oval(v(0, -0.27, 0), v(0, 1, 0), 1.24, 0.148, night, 4800)
  c.oval(v(0, 0.42, 0.05), v(0, 1, 0), 0.51, 0.207, base.clone().lerp(ink, 0.65), 3200)
  c.oval(v(0, 0.93, 0.06), v(0, 1, 0), 0.21, 0.197, ink, 1400)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 1180; i++) {
      const t = c.rand(),
        r = (moth ? 0.093 : 0.014) * sin(Math.PI * t) + 0.014
      c.put(
        v(
          side * (0.074 + 0.84 * t ** 1.6) + c.jitter() * r,
          0.99 + 1.52 * t - 0.32 * t ** 4,
          0.07 + 0.33 * t,
        ),
        t > 0.94 ? pearl : accent,
        0.86,
      )
    }
    for (const upper of [false, true])
      for (let i = 0; i < 33000; i++) {
        const u = c.rand(),
          t = Math.sqrt(c.rand())
        const a = upper ? -0.17 + 1.1 * u : -1.41 + 1.55 * u
        const edge = upper ? 2.28 + 1.64 * sin(2.36 * u) - 1.32 * u ** 6 : 1.36 + 1.28 * sin(2.86 * u)
        const lobes = upper ? 10 : 8
        const vein = Math.abs(sin(Math.PI * lobes * u + 0.52 * sin(t * 5)))
        const r = t * (edge + 0.065 * vein + (moth && !upper ? 1.2 * Math.exp(-600 * (u - 0.24) ** 2) : 0))
        const x = r * cos(a),
          y = r * sin(a)
        const p = v(
          side * (0.083 + x * (s.width ?? 1)),
          y + (upper ? 0.36 : -0.12),
          0.12 * x + 0.17 * sin(4 * u) * t + (upper ? 0.09 : 0) + 0.047 * vein,
        )
        const rim = t > 0.89 + 0.017 * sin(29 * u)
        const spot = Math.hypot((u - (upper ? 0.6 : 0.48)) * 1.28, t - 0.69)
        const col = base
          .clone()
          .lerp(accent, sat((t - 0.41) * 1.92))
          .lerp(ink, sat(0.87 - 1.95 * t))
        if (rim || vein < 0.084 / t || Math.abs(t - 0.855) < 0.008) col.copy(night)
        if (rim && Math.hypot((t - 0.939) * 2.4, vein - 1) < 0.065) col.copy(pearl)
        if ((moth || !upper) && spot < 0.155)
          col.copy(spot > 0.137 ? ink : spot > 0.099 ? pearl : spot > 0.061 ? accent : ink)
        c.put(
          p,
          col,
          0.84 + c.rand() * 0.37,
          0.78 + 0.31 * c.rand() + 0.13 * vein + 0.08 * sin(36 * u + t * 23),
          'wing',
        )
      }
  }
}
function fish(c: Cloud, s: PartSpec, base: V, accent: V) {
  const koi = s.shape === 'koi'
  for (let i = 0; i < 56500; i++) {
    const u = c.jitter(),
      a = tau * c.rand(),
      r = Math.sqrt(1 - u * u) * (0.85 + 0.39 * u)
    const p = v(0.48 + u * 2.24, cos(a) * r, sin(a) * r * 0.69)
    const pattern = sin(p.x * 5 + sin(a * 3)) + cos(5 * a + 2 * u) + 0.43 * sin(12 * u - 7 * a)
    const col = base.clone().lerp(accent, koi ? sat((pattern - 0.5) * 6) : sat(0.5 - u + 0.2 * sin(a * 4)))
    const glitter = 0.15 * Math.sin(a * 28 + 3 * cos(63 * u))
    c.put(p, col, 1, 0.84 + 0.16 * cos(a) + glitter + 0.24 * c.rand())
  }
  for (const side of [-1, 1]) {
    eye(c, v(2.14, 0.19, 0.504 * side), side, 0.136)
    for (let fin = 0; fin < 3; fin++)
      for (let i = 0; i < 11500; i++) {
        const u = c.rand(),
          t = c.rand(),
          rib = sin(u * 84)
        const len = (1 + 0.09 * rib) * (s.width ?? 1)
        const p =
          fin === 0
            ? v(-1.32 - t * (1.68 - 0.58 * u) * len, side * (1 - u) * t * 1.63 * len, 0.14 * sin(u * 13) * t)
            : fin === 1
              ? v(
                  0.96 - 2.29 * u - t * 0.76,
                  side * (0.41 + 0.98 * t * sin(Math.PI * u) ** 0.55 * len),
                  0.13 * t * sin(12 * u),
                )
              : v(
                  1.42 - t * (1.31 + 0.29 * u),
                  -0.14 - t * u * 0.91,
                  side * (0.38 + 0.66 * t * sin(Math.PI * u) ** 0.55),
                )
        c.put(
          p,
          accent
            .clone()
            .lerp(base, t)
            .lerp(pearl, 0.32 * t * t),
          0.95,
          0.76 + 0.25 * rib + 0.23 * c.rand(),
        )
      }
  }
}
export function fauna(c: Cloud, s: PartSpec, base: V, accent: V) {
  if (s.shape === 'bird' || s.shape === 'hummingbird') bird(c, s, base, accent)
  else if (s.shape === 'butterfly' || s.shape === 'moth') butterfly(c, s, base, accent)
  else fish(c, s, base, accent)
}
