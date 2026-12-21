import flowers from './botany.json'
import structures from './structures.json'
import { prepare, type Cutout } from './cutout'
import { infer } from './infer'

// Find the dominant pigment in each region of the subject. Quantize first,
// then average the pixels in the densest bin to keep shadow colors separate.
export function palette({ image: { data, w, h }, mask }: Cutout) {
  type Bucket = { weight: number; r: number; g: number; b: number }
  const parts = Array.from({ length: 3 }, () => new Map<number, Bucket>())
  let x = 0,
    y = 0,
    n = 0
  for (let i = 0; i < mask.length; i++)
    if (mask[i]) {
      x += i % w
      y += Math.floor(i / w)
      n++
    }
  if (!n) throw Error('Empty reference')
  x /= n
  y /= n
  const radius = Math.sqrt(n / Math.PI)
  for (let i = 0; i < mask.length; i++)
    if (mask[i]) {
      const r = data[i * 4],
        g = data[i * 4 + 1],
        b = data[i * 4 + 2]
      const dist = Math.hypot((i % w) - x, Math.floor(i / w) - y) / radius
      const key = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5)
      const peak = Math.max(r, g, b)
      const leaf = g > r * 1.08 && g > b * 1.04
      const part = leaf ? 2 : dist < 0.27 ? 1 : 0
      const weight = part === 1 ? 1 : (peak / 255) ** 2 * (1 + (peak - Math.min(r, g, b)) / 80)
      const bin = parts[part].get(key) ?? { weight: 0, r: 0, g: 0, b: 0 }
      bin.weight += weight
      bin.r += r * weight
      bin.g += g * weight
      bin.b += b * weight
      parts[part].set(key, bin)
    }
  return parts.map((bins) => {
    const top = Array.from(bins.values()).sort((a, b) => b.weight - a.weight)[0]
    if (!top?.weight) return ''
    return (
      '#' +
      [top.r, top.g, top.b]
        .map((x) =>
          Math.round(x / top.weight)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    )
  })
}

export async function recognize(
  file: File,
  signal: AbortSignal,
  preview: HTMLCanvasElement,
  notify: (s: string) => void,
) {
  const cut = await prepare(file, true, signal, () => notify('Separating the plant from the background…'))
  const { w, h, data } = cut.image
  const source = document.createElement('canvas')
  source.width = w
  source.height = h
  const ctx = source.getContext('2d')!
  const pixels = ctx.createImageData(w, h)
  pixels.data.set(data)
  ctx.putImageData(pixels, 0, 0)
  const out = preview.getContext('2d')!
  out.fillStyle = '#777'
  out.fillRect(0, 0, 224, 224)
  const scale = 224 / Math.max(w, h)
  out.drawImage(source, (224 - w * scale) / 2, (224 - h * scale) / 2, w * scale, h * scale)
  const [petal, center, leaf] = palette(cut)
  notify('Identifying the plant with CLIP…')
  const labels = [...flowers, ...structures]
  const scores = await infer(out.getImageData(0, 0, 224, 224).data, signal).catch(() => [])
  signal.throwIfAborted()
  const visuals = scores.splice(labels.length)
  const mean = visuals.reduce((a, b) => a + b, 0) / Math.max(1, visuals.length)
  ;['Lily', 'Rose', 'Spider lily', 'Sunflower', 'Lavender', 'Hydrangea', 'Lotus', 'Poppy', 'Tulip'].forEach(
    (name, i) => {
      if (visuals[i] > mean)
        scores[labels.findIndex((l) => l[0] === name)] += Math.min(0.22, (visuals[i] - mean) * 0.62)
    },
  )
  const best = scores
    .map((score, id) => ({ id, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
  function recipe(id: number) {
    const flower = id < flowers.length
    const name = id === -1 ? 'Flower' : String(labels[id][0])
    const main = flower ? petal || leaf : petal && [0, 1, 2, 7].includes(id - flowers.length) ? petal : ''
    return [
      name,
      main && 'with ' + main + (flower ? ' petals' : ' seed heads'),
      flower && center && center !== main ? 'and a ' + center + ' center' : '',
      leaf && leaf !== main ? (main ? 'and ' : 'with ') + leaf + ' leaves' : '',
    ]
      .filter(Boolean)
      .join(' ')
  }
  return { recipes: (best.length ? best.map((b) => b.id) : [-1]).map(recipe), matched: !!best.length }
}
