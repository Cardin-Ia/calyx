import { growPlant } from './plant'
import { design, type Design } from './design'
import { CubicBezierCurve3, Quaternion } from 'three'
import { cherryBlossom, findBloom, type Patch } from './blooms'
import { Cloud, castable, rgb, v, frame, abs, sat, pow, sin, cos, PI, tau, sqrt, smooth, type V } from './particles'

export const exhibits = [
  ['Lily', 'Stargazer Lily', 'Lilium orientalis'],
  ['Rose', 'Garden Rose', 'Rosa × hybrida'],
  ['Spider Lily', 'Spider Lily', 'Lycoris radiata'],
  ['Sunflower', 'Sunflower', 'Helianthus annuus'],
  ['Lavender', 'Lavender', 'Lavandula angustifolia'],
  ['Hydrangea', 'Hydrangea', 'Hydrangea macrophylla'],
  ['Bouquet', 'Mixed Bouquet', 'Flora composita'],
  ['Lotus', 'Blue Lotus', 'Nymphaea caerulea'],
  ['Poppy', 'Iceland Poppy', 'Papaver nudicaule'],
  ['Tulip', 'Silk Tulip', 'Tulipa gesneriana'],
  ['Silent Princess', 'Silent Princess', ''],
]
// Numbers 11 to 15 belong to saved scenes, designs, arrangements and keepsakes.
Object.assign(exhibits, {
  16: ['Sego Lily', 'Sego Lily', 'Calochortus nuttallii'],
  17: ['Peony', 'Garden Peony', 'Paeonia lactiflora'],
  18: ['Daisy', 'Oxeye Daisy', 'Leucanthemum vulgare'],
  19: ['Iris', 'Bearded Iris', 'Iris × germanica'],
  20: ['Cherry Blossom', 'Cherry Blossom', 'Prunus serrulata'],
  21: ['Dahlia', 'Coral Dahlia', 'Dahlia pinnata'],
  22: ['Calla Lily', 'Calla Lily', 'Zantedeschia aethiopica'],
})
// The order of the collection. Numbers never change, so old scenes still open.
export const order = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 16, 17, 18, 19, 20, 21, 22, 6]
const up = v(0, 1, 0),
  gold = rgb(0xffbb42),
  cream = rgb(0xfff4bc)
const pink = rgb(0xff97bd),
  white = rgb(0xffedf8)
