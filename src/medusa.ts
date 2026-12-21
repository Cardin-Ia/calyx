import { Cloud, rgb, v, sin, cos, abs, pow, PI, tau, type V } from './particles.ts'
import type { PartSpec } from './part.ts'

// All the tissues share a local coordinate system. The margin, canals and
// tentacle roots meet at exactly the same scalloped curve.
export function medusa(c: Cloud, s: PartSpec, body: V) {
  const rand = c.rand,
    jitter = c.jitter
  const rim = s.accent ? rgb(parseInt(s.accent.slice(1), 16)) : body.clone().lerp(rgb(0xbaffff), 0.55)
  const ice = rim.clone().lerp(rgb(0xffffff), 0.53)
  const filament = s.tip ? rgb(parseInt(s.tip.slice(1), 16)) : body
  const deep = body.clone().multiply(v(0.53, 0.39, 0.85))
  const R = s.radius ?? 2.04,
    H = s.height ?? 1.76,
    L = s.width ?? 1
  const lobes = 16
  function bell(a: number, t: number) {
    const b = t * 1.66,
      scallop = cos(a * lobes)
    const radius = R * sin(b) * (1 + 0.018 * cos(8 * a) * t + 0.018 * scallop * t ** 5)
    return v(
      radius * cos(a),
      1.57 + H * cos(b) + t ** 4 * (0.095 * scallop + 0.028 * sin(a * 48) + 0.038 * sin(5 * a)),
      radius * sin(a),
    )
  }
  // Transparent dome with luminous radial canals and a double, pleated lip.
  for (let i = 0; i < 65000; i++) {
    const a = tau * rand(),
      t = Math.sqrt(rand())
    const p = bell(a, t)
    const seam = pow(0.5 + 0.5 * cos(16 * a + 0.36 * sin(13 * t)), 32)
    const spec = pow(Math.max(0, (0.74 * p.z) / R - (0.54 * p.x) / R + 0.42 * cos(t * 1.66)), 24)
    const color = deep
      .clone()
      .lerp(body, 0.28 + 0.35 * cos(a * 8) * t + 0.35 * rand())
      .lerp(rim, 0.37 * seam + 0.41 * t ** 8 + 0.66 * spec)
    c.put(p, color, 0.45 + 0.5 * rand(), 0.42 + 0.49 * rand() + 0.12 * cos(36 * a))
  }
  for (let j = 0; j < 32; j++) {
    const phase = (j * tau) / 32
    for (let i = 0; i < 415; i++) {
      const t = rand(),
        a = phase + 0.019 * sin(t * 14 + j) + jitter() * 0.006
      const p = bell(a, t)
      c.put(p, rim, 0.42 + 0.38 * rand(), (0.55 + 0.44 * rand()) * (j % 2 ? 0.66 : 1))
      if (i % 2 === 0) c.put(bell(a + 0.075 * sin(PI * t), t), body, 0.59, 0.81)
    }
  }
  for (let i = 0; i < 16000; i++) {
    const a = rand() * tau,
      t = rand()
    const p = bell(a, 1)
    p.y -= t * (0.12 + 0.066 * sin(48 * a))
    const k = 1 + 0.02 * sin(97 * a + 3 * t) * t
    p.x *= k
    p.z *= k
    c.put(p, t < 0.1 || t > 0.94 ? ice : rim, 0.61 + rand() * 0.39, 0.53 + 0.62 * rand())
  }
  // Bioluminescent clover under the bell.
  for (let i = 0; i < 8500; i++) {
    const a = tau * rand(),
      r = (0.36 + 0.24 * cos(4 * a) + 0.05 * jitter()) * R
    c.put(
      v(r * cos(a), 1.72 + 0.2 * cos(4 * a) + 0.13 * jitter(), r * sin(a)),
      rim,
      0.8,
      0.55 + 0.46 * rand(),
    )
  }
  // Voluminous, folded oral arms. The ruffle wavelength decreases toward the tips.
  for (let j = 0; j < 4; j++) {
    const a = (j * PI) / 2 + 0.45
    for (let i = 0; i < 7350; i++) {
      const t = rand(),
        u = jitter(),
        b = a + 3 * t + 0.56 * sin(10 * t + a)
      const r = 0.34 + 0.36 * sin(5 * t + a) * t + 0.31 * t
      const w = u * (0.08 + 0.33 * sin(PI * t) ** 0.6) * (1 - 0.5 * t)
      const fold = sin(68 * t + 20 * t * t + 3 * u + a) * w
      const p = v(
        r * cos(b) + w * cos(b + 8 * t) + fold * 0.47,
        1.65 - L * t * (3.4 + 0.56 * sin(a)) + fold * 0.52,
        r * sin(b) + w * sin(b + 8 * t) + fold * 0.4,
      )
      c.put(
        p,
        body.clone().lerp(ice, 0.65 * pow(abs(u), 4) + 0.12 * rand()),
        0.72 + rand() * 0.36,
        0.54 + 0.42 * rand(),
      )
    }
  }
  const count = s.count ?? 34
  for (let j = 0; j < count; j++) {
    const a = (tau * j) / count,
      start = bell(a, 1)
    const len = L * (2.5 + 2.63 * rand()),
      phase = tau * rand(),
      freq = 6 + rand() * 9
    for (let i = 0; i < Math.floor(25100 / count); i++) {
      const t = rand(),
        w = 0.012 * (1 - t) + 0.003
      const p = start.clone().multiplyScalar(1 - 0.44 * t + 0.13 * sin(t * 7) * t)
      p.x += 0.35 * t * sin(freq * t + phase) + 0.48 * t * t + w * jitter()
      p.z += 0.41 * t * cos(freq * t + phase) + w * jitter()
      p.y = start.y - len * t
      const bead = pow(0.5 + 0.5 * cos(85 * t + phase), 12)
      c.put(p, filament.clone().lerp(ice, 0.14 + 0.51 * bead), 0.66 + 0.42 * bead, 0.6 + 0.46 * rand())
    }
  }
}
