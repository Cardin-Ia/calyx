import * as T from 'three'
import { rgb, v, tau, type V } from './particles'
import { fonts, type Layer } from './arrangement'

const { sin, cos, pow, abs, PI } = Math
const tint = (hex: string) => rgb(parseInt(hex.slice(1), 16))
const gilt = rgb(0xffcf78)

// Parametric cloth, ceramic and metal share the same baked directional light
// as the points. Surface normals give satin a thin, directional highlight.
function surface(
  uCount: number,
  vCount: number,
  point: (u: number, v: number) => V,
  dye: (u: number, v: number) => V,
  shine = 0.28,
) {
  const vertices: number[] = [],
    indices: number[] = [],
    colors: number[] = []
  const g = new T.BufferGeometry()
  for (let j = 0; j <= vCount; j++)
    for (let i = 0; i <= uCount; i++) {
      const u = i / uCount,
        t = j / vCount,
        k = j * (uCount + 1) + i
      vertices.push(...point(u, t).toArray())
      if (i && j) indices.push(k - uCount - 2, k - 1, k, k - uCount - 2, k, k - uCount - 1)
    }
  g.setIndex(indices)
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.computeVertexNormals()
  const normals = g.getAttribute('normal'),
    light = v(-0.62, 0.62, 0.67).normalize(),
    half = v(-0.44, 0.22, 1).normalize()
  for (let j = 0; j <= vCount; j++)
    for (let i = 0; i <= uCount; i++) {
      const n = v().fromBufferAttribute(normals, j * (uCount + 1) + i)
      if (n.z < 0) n.negate()
      const c = dye(i / uCount, j / vCount)
        .clone()
        .multiplyScalar(0.31 + 0.46 * Math.max(0, n.dot(light)) + 0.12 * Math.max(0, -n.x))
      c.addScalar(shine * pow(Math.max(0, n.dot(half)), 28))
      colors.push(...c.toArray())
    }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
}
function vessel(l: Layer) {
  const holder = l.kind === 'holder',
    style = l.style,
    color = tint(l.color)
  const group = new T.Group()
  const radii = holder
    ? [
        [0.18, 0.09, 0.12, 0.16, 0.2, 0.32, 0.54, 0.87, 1.26, 1.55],
        [0.29, 0.13, 0.16, 0.21, 0.26, 0.38, 0.66, 0.94, 1.15, 1.47],
        [0.09, 0.19, 0.27, 0.39, 0.53, 0.77, 1, 1.28, 1.54, 1.8],
      ]
    : [
        [0.75, 0.9, 1.07, 1.12, 1.05, 0.88, 0.62, 0.53, 0.62, 0.69],
        [0.85, 0.96, 0.95, 0.92, 0.86, 0.76, 0.7, 0.75, 0.93, 1.05],
        [0.56, 0.44, 0.78, 1.04, 1.13, 1.04, 0.61, 0.5, 0.52, 0.74],
      ]
  const h = holder ? 3.28 : 2.88
  function profile(u: number, t: number) {
    const a = u * tau,
      k = t * 9,
      i = Math.min(8, Math.floor(k)),
      f = k - i
    const r = radii[style][i] * (1 - f) + radii[style][i + 1] * f
    const sc = sin((holder ? 18 : 28) * a)
    const rad = r * (1 + sc * (holder ? 0.033 : style === 1 ? 0.042 : 0.009))
    const scallop = holder ? 0.14 * cos(a * 12) * t ** 7 : 0
    return v(rad * cos(a), (t - 0.5) * h + scallop, rad * sin(a))
  }
  const edge = holder && style === 1 ? rgb(0xe4f5ff) : gilt
  group.add(
    surface(
      256,
      150,
      profile,
      (u, t) => {
        const wave = cos(u * tau * (holder ? 18 : 12))
        if (t > 0.98 || t < 0.026 || abs(t - 0.1) < 0.009 || abs(t - 0.91) < 0.008) return edge
        if (holder && style !== 2 && t > 0.58) {
          const lace = abs(sin(t * 42) - wave)
          if (lace < 0.22 || abs(cos(t * 49) + wave) < 0.13) return edge
          if (lace > 1.44) return color.clone().multiplyScalar(0.38)
        }
        if (!holder && style !== 1 && abs(t - 0.47 - 0.056 * wave) < 0.009) return edge
        return color.clone().multiplyScalar(0.82 + 0.14 * t + 0.063 * wave)
      },
      style === 1 ? 0.55 : 0.24,
    ),
  )
  // The lip and foot wrap all the way around the stem bundle.
  for (const t of [0, 1]) {
    group.add(
      surface(
        200,
        12,
        (u, s) =>
          profile(u, t).add(
            v(0.038 * cos(u * tau) * cos(s * tau), 0.038 * sin(s * tau), 0.038 * sin(u * tau) * cos(s * tau)),
          ),
        () => edge,
        0.56,
      ),
    )
  }
  if (!holder && style === 2)
    for (const sign of [-1, 1]) {
      group.add(
        surface(
          80,
          14,
          (u, t) =>
            v(
              sign * (0.5 + 0.88 * sin(u * PI) + 0.51 * u) + 0.07 * cos(t * tau),
              1.04 - u * 1.31 + 0.32 * sin(u * tau),
              0.078 * sin(t * tau),
            ),
          () => edge,
        ),
      )
    }
  return group
}
function ribbon(l: Layer) {
  const g = new T.Group(),
    c = tint(l.color)
  const edge = c.clone().lerp(gilt, 0.58)
  for (const side of [-1, 1]) {
    for (let j = 0; j < (l.style === 2 ? 2 : 1); j++) {
      g.add(
        surface(
          120,
          28,
          (u, t) => {
            const w = t * 2 - 1,
              r = sin(u * PI),
              m = 1 - j * 0.28
            return v(
              side * m * (r * 1.31 + 0.06 + w * 0.04),
              m * (0.61 * r + 0.19 * sin(tau * u)) + w * (0.14 + 0.16 * r) + j * 0.29 * r,
              0.38 * sin(u * tau) + w * 0.14 * cos(u * PI) + 0.06 * cos(w * 5) + j * 0.27,
            )
          },
          (_, t) => (t < 0.035 || t > 0.965 ? edge : c),
          0.48,
        ),
      )
    }
    g.add(
      surface(
        90,
        28,
        (u, t) => {
          const w = t * 2 - 1
          return v(
            side * (0.11 + 0.83 * u + 0.15 * sin(u * 8)) + 0.23 * w,
            -(l.style === 1 ? 2.1 : 1.23) * u + 0.17 * (1 - abs(w)) * u ** 12 - 0.11 * w,
            0.06 + 0.14 * sin(9 * u) + w * 0.13 * sin(u * 5) + 0.04 * cos(w * 6),
          )
        },
        (_, t) => (t < 0.04 || t > 0.96 ? edge : c),
        0.39,
      ),
    )
  }
  g.add(
    surface(
      42,
      32,
      (u, t) =>
        v(0.255 * cos(u * tau) * sin(PI * t), 0.23 * cos(PI * t), 0.28 + 0.24 * sin(u * tau) * sin(PI * t)),
      () => c,
      0.51,
    ),
  )
  return g
}
function charm(l: Layer) {
  const c = tint(l.color)
  if (l.style === 2) {
    const group = new T.Group()
    for (let i = -14; i <= 14; i++)
      group.add(
        surface(
          18,
          10,
          (u, t) =>
            v(
              i * 0.139 + 0.081 * cos(tau * u) * sin(t * PI),
              0.68 * (i / 14) ** 2 + 0.081 * cos(t * PI),
              0.081 * sin(tau * u) * sin(t * PI),
            ),
          () => c,
          0.66,
        ),
      )
    return group
  }
  return surface(
    128,
    24,
    (u, t) => {
      const a = u * tau,
        r = sin(t * PI),
        s = 0.4 + 0.13 * cos(a * 5)
      return l.style === 0
        ? v(
            0.47 * r * sin(a) ** 3,
            r * 0.029 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)),
            0.21 * cos(t * PI),
          )
        : v(s * r * sin(a), s * r * cos(a), 0.16 * cos(t * PI))
    },
    () => c,
    0.66,
  )
}
export function paintCard(canvas: HTMLCanvasElement, l: Layer) {
  canvas.width = 1200
  canvas.height = 780
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = l.color
  ctx.fillRect(0, 0, 1200, 780)
  ctx.strokeStyle = ctx.fillStyle = l.accent!
  ctx.lineWidth = 4
  if (l.style !== 4) {
    ctx.strokeRect(34, 34, 1132, 712)
    ctx.lineWidth = 1.7
    ctx.strokeRect(48, 48, 1104, 684)
    for (let j = 0; j < 4; j++) {
      ctx.save()
      ctx.translate(j % 2 ? 1150 : 50, j > 1 ? 730 : 50)
      ctx.scale(j % 2 ? -1 : 1, j > 1 ? -1 : 1)
      if (l.style === 0) {
        for (let k = 0; k < 2; k++) {
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.quadraticCurveTo(70, 65, 212, 5)
          ctx.stroke()
          for (let i = 0; i < 7; i++) {
            ctx.beginPath()
            ctx.ellipse(
              36 + i * 23,
              25 + 10 * sin(i * 0.7) + (i % 2 ? 11 : -8),
              17,
              5,
              (i % 2 ? 0.5 : -0.76) - 0.12 * i,
              0,
              tau,
            )
            ctx.fill()
          }
          ctx.transform(0, 1, 1, 0, 0, 0)
        }
      } else if (l.style === 1) {
        for (const r of [54, 62, 84]) {
          ctx.beginPath()
          ctx.arc(0, 0, r, 0, PI / 2)
          ctx.stroke()
        }
      } else {
        ctx.font = '66px serif'
        ctx.fillText(l.style === 2 ? '♥' : '✧', 20, 74)
        ctx.font = '30px serif'
        ctx.fillText(l.style === 2 ? '♥' : '✦', 105, 50)
      }
      ctx.restore()
    }
  }
  const font = fonts[l.font!]
  let size = l.fontSize!,
    lines: string[] = []
  do {
    ctx.font = size + 'px "' + font + '"'
    lines = []
    for (const paragraph of (l.text ?? '').replace(/\n{3,}/g, '\n\n').split('\n')) {
      let line = ''
      for (const token of paragraph.split(/(\s+)/)) {
        if (line && ctx.measureText(line + token).width > 945) {
          lines.push(line)
          line = ''
        }
        for (const ch of token) {
          if (ctx.measureText(line + ch).width > 945) {
            lines.push(line)
            line = ''
          }
          if (line || ch.trim()) line += ch
        }
      }
      lines.push(line)
    }
    if (lines.length * size * 1.24 < 552 || size <= 10) break
    size -= 2
  } while (size > 0)
  ctx.fillStyle = l.ink!
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  lines.forEach((line, i) => ctx.fillText(line, 600, 395 + (i - (lines.length - 1) / 2) * size * 1.24))
}
export function ornament(l: Layer) {
  if (l.kind === 'vase' || l.kind === 'holder') return vessel(l)
  if (l.kind === 'ribbon') return ribbon(l)
  if (l.kind === 'charm') return charm(l)
  const canvas = document.createElement('canvas')
  paintCard(canvas, l)
  const map = new T.CanvasTexture(canvas)
  const material = new T.MeshBasicMaterial({ map, side: T.DoubleSide, color: new T.Color(0.68, 0.68, 0.68) })
  return new T.Mesh(new T.PlaneGeometry(2.85, 1.8525), material)
}
