import { standing, type Pixels } from './front.ts'

// The 3D service finds the subject of a picture by itself and tends to keep
// only the most striking one, so "a bird beside a flower" loses its flower.
// Scenes of several subjects therefore go there already cut out.
const small = 256
export type Cut = { alpha: Uint8ClampedArray; parts: number }

function shrink({ data, width: w, height: h }: Pixels): Pixels {
  const out = new Uint8ClampedArray(small * small * 4)
  for (let y = 0; y < small; y++)
    for (let x = 0; x < small; x++) {
      const [x0, x1, y0, y1] = [(x * w) / small, ((x + 1) * w) / small, (y * h) / small, ((y + 1) * h) / small].map(Math.floor)
      for (let k = 0; k < 4; k++) {
        let sum = 0,
          n = 0
        for (let j = y0; j < Math.max(y1, y0 + 1); j++) for (let i = x0; i < Math.max(x1, x0 + 1); i++, n++) sum += data[(j * w + i) * 4 + k]
        out[(y * small + x) * 4 + k] = sum / n
      }
    }
  return { data: out, width: small, height: small }
}
// Grow (on = 1) or shrink (on = 0) a mask by whole cells.
function spread(mask: Uint8Array, steps: number, on: 0 | 1) {
  let now = mask
  for (let s = 0; s < steps; s++) {
    const next = now.slice()
    for (let y = 0; y < small; y++)
      for (let x = 0; x < small; x++) {
        const i = y * small + x
        if (now[i] === on) continue
        if ((x && now[i - 1] === on) || (x < small - 1 && now[i + 1] === on) || (y && now[i - small] === on) || (y < small - 1 && now[i + small] === on)) next[i] = on
      }
    now = next
  }
  return now
}
// Large pieces that remain once thin links, such as a petal touching a wing,
// are worn away.
export function pieces(mask: Uint8Array, share = 0.15, worn = 8) {
  const core = spread(mask, worn, 0),
    seen = new Uint8Array(core.length),
    sizes: number[] = []
  for (let start = 0; start < core.length; start++) {
    if (!core[start] || seen[start]) continue
    const queue = [start]
    seen[start] = 1
    for (let k = 0; k < queue.length; k++) {
      const i = queue[k],
        x = i % small
      for (const q of [x ? i - 1 : -1, x < small - 1 ? i + 1 : -1, i - small, i + small])
        if (q >= 0 && q < core.length && core[q] && !seen[q]) {
          seen[q] = 1
          queue.push(q)
        }
    }
    sizes.push(queue.length)
  }
  const total = sizes.reduce((a, b) => a + b, 0)
  return sizes.filter((n) => n > total * share).length
}
type Tone = (i: number) => ArrayLike<number>
const apart = (a: ArrayLike<number>, b: ArrayLike<number>) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
// How much of the outline has no visible edge. A pale subject lets the backdrop
// leak into it, and then its cutout cannot be trusted.
export function leaks(mask: Uint8Array, tone: Tone) {
  const inner = spread(mask, 1, 0)
  let rim = 0,
    faint = 0
  for (let y = 3; y < small - 3; y++)
    for (let x = 3; x < small - 3; x++) {
      const i = y * small + x
      if (!mask[i] || inner[i]) continue
      const out = [i - 2, i + 2, i - 2 * small, i + 2 * small].filter((q) => !mask[q])
      if (!out.length) continue
      rim++
      if (Math.max(...out.map((q) => apart(tone(i), tone(q)))) < 14) faint++
    }
  return rim ? faint / rim : 1
}
// Backdrop showing through a gap, such as between a petal and a leaf.
function openGaps(mask: Uint8Array, tone: Tone) {
  const mean = [0, 0, 0]
  let n = 0
  mask.forEach((m, i) => {
    if (m) return
    n++
    for (let k = 0; k < 3; k++) mean[k] += tone(i)[k]
  })
  const wall = mean.map((v) => v / n),
    seen = mask.slice()
  for (let i = 0; i < seen.length; i++) seen[i] = +(mask[i] && apart(tone(i), wall) < 16)
  const out = mask.slice()
  for (let start = 0; start < seen.length; start++) {
    if (!seen[start]) continue
    const queue = [start]
    seen[start] = 0
    for (let k = 0; k < queue.length; k++) for (const q of [queue[k] - 1, queue[k] + 1, queue[k] - small, queue[k] + small]) if (seen[q] && apart(tone(q), tone(queue[k])) < 5) (seen[q] = 0), queue.push(q)
    if (queue.length > 24) for (const q of queue) out[q] = 0
  }
  return out
}
export function cutScene(picture: Pixels): Cut {
  const { data, width: w, height: h } = picture,
    tiny = shrink(picture),
    found = standing(tiny),
    tone: Tone = (i) => [tiny.data[i * 4], tiny.data[i * 4 + 1], tiny.data[i * 4 + 2]]
  const alpha = new Uint8ClampedArray(w * h),
    parts = pieces(found)
  if (parts < 2 || leaks(found, tone) > 0.2) return { alpha, parts: 1 }
  const mask = openGaps(found, tone)
  const inside = spread(mask, 1, 0),
    near = spread(mask, 1, 1)
  // In the narrow band along the outline, compare with the backdrop beside it.
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const cx = Math.floor((x * small) / w),
        cy = Math.floor((y * small) / h),
        c = cy * small + cx
      if (inside[c]) alpha[y * w + x] = 255
      else if (near[c]) {
        let n = 0
        const tone = [0, 0, 0]
        for (let j = Math.max(0, cy - 4); j <= Math.min(small - 1, cy + 4); j++)
          for (let i = Math.max(0, cx - 4); i <= Math.min(small - 1, cx + 4); i++) {
            const q = j * small + i
            if (near[q]) continue
            n++
            for (let k = 0; k < 3; k++) tone[k] += tiny.data[q * 4 + k]
          }
        const i = (y * w + x) * 4
        alpha[y * w + x] = n ? (Math.hypot(...tone.map((t, k) => t / n - data[i + k])) - 12) * 9 : 255
      }
    }
  return { alpha, parts }
}
// The picture to send for shaping: as it is, or cut out when it holds a scene.
export async function forShaping(picture: Blob): Promise<Blob> {
  try {
    const image = await createImageBitmap(picture),
      scale = Math.min(1, 1024 / Math.max(image.width, image.height)),
      canvas = document.createElement('canvas')
    const w = (canvas.width = Math.round(image.width * scale)),
      h = (canvas.height = Math.round(image.height * scale)),
      ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(image, 0, 0, w, h)
    image.close()
    const all = ctx.getImageData(0, 0, w, h),
      { alpha, parts } = cutScene({ data: all.data, width: w, height: h })
    if (parts < 2) return picture
    for (let i = 0; i < alpha.length; i++) all.data[i * 4 + 3] = alpha[i]
    ctx.putImageData(all, 0, 0)
    return (await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))) ?? picture
  } catch {
    return picture
  }
}
