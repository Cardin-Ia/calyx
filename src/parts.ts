import { membrane, loft, profileAt } from './sculpture.ts'
import { fauna } from './fauna.ts'
import { isWildlife } from './part.ts'
import { medusa } from './medusa.ts'
import * as T from 'three'
import { Cloud, castable, rgb, v, frame, tau, PI, sin, cos, abs, pow, sqrt, sat, type V } from './particles.ts'
import { finish, type Finish } from './finish.ts'
import { skin } from './skin.ts'
import type { PartSpec, Material } from './part.ts'

// Generic, composable parts for recipes: revolved profiles, swept tubes,
// clusters and seed heads, plus named compounds (mushroom, lantern,
// terrarium, pond, crescent vessel) built from the same primitives. Every
// part is a particle cloud at the root, so it shares Calyx's glow, sway and
// pointer response. Solid surfaces are real meshes sampled into the cloud.
export const partBudget = 160000
const finishes: Record<Material, Finish> = {
  matte: 'glaze',
  glaze: 'glaze',
  glass: 'glass',
  crystal: 'glass',
  metal: 'metal',
  satin: 'satin',
  velvet: 'velvet',
  paper: 'paper',
  film: 'film',
  pearl: 'pearl',
  glow: 'glaze',
  water: 'glass',
}
const hexColor = (s: string) => rgb(parseInt(s.slice(1), 16))
type Ctx = { c: Cloud; meshes: T.Group; color: V; accent: V; spec: PartSpec; rand: () => number }

// Sample a surface of revolution evenly by area. profile(t) gives the radius
// at normalized height t. Normals come from the profile slope for shading.
function revolve(
  x: Ctx,
  origin: V,
  height: number,
  profile: (t: number) => number,
  color: (t: number, a: number) => V,
  count: number,
  size = 1,
) {
  const { c, rand } = x
  let rmax = 0
  for (let i = 0; i <= 32; i++) rmax = Math.max(rmax, profile(i / 32))
  const place = (t: number, r: number) => {
    const a = rand() * tau
    const slope = (profile(Math.min(1, t + 0.01)) - profile(Math.max(0, t - 0.01))) / (0.02 * height)
    const n = v(cos(a), -slope, sin(a)).normalize()
    const light = 0.5 + 0.42 * sat(n.dot(v(-0.55, 0.62, 0.56))) + 0.14 * n.y + 0.16 * rand()
    c.put(v(r * cos(a), t * height, r * sin(a)).add(origin), color(t, a), size * (0.55 + 0.6 * rand()), light)
  }
  if (c.casting) {
    c.sheet(count, () => {
      const t = rand()
      place(t, profile(t))
    })
    return
  }
  c.mist(1, () => {
    for (let i = 0, made = 0; made < count && i < count * 8; i++) {
      const t = rand(),
        r = profile(t)
      if (rand() * rmax > r + 0.02) continue
      made++
      place(t, r)
    }
  })
}
function line(x: Ctx, a: V, b: V, r: number, color: V, density = 900, light = 1) {
  const n = Math.ceil(a.distanceTo(b) * density * (0.4 + r * 18))
  const { ray } = frame(b.clone().sub(a))
  x.c.sheet(n, () => {
    const t = x.rand(),
      ang = x.rand() * tau
    const p = a.clone().lerp(b, t).addScaledVector(ray(ang), r)
    x.c.put(p, color, 0.5 + 0.5 * x.rand(), light * (0.7 + 0.35 * sin(ang) + 0.2 * x.rand()))
  })
}
function lathe(points: [number, number][], segments = 96) {
  return new T.LatheGeometry(
    points.map(([r, y]) => new T.Vector2(r, y)),
    segments,
  )
}
function meshFor(x: Ctx, g: T.BufferGeometry, material: Material, color = x.color, weight = 1) {
  const mesh = new T.Mesh(g, finish(color.clone(), finishes[material]))
  mesh.userData.skin = weight
  x.meshes.add(mesh)
  return mesh
}

