export type Raster = { data: Uint8ClampedArray; w: number; h: number }
export type Method = 'Subject' | 'Edges' | 'Original'

export async function decode(file: File): Promise<Raster> {
  const bitmap = await createImageBitmap(file)
  const scale = 960 / Math.max(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  const w = (canvas.width = Math.max(2, Math.round(bitmap.width * scale)))
  const h = (canvas.height = Math.max(2, Math.round(bitmap.height * scale)))
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return { data: ctx.getImageData(0, 0, w, h).data, w, h }
}

export function alphaMask({ w, h, data }: Raster) {
  const alpha = new Uint8Array(w * h)
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3]
  return alpha
}

// Estimate a robust dominant border color. A subject touching one or two
// corners should never become an additional background seed color.
export function edgeMask(image: Raster) {
  const { w, h, data } = image
  const border: number[] = []
  for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x)
  for (let y = 1; y < h - 1; y++) border.push(y * w, (y + 1) * w - 1)
  const center = [0, 1, 2].map(
    (k) => border.map((i) => data[4 * i + k]).sort((a, b) => a - b)[border.length >> 1],
  )
  const diff = (i: number) =>
    Math.sqrt(
      (center[0] - data[4 * i]) ** 2 +
        (center[1] - data[4 * i + 1]) ** 2 +
        (center[2] - data[4 * i + 2]) ** 2,
    )
  const errors = border.map(diff).sort((a, b) => a - b)
  const deviation = errors[Math.floor(0.75 * errors.length)]
  const bound = Math.min(85, 31 + deviation * 1.65)
  const q = new Int32Array(w * h),
    mark = new Uint8Array(w * h)
  let front = 0,
    tail = 0
  function visit(i: number) {
    if (mark[i]) return
    mark[i] = 1
    if (diff(i) < bound * 1.8 || data[i * 4 + 3] < 48) q[tail++] = i
  }
  border.forEach(visit)
  const mask = alphaMask(image)
  while (front < tail) {
    const i = q[front++]
    mask[i] = Math.min(mask[i], Math.round((128 * diff(i)) / bound))
    if (i % w) visit(i - 1)
    if (i % w < w - 1) visit(i + 1)
    if (i >= w) visit(i - w)
    if (i < mask.length - w) visit(i + w)
  }
  let kept = 0
  for (const value of mask) if (value >= 128) kept++
  const ratio = kept / mask.length
  return {
    mask,
    plain: deviation < 9 && errors[Math.floor(errors.length * 0.92)] < 23 && ratio > 0.002 && ratio < 0.91,
    ratio,
  }
}

// Upsample the neural mask at the original working resolution. The small
// bilateral kernel follows nearby color boundaries at thin stems and fur.
function refine({ w, h, data }: Raster, scores: Uint8ClampedArray) {
  const mask = new Uint8Array(w * h)
  for (let i = 0; i < mask.length; i++) {
    const u = (((i % w) + 0.5) * 320) / w - 0.5,
      v = ((Math.floor(i / w) + 0.5) * 320) / h - 0.5
    const x = Math.floor(u),
      y = Math.floor(v)
    let sum = 0,
      weight = 0
    for (let yy = y - 1; yy <= y + 2; yy++) {
      if (yy < 0 || yy >= 320) continue
      const row = Math.min(h - 1, Math.floor(((yy + 0.5) * h) / 320)) * w
      for (let xx = x - 1; xx <= x + 2; xx++) {
        if (xx < 0 || xx >= 320) continue
        const j = 4 * (row + Math.min(w - 1, Math.floor(((xx + 0.5) * w) / 320)))
        const color =
          (data[j] - data[4 * i]) ** 2 +
          (data[j + 1] - data[4 * i + 1]) ** 2 +
          (data[j + 2] - data[4 * i + 2]) ** 2
        const distance = (xx - u) ** 2 + (yy - v) ** 2
        const a = 1 / ((1 + distance * 3) ** 2 * (1 + color / 3200))
        sum += a * scores[yy * 320 + xx]
        weight += a
      }
    }
    mask[i] = Math.min(data[i * 4 + 3], Math.round(sum / weight))
  }
  return mask
}

export async function subjectMask(image: Raster, signal: AbortSignal) {
  const { data, w, h } = image
  const small = document.createElement('canvas')
  small.width = small.height = 320
  const ctx = small.getContext('2d')!
  const full = document.createElement('canvas')
  full.width = w
  full.height = h
  const src = full.getContext('2d')!
  const pixels = src.createImageData(w, h)
  pixels.data.set(data)
  src.putImageData(pixels, 0, 0)
  ctx.drawImage(full, 0, 0, 320, 320)
  signal.throwIfAborted()
  const worker = new Worker(new URL('./subject.worker.ts', import.meta.url), { type: 'module' })
  let timer = 0
  try {
    const scores = await new Promise<Uint8ClampedArray>((resolve, reject) => {
      timer = window.setTimeout(() => reject(Error('Timed out')), 45000)
      signal.addEventListener('abort', () => reject(signal.reason), { once: true })
      worker.onmessage = (e) => (e.data ? resolve(e.data) : reject(Error('No subject found')))
      worker.onerror = () => reject(Error('Could not load detector'))
      worker.postMessage(ctx.getImageData(0, 0, 320, 320).data)
    })
    return refine(image, scores)
  } finally {
    clearTimeout(timer)
    worker.terminate()
  }
}

export function threshold(image: Raster, confidence: Uint8Array, level = 128) {
  const result = new Uint8Array(confidence.length)
  for (let i = 0; i < result.length; i++) result[i] = +(image.data[i * 4 + 3] > 48 && confidence[i] >= level)
  return result
}
export function pack(mask: Uint8Array) {
  const bits = new Uint8Array(Math.ceil(mask.length / 8))
  for (let i = 0; i < mask.length; i++) bits[i >> 3] |= mask[i] << (i & 7)
  return bits
}
export function unpack(bits: Uint8Array, n: number) {
  if (bits.length !== Math.ceil(n / 8)) throw Error('Invalid cutout size')
  const mask = new Uint8Array(n)
  for (let i = 0; i < n; i++) mask[i] = (bits[i >> 3] >> (i & 7)) & 1
  return mask
}

export type Cutout = {
  depthMap?: Uint8Array
  image: Raster
  mask: Uint8Array
  method: Method
  subject?: Uint8Array
  fallback?: boolean
}

export async function prepare(
  file: File,
  cut: boolean,
  signal: AbortSignal,
  detecting: () => void,
): Promise<Cutout> {
  const image = await decode(file)
  signal.throwIfAborted()
  const alpha = alphaMask(image)
  let clear = 0
  for (const a of alpha) if (a < 48) clear++
  if (!cut || clear > alpha.length * 0.001) {
    return { image, mask: threshold(image, alpha, 49), method: 'Original' }
  }
  const edges = edgeMask(image)
  if (edges.plain) return { image, mask: threshold(image, edges.mask), method: 'Edges' }
  detecting()
  try {
    const subject = await subjectMask(image, signal)
    const mask = threshold(image, subject)
    if (!mask.includes(1)) throw Error('Empty mask')
    return { image, mask, method: 'Subject', subject }
  } catch {
    signal.throwIfAborted()
    const useEdges = edges.ratio > 0.01 && edges.ratio < 0.96
    return {
      image,
      mask: useEdges ? threshold(image, edges.mask) : threshold(image, alpha, 49),
      method: useEdges ? 'Edges' : 'Original',
      fallback: true,
    }
  }
}
