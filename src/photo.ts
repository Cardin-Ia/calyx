import { continuousDepth } from './depth'
import { Cloud, v, sat } from './particles'

import { decode, unpack, type Cutout, type Method } from './cutout'

// Old gallery entries stored only the cut checkbox. Recover their original
// masks once so reopening a legacy view does not silently change its outline.
function silhouette(rgba: Uint8ClampedArray, w: number, h: number, cut: boolean): Uint8Array {
  const n = w * h,
    mask = new Uint8Array(n)
  let transparent = 0
  for (let i = 0; i < n; i++) {
    mask[i] = +(rgba[i * 4 + 3] > 48)
    transparent += 1 - mask[i]
  }
  if (!cut || transparent > n * 0.015) return mask
  const corners = [0, w - 1, n - w, n - 1],
    queue = new Int32Array(n)
  let head = 0,
    tail = 0
  function visit(i: number) {
    if (!mask[i]) return
    for (const j of corners) {
      const diff =
        (rgba[i * 4] - rgba[j * 4]) ** 2 +
        (rgba[i * 4 + 1] - rgba[j * 4 + 1]) ** 2 +
        (rgba[i * 4 + 2] - rgba[j * 4 + 2]) ** 2
      if (diff < 44 ** 2) {
        mask[i] = 0
        queue[tail++] = i
        return
      }
    }
  }
  for (let x = 0; x < w; x++) {
    visit(x)
    visit(n - w + x)
  }
  for (let y = 0; y < n; y += w) {
    visit(y)
    visit(y + w - 1)
  }
  while (head < tail) {
    const i = queue[head++]
    if (i % w) visit(i - 1)
    if (i % w < w - 1) visit(i + 1)
    if (i >= w) visit(i - w)
    if (i < n - w) visit(i + w)
  }
  return tail > n * 0.99 ? silhouette(rgba, w, h, false) : mask
}

// A two-pass chamfer distance field rounds the outline. Shading adds local relief.
function relief(mask: Uint8Array, w: number, h: number) {
  const d = new Float32Array(mask.length)
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue
    const x = i % w
    d[i] =
      x === 0 || x === w - 1 || i < w || i >= mask.length - w
        ? 1
        : Math.min(d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.414, d[i - w + 1] + 1.414)
  }
  for (let i = d.length - w - 2; i >= w + 1; i--) {
    if (d[i] > 1)
      d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w - 1] + 1.414, d[i + w + 1] + 1.414)
  }
  return d
}

export async function restoreCutout(
  file: File,
  cut: boolean,
  bits?: Uint8Array,
  method?: Method,
  depthMap?: Uint8Array,
): Promise<Cutout> {
  const image = await decode(file)
  const { data, w, h } = image
  const mask = bits ? unpack(bits, w * h) : silhouette(data, w, h, cut)
  return { image, mask, depthMap, method: method ?? (cut ? 'Edges' : 'Original') }
}

export function sculpt({ image: { data, w, h }, mask, depthMap }: Cutout) {
  const d = relief(mask, w, h)
  const field = depthMap ? continuousDepth(depthMap, d, w, h) : undefined
  let x0 = w,
    x1 = 0,
    y0 = h,
    y1 = 0,
    max = 1,
    area = 0
  for (let i = 0; i < mask.length; i++)
    if (mask[i]) {
      const x = i % w,
        y = Math.floor(i / w)
      x0 = Math.min(x, x0)
      x1 = Math.max(x, x1)
      y0 = Math.min(y, y0)
      y1 = Math.max(y, y1)
      max = Math.max(d[i], max)
      area++
    }
  if (!area) throw Error('Empty image')
  const unit = 6.26 / Math.max(1, x1 - x0, y1 - y0),
    cloud = new Cloud(1, 179, 1100000)
  const samples = Math.min(14, 450000 / area)
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue
    const x = (i % w) - (x1 + x0) / 2,
      y = (y1 + y0) / 2 - Math.floor(i / w)
    const color = v(data[4 * i], data[i * 4 + 1], data[i * 4 + 2]).multiplyScalar(0.00352)
    const lum = color.dot(v(0.3, 0.59, 0.11))
    const f = d[i] / max
    const thickness = Math.sqrt(f * (2 - f)) * Math.min(1, max * unit * 0.78)
    // Shift the mid-surface independently of the thickness of each slice.
    // Thin structures can stand in front of the main body even at the rim.
    const mid = field ? (field[i] / 255 - 0.5) * 1.57 : 0
    const z = thickness * (depthMap ? 1.1 : 1.08 + 0.91 * lum)
    const edge = sat(1 - d[i] / 6)
    // Leave room for bloom without bleaching light fur or white petals.
    color.multiplyScalar(1 - (depthMap ? 0.37 : 0.27) * lum * lum)
    color.add(v(0.069, 0.054, 0.095)).addScaledVector(v(0.49, 0.39, 0.46), depthMap ? edge * 0.53 : edge)
    for (let k = cloud.rand(); k < samples; k++) {
      const p = v(
        (x + cloud.jitter() * 0.53) * unit,
        (y + cloud.jitter() * 0.53) * unit,
        mid + z + cloud.jitter() * 0.013,
      )
      const light = 0.77 + cloud.rand() * 0.44
      cloud.put(p, color, 1.04, light)
      if (cloud.rand() < 0.018 + edge * 0.23) cloud.dust(p, color, 0.22)
      if (edge > 0.72 && k < 1) {
        for (let j = 0; j < 5; j++)
          cloud.put(v(p.x, p.y, mid + (p.z - mid) * cloud.jitter()), color, 0.87, 0.71)
      }
      p.z = 2 * mid - p.z
      cloud.put(p, color, 0.98, light * 0.89)
    }
  }
  return cloud.geometry()
}
