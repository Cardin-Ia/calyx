import type { Cutout } from './cutout'

// Use the subject's robust percentiles. A distant wall or a single hot pixel
// shouldn't compress the entire visible object into a flat sheet.
export function depthMap(values: Float32Array, cols: number, rows: number, cut: Cutout) {
  const {
    image: { w, h },
    mask,
  } = cut
  const samples: number[] = []
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = Math.floor(((j + 0.5) * h) / rows) * w + Math.floor(((i + 0.5) * w) / cols)
      if (mask[k]) samples.push(values[j * cols + i])
    }
  samples.sort((a, b) => a - b)
  const lo = samples[Math.floor(samples.length * 0.02)],
    hi = samples[Math.floor(samples.length * 0.98)]
  if (!Number.isFinite(hi - lo) || hi - lo < 0.0001) return
  const depth = new Uint8Array(w * h)
  for (let i = 0; i < depth.length; i++) {
    const u = Math.min(cols - 1, Math.max(0, (((i % w) + 0.5) * cols) / w - 0.5)),
      v = Math.min(rows - 1, Math.max(0, ((Math.floor(i / w) + 0.5) * rows) / h - 0.5))
    const x = Math.floor(u),
      y = Math.floor(v),
      dx = u - x,
      dy = v - y
    const at = (j: number) =>
      values[j * cols + x] * (1 - dx) + values[j * cols + Math.min(cols - 1, x + 1)] * dx
    const z = at(y) * (1 - dy) + at(Math.min(rows - 1, y + 1)) * dy
    depth[i] = Math.round(255 * Math.max(0, Math.min(1, (z - lo) / (hi - lo))))
  }
  return depth
}
export async function estimateDepth(cut: Cutout, signal: AbortSignal) {
  if (signal.aborted) return
  const { w, h, data } = cut.image
  const source = document.createElement('canvas')
  source.width = w
  source.height = h
  const ctx = source.getContext('2d')!,
    im = ctx.createImageData(w, h)
  im.data.set(data)
  ctx.putImageData(im, 0, 0)
  const small = document.createElement('canvas')
  const dim = (x: number) => 14 * Math.max(8, Math.round((28 * x) / Math.max(w, h)))
  const cols = (small.width = dim(w)),
    rows = (small.height = dim(h))
  const c = small.getContext('2d')!
  c.fillStyle = '#808080'
  c.fillRect(0, 0, cols, rows)
  c.drawImage(source, 0, 0, cols, rows)
  const worker = new Worker(new URL('./depth.worker.ts', import.meta.url), { type: 'module' })
  return new Promise<Uint8Array | undefined>((resolve) => {
    const cancel = () => finish()
    const timer = setTimeout(cancel, 45000)
    function finish(map?: Uint8Array) {
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      worker.terminate()
      resolve(map)
    }
    worker.onerror = cancel
    worker.onmessage = ({ data }) => finish(data ? depthMap(data, cols, rows, cut) : undefined)
    signal.addEventListener('abort', cancel, { once: true })
    worker.postMessage({ w: cols, h: rows, data: c.getImageData(0, 0, cols, rows).data })
  })
}

// Single-image depth often leaks distant background into a thin contour.
// Smooth a weighted field and its support separately so empty pixels never
// contribute depth. Broad regions anchor the boundary, while narrow stems
// carry their own estimates when no thicker region is nearby.
export function continuousDepth(raw: Uint8Array, distance: Float32Array, w: number, h: number) {
  const values = new Float32Array(raw.length),
    weight = new Float32Array(raw.length)
  const radius = Math.max(1, Math.round(0.009 * Math.max(w, h)))
  for (let i = 0; i < values.length; i++) {
    if (!distance[i]) continue
    const t = Math.min(1, distance[i] / (radius * 2))
    weight[i] = 0.007 + t * t * t
    values[i] = raw[i] * weight[i]
  }
  const scratch = new Float32Array(w * h)
  function box(a: Float32Array, step: number, count: number, rows: number, startStep: number) {
    for (let row = 0; row < rows; row++) {
      const base = row * startStep
      let sum = 0
      for (let j = -radius; j < count; j++) {
        if (j + radius < count) sum += a[base + (j + radius) * step]
        if (j > radius) sum -= a[base + (j - radius - 1) * step]
        if (j >= 0) scratch[base + j * step] = sum / (2 * radius + 1)
      }
    }
    a.set(scratch)
  }
  for (const field of [values, weight]) {
    for (let j = 0; j < 3; j++) {
      box(field, 1, w, h, w)
      box(field, w, h, w, 1)
    }
  }
  for (let i = 0; i < values.length; i++) {
    if (!distance[i]) continue
    const smooth = values[i] / Math.max(1e-10, weight[i])
    const detail = 0.16 * Math.min(1, distance[i] / (radius * 2))
    values[i] = Math.min(255, Math.max(0, smooth + detail * (raw[i] - smooth)))
  }
  return values
}