function mushroom(x: Ctx) {
  const n = x.spec.count ?? 3
  const cream = x.accent
  for (let k = 0; k < n; k++) {
    const a = k * 2.4 + x.rand(),
      d = k ? 0.22 + 0.16 * sqrt(k) : 0
    const base = v(cos(a) * d, 0, sin(a) * d * 0.8)
    const h = (0.85 - 0.16 * Math.min(k, 3) + 0.1 * x.rand()) * (x.spec.height ?? 1)
    const R = h * (0.38 + 0.08 * x.rand())
    const lean = v((x.rand() - 0.5) * 0.25 + base.x * 0.3, 0, (x.rand() - 0.5) * 0.15)
    const top = base.clone().add(v(lean.x, h, lean.z))
    // Stem: a slightly flared, tapering column that bends toward the cap.
    x.c.sheet(5200 * h, () => {
      const t = x.rand(),
        ang = x.rand() * tau
      const r = R * (0.2 + 0.1 * (1 - t) ** 3) * (1 - 0.18 * t)
      const center = base
        .clone()
        .lerp(top, t)
        .add(v(lean.x * t * t * 0.3, 0, 0))
      x.c.put(
        center.add(v(r * cos(ang), 0, r * sin(ang))),
        cream.clone().multiplyScalar(0.78 + 0.15 * x.rand()),
        0.6 + 0.5 * x.rand(),
        0.48 + 0.42 * sat(cos(ang - 2.3)) + 0.2 * t,
        'stem',
      )
    })
    // Cap: a domed shell with a rolled rim, mottled spots and radial gills.
    const capH = R * 0.62
    x.c.sheet(16000 * R * R + 2500, () => {
      const s = sqrt(x.rand()),
        ang = x.rand() * tau
      const roll = s > 0.9 ? -0.25 * capH * ((s - 0.9) / 0.1) ** 2 : 0
      const p = top.clone().add(v(R * s * cos(ang), capH * (1 - s * s) + roll - 0.05 * R, R * s * sin(ang)))
      const spot = sin(ang * 7 + k) * cos(s * 13 + k) > 0.72 && s < 0.85
      const col = (spot ? cream : x.color).clone().lerp(cream, 0.2 * (1 - s) ** 3)
      x.c.put(
        p,
        col,
        0.6 + 0.5 * x.rand(),
        (0.62 + 0.5 * (1 - s) + 0.2 * sat(-cos(ang - 0.8))) * (0.8 + 0.3 * x.rand()),
        'petal',
      )
    })
    for (let g = 0; g < 46; g++) {
      const ang = (g / 46) * tau
      x.c.mist(46, () => {
        const s = 0.26 + 0.7 * x.rand()
        const p = top.clone().add(v(R * s * cos(ang), capH * (1 - s * s) * 0.55 - 0.08 * R, R * s * sin(ang)))
        x.c.put(p, cream.clone().multiplyScalar(0.62), 0.45, 0.42 + 0.2 * x.rand())
      })
    }
  }
}
function lantern(x: Ctx) {
  const h = x.spec.height ?? 1
  const brass = x.color
  const glow = rgb(0xffc879)
  const posts = 6,
    R = 0.36,
    y0 = 0.16 * h,
    y1 = 1.06 * h
  const corner = (i: number, y: number, r = R) => v(r * cos((i * tau) / posts), y, r * sin((i * tau) / posts))
  // Brass frame as real metal meshes, then skinned into particles.
  const metal = (a: V, b: V, r: number) => {
    const path = new T.LineCurve3(a, b)
    meshFor(x, new T.TubeGeometry(path, 4, r, 8), 'metal', brass, 2.4)
  }
  for (let i = 0; i < posts; i++) {
    metal(corner(i, y0), corner(i, y1), 0.022)
    metal(corner(i, y0), corner(i + 1, y0), 0.02)
    metal(corner(i, y1), corner(i + 1, y1), 0.02)
  }
  meshFor(
    x,
    lathe(
      [
        [0.001, 0],
        [0.47, 0],
        [0.47, 0.06 * h],
        [0.41, 0.1 * h],
        [0.38, y0],
        [0.001, y0],
      ],
      48,
    ),
    'metal',
    brass,
    1.6,
  )
  meshFor(
    x,
    lathe(
      [
        [0.44, y1],
        [0.3, y1 + 0.16 * h],
        [0.08, y1 + 0.36 * h],
        [0.04, y1 + 0.42 * h],
        [0.001, y1 + 0.44 * h],
      ],
      48,
    ),
    'metal',
    brass,
    1.6,
  )
  const ring = new T.TorusGeometry(0.13, 0.018, 10, 40)
  ring.translate(0, y1 + 0.58 * h, 0)
  meshFor(x, ring, 'metal', brass, 2)
  // Glass panes: a thin faceted cylinder that stays see-through.
  const pane = new T.CylinderGeometry(R * 0.97, R * 0.97, y1 - y0, posts, 1, true)
  pane.translate(0, (y0 + y1) / 2, 0)
  meshFor(x, pane, 'glass', rgb(0xdff6ff), 0.45)
  // Candle and flame, with a warm halo baked into nearby particles.
  revolve(
    x,
    v(0, y0, 0),
    0.3 * h,
    () => 0.075,
    () => rgb(0xfff1d6),
    1800,
  )
  x.c.sheet(2600, () => {
    const t = x.rand(),
      ang = x.rand() * tau,
      r = 0.05 * pow(sin(PI * (1 - t) ** 0.8), 0.9)
    const p = v(r * cos(ang), y0 + 0.33 * h + t * 0.17 * h, r * sin(ang))
    x.c.put(p, glow.clone().lerp(rgb(0xfffbe8), 1 - t), x.rand() < 0.04 ? -1.4 : 0.8, 1.6 + 0.6 * (1 - t))
  })
  x.c.mist(900, () => {
    const p = v((x.rand() - 0.5) * 0.66, y0 + x.rand() * (y1 - y0), (x.rand() - 0.5) * 0.66)
    x.c.put(p, glow, 0.35, 0.5 * (1 - abs(p.y - y0 - 0.4 * h)))
  })
}
function terrarium(x: Ctx) {
  const h = x.spec.height ?? 1
  const R = 1.48
  // Cloche: straight walls, shoulder, dome and a knob, as one hollow lathe.
  const outline: [number, number][] = [[R, -1.06 * h]]
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * (PI / 2)
    outline.push([R * cos(a) + 0.001, 0.6 * h + sin(a) * 1.05 * h])
  }
  outline.push([0.12, 1.74 * h], [0.17, 1.84 * h], [0.001, 1.92 * h])
  meshFor(x, lathe(outline, 128), 'glass', x.color, 0.2)
  // A brass dish holds the soil and catches light around its rim.
  meshFor(
    x,
    lathe(
      [
        [0.001, -1.3 * h],
        [1.55, -1.3 * h],
        [1.66, -1.16 * h],
        [1.6, -1.06 * h],
        [1.48, -1.1 * h],
        [0.001, -1.1 * h],
      ],
      128,
    ),
    'metal',
    x.accent,
    0.9,
  )
  // Soil, pebbles and moss: particles with fine height variation.
  x.c.sheet(26000, () => {
    const s = sqrt(x.rand()) * 1.42,
      a = x.rand() * tau
    const y = -1.06 * h + 0.06 * sin(a * 3 + s * 4) * (1 - s / 1.42) + 0.03 * x.rand()
    const moss = sin(a * 5 + s * 3) + cos(s * 7 - a * 2) > 0.7
    const col = moss
      ? rgb(0x5f9a3c).lerp(rgb(0xb4d65a), x.rand() * 0.6)
      : rgb(0x5a3a24).lerp(rgb(0x9c7a58), x.rand() * 0.5)
    x.c.put(
      v(s * cos(a), y + (moss ? 0.04 * x.rand() : 0), s * sin(a)),
      col,
      0.6 + 0.6 * x.rand(),
      0.55 + 0.4 * x.rand(),
      moss ? 'stem' : undefined,
    )
  })
  for (let k = 0; k < 14; k++) {
    const a = x.rand() * tau,
      s = 0.4 + 1 * x.rand()
    x.c.oval(
      v(s * cos(a), -1.02 * h, s * sin(a)),
      v(0, 1, 0),
      0.05,
      0.08 + 0.05 * x.rand(),
      rgb(0xb8b1a4).multiplyScalar(0.8 + 0.3 * x.rand()),
      260,
    )
  }
}
function pond(x: Ctx) {
  const w = (x.spec.radius ?? 1) * 2.3,
    d = (x.spec.radius ?? 1) * 1.3
  x.c.sheet(52000, () => {
    const s = sqrt(x.rand()),
      a = x.rand() * tau
    const p = v(w * s * cos(a), 0.012 * sin(s * 30), d * s * sin(a))
    const streak = pow(abs(sin(p.x * 3.1 + p.z * 9)), 24) * (1 - s)
    const col = x.color.clone().lerp(rgb(0xbfefff), 0.3 * streak + 0.18 * (1 - s))
    x.c.put(p, col, 0.45 + 0.5 * x.rand(), 0.34 + 0.4 * streak + 0.25 * x.rand())
  })
  // Rounded stones form the bank. Two lily pads float on the surface.
  for (let k = 0; k < 34; k++) {
    const a = (k / 34) * tau + x.rand() * 0.1
    const p = v((w + 0.12) * cos(a), 0.02, (d + 0.1) * sin(a))
    x.c.oval(
      p,
      v(x.rand() - 0.5, 1, x.rand() - 0.5),
      0.07 + 0.05 * x.rand(),
      0.13 + 0.07 * x.rand(),
      x.accent.clone().multiplyScalar(0.7 + 0.35 * x.rand()),
      420,
    )
  }
  for (const [px, pz, r] of [
    [0.6, 0.35, 0.34],
    [-0.9, -0.2, 0.26],
    [1.3, -0.45, 0.2],
  ]) {
    x.c.sheet(4200 * r, () => {
      const s = sqrt(x.rand()),
        a = x.rand() * (tau - 0.5) + 0.25
      x.c.put(
        v(px + r * s * cos(a), 0.03, pz + r * s * sin(a) * 0.62),
        rgb(0x3d9c56).lerp(rgb(0x9ee07a), 0.4 * s + 0.2 * x.rand()),
        0.7,
        0.55 + 0.35 * x.rand(),
        'stem',
      )
    })
  }
}
function crescent(x: Ctx) {
  const h = x.spec.height ?? 1
  const path = new T.CatmullRomCurve3(
    (
      x.spec.path?.map((q) => v(...q)) ?? [
        v(0.34, -1.45),
        v(-0.48, -1),
        v(-0.82, 0),
        v(-0.55, 0.82),
        v(0, 1.25),
      ]
    ).map((p) => p.setY(p.y * h)),
  )
  const radius = (t: number) => 0.045 + 0.42 * pow(sin(PI * t * 0.82), 0.8)
  const rows = 120,
    cols = 28
  const positions: number[] = [],
    index: number[] = []
  for (let i = 0; i <= rows; i++) {
    const t = i / rows,
      p = path.getPoint(t),
      { ray } = frame(path.getTangent(t))
    for (let j = 0; j <= cols; j++) {
      const q = ray((j / cols) * tau)
      positions.push(
        ...p
          .clone()
          .addScaledVector(q, radius(t) * (1 + 0.04 * cos(j * 6)))
          .toArray(),
      )
      if (i && j) {
        const k = i * (cols + 1) + j
        index.push(k - cols - 2, k - 1, k - cols - 1, k - cols - 1, k - 1, k)
      }
    }
  }
  // Flat facets read as cut crystal; the mouth end stays open and hollow.
  let g: T.BufferGeometry = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setIndex(index)
  g = g.toNonIndexed()
  g.computeVertexNormals()
  meshFor(x, g, x.spec.material, x.color, 0.7)
  const rim = new T.TorusGeometry(radius(1), 0.018, 8, 48)
  const end = path.getPoint(1)
  rim.lookAt(path.getTangent(1))
  rim.translate(end.x, end.y, end.z)
  meshFor(x, rim, 'metal', x.accent, 2)
  meshFor(
    x,
    lathe(
      [
        [0.001, -1.5 * h],
        [0.5, -1.5 * h],
        [0.46, -1.44 * h],
        [0.001, -1.44 * h],
      ],
      48,
    ),
    'glass',
    x.color,
    0.6,
  )
}
const smoothstep = (a: number, b: number, t: number) => {
  const f = sat((t - a) / (b - a))
  return f * f * (3 - 2 * f)
}
// An explicit bloom: every petal is a folded, tapered surface built from the
// planner's own numbers (count, whorls, cup, tip shape, curl, ruffle, disc).
function bloom(x: Ctx) {
  const s = x.spec
  const n = s.petals ?? 8,
    layers = s.layers ?? 1,
    R = s.radius ?? 1
  const cup = s.cup ?? 0.3,
    point = s.point ?? 0.55,
    curl = s.curl ?? 0,
    wave = s.wave ?? 0.02,
    disc = s.disc ?? 0.12,
    widen = s.width ?? 1
  const base = x.color,
    tip = s.tip ? hexColor(s.tip) : base,
    center = x.accent
  const up = v(0, 1, 0),
    white = rgb(0xffeef8)
  // Small blooms keep a fine grain when the camera zooms in on them.
  const budget = Math.min(150000, Math.max(110000, 70000 * R * R + 20000))
  for (let layer = 0; layer < layers; layer++) {
    const f = layer / layers
    const length = (1 - disc * 0.8) * (1 - 0.6 * f)
    const width = Math.min(0.66, 2.43 / n) * widen
    for (let k = 0; k < n; k++) {
      const angle = (tau * (k + 0.5 * layer + (x.rand() - 0.5) * 0.08)) / n
      const rad = v(cos(angle), 0, sin(angle)),
        side = v(-sin(angle), 0, cos(angle))
      const phase = x.rand() * tau,
        bend = (x.rand() - 0.5) * 0.15
      const samples = (budget * (1.3 - 0.6 * f)) / n / layers
      x.c.sheet(samples, () => {
        const t = x.rand(),
          q = x.rand() * 2 - 1,
          m = abs(q),
          b = sin(PI * t)
        const w = width * pow(b, point) * (0.69 + 0.57 * t)
        const h =
          cup * t ** 1.72 * (1 - 0.4 * f) +
          f * 0.5 * t +
          curl * (b * 0.54 - t ** 5 * 0.42) +
          wave * (pow(m, 3) + t ** 6) * sin(29 * t + 7 * q + phase) +
          0.096 * q * q * b +
          bend * t
        const r = disc * 0.74 + length * t
        const p = rad
          .clone()
          .multiplyScalar(R * r)
          .addScaledVector(side, R * length * q * w)
          .addScaledVector(up, R * (h + f * 0.12))
        const rim = sat(smoothstep(0.86, 1, m) + smoothstep(0.88, 1, t))
        const c = base
          .clone()
          .lerp(tip, smoothstep(0.07, 0.95, t))
          .lerp(center, 0.5 * (1 - smoothstep(0.02, 0.27, t)))
          .lerp(white, 0.35 * rim)
        const vein = pow(abs(cos(q * 26 + sin(t * 4 + phase))), 20)
        c.lerp(white, 0.1 * vein)
        const light =
          (0.53 + 0.57 * smoothstep(0, 0.61, t) + 0.09 * sin(8 * q + phase + t * 5)) *
          (0.76 + 0.45 * x.rand())
        x.c.put(p, c, 0.68 + 0.64 * x.rand(), light, 'petal')
        if (x.rand() < 0.02 * rim) x.c.dust(p, c, 0.1)
      })
    }
  }
  const d = R * disc,
    count = Math.ceil(700 * d * d + 60)
  for (let i = 0; i < count; i++) {
    const t = sqrt(i / count),
      a = i * 2.399963
    const p = v(cos(a) * d * t, d * (0.16 + 0.34 * sqrt(1 - t * t)), sin(a) * d * t)
    x.c.oval(p, up, 0.04 * R, 0.024 * R, center.clone().multiplyScalar(0.6 + 0.6 * x.rand()), 20)
  }
}
// A leaf blade along +x: tapered outline, arched midrib, rolled edges.
function leafBlade(x: Ctx) {
  const s = x.spec
  const L = s.height ?? 1.2,
    w = (s.width ?? 0.25) * L,
    arch = s.curl ?? 0.2
  const edge = s.tip ? hexColor(s.tip) : x.color.clone().lerp(rgb(0xe8ffc0), 0.35)
  x.c.sheet(Math.max(16000, 26000 * L * (s.width ?? 0.25) * 4 + 2000), () => {
    const t = x.rand(),
      q = x.rand() * 2 - 1,
      b = sin(PI * t),
      m = abs(q)
    const p = v(t * L, arch * b * L * 0.3 + 0.15 * w * m * m * b, q * w * pow(b, 0.85) * (1.3 - 0.75 * t))
    const c = x.color
      .clone()
      .multiplyScalar(0.55 + 0.25 * cos(t * 5))
      .lerp(edge, 0.5 * pow(m, 12) + 0.4 * Math.exp(-m * 30))
    if (Math.exp(-m * 40) > 0.5) c.lerp(x.accent, 0.35)
    x.c.put(
      p,
      c,
      0.62 + 0.7 * x.rand(),
      (0.6 + 0.5 * x.rand() + 0.14 * pow(abs(cos(t * 39 - m * 5)), 18)) * (0.5 + 0.55 * t),
      'stem',
    )
  })
}
function ellipsoid(x: Ctx) {
  const [a, b, c] = x.spec.size ?? [0.5, 0.5, 0.5]
  if (x.spec.material !== 'matte' && x.spec.material !== 'glow') {
    const g = new T.SphereGeometry(1, 48, 32)
    g.scale(a, b, c)
    meshFor(x, g, x.spec.material)
    return
  }
  const area = 4 * PI * ((a * b + b * c + a * c) / 3)
  x.c.sheet(Math.min(90000, Math.max(14000, area * 16000)), () => {
    const z = x.rand() * 2 - 1,
      t = x.rand() * tau,
      r = sqrt(1 - z * z)
    const n = v(r * cos(t), z, r * sin(t))
    const light =
      (0.45 + 0.5 * sat(n.dot(v(-0.55, 0.62, 0.56))) + 0.15 * n.y) * (x.spec.material === 'glow' ? 1.6 : 1)
    x.c.put(
      v(n.x * a, n.y * b, n.z * c),
      x.color.clone().lerp(x.accent, 0.25 * x.rand()),
      0.6 + 0.6 * x.rand(),
      light,
    )
  })
}
function torus(x: Ctx) {
  const R = x.spec.radius ?? 0.5
  const g = new T.TorusGeometry(R, Math.max(0.01, (x.spec.width ?? 0.2) * R), 24, 96)
  g.rotateX(PI / 2)
  meshFor(x, g, x.spec.material === 'matte' ? 'glaze' : x.spec.material, x.color, 1.4)
}
function generic(x: Ctx) {
  const s = x.spec,
    h = s.height ?? 1
  const r = s.radius ?? 0.5
  const profile = s.profile ?? [0.6, 0.85, 1, 0.9, 0.7, 0.6, 0.75]
  switch (s.shape) {
    case 'revolve':
    case 'shell': {
      const pts: [number, number][] = []
      for (let i = 0; i <= 88; i++)
        pts.push([Math.max(0.001, r * profileAt(profile, i / 88)), (i / 88 - 0.5) * h])
      if (s.shape === 'shell') pts.unshift([0.001, -0.5 * h])
      const g = lathe(pts, 128)
      const pos = g.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          z = pos.getZ(i),
          y = pos.getY(i)
        const t = y / h + 0.5,
          a = Math.atan2(z, x),
          twist = t * (s.curl ?? 0) * tau
        const k = 1 + (s.wave ?? 0) * cos((s.petals ?? 8) * a + twist)
        const depth = z * (s.width ?? 1)
        pos.setXYZ(i, k * (x * cos(twist) - depth * sin(twist)), y, k * (depth * cos(twist) + x * sin(twist)))
      }
      g.computeVertexNormals()
      meshFor(x, g, s.material)
      return
    }
    case 'sweep': {
      loft(
        x.c,
        s,
        x.color,
        s.tip ? hexColor(s.tip) : s.accent ? x.accent : x.color.clone().multiplyScalar(1.18),
      )
      return
    }
    case 'cluster':
    case 'stone': {
      const n = s.shape === 'stone' ? (s.count ?? 1) : (s.count ?? 9)
      for (let k = 0; k < n; k++) {
        const a = k * 2.4,
          d = 0.18 * sqrt(k) * r * 2
        const size = r * (s.shape === 'stone' ? 0.6 + 0.4 * x.rand() : 0.22 + 0.1 * x.rand())
        x.c.oval(
          v(cos(a) * d, size * 0.6, sin(a) * d),
          v(x.rand() - 0.5, 1, x.rand() - 0.5),
          size * 0.7,
          size,
          x.color.clone().lerp(x.accent, x.rand() * 0.4),
          Math.ceil(9000 * size * size + 120),
        )
      }
      return
    }
    case 'moss':
      x.c.sheet(16000 * r, () => {
        const q = sqrt(x.rand()) * r,
          a = x.rand() * tau
        x.c.put(
          v(q * cos(a), 0.12 * x.rand() * (1 - q / r), q * sin(a)),
          x.color.clone().lerp(x.accent, x.rand() * 0.5),
          0.7,
          0.5 + 0.5 * x.rand(),
          'stem',
        )
      })
      return
    case 'candle':
      revolve(
        x,
        v(0, 0, 0),
        0.8 * h,
        () => r * 0.3,
        () => x.color,
        5000,
      )
      x.c.mist(1600, () => {
        const t = x.rand()
        x.c.put(
          v((x.rand() - 0.5) * 0.06 * (1 - t), 0.84 * h + t * 0.18, (x.rand() - 0.5) * 0.06 * (1 - t)),
          rgb(0xffc06a).lerp(rgb(0xfffbe8), 1 - t),
          x.rand() < 0.05 ? -1.3 : 0.8,
          1.7,
        )
      })
      return
    case 'seedhead': {
      line(x, v(0, -2.4 * h, 0), v(0, 0, 0), 0.025, x.accent, 900)
      for (let k = 0; k < 220; k++) {
        const z = 1 - (2 * (k + 0.5)) / 220,
          a = k * 2.39996,
          q = sqrt(1 - z * z)
        const tip = v(q * cos(a), z, q * sin(a)).multiplyScalar(r)
        line(x, v(0, 0, 0), tip, 0.003, x.color.clone().multiplyScalar(0.7), 260, 0.8)
        for (let i = 0; i < 10; i++)
          x.c.put(
            tip.clone().add(v(x.rand() - 0.5, x.rand() - 0.5, x.rand() - 0.5).multiplyScalar(0.07 * r)),
            x.color,
            0.5,
            1.1,
          )
      }
      return
    }
  }
}
function compose(spec: PartSpec, color: string, seed: number, thin: number, c = new Cloud(1, seed, 200000)) {
  if (thin < 1) {
    // Thin evenly rather than truncating, so every piece of a compound keeps
    // its shape when a recipe asks for many or very large parts.
    const put = c.put.bind(c)
    c.put = (...args: Parameters<Cloud['put']>) => {
      if (c.casting || c.rand() < thin) put(...args)
    }
  }
  const x: Ctx = {
    c,
    meshes: new T.Group(),
    color: hexColor(color),
    accent: hexColor(spec.accent ?? '#f2e6cf'),
    spec,
    rand: c.rand,
  }
  if (spec.shape === 'mushroom') mushroom(x)
  else if (spec.shape === 'lantern') lantern(x)
  else if (spec.shape === 'terrarium') terrarium(x)
  else if (spec.shape === 'pond') pond(x)
  else if (spec.shape === 'crescent') crescent(x)
  else if (isWildlife(spec.shape)) fauna(c, spec, x.color, x.accent)
  else if (spec.shape === 'membrane') membrane(c, spec, x.color, x.accent)
  else if (spec.shape === 'jellyfish') medusa(c, spec, x.color)
  else if (spec.shape === 'bloom') bloom(x)
  else if (spec.shape === 'leaf') leafBlade(x)
  else if (spec.shape === 'ellipsoid') ellipsoid(x)
  else if (spec.shape === 'torus') torus(x)
  else generic(x)
  // Real meshes are solid already.
  if (!c.casting) skin(x.meshes, { density: 2600 * Math.min(1, thin * 1.5), budget: 60000, seed: seed + 1 }, c)
  return { geometry: c.geometry(), meshes: x.meshes, run: c }
}
export function buildPart(spec: PartSpec, color: string, seed = 179, material?: T.Material) {
  let built = compose(spec, color, seed, 1)
  const count = built.geometry.getAttribute('position').count
  if (count > partBudget) {
    built.geometry.dispose()
    built.meshes.traverse((o) => o instanceof T.Mesh && o.geometry.dispose())
    built = compose(spec, color, seed, (partBudget / count) * 0.94)
  }
  const thin = count > partBudget ? (partBudget / count) * 0.94 : 1
  castable(
    built.geometry,
    built.run,
    (c) =>
      compose(spec, color, seed, thin, c).meshes.traverse((o) => {
        if (!(o instanceof T.Mesh)) return
        o.geometry.dispose()
        o.material.dispose()
      }),
    () => new Cloud(1, seed, 1),
  )
  const root = material ? new T.Points(built.geometry, material) : new T.Points(built.geometry)
  root.userData.part = spec.shape
  for (const mesh of [...built.meshes.children]) root.add(mesh)
  return root
}
// Count particles and bounds without a GPU. Used by tests and budgets.
export function partStats(spec: PartSpec, color = '#cccccc') {
  const root = buildPart(spec, color)
  root.geometry.computeBoundingBox()
  const stats = {
    points: root.geometry.getAttribute('position').count,
    box: root.geometry.boundingBox!.clone(),
    meshes: root.children.length,
  }
  root.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Points) o.geometry.dispose()
  })
  return stats
}