class Garden extends Cloud {
  tube(curve: CubicBezierCurve3, r: number, c: V, end: V = c, taper = 1, part?: 'stem') {
    if (this.casting) {
      // One reference for the whole stem keeps the tube from twisting shut.
      const chord = curve.v3.clone().sub(curve.v0)
      const side = abs(chord.z) > 0.8 * chord.length() ? v(1, 0, 0) : v(0, 0, 1)
      this.sheet(curve.getLength() * (260 + 1500 * r), () => {
        const t = this.rand(),
          a = this.rand() * tau
        const n = curve.getTangent(t),
          x = v().crossVectors(side, n).normalize(),
          y = v().crossVectors(n, x)
        this.put(
          curve.getPoint(t).addScaledVector(x.multiplyScalar(cos(a)).addScaledVector(y, sin(a)), r * (1 + (taper - 1) * t)),
          c.clone().lerp(end, t),
          1,
          0.95,
          part,
        )
      })
      return
    }
    this.mist(1, () => {
      const steps = Math.ceil(curve.getLength() * 86)
      for (let i = 0; i <= steps; i++) {
        const t = i / steps,
          pt = curve.getPoint(t),
          { ray } = frame(curve.getTangent(t))
        const color = c.clone().lerp(end, t)
        for (let k = 0; k < (r * 220 + 2) * this.density; k++) {
          const a = this.rand() * tau,
            dir = ray(a)
          const pt2 = pt.clone().addScaledVector(dir, r * (1 + (taper - 1) * t))
          this.put(
            pt2,
            color,
            0.68 + this.rand() * 0.7,
            0.77 + 0.32 * this.rand() + 0.4 * dir.dot(v(-0.6, 0.5, 0.5)),
            part,
          )
        }
      }
    })
  }
  stem(p: V, base = 0, r = 0.045, bend = -0.3) {
    const bottom = v(base, -4, -0.32),
      d = p.clone().sub(bottom)
    const path = new CubicBezierCurve3(
      bottom,
      bottom
        .clone()
        .addScaledVector(d, 0.42)
        .add(v(bend, 0, 0)),
      p.clone().add(v(bend * 0.55, -d.y * 0.28, 0)),
      p,
    )
    this.tube(path, r, rgb(0x21674b), rgb(0x8aa642), 0.72, 'stem')
    return path
  }
  leaf(start: V, delta: V, w: number, arch: number, roll = 0, tint: number | null = null) {
    const dir = delta.clone().normalize(),
      side = v()
        .crossVectors(v(0, 0, 1), dir)
        .normalize()
        .applyAxisAngle(dir, roll)
    const count = delta.length() * w * 6400 * this.density
    const edge = rgb(0xbade86),
      green = rgb(tint ?? 0x56dba2)
    this.sheet(count, () => {
      const t = this.rand(),
        s = this.jitter(),
        b = sin(t * PI),
        m = abs(s)
      const pos = start
        .clone()
        .addScaledVector(delta, t)
        .addScaledVector(side, s * w * pow(b, 0.85) * (1.3 - 0.75 * t))
      pos.y += arch * b
      pos.z += w * b * (m * 0.46 + 0.4 * s * sin(t * 5) + 0.2 * cos(s * 3)) + 0.07 * b
      const c = (tint === null ? rgb(0x115545) : green.clone().multiplyScalar(0.35)).lerp(
        green,
        0.26 + 0.29 * s + 0.19 * cos(t * 5) + 0.23 * sin(7 * t + s),
      )
      c.lerp(edge, 0.53 * pow(m, 18) + 0.48 * Math.exp(-m * 36) + 0.22 * t)
      const l =
        (0.67 + this.rand() * 0.56 + 0.08 * sin(s * 54) + 0.14 * pow(abs(cos(t * 39 - m * 5)), 18)) *
        (0.46 + 0.57 * t)
      this.put(pos, c, 0.62 + this.rand() * 0.74, l)
      if (m > 0.91 && this.rand() < 0.21) this.dust(pos, green, 0.13)
    })
  }
  // A flower described as curved surfaces, the same one the wrapped bouquet and
  // the letter use. Grains cover every surface evenly and are lit by its slope.
  surfaces(patches: Patch[], p: V, axis: V, size: number, spin: number, count: number, open: 0 | 1 = 1) {
    const turn = new Quaternion().setFromUnitVectors(up, axis.clone().normalize()).multiply(new Quaternion().setFromAxisAngle(up, spin))
    const at = (patch: Patch, u: number, t: number) => patch.at(u, t, open).multiplyScalar(size).applyQuaternion(turn).add(p)
    const key = v(-0.5, 0.62, 0.6).normalize()
    const baked = patches.map((patch) => {
      const nu = Math.max(8, Math.min(60, patch.grid[0] * 5)),
        nv = Math.max(8, Math.min(60, patch.grid[1] * 5)),
        row = nv + 1
      const points: V[] = [],
        tones: V[] = []
      for (let i = 0; i <= nu; i++)
        for (let j = 0; j <= nv; j++) {
          points.push(at(patch, i / nu, j / nv))
          tones.push(patch.tone(i / nu, j / nv))
        }
      // A running total of area, so a random number lands on a cell in
      // proportion to its size.
      const reach = new Float64Array(nu * nv),
        lit = new Float32Array(nu * nv),
        x = v(),
        y = v()
      let area = 0
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++) {
          const k = i * row + j
          x.subVectors(points[k + row + 1], points[k])
          y.subVectors(points[k + 1], points[k + row])
          x.cross(y)
          const l = x.length()
          area += l
          reach[i * nv + j] = area
          const slope = l ? x.dot(key) / l : 0
          lit[i * nv + j] = 0.38 + 0.74 * abs(slope) + 0.1 * abs(x.z / (l || 1))
        }
      return { patch, nu, nv, row, points, tones, reach, lit, area }
    })
    const total = baked.reduce((sum, b) => sum + b.area, 0)
    for (const { patch, nu, nv, row, points, tones, reach, lit, area } of baked) {
      const petal = nu >= 20
      const middle = Math.round(nv * 0.6)
      const veins = petal ? Math.max(1, points[middle].distanceTo(points[nu * row + middle]) / 0.9) : 1
      const part = petal ? 'petal' : undefined
      const mix = (list: V[], k: number, f: number, g: number) =>
        list[k]
          .clone()
          .multiplyScalar((1 - f) * (1 - g))
          .addScaledVector(list[k + 1], (1 - f) * g)
          .addScaledVector(list[k + row], f * (1 - g))
          .addScaledVector(list[k + row + 1], f * g)
      this.sheet(Math.max(50, (count * area) / total) * this.density, () => {
        if (this.casting) {
          // Along first, then across, so the veins run from base to tip.
          // Rows close up toward the tip, where a petal rounds off quickly.
          const s = this.rand(),
            t = petal ? s * (1.7 - 0.7 * s) : s,
            u = this.rand()
          const tone = patch.tone(u, t),
            pale = (tone.x + tone.y + tone.z) / 3
          this.put(at(patch, u, t), tone, 1, 0.98 - 0.2 * pale ** 3, part)
          return
        }
        const wanted = this.rand() * area
        let low = 0,
          high = reach.length - 1
        while (low < high) {
          const mid = (low + high) >> 1
          if (reach[mid] < wanted) low = mid + 1
          else high = mid
        }
        const i = Math.floor(low / nv),
          j = low % nv,
          f = this.rand(),
          g = this.rand(),
          k = i * row + j
        const pos = mix(points, k, f, g),
          color = mix(tones, k, f, g)
        const rim = Math.max(abs(((i + f) / nu) * 2 - 1), (j + g) / nv)
        // Pale petals keep their folds and veins rather than glare.
        const pale = (color.x + color.y + color.z) / 3
        const x = ((i + f) / nu) * 2 - 1
        const vein = petal ? 1 - 0.17 * pow(abs(cos(x * 25 + 2.4 * x * ((j + g) / nv))), 9) : 1
        const light = (lit[low] * vein * (0.88 + 0.22 * this.rand()) + 0.16 * smooth(0.93, 1, petal ? rim : 0)) * (1.12 - 0.42 * pale * pale)
        this.put(pos, color, 0.78 + 0.5 * this.rand(), light, part)
        if (petal && rim > 0.95 && this.rand() < 0.05) this.dust(pos, color, 0.06 * size)
      }, undefined, veins)
    }
  }
  bloom(id: string, p: V, axis: V, size: number, count: number, spin = 0, open: 0 | 1 = 1) {
    this.surfaces(findBloom(id)!.head(), p, axis, size, spin, count, open)
  }
  // Specimens of the flowers that first grew in the wrapped bouquet.
  specimen(id: number) {
    const stalk = (p: V, base = 0, bend = -0.3, r = 0.051) => this.stem(p, base, r, bend)
    if (id === 16) {
      const a = v(-0.5, 0.92, 0.1),
        b = v(1.42, -0.62, -0.35),
        c = v(1.28, 1.72, -0.9)
      const s = stalk(a, -0.05, -0.36, 0.044)
      stalk(b, 0.1, 0.36, 0.038)
      stalk(c, 0.04, 0.42, 0.034)
      this.bloom('sego-lily', a, v(-0.16, 0.62, 1), 2.12, 330000, 0.52)
      this.bloom('sego-lily', b, v(0.62, 0.72, 0.75), 1.36, 150000, 0.1)
      this.bloom('sego-lily', c, v(0.26, 1, 0.12), 1.02, 60000, 0, 0)
      // Leaves as narrow as grass.
      this.leaf(s.getPoint(0.04), v(-2.1, 2.5, 0.5), 0.1, 0.5, 0.3)
      this.leaf(s.getPoint(0.02), v(2.2, 1.9, 0.6), 0.1, 0.62, -0.3)
      this.leaf(s.getPoint(0.2), v(-1.2, 1.7, 0.7), 0.075, 0.3, 0.2)
      this.leaf(s.getPoint(0.12), v(0.9, 2.3, -0.5), 0.08, 0.3, -0.2)
    } else if (id === 17) {
      const a = v(-0.2, 0.62, 0),
        b = v(1.86, -0.75, -0.8)
      const s = stalk(a)
      stalk(b, 0.07, 0.42)
      this.bloom('peony', a, v(-0.14, 0.72, 1), 2.12, 470000, 0.3)
      this.bloom('peony', b, v(0.55, 1, 0.3), 0.98, 75000, 0, 0)
      this.leaf(s.getPoint(0.42), v(-2.3, 0.95, 0.4), 0.42, 0.55, 0.55)
      this.leaf(s.getPoint(0.3), v(-1.7, 0.2, 1), 0.34, 0.5, 0.3)
      this.leaf(s.getPoint(0.2), v(2, 0.7, 0.8), 0.4, 0.44, -0.5)
    } else if (id === 18) {
      for (const [x, y, z, r, tip, lean] of [
        [-0.35, 1.75, -0.4, 1.62, 0.5, -0.1],
        [1.55, 0.75, -0.5, 1.3, 0.55, 0.32],
        [-1.75, 0.15, 0, 1.3, 0.45, -0.34],
        [0.42, -0.72, 0.75, 1.42, 0.62, 0.08],
      ]) {
        const p = v(x, y, z)
        stalk(p, x * 0.12, x * 0.22, 0.042)
        this.bloom('daisy', p, v(lean, tip, 1), r, r * 88000, x)
      }
      for (const [x, y, w] of [
        [-1.7, 1.5, 0.16],
        [1.6, 1.3, 0.17],
        [-0.8, 2.1, 0.12],
        [1, 2.3, 0.12],
      ])
        this.leaf(v(x * 0.06, -3.7, 0), v(x, y, 0.4), w, 0.4, x * 0.2)
    } else if (id === 19) {
      const a = v(-0.42, 0.95, 0.1),
        b = v(1.55, -0.55, -0.6),
        c = v(1.15, 1.75, -0.9)
      stalk(a, -0.05, -0.2, 0.066)
      stalk(b, 0.1, 0.3, 0.052)
      stalk(c, 0.05, 0.3, 0.045)
      this.bloom('iris', a, v(-0.08, 1, 0.42), 1.78, 360000, 0.52)
      this.bloom('iris', b, v(0.3, 1, 0.5), 1.22, 150000, 0.1)
      this.bloom('iris', c, v(0.2, 1, 0), 1.2, 60000, 0, 0)
      this.leaf(v(-0.1, -3.9, 0), v(-1.9, 4.1, 0.1), 0.3, 0.2, 0.5)
      this.leaf(v(0.1, -3.9, 0.1), v(1.7, 3.6, 0.3), 0.3, 0.25, -0.5)
      this.leaf(v(0, -3.9, 0.2), v(-0.9, 2.9, 0.6), 0.24, 0.2, 0.3)
    } else if (id === 20) this.bough()
    else if (id === 21) {
      const a = v(-0.2, 0.92, 0),
        b = v(1.86, -0.85, -0.7)
      const s = stalk(a)
      stalk(b, 0.08, 0.4)
      this.bloom('dahlia', a, v(-0.14, 0.42, 1), 2.42, 470000)
      this.bloom('dahlia', b, v(0.6, 0.7, 0.75), 1.12, 120000, 1)
      this.leaf(s.getPoint(0.36), v(-2.3, 0.9, 0.35), 0.44, 0.58, 0.55)
      this.leaf(s.getPoint(0.18), v(1.9, 0.6, 0.8), 0.4, 0.42, -0.5)
    } else {
      for (const [x, y, z, r, spin] of [
        [-0.25, 0.75, -0.4, 1.95, 0.35],
        [-1.6, -0.75, 0.3, 1.45, -0.35],
        [1.4, -0.65, 0.4, 1.6, 0.6],
      ]) {
        const p = v(x, y, z)
        stalk(p, x * 0.12, x * 0.26, 0.085)
        this.bloom('calla', p, v(x * 0.22, 1, 0.42), r, r * 105000, spin)
      }
      for (const sign of [1, -1]) this.leaf(v(0, -3.85, -0.3), v(2.3 * sign, 3.1, -0.2), 0.5, 0.6, sign * 0.7)
    }
  }
  // A branch of cherry in full flower.
  bough() {
    const bark = rgb(0x4a2c30),
      young = rgb(0x8a5560)
    const main = new CubicBezierCurve3(v(-2.3, -4, -0.3), v(-1.7, -1.6, -0.1), v(0.5, -0.4, 0.1), v(1.9, 3.1, -0.3))
    this.tube(main, 0.13, bark, young, 0.3)
    const twigs = [
      [0.3, -1.15, 2.2, 0.35],
      [0.42, 1.95, 0.55, 0.45],
      [0.56, -1.35, 2.1, -0.4],
      [0.68, 1.35, 0.75, 0.3],
    ].map(([t, x, y, z]) => {
      const from = main.getPoint(t),
        to = from.clone().add(v(x, y, z))
      const twig = new CubicBezierCurve3(from, from.clone().add(v(x * 0.15, y * 0.5, z * 0.3)), from.clone().add(v(x * 0.7, y * 0.7, z)), to)
      this.tube(twig, 0.055, bark, young, 0.4)
      return twig
    })
    const chance = (n: number) => {
      const s = sin(n * 91.7 + 4.1) * 43758.5453
      return s - Math.floor(s)
    }
    let n = 0
    for (const [curve, many, start] of [[main, 19, 0.34], ...twigs.map((t) => [t, 9, 0.22])] as [CubicBezierCurve3, number, number][])
      for (let i = 0; i < many; i++) {
        const t = start + ((1 - start) * i) / (many - 1),
          a = n * 2.39996
        const { ray } = frame(curve.getTangent(t))
        // Blossoms turn toward the light in front.
        const out = ray(a).add(v(0, 0.15, 0.5)).normalize()
        const p = curve.getPoint(t).addScaledVector(out, 0.2 + 0.24 * chance(n))
        const shut = chance(n + 50) > 0.88
        this.surfaces(cherryBlossom(n), p, out.clone().add(v(0, 0.1, 0.55)), 1.02 + 0.3 * chance(n + 9), a, shut ? 2600 : 10500, shut ? 0 : 1)
        n++
      }
  }
  bud(p: V, dir: V, size: number) {
    const { n, ray } = frame(dir),
      mint = rgb(0xc3e375)
    this.sheet(12000 * size * this.density, () => {
      const t = this.rand(),
        a = this.rand() * tau,
        b = pow(sin(PI * t), 0.72)
      const pos = ray(a)
        .multiplyScalar(b * size * 0.2 * (1.18 - 0.44 * t + 0.09 * cos(a * 6)))
        .addScaledVector(n, size * 1.4 * t)
        .add(p)
      const c = rgb(0x3c7437)
        .lerp(mint, 0.22 + 0.21 * sin(a) + 0.24 * cos(a * 6))
        .lerp(pink, smooth(0.45, 0.94, t) * 0.91)
      this.put(pos, c, 0.75 + this.rand() * 0.45, 0.8 + this.rand() * 0.42)
    })
  }
  lily(p: V, axis: V, r: number, phase: number) {
    const { n, ray } = frame(axis)
    const magenta = rgb(0xf41954),
      wine = rgb(0x970033),
      throat = rgb(0xffd356)
    for (let k = 0; k < 6; k++) {
      const a = phase + (k * PI) / 3 + this.jitter() * 0.08,
        rad = ray(a),
        side = ray(a + PI / 2)
      const wide = k % 2 === 0,
        length = r * (0.91 + 0.15 * this.rand()),
        wave = this.rand() * tau
      const curl = (wide ? 0.86 : 0.68) + this.jitter() * 0.14,
        twist = this.jitter() * 0.24
      // Irregular dark freckles concentrated in the throat of each tepal.
      const spots = Array.from({ length: 58 }, () => [
        0.14 + this.rand() * 0.48,
        this.jitter() * 0.7,
        0.015 + this.rand() * 0.031,
      ])
      const count = length * length * (wide ? 5500 : 4050) * this.density
      this.sheet(count, () => {
        const t = this.rand(),
          s = this.jitter(),
          m = abs(s),
          b = sin(t * PI)
        const w = (wide ? 0.328 : 0.243) * pow(b, 0.74) * (0.64 + 0.72 * t)
        const u = t * (0.48 + 0.66 * t) - 0.16 * pow(t, 7) - 0.12 * m * m * b
        const h =
          t * (wide ? 1.37 : 1.15) -
          curl * pow(t, 2.98) -
          0.57 * pow(t, 7) +
          b *
            (0.097 * m * m - 0.037 * Math.exp(-m * 10) + s * twist * t + 0.019 * sin(s * 12 + t * 6 + wave)) +
          pow(m, 3) * b * (0.027 * sin(t * 37 + wave) + 0.019 * sin(t * 63 + wave))
        const pos = p
          .clone()
          .addScaledVector(rad, length * u)
          .addScaledVector(n, length * h)
          .addScaledVector(side, length * (s * w + 0.065 * sin(t * 4 + wave) * t))
        const rim = smooth(0.71, 0.997, m + 0.09 * sin(t * 14 + wave) + 0.09 * t) + smooth(0.89, 1, t)
        const c = wine.clone().lerp(magenta, smooth(0, 0.52, t) * 0.9 + 0.1)
        c.lerp(throat, 1 - smooth(0.055, 0.28, t + 0.13 * m)).lerp(
          pink,
          sat(0.2 * t + 0.28 * m + 0.13 * sin(13 * s + 2 * t)),
        )
        c.lerp(white, sat(rim * 0.96 + 0.24 * Math.exp(-m * 31)))
        let lit =
          (0.86 +
            0.21 * sin(t * 5 + wave + 0.9 * s) +
            0.08 * cos(8 * s + t * 6) +
            0.067 * sin(s * 44 + t * 6) +
            0.048 * sin(s * 133 + t * 15) +
            0.14 * pow(abs(cos(s * 39 + 1.5 * sin(t * 4 + wave))), 24)) *
          (0.67 + 0.57 * this.rand()) *
          (0.73 + 0.3 * smooth(0.1, 0.46, t)) *
          (wide ? 1.07 : 0.92)
        if (t < 0.69 && m < 0.78)
          for (const [x, y, sz] of spots) {
            if (abs(x - t) < sz && ((x - t) * 1.65) ** 2 + ((y - s) * 0.8) ** 2 < sz * sz) {
              lit *= 0.21
              break
            }
          }
        this.put(pos, c, 0.7 + 0.73 * this.rand(), lit, 'petal')
        if (this.rand() < 0.014 + rim * 0.11)
          this.dust(pos, white.clone().lerp(pink, 0.55), 0.19 + 0.09 * rim)
      })
    }
    for (let k = 0; k < 7; k++) {
      const a = k * 2.4,
        dir = ray(a),
        len = (k === 6 ? 0.92 : 0.62 + this.rand() * 0.19) * r
      const tip = p
        .clone()
        .addScaledVector(n, len)
        .addScaledVector(dir, k === 6 ? 0.035 : r * (0.17 + this.rand() * 0.15))
        .addScaledVector(up, 0.16 * r)
      const c1 = p.clone().addScaledVector(n, len * 0.39)
      this.tube(
        new CubicBezierCurve3(p, c1, tip.clone().addScaledVector(up, -0.2 * r), tip),
        r * 0.009,
        throat,
        cream,
        0.62,
      )
      this.oval(
        tip,
        ray(a + 1.37),
        r * (k === 6 ? 0.036 : 0.082),
        r * 0.025,
        k === 6 ? cream : rgb(0xff9325),
        750 * r,
      )
      for (let j = 0; j < 80; j++) this.dust(tip, gold, 0.17 * r)
    }
  }
  rose(p: V, axis: V, r: number) {
    const { n, ray } = frame(axis)
    for (let k = 0; k < 32; k++) {
      const a = k * 2.39996,
        layer = pow((k + 1) / 32, 0.92),
        twist = this.jitter() * 0.22
      const count = (1400 + 4600 * layer) * r * this.density
      this.sheet(count, () => {
        const s0 = this.rand(),
          s = this.jitter(),
          m = abs(s),
          // Solid petals have rounded shoulders. Loose light needs none.
          t = this.casting ? s0 * (1 - 0.34 * pow(m, 4)) : s0,
          b = sin(PI * t)
        const angle = a + s * (0.85 + 0.38 * pow(t, 0.4) - 0.44 * layer) + (0.64 - layer * 0.2) * t
        const lip = pow(t, 5)
        const f = 0.09 + layer * 0.66
        const radius =
          f * (0.24 + 0.69 * pow(t, 0.46) + 0.39 * lip) + 0.078 * (s + 1) * t + 0.026 * sin(6 * s + a) * lip
        const h =
          (1.12 - 0.56 * layer) * pow(t, 0.74) +
          0.25 * b -
          0.22 * m * m * t +
          twist * s * t +
          0.04 * sin(7 * s + a) * lip
        const pos = ray(angle)
          .multiplyScalar(radius * r)
          .addScaledVector(n, h * r)
          .add(p)
        const c = rgb(0x570221)
          .lerp(rgb(0xec123e), 0.09 + 0.91 * pow(t, 1.75))
          .lerp(rgb(0xff8187), lip * 0.85 + 0.13 * layer)
        c.lerp(white, pow(t, 44) * 0.72)
        this.put(
          pos,
          c,
          0.7 + 0.66 * this.rand(),
          (0.75 + 0.54 * this.rand()) * (0.86 + 0.21 * sin(angle + 3 * t) + 0.05 * sin(s * 73 + 3 * t)),
          'petal',
        )
        if (t > 0.94 && this.rand() < 0.45) this.dust(pos, pink, 0.12)
      })
    }
  }
  spider(p: V, axis: V, r: number, pigment = 0xff3b25) {
    const { n, ray } = frame(axis),
      red = rgb(pigment)
    for (let k = 0; k < 8; k++) {
      const a = (k * tau) / 8,
        d = ray(a),
        q = p
          .clone()
          .addScaledVector(d, r * 0.32)
          .addScaledVector(n, r * 0.19)
      this.tube(new CubicBezierCurve3(p, p, q, q), r * 0.018, rgb(0xbf4522), red, 1, 'stem')
      for (let j = 0; j < 6; j++) {
        const b = a + this.jitter() * 1.15,
          dir = ray(b),
          side = ray(b + PI / 2),
          length = r * (0.54 + 0.28 * this.rand())
        this.sheet(1420 * r * this.density, () => {
          const t = this.rand(),
            s = this.jitter()
          const pos = q
            .clone()
            .addScaledVector(dir, length * (t + 0.14 * sin(t * 6)))
            .addScaledVector(n, length * (0.44 * sin(t * 4) + 0.038 * sin(36 * t + s)))
            .addScaledVector(side, length * (0.09 * s * sin(PI * t) + 0.12 * sin(t * 8 + b)))
          const c = red.clone().lerp(rgb(0xffaaaa), pow(abs(s), 7) * 0.72)
          this.put(pos, c, 0.85 + this.rand() * 0.55, 0.56 + this.rand() * 0.69, 'petal')
          if (this.rand() < 0.04) this.dust(pos, red, 0.18)
        })
        const tip = q
          .clone()
          .addScaledVector(dir, r * (0.68 + this.rand() * 0.45))
          .addScaledVector(n, r * (0.47 + 0.44 * this.rand()))
        const c1 = q.clone().addScaledVector(n, r * 0.72)
        const c2 = tip
          .clone()
          .addScaledVector(dir, -0.15 * r)
          .addScaledVector(n, -0.47 * r)
        this.tube(new CubicBezierCurve3(q, c1, c2, tip), 0.009 * r, red, rgb(0xff7943), 0.48)
        this.oval(tip, side, r * 0.036, r * 0.016, gold, 140)
      }
    }
  }
  sunflower(p: V, axis: V, r: number) {
    const { n, ray } = frame(axis)
    for (let k = 0; k < 59; k++) {
      const a = k * 2.4,
        d = ray(a),
        side = ray(a + PI / 2),
        len = 0.57 + 0.19 * this.rand(),
        wave = this.jitter() * 0.13
      this.sheet(1450 * r * this.density, () => {
        const t = this.rand(),
          s = this.jitter(),
          b = sin(PI * t)
        const pos = p
          .clone()
          .addScaledVector(d, r * (0.32 + t * len))
          .addScaledVector(side, r * (0.12 * s * pow(b, 0.72) + 0.04 * t * sin(5 * t + a)))
          .addScaledVector(
            n,
            r *
              ((k % 3) * 0.04 +
                wave * t +
                0.088 * b -
                0.14 * t * t +
                0.035 * s * s * b +
                0.018 * sin(t * 8 + s)),
          )
        const c = rgb(0xc15004)
          .lerp(rgb(0xffcd12), smooth(0, 0.52, t))
          .lerp(cream, 0.44 * pow(t, 3) + 0.41 * pow(abs(s), 6))
        this.put(
          pos,
          c,
          0.82 + this.rand() * 0.5,
          (0.77 + this.rand() * 0.4) * (0.82 + 0.07 * (k % 3) + 0.09 * sin(s * 9 + a)),
          'petal',
        )
        if (this.rand() < 0.039) this.dust(pos, gold, 0.18)
      })
    }
    for (let k = 0; k < 1770; k++) {
      const t = sqrt(k / 1770),
        d = ray(k * 2.39996),
        pos = p
          .clone()
          .addScaledVector(d, r * 0.412 * t)
          .addScaledVector(n, r * (0.18 + 0.05 * t + 0.042 * sin(4 * t)))
      const c = rgb(0x401323)
        .lerp(rgb(0x9f4b09), t * 0.85)
        .lerp(gold, smooth(0.72, 0.94, t))
      this.oval(
        pos,
        n,
        r * (0.018 + 0.022 * this.rand()),
        r * 0.011,
        c.multiplyScalar(0.59 + 0.67 * this.rand()),
        16 * r,
      )
    }
  }
  // Small cupped florets shared between the compact and spiked inflorescences.
  floret(p: V, axis: V, r: number, c: V, petals: number, count: number) {
    const { n, ray } = frame(axis)
    for (let j = 0; j < petals; j++) {
      const a = (tau * j) / petals + p.x * 6,
        d = ray(a),
        side = ray(a + PI / 2)
      this.sheet(count * this.density, () => {
        const t = this.rand(),
          s = this.jitter()
        const pos = p
          .clone()
          .addScaledVector(d, r * t * (1 - 0.24 * s * s))
          .addScaledVector(side, r * 0.51 * s * pow(sin(PI * t), 0.58))
          .addScaledVector(n, r * t * (0.35 + 0.18 * s * s + 0.13 * cos(a)))
        const tint = c.clone().lerp(white, 0.48 * pow(t, 5) + 0.15 * abs(s))
        this.put(
          pos,
          tint,
          0.71 + this.rand() * 0.62,
          (0.56 + 0.47 * this.rand()) * (0.6 + 0.61 * t),
          'petal',
        )
        if (this.rand() < 0.026) this.dust(pos, tint, 0.09)
      })
    }
    this.oval(p.clone().addScaledVector(n, r * 0.16), n, r * 0.14, r * 0.13, cream, count * 0.46)
  }
  hydrangea(p: V, r: number, hue = 0) {
    for (let i = 0; i < 152; i++) {
      const y = 1 - i / 89,
        a = i * 2.4,
        l = sqrt(1 - y * y),
        d = v(l * cos(a), y, l * sin(a))
      const pos = d
        .clone()
        .multiplyScalar(r * (0.8 + this.rand() * 0.09))
        .add(p)
      const color = rgb(0x5751fb)
        .lerp(rgb(0x69eeff), sat(0.5 * y + 0.74 * this.rand()))
        .lerp(rgb(0xff80da), sat(hue + 0.29 * this.jitter()))
      this.floret(pos, d, r * (0.16 + this.rand() * 0.088), color, 4, 145 * r)
    }
  }
  lavender(tip: V, base: number, length: number) {
    const path = this.stem(tip, base, 0.026, tip.x * 0.21)
    for (let k = 0; k < 12; k++) {
      const t = 1 - (k * length) / 12 / (tip.y + 4),
        q = path.getPoint(t)
      for (let j = 0; j < 6; j++) {
        const a = (tau * j) / 6 + k * 0.9,
          dir = v(cos(a), 0.56 + this.rand(), sin(a)).normalize()
        const r = 0.061 + 0.074 * sqrt(k / 12)
        const pos = q.clone().addScaledVector(dir, r * 1.26)
        const c = rgb(0x6932ed).lerp(rgb(0xeab6ff), this.rand() * 0.57 + 0.21)
        this.oval(pos, dir, r * 1.36, r * 0.65, c, 160)
        this.floret(pos.addScaledVector(dir, r), dir, r * 0.81, c, 5, 37)
      }
    }
  }
  lotus(p: V, axis: V, r: number) {
    const { ray, n } = frame(axis)
    for (let k = 0; k < 39; k++) {
      const a = k * 2.4,
        dir = ray(a),
        side = ray(a + PI / 2)
      const layer = Math.floor(k / 10) / 3
      const length = r * (0.91 + this.rand() * 0.12) * (1 - 0.64 * layer)
      const curve = 0.19 + 0.42 * layer + this.jitter() * 0.065
      this.sheet(1340 * r * r * this.density, () => {
        const t = this.rand(),
          s = this.jitter(),
          m = abs(s),
          b = sin(PI * t)
        const width = pow(b, 0.88) * (0.13 + 0.088 * t) * (1 - 0.42 * layer)
        const pos = p
          .clone()
          .addScaledVector(dir, length * (0.058 + t * (1 - 0.29 * layer * t)))
          .addScaledVector(side, s * r * width)
          .addScaledVector(n, r * (curve * t * t + 0.13 * t + 0.104 * b * m * m + 0.022 * b * sin(4 * s)))
        const c = rgb(0x3631bd)
          .lerp(rgb(0x39caff), smooth(0.05, 0.79, t) * 0.94)
          .lerp(rgb(0xe6fbff), sat(0.7 * layer + 0.53 * pow(m, 5) + 0.54 * t * t))
        c.lerp(rgb(0xaf9bff), 0.82 * smooth(0.82, 1, t))
        const l = (0.71 + this.rand() * 0.4 + 0.07 * cos(s * 42)) * (0.64 + 0.47 * t)
        this.put(pos, c, 0.67 + this.rand() * 0.67, l, 'petal')
        if (m > 0.84 && this.rand() < 0.15) this.dust(pos, white, 0.095)
      })
    }
    this.oval(p.clone().addScaledVector(n, r * 0.17), n, r * 0.14, r * 0.21, gold, 3300 * r)
    for (let j = 0; j < 84; j++) {
      const d = ray(j * 2.4),
        t = this.rand()
      const q = p
        .clone()
        .addScaledVector(n, r * 0.18)
        .addScaledVector(d, r * 0.13)
      const tip = q
        .clone()
        .addScaledVector(n, r * (0.09 + t * 0.09))
        .addScaledVector(d, r * (0.13 - 0.06 * t))
      this.tube(new CubicBezierCurve3(q, q, tip, tip), r * 0.0055, gold, cream)
      this.oval(tip, n, r * 0.022, r * 0.011, cream, 52)
    }
  }
  poppy(p: V, axis: V, r: number, peach = false) {
    const { n, ray } = frame(axis)
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3 + 0.37,
        phase = this.rand() * tau,
        tilt = this.jitter() * 0.07
      const len = r * (1 + this.jitter() * 0.075)
      this.sheet(7000 * r * r * this.density, () => {
        const t = this.rand(),
          s = this.jitter(),
          m = abs(s)
        const edge = pow(t, 0.72) * (1 - 0.19 * m * m)
        const angle = a + s * (0.54 + 0.33 * sin(t * PI)) + 0.15 * t
        const ripple = sin(11 * s + phase + t) + 0.48 * sin(22 * s + t * 4) + 0.19 * cos(65 * s + phase)
        const pos = ray(angle)
          .multiplyScalar(len * edge * (1 + 0.034 * ripple))
          .add(p)
          .addScaledVector(
            n,
            len *
              (0.45 * t +
                tilt * t +
                0.19 * sin(t * PI) +
                0.11 * t * ripple +
                0.14 * m * m * t +
                (k % 2) * 0.105),
          )
        const color = rgb(0x240d30)
          .lerp(rgb(peach ? 0xff6d23 : 0xeb2321), smooth(0.085, 0.23, t + 0.11 * m))
          .lerp(rgb(peach ? 0xffde90 : 0xff8920), 0.72 * t + 0.1 * sin(11 * s + phase))
          .lerp(cream, 0.56 * pow(t, 19) + 0.31 * pow(m, 20))
        this.put(
          pos,
          color,
          0.68 + this.rand() * 0.68,
          0.87 + 0.19 * this.jitter() + 0.14 * ripple + 0.058 * cos(s * 78 + t),
          'petal',
        )
        if (t > 0.93 && this.rand() < 0.3) this.dust(pos, color, 0.13)
      })
    }
    for (let i = 0; i < 122; i++) {
      const d = ray(i * 2.4),
        t = this.rand()
      const tip = p
        .clone()
        .addScaledVector(n, r * (0.19 + 0.13 * t))
        .addScaledVector(d, r * (0.3 - 0.15 * t))
      this.tube(new CubicBezierCurve3(p, p, tip, tip), 0.005 * r, rgb(0x291332), rgb(0x672e53))
      this.oval(tip, d, 0.032 * r, 0.014 * r, i % 5 === 0 ? gold : rgb(0x392648), 80)
    }
    this.oval(p.clone().addScaledVector(n, r * 0.19), n, 0.132 * r, 0.118 * r, rgb(0x9eb561), 4050 * r)
    for (let j = 0; j < 14; j++)
      this.oval(
        p
          .clone()
          .addScaledVector(n, r * 0.32)
          .addScaledVector(ray((j * tau) / 14), 0.05 * r),
        ray((j * tau) / 14),
        0.058 * r,
        0.009 * r,
        cream,
        94,
      )
  }
  tulip(p: V, axis: V, r: number, light = false) {
    const { ray, n } = frame(axis)
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3 + 0.15,
        height = 1.84 + this.jitter() * 0.075,
        inner = k % 2 === 0
      this.sheet(18100 * r * r * this.density, () => {
        const t = this.rand(),
          s = this.jitter(),
          m = abs(s)
        const angle = a + s * (1.07 - 0.46 * t * t) + t * 0.27
        const radius =
          (0.86 - 0.14 * Number(inner)) * pow(sin(PI * t * 0.82), 0.47) +
          0.11 * pow(t, 9) +
          0.022 * sin(s * 5 + t * 6) * t
        const pos = ray(angle)
          .multiplyScalar(radius * r * (1 - 0.15 * m * m))
          .add(p)
          .addScaledVector(n, r * (height * t - 0.23 * t * t * m * m + 0.037 * sin(7 * s + a) * t ** 5))
        const c = rgb(0x473050)
          .lerp(rgb(light ? 0xec7199 : 0x9123c3), smooth(0, 0.28, t))
          .lerp(rgb(light ? 0xffcbac : 0xff69ca), 0.67 * t + 0.14 * sin(5 * s + t))
          .lerp(white, sat(0.94 * pow(t, 6) + 0.54 * pow(m, 13) + 0.12 * sin(42 * s + 2 * t)))
        this.put(
          pos,
          c,
          0.64 + 0.7 * this.rand(),
          0.77 + 0.35 * this.rand() + 0.11 * cos(s * 9 + a + t),
          'petal',
        )
        if (t > 0.95 && this.rand() < 0.42) this.dust(pos, white, 0.12)
      })
    }
  }
  // Five pointed petals, curling sepals and a second stem with a folded bud,
  // modeled from the supplied Silent Princess reference.
  princess(p: V, axis: V, r: number) {
    const { n, ray } = frame(axis)
    const sky = rgb(0x24dbff),
      blue = rgb(0x046be8),
      snow = rgb(0xf5fdff)
    for (let k = 0; k < 5; k++) {
      const a = 0.88 + (k * tau) / 5,
        d = ray(a),
        side = ray(a + PI / 2)
      const sepal = ray(a + PI / 5),
        cross = ray(a + PI / 5 + PI / 2)
      this.sheet(1500 * r * r * this.density, () => {
        const t = this.rand(),
          s = this.jitter(),
          b = sin(PI * t)
        const pos = p
          .clone()
          .addScaledVector(sepal, r * (0.92 * t + 0.15 * sin(t * PI * 1.23)))
          .addScaledVector(n, r * (-0.46 * t * t - 0.068 + 0.14 * b))
          .addScaledVector(cross, r * (0.117 * b * s - 0.11 * t * t))
        const c = rgb(0x183726).lerp(rgb(0x8ac755), 0.42 + 0.19 * s + 0.27 * t)
        this.put(pos, c, 0.72 + this.rand() * 0.52, 0.69 + 0.53 * this.rand() + 0.14 * cos(s * 18))
      })
      const length = r * (1 + 0.062 * sin(k * 12.13)),
        curve = [0.39, 0.31, 0.14, 0.34, 0.53][k]
      this.sheet(7350 * r * r * this.density, () => {
        const t = this.rand(),
          s = this.jitter(),
          m = abs(s),
          b = sin(PI * t)
        const width = 0.295 * pow(b, 0.91) * (0.43 + 1.06 * t)
        const pos = p
          .clone()
          .addScaledVector(d, length * (t - 0.078 * m * m * b))
          .addScaledVector(side, length * (s * width + 0.043 * t * t * sin(a * 3)))
          .addScaledVector(
            n,
            length *
              (curve * t -
                0.17 * t * t +
                0.122 * b * m * m +
                0.067 * s * b * sin(a * 3) +
                0.048 * sin(PI * t * 1.64)),
          )
        const veins = sin(51 * s + 3 * t) + 0.43 * sin(96 * s - 12 * t)
        const gradient = smooth(0.41, 0.86, t + 0.29 * m + 0.037 * veins)
        const c = blue
          .clone()
          .lerp(sky, 0.55 + 0.22 * cos(5 * s) + 0.17 * veins)
          .lerp(snow, sat(gradient + 0.74 * m ** 8 + 0.24 * Math.exp(-m * 51)))
          .lerp(rgb(0x12768c), 1 - smooth(0.01, 0.24, t))
        const light =
          (0.79 + 0.31 * this.rand()) * (0.66 + 0.44 * smooth(0, 0.56, t) + 0.1 * sin(6 * s + 2 * t + a))
        this.put(pos, c, 0.62 + 0.64 * this.rand(), light, 'petal')
        if (this.rand() < 0.014 + 0.085 * m ** 6) this.dust(pos, sky.clone().lerp(white, t), 0.13)
      })
    }
    for (let j = 0; j < 8; j++) {
      const d = ray((j * tau) / 8 + 0.36),
        long = j % 3 === 1
      const end = p
        .clone()
        .addScaledVector(n, r * (long ? 0.94 : 0.73))
        .addScaledVector(d, r * (long ? 0.105 : 0.31))
      const mid = p.clone().addScaledVector(n, r * 0.32)
      this.tube(
        new CubicBezierCurve3(p, mid, end.clone().addScaledVector(n, -0.26 * r), end),
        0.009 * r,
        rgb(0xb1bc61),
        cream,
        0.51,
      )
      this.oval(end, n, 0.054 * r, 0.029 * r, long ? gold : rgb(0x25ffed), 900)
      for (let i = 0; i < 54; i++) this.dust(end, long ? gold : sky, 0.19)
    }
  }
  princessSpray() {
    const p = v(-0.62, 1.16, 0)
    const base = v(0.1, -4, -0.36)
    const emerald = rgb(0x387054)
    this.tube(
      new CubicBezierCurve3(base, v(0.38, -1.35, -0.2), v(-0.07, 0.6, 0), p),
      0.071,
      emerald,
      rgb(0x94af4b),
      1,
      'stem',
    )
    const q = v(1.53, 0.02, -0.7),
      axis = v(1, -0.39, 0.09)
    this.tube(
      new CubicBezierCurve3(base, v(-0.24, -0.48, -0.74), v(0.97, 0.39, -0.72), q),
      0.047,
      emerald,
      rgb(0x829a42),
      1,
      'stem',
    )
    const { n, ray } = frame(axis)
    this.sheet(50000, () => {
      const t = this.rand(),
        a = this.rand() * tau,
        b = pow(sin(PI * t), 0.78)
      const pos = ray(a)
        .multiplyScalar(0.48 * b * (1 - 0.24 * t + 0.081 * cos(a * 5)))
        .add(q)
        .addScaledVector(n, 1.33 * t)
      const c = rgb(0x124f68)
        .lerp(white, smooth(0.25, 0.88, t) * 0.87)
        .lerp(rgb(0x83aa4a), smooth(0.1, 0.3, cos(5 * a) - 1.78 * t + 0.93))
      this.put(pos, c, 0.68 + this.rand() * 0.63, 0.68 + 0.22 * ray(a).y + 0.31 * this.rand())
    })
    this.leaf(v(0.16, -3.57, -0.32), v(-2.11, 1.76, 0.16), 0.23, 0.29, 0.34)
    this.leaf(v(0.11, -3.68, -0.3), v(1.95, 1.64, 0.53), 0.38, 0.69, -0.63)
    this.leaf(v(0.07, -3.84, -0.29), v(0.98, 1.49, -1.37), 0.3, 0.31, 0.4)
    this.princess(p, v(-0.48, 0.55, 0.86), 2.48)
  }
  imagined(d: Design, p: V, axis: V, r: number, floret = false) {
    const { ray, n } = frame(axis)
    if (!floret) {
      const stem = this.stem(p, p.x * 0.14, 0.052, p.x * 0.29 - 0.26)
      if (!d.bare)
        for (const sign of [-1, 1]) {
          this.leaf(
            stem.getPoint(sign < 0 ? 0.21 : 0.075),
            v(sign * r * 0.84, r * 0.5, 0.48),
            r * 0.131,
            0.61,
            sign * 0.46,
            d.leaf,
          )
        }
    }
    // Use the detailed exhibit anatomy for named species. Keep the freeform
    // generator for custom morphology and explicit petal/layer requests.
    if (
      !floret &&
      d.natural &&
      ['rose', 'lily', 'stargazer lily', 'sunflower', 'lotus', 'poppy', 'tulip'].includes(d.species)
    ) {
      const put = this.put
      if (d.dyed || d.edge !== null) {
        const base = rgb(d.base),
          tip = rgb(d.tip),
          rim = d.edge === null ? null : rgb(d.edge)
        this.put = (pos, col, size, light, part) => {
          if (part === 'petal') {
            const distance = pos.distanceTo(p) / r
            const value = Math.max(col.x, col.y, col.z)
            const white = Math.min(col.x, col.y, col.z) / Math.max(0.01, value)
            if (d.dyed) {
              col = base.clone().lerp(tip, smooth(0.13, 0.93, distance))
              col.lerp(rgb(0xfff7f2), sat(0.54 * white * white + 0.45 * d.light))
              col.multiplyScalar(value * (1 + Math.min(0, d.light)))
            }
            if (rim) col = col.clone().lerp(rim, smooth(0.79, 0.95, distance))
          }
          put.call(this, pos, col, size, light, part)
        }
      }
      try {
        if (d.species === 'rose') this.rose(p, axis, r * 0.89)
        else if (d.species === 'sunflower') this.sunflower(p, axis, r)
        else if (d.species === 'lotus') this.lotus(p, axis, r)
        else if (d.species === 'poppy') this.poppy(p, axis, r)
        else if (d.species === 'tulip') this.tulip(p, v(axis.x, 1, 0.46), r * 0.69)
        else this.lily(p, axis, r, 0.58)
      } finally {
        this.put = put
      }
      return
    }
    const kind = d.botanical ? d.species : ''
    const pollen = rgb(d.center),
      rainbow = [0xff2b52, 0xff802c, 0xffec42, 0x5ef897, 0x3bdfff, 0x684bff, 0xff39c6]
    const edge = d.edge === null ? null : rgb(d.edge)
    // Stagger concentric whorls, shortening and lifting the inner petals.
    const budget = 390000 * (r / 2.78) ** 2
    for (let layer = 0; layer < d.layers; layer++) {
      const f = layer / d.layers
      const length = (1 - d.disc * 0.8) * (1 - 0.78 * f)
      const width = Math.min(0.66, 2.43 / d.petals) * d.width * (d.point > 0.7 ? 1.02 : 0.92)
      for (let k = 0; k < d.petals; k++) {
        const angle =
          (tau * (k + 0.48 * layer + this.jitter() * 0.055)) / d.petals +
          (kind === 'orchid' ? -PI / 2 : d.seed % 67)
        const rad = ray(angle),
          side = ray(angle + PI / 2)
        const body = rgb(d.rainbow ? rainbow[Math.floor((k * rainbow.length) / d.petals)] : d.base)
        const tip = d.rainbow ? body : rgb(d.tip)
        const bend = this.jitter() * 0.078,
          phase = this.rand() * tau
        const samples = (budget * (1.36 - 0.75 * f)) / d.petals / d.layers
        this.sheet(samples, () => {
          const t = this.rand(),
            s = this.jitter(),
            m = abs(s),
            b = sin(PI * t)
          const wing = kind === 'orchid' ? (k === 0 ? 0.64 : k === 1 || k === d.petals - 1 ? 1.23 : 0.88) : 1
          const w = wing * width * pow(b, d.point) * (0.69 + t * 0.57)
          const fold = 0.096 * s * s - 0.043 * Math.exp(-m * 18) + 0.014 * sin(s * 10 + phase + t * 4)
          const ripple = d.wave * (pow(m, 3) + t ** 6) * sin(29 * t + 7 * s + phase)
          const h =
            (kind === 'iris' ? (k % 2 === 0 ? 0.47 * t : -0.67 * t * t) : 0) +
            (kind === 'orchid' && k === 0 ? 0.32 * b : 0) +
            d.depth * t ** 1.72 * (1 - 0.41 * f) +
            f * 0.64 * t +
            d.curl * (b * 0.54 - t ** 5 * 0.42) +
            (d.pendulous ? -0.59 * t * t : 0) +
            bend * t +
            b * fold +
            ripple
          const radius =
            d.disc * 0.74 +
            (kind === 'orchid' && k === 0 ? 0.48 : 1) *
              length *
              (t * (1 + bend) - 0.075 * m * m * b - d.depth * 0.28 * t ** 4)
          const pos = p
            .clone()
            .addScaledVector(rad, r * radius)
            .addScaledVector(
              side,
              r *
                length *
                (s * w +
                  d.spiral * 0.44 * t * b +
                  bend * b * 0.61 +
                  (kind === 'plumeria' || kind === 'rose' || kind === 'gardenia' ? 0.27 * b : 0)),
            )
            .addScaledVector(n, r * (h + f * 0.14))
          const rim = sat(smooth(0.86, 1, m) + smooth(0.88, 1, t))
          const c = body.clone().lerp(tip, smooth(0.07, 0.95, t))
          if (d.fx & 4)
            c.lerp(rgb(0xff4004), 0.68 * (1 - t) ** 1.45 + 0.14 * pow(abs(cos(s * 14 + t * 4)), 8))
          if (d.fx & 64) c.lerp(rgb(0x40dbff), 0.32 * (1 + sin(5 * t + 3 * s + angle)))
          if (kind === 'orchid' && k === 0) c.lerp(pollen, 0.76)
          if (kind === 'iris' && k % 2) c.lerp(pollen, Math.exp(-m * 9) * b)
          if (d.light > 0) c.lerp(white, d.light)
          if (d.light < 0) c.multiplyScalar(1 + d.light)
          c.lerp(pollen, 0.59 * (1 - smooth(0.02, 0.27, t))).lerp(edge ?? white, rim * (edge ? 0.99 : 0.45))
          const vein = pow(abs(cos(s * 26 + sin(t * 4 + phase))), 20)
          // Coloured veins follow the same branching curves as white venation.
          const colored =
            d.vein === null ? 0 : pow(abs(cos(s * 11 + sin(t * 5 + phase) * 1.6)), 34) * smooth(0.06, 0.3, t)
          c.lerp(white, (d.stripes ? 0.49 : 0.096) * vein + 0.21 * Math.exp(-m * 34))
          if (colored > 0.02) c.lerp(rgb(d.vein!), Math.min(1, colored * 1.3))
          if (d.translucent) c.lerp(white, 0.12 * rim + 0.05)
          let light =
            (0.53 +
              0.57 * smooth(0, 0.61, t) +
              0.09 * sin(8 * s + phase + t * 5) +
              0.05 * sin(105 * s + 8 * t)) *
            (0.76 + 0.45 * this.rand())
          if (d.spots && t < 0.72 && sin(t * 67 + s * 6 + phase) + cos(s * 28 + t * 12) > 1.73) light *= 0.21
          if (colored > 0.3) light = Math.max(light, 1.05 + 0.4 * colored)
          if (d.translucent) light *= 0.74 + 0.5 * rim
          this.put(pos, c, (d.translucent ? 0.55 : 0.68) + 0.64 * this.rand(), light, 'petal')
          if (this.rand() < 0.026 * rim) this.dust(pos, edge ?? c, 0.12)
        })
      }
    }
    if (kind === 'daffodil') {
      this.sheet(60000, () => {
        const a = this.rand() * tau,
          t = this.rand()
        const pos = p
          .clone()
          .addScaledVector(n, r * (0.43 + 0.026 * sin(11 * a)) * t)
          .addScaledVector(ray(a), r * (0.15 + 0.13 * t ** 3 + 0.012 * cos(a * 16)))
        this.put(
          pos,
          pollen.clone().lerp(white, 0.4 * t ** 12),
          0.95,
          0.76 + 0.23 * sin(16 * a) + 0.3 * t,
          'petal',
        )
      })
    }
    // Pollen spirals on a shallow dome and individual projecting filaments.
    const disk = r * d.disc
    const count = Math.ceil(680 * disk * disk + (floret ? 18 : 110))
    for (let i = 0; i < count; i++) {
      const t = sqrt(i / count),
        dir = ray(i * 2.399963)
      const q = p
        .clone()
        .addScaledVector(dir, disk * t)
        .addScaledVector(n, disk * (0.16 + 0.34 * sqrt(1 - t * t)))
      this.oval(q, n, 0.045, 0.026, pollen.clone().multiplyScalar(0.6 + 0.64 * this.rand()), 22)
    }
    if (!floret && d.disc <= 0.15)
      for (let i = 0; i < 17; i++) {
        const dir = ray((i * tau) / 17)
        const tip = p
          .clone()
          .addScaledVector(n, r * (0.17 + 0.12 * this.rand()))
          .addScaledVector(dir, disk * (0.8 + 0.45 * this.rand()))
        this.tube(
          new CubicBezierCurve3(
            p,
            p.clone().addScaledVector(n, disk),
            tip.clone().addScaledVector(n, -0.19),
            tip,
          ),
          0.012,
          pollen,
        )
        this.oval(tip, dir, 0.073, 0.034, pollen.clone().lerp(white, 0.27), 200)
      }
  }
  grow(id: number, d?: Design) {
    const stalk = (p: V, base = 0, bend = -0.3) => this.stem(p, base, 0.051, bend)
    function plant(g: Garden, p: V, axis: V, r: number, phase: number, base: number) {
      const s = g.stem(p, base, 0.049, -0.37)
      g.lily(p, axis, r, phase)
      return s
    }
    if (id >= 16 && !d) this.specimen(id)
    else if (d?.growth) {
      growPlant(this, d)
      if (d.growth.mix)
        this.imagined({ ...d, species: d.floral }, v(-0.24, 0.45, 1.16), v(-0.23, 0.42, 1), 1.87)
    } else if (d?.species === 'spider lily') {
      const p = v(-0.22, 1, 0)
      stalk(p)
      this.spider(p, v(-0.23, 0.5, 1), 2.45, d.base)
    } else if (d) {
      if (
        d.botanical &&
        [
          'hydrangea',
          'forget me not',
          'lavender',
          'foxglove',
          'bluebell',
          'wisteria',
          'lily of the valley',
        ].includes(d.species)
      ) {
        const ball = ['hydrangea', 'forget me not'].includes(d.species)
        const hanging = ['lily of the valley', 'wisteria', 'bluebell'].includes(d.species)
        const lavender = d.species === 'lavender'
        const stems = d.cluster || (lavender && !d.single) ? 3 : 1
        const total = ball ? 66 : lavender ? 44 : 13
        for (let branch = 0; branch < stems; branch++) {
          const x = (branch - (stems - 1) * 0.5) * 1.56
          const center = v(x + (hanging ? 1 : 0), (ball ? 1.08 : 3.25) - abs(x) * 0.52, -0.24 * abs(x))
          const path = this.stem(center, x * 0.12, 0.05, hanging ? -1.36 : x * 0.19)
          if (!d.bare)
            for (const sign of [-1, 1])
              this.leaf(
                path.getPoint(0.14 + 0.06 * sign),
                v(sign * 1.94, 1.7, 0.2),
                0.31,
                0.44,
                sign * 0.36,
                d.leaf,
              )
          for (let i = 0; i < total; i++) {
            const t = i / total,
              a = i * 2.39996,
              z = 1 - 1.72 * t
            const axis = ball
              ? v(cos(a) * sqrt(1 - z * z), sin(a) * sqrt(1 - z * z), z)
              : v(cos(a), hanging ? -1.6 : lavender ? 0.62 : -0.25, sin(a))
            const root = ball ? center : path.getPoint(1 - t * (lavender ? 0.42 : 0.53))
            const radius = ball ? (stems === 1 ? 0.6 : 0.39) : lavender ? 0.29 : 0.4 + 0.28 * t
            const pos = root.clone().addScaledVector(axis, ball ? radius * 3.27 : radius * 0.4)
            this.imagined({ ...d, layers: 1 }, pos, axis, radius, true)
          }
        }
      } else if (d.cluster) {
        this.imagined(d, v(-1.39, 1.76, -0.72), v(-0.34, 0.41, 1), 1.63)
        this.imagined(d, v(1.25, 1.17, -0.42), v(0.39, 0.38, 1), 1.8)
        this.imagined(d, v(-0.46, -0.46, 0.87), v(-0.1, 0.21, 1), 1.6)
      } else this.imagined(d, v(0, 0.86, 0), v(-0.13, d.depth > 0.6 ? 0.86 : 0.37, 1), 2.78)
    } else if (id === 0) {
      const q = v(1.05, 1.91, -1.32)
      const branch = stalk(q, 0.16, 0.3)
      this.bud(q, v(0.64, 1, 0.05), 1.58)
      this.leaf(branch.getPoint(0.7), v(1.78, 1.24, 0.25), 0.24, 0.43, 0.6)
      const stem = plant(this, v(-1.33, 1.77, -1.04), v(-0.79, 0.51, 0.52), 2.02, 1.51, -0.1)
      const front = plant(this, v(0.38, 0.25, 0.08), v(0.08, 0.43, 1), 2.66, 0.33, 0.05)
      this.leaf(stem.getPoint(0.32), v(-2.34, 1.9, 0.7), 0.25, 0.78, 0.7)
      this.leaf(stem.getPoint(0.52), v(-1.49, 1.35, -0.5), 0.19, 0.22, 0.1)
      this.leaf(front.getPoint(0.21), v(2.92, 1.72, 0.24), 0.31, 0.82, -0.43)
      this.leaf(front.getPoint(0.13), v(-1.58, 1.21, 0.85), 0.17, 0.44, -0.75)
      this.leaf(front.getPoint(0.34), v(1.48, 2.22, 0.48), 0.24, 0.34, 0.24)
    } else if (id === 1) {
      const p = v(-0.14, 0.97, 0),
        s = stalk(p)
      this.rose(p, v(-0.19, 0.56, 1), 2.48)
      const b = v(1.8, -0.52, -0.83)
      stalk(b, 0.07, 0.42)
      this.rose(b, v(0.65, 1, 0.41), 1.03)
      this.leaf(s.getPoint(0.39), v(-2.46, 1.11, 0.35), 0.55, 0.58, 0.59)
      this.leaf(s.getPoint(0.19), v(1.94, 0.78, 0.89), 0.42, 0.42, -0.5)
    } else if (id === 2) {
      const p = v(-0.23, 0.99, 0)
      stalk(p)
      this.spider(p, v(-0.23, 0.53, 1), 2.29)
      this.spider(v(1.21, -0.47, -0.52), v(0.86, 0.29, 0.57), 1.12)
      stalk(v(1.21, -0.47, -0.52), 0.08, 0.14)
    } else if (id === 3) {
      const p = v(0, 0.94, 0),
        s = stalk(p)
      this.sunflower(p, v(0.29, 0.3, 1), 2.74)
      this.leaf(s.getPoint(0.32), v(2.34, 0.75, 0.2), 0.62, 0.7, -0.67)
      this.leaf(s.getPoint(0.2), v(-2.09, 0.91, 0.37), 0.54, 0.63, 0.55)
    } else if (id === 4) {
      for (let i = -4; i <= 4; i++) {
        const x = i * 0.58
        this.lavender(
          v(x, 3.64 - abs(i) * 0.29 - (i % 2 === 0 ? 0 : 1) + this.jitter() * 0.29, this.jitter() * 0.68),
          x * 0.11,
          2.4 + this.jitter() * 0.6,
        )
        this.leaf(v(x * 0.17, -3.31, 0.01), v(x * 0.63, 1.45 + this.rand(), 0.35), 0.08, 0.48)
      }
    } else if (id === 5) {
      for (const [x, y, z, r, h] of [
        [-0.69, 1.74, -0.71, 1.88, 0.09],
        [1.34, 0.44, 0.15, 1.6, 0.72],
        [-1.3, -0.34, 0.7, 1.35, 0.18],
      ]) {
        const p = v(x, y, z)
        stalk(p, x * 0.13)
        this.hydrangea(p, r, h)
      }
      this.leaf(v(0, -2.84, 0), v(2.43, 1.28, 0.56), 0.66, 0.4, -0.48)
    } else if (id === 7) {
      const s = stalk(v(0, 0.29, 0))
      this.lotus(v(0, 0.29, 0), v(0.09, 0.7, 0.83), 2.86)
      this.leaf(s.getPoint(0.29), v(-2.29, 0.97, 0.36), 0.41, 0.47, 0.3)
      this.leaf(s.getPoint(0.16), v(2.14, 1.18, 0.21), 0.45, 0.69, -0.6)
    } else if (id === 8) {
      const a = v(-0.69, 1.14, 0),
        b = v(1.36, -0.61, -0.21)
      const s = stalk(a, -0.1, -0.69)
      stalk(b, 0.11, 0.38)
      this.poppy(a, v(-0.14, 0.33, 1), 2.04)
      this.poppy(b, v(0.52, 0.57, 0.79), 1.32, true)
      const bud = v(1.71, 1.69, -0.83)
      stalk(bud, 0, 0.67)
      this.bud(bud, v(0.92, -0.66, 0), 0.59)
      this.leaf(s.getPoint(0.28), v(-1.66, 0.83, 0.4), 0.15, 0.39, 0.19)
    } else if (id === 9) {
      for (const [x, y, z, r] of [
        [-0.17, 1.45, -0.63, 1.13],
        [-1.29, 0.16, 0.16, 1.04],
        [1.11, -0.24, 0.52, 1.13],
      ]) {
        const p = v(x, y, z)
        stalk(p, x * 0.13, x * 0.27)
        this.tulip(p, v(x * 0.35, 1, 0.32), r, x > 0)
      }
      for (const sign of [1, -1]) {
        this.leaf(v(0, -3.75, -0.25), v(2.47 * sign, 3.88, 0), 0.49, 0.64, sign * 0.74)
        this.leaf(v(0, -3.95, 0.27), v(1.93 * sign, 2.36, 0.92), 0.26, 0.72, sign * 0.35)
      }
    } else if (id === 10) {
      this.princessSpray()
    } else {
      const blooms = [
        v(-0.47, 1.95, -1.11),
        v(1.47, 0.97, 0.02),
        v(-1.72, 1.08, -0.48),
        v(-1.12, -0.33, 0.45),
        v(0.81, -0.8, 0.74),
      ]
      blooms.forEach((p, i) => stalk(p, p.x * 0.12, i % 2 ? 0.12 : -0.15))
      this.sunflower(blooms[0], v(-0.21, 0.5, 1), 1.61)
      this.hydrangea(blooms[1], 1.58)
      this.spider(blooms[2], v(-0.76, 0.69, 0.59), 1.23)
      this.lily(blooms[3], v(-0.41, 0.41, 1), 1.63, 0.78)
      this.rose(blooms[4], v(0.25, 0.42, 1), 1.32)
      for (let i = 0; i < 4; i++) this.lavender(v(0.69 + i * 0.44, 3.77 - i * 0.24, -1), 0.07 * i, 1.67)
      // Secondary flowers fill the spaces beneath the original arrangement.
      this.density = 0.86
      const extra = [v(-1.91, -1.51, 0.56), v(1.98, -1.36, 0.42), v(-2.1, 2.01, -1.09), v(-0.32, -1.61, 1.11)]
      extra.forEach((q) => stalk(q, q.x * 0.1, q.x * 0.29))
      this.lotus(extra[0], v(-0.44, 0.41, 1), 0.98)
      this.poppy(extra[1], v(0.61, 0.33, 0.87), 0.85, true)
      this.tulip(extra[2], v(-0.29, 1, 0.3), 0.82)
      this.princess(extra[3], v(0.01, 0.18, 1), 0.94)
      for (const sign of [-1, 1]) this.leaf(v(0, -3.21, -0.33), v(sign * 2.84, 2.04, 0.23), 0.32, 0.58)
    }
    const geometry = this.geometry()
    if (this.casting) return geometry
    // Two broad lights cast soft shadows into the folds, even during rotation.
    const pos = geometry.getAttribute('position'),
      col = geometry.getAttribute('tint')
    const shadow = new Float32Array(768 * 768)
    const indices = new Int32Array(pos.count)
    const depth = new Float32Array(pos.count)
    for (const [x, y, z, amount] of [
      [-0.56, 0.68, 0.63, 0.48],
      [0.7, 0.38, 0.72, 0.34],
    ]) {
      const basis = frame(v(x, y, z)),
        pt = v()
      shadow.fill(-20)
      for (let i = 0; i < pos.count; i++) {
        pt.fromBufferAttribute(pos, i)
        const key = (indices[i] =
          Math.floor(384 + pt.dot(basis.x) * 73) + 768 * Math.floor(384 + pt.dot(basis.y) * 73))
        depth[i] = pt.dot(basis.n)
        if (depth[i] > shadow[key]) shadow[key] = depth[i]
      }
      for (let i = 0; i < pos.count; i++) {
        const key = indices[i],
          d = depth[i] + 0.08
        let blocked = 0
        for (let a = -2; a <= 2; a++)
          for (let b = -2; b <= 2; b++) if (shadow[key + a * 768 + b] > d) blocked++
        const light = 1 - (blocked * amount) / 25
        col.setXYZ(i, col.getX(i) * light, col.getY(i) * light, col.getZ(i) * (0.14 + 0.86 * light))
      }
    }
    return geometry
  }
}
function planted(density: number, seed: number, capacity: number, id: number, d?: Design) {
  const run = new Garden(density, seed, capacity)
  return castable(run.grow(id, d), run, (c) => (c as Garden).grow(id, d), () => new Garden(density, seed, 1))
}
export const grow = (id: number) => planted(id === 6 ? 1.58 : 2, 179, id === 6 ? 1980000 : 1100000, id)

export const designedId = 12
export function generate(prompt: string, shape?: number[]) {
  const d = design(prompt, shape)
  return planted(1.6, d.seed, 890000, designedId, d)
}
