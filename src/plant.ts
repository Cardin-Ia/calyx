import { CubicBezierCurve3 } from 'three'
import { Cloud, rgb, v, frame, tau, PI, sin, cos, abs, pow, type V } from './particles'
import type { Design } from './design'
type Plant = Cloud & {
  tube: (curve: CubicBezierCurve3, r: number, c: V, end: V, taper: number, part: 'stem') => void
  leaf: (start: V, delta: V, w: number, arch: number, roll: number, tint: number | null) => void
}
const up = v(0, 1, 0)
export function growPlant(g: Plant, d: Design) {
  const plan = d.growth!
  const { rand, jitter } = g
  const green = d.leaf ?? 0x88c265,
    stalk = rgb(green)
  const color = (n: number) => rgb(d.dyed && !plan.mix ? d.base : n)
  const tube = (a: V, b: V, r: number, c: V, end = c, taper = 0.5) =>
    g.tube(
      new CubicBezierCurve3(a, a.clone().lerp(b, 0.3), a.clone().lerp(b, 0.6), b),
      r,
      c,
      end,
      taper,
      'stem',
    )
  const heads = plan.count
  for (let i = 0; i < heads; i++) {
    const form = plan.parts[i % plan.parts.length]
    const x = heads === 1 ? 0 : (i / (heads - 1) - 0.5) * Math.min(4.3, (heads - 1) * 1.7)
    const top = (plan.short ? 1.25 : 3.52) - abs(x) * 0.37 + jitter() * 0.24
    const root = v(x * 0.16, -3.79, jitter() * 0.24)
    const tip = v(x, top, jitter() * 0.9)
    const stretch = plan.bend * (1 + abs(x) * 0.7)
    const path = new CubicBezierCurve3(
      root,
      v(x * 0.22, -0.45, tip.z * 0.2),
      v(x * 0.52, top * 0.7 + stretch, tip.z),
      tip,
    )
    const at = (t: number) => {
      const p = path.getPoint(t)
      if (plan.twist || form === 6) {
        p.x += sin(t * 14 + i) * 0.43 * t
        p.z += cos(t * 14 + i) * 0.43 * t
      }
      return p
    }
    const dir = (t: number) =>
      at(t + 0.0001)
        .sub(at(t - 0.0001))
        .normalize()
    const leafTint = d.leaf ?? (form >= 3 && form !== 7 && d.dyed && !plan.mix ? d.base : green)
    if (form === 9) {
      const radius = heads > 1 ? 1.32 : 3
      const base = v(x, -radius * 0.84, tip.z)
      const axis = v(jitter() * 0.2, 0.7, 1).normalize()
      const { ray } = frame(axis)
      for (let k = 0; k < 58; k++) {
        const f = k / 58,
          a = k * 2.4,
          r = radius * (1 - f * 0.88)
        const out = ray(a)
        g.leaf(
          base.clone().addScaledVector(axis, radius * f * 0.7),
          out.multiplyScalar(r).addScaledVector(axis, radius * (0.28 + 0.65 * f)),
          r * 0.235,
          0.15,
          cos(a) * 0.42,
          leafTint,
        )
      }
      continue
    }
    if (form === 10) {
      const spine = (p: V, h: number, r: number) => {
        const c = color(d.leaf ?? 0x48c890)
        for (let j = 0; j < r * h * 47000 * g.density; j++) {
          const a = tau * rand(),
            t = rand(),
            ridge = pow((cos(12 * a) + 1) * 0.5, 0.6)
          const width = r * (0.81 + 0.19 * ridge) * Math.sqrt(1 - Math.max(0, ((t - 1) * h) / r + 1) ** 2)
          const q = p.clone().add(v(width * cos(a), t * h, width * sin(a)))
          g.put(q, c, 1, 0.37 + 0.35 * ridge + 0.28 * sin(a) + 0.29 * rand(), 'stem')
          if (ridge > 0.99 && sin(t * h * 23) > 0.94) g.dust(q, rgb(0xffe4ad), 0.15)
        }
      }
      const w = heads > 1 ? 0.34 : 0.58
      spine(root, top + 3.7, w)
      for (const s of [-1, 1]) {
        const a = root.clone().addScaledVector(up, 1.6 + rand() * 1.4),
          b = a.clone().add(v(s * w * 2.9, 0.43, 0.35))
        tube(a, b, w * 0.58, color(d.leaf ?? 0x48c890), color(d.leaf ?? 0x48c890), 1)
        spine(b, 1.23 + rand() * 1.4, w * 0.58)
      }
      continue
    }
    const end = form === 0 ? 0.62 : form === 1 || form === 2 ? 0.89 : 1
    const wood = form === 7 || form === 8
    const base = wood ? rgb(0x905538) : stalk.clone().multiplyScalar(0.56)
    const w = form === 5 ? 0.124 : wood ? 0.083 : form === 4 ? 0.034 : 0.051
    for (let j = 0; j < 44; j++) {
      const t = j / 44
      tube(
        at(t * end),
        at(((j + 1) / 44) * end),
        w * (1 - (wood ? 0.83 : 0.28) * t),
        base.clone().lerp(stalk, t),
        stalk.clone().multiplyScalar(0.74),
        1,
      )
    }
    if (form <= 3 && !d.bare)
      for (let j = 0; j < (form === 3 ? 13 : 6); j++) {
        const a = j * 2.4 + i
        const rise = 2.7 + rand() * 3.45
        const spread = (1.12 + rand() * 1.78) * (1.15 - 0.24 * abs(x))
        const start = at(rand() * 0.12)
        const roll = jitter()
        const shade = rgb(leafTint).multiplyScalar(0.68 + 0.32 * rand())
        for (let k = 0; k < 11000 * g.density; k++) {
          const t = rand(),
            s = jitter(),
            waist = 0.13 * d.width * (1 - t * t)
          const q = start
            .clone()
            .add(v(cos(a) * spread * t * t, rise * t - stretch * t ** 4 * 1.24, sin(a) * spread * t * t))
          q.x += waist * s * cos(t * 3 + roll)
          q.z += waist * (s * sin(t * 3 + roll) + s * s * 0.4)
          const light =
            0.25 +
            0.45 * t +
            0.15 * s +
            0.16 * rand() +
            0.26 * pow(abs(s), 21) +
            0.38 * pow(1 - abs(s), 29) +
            0.056 * cos(31 * s)
          g.put(q, shade, 1, light, 'stem')
        }
      }
    if (form === 0) {
      const axis = v(x * 0.105 + 0.04, 1, jitter() * 0.15).normalize(),
        { ray } = frame(axis),
        p = at(0.62)
      const height = Math.max(1.18, top - p.y - 0.54)
      const c = color(0x894524)
      tube(p, p.clone().addScaledVector(axis, height + 0.57), 0.031, rgb(0xb17736), rgb(0xffdf9c))
      for (let k = 0; k < 54500 * g.density; k++) {
        const t = rand(),
          a = tau * rand(),
          r = 0.207 * d.width * pow(sin(PI * t), 0.102) * (0.96 + 0.09 * rand())
        const q = ray(a)
          .multiplyScalar(r)
          .addScaledVector(axis, height * t)
          .add(p)
        const pigment = c.clone().lerp(rgb(0xffdfa6), 0.22 * pow(t, 6) + 0.24 * pow(rand(), 13))
        g.put(q, pigment, 1, 0.64 + 0.33 * cos(a) + 0.4 * rand(), 'petal')
        if (rand() < 0.053) g.dust(q, pigment, 0.09)
      }
    } else if (form === 1 || form === 2) {
      const grain = form === 2
      const c = color(grain ? 0xffcb65 : 0xffdfbe)
      const count = grain ? 54 : 265
      for (let j = 0; j < count; j++) {
        const t = j / count,
          a = j * 2.4
        const u = 0.56 + t * 0.31,
          axis = dir(u),
          out = frame(axis).ray(a)
        const p = at(u),
          delta = axis
            .clone()
            .multiplyScalar(0.46 + rand() * 0.44)
            .addScaledVector(out, (grain ? 0.18 : 0.65) * (0.99 - 0.76 * t) * rand() + 0.09)
        const q = p.clone().add(delta)
        tube(p, q, grain ? 0.011 : 0.005, c.clone().multiplyScalar(0.48), c)
        if (grain) g.oval(p.clone().lerp(q, 0.57), delta, 0.25, 0.084, c, 810)
        else
          for (let k = 0; k < 13; k++) {
            const pos = p.clone().lerp(q, 0.3 + rand() * 0.7)
            g.oval(pos, delta, 0.09, 0.015, c, 19)
            g.dust(pos, c, 0.14)
          }
      }
    } else if (form >= 4) {
      const count = form === 4 ? 33 : form === 5 ? 7 : 12
      for (let j = 0; j < count; j++) {
        const f = j / count,
          t = 0.22 + 0.76 * f,
          p = at(t)
        const s = j % 2 ? 1 : -1
        if (form === 5) g.oval(p, dir(t), 0.046, 0.15, stalk, 1100)
        if (d.bare) continue
        for (const sign of form === 4 ? [s, -s] : [s]) {
          const fern = form === 4
          const r = (fern ? 1.64 : 1.03) * (1 - 0.72 * f) * (heads > 1 ? 0.78 : 1)
          const delta = v(sign * r, r * 0.36 + 0.15, sin(j * 1.8) * r * 0.58)
          const q = p.clone().addScaledVector(delta, wood ? 0.82 : 0.17)
          tube(p, q, 0.023, base, stalk)
          if (wood || form === 5)
            for (let k = 0; k < 4; k++) {
              const pos = p.clone().lerp(q, k * 0.23 + 0.3)
              g.leaf(
                pos,
                v(sign * (0.36 + 0.46 * rand()), jitter() * 0.85, 0.5 * jitter()),
                form === 5 ? 0.096 : 0.205,
                0.16,
                jitter(),
                leafTint,
              )
              if (form === 7) {
                const b = pos.clone().add(v(jitter() * 0.24, jitter() * 0.2, 0.12))
                g.oval(b, up, 0.139, 0.135, color(0xe72b50), 1800)
                g.oval(b.clone().add(v(-0.042, 0.06, 0.108)), up, 0.022, 0.014, rgb(0xffddbe), 50)
              }
            }
          else g.leaf(q, delta, fern ? 0.107 * (1 - 0.6 * f) : 0.38, 0.12, jitter() * 0.56, leafTint)
        }
      }
    }
  }
}
