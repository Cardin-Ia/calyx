// Image-to-3D models come back turned an arbitrary way. The reference picture
// shows the intended front, so compare the model with it from every side and
// keep the closest view. Pure arithmetic: no model, no network.
const side = 56
type View = { mask: Uint8Array; color: Float32Array }
export type Pixels = { data: ArrayLike<number>; width: number; height: number }

// Fit whatever is masked into the square, so size and position do not matter.
function frame(filled: (x: number, y: number) => number, w: number, h: number, read: (i: number, j: number) => number): View | undefined {
  let [l, t, r, b] = [w, h, -1, -1]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (filled(x, y)) {
        if (x < l) l = x
        if (x > r) r = x
        if (y < t) t = y
        if (y > b) b = y
      }
  if (r < l) return
  const size = Math.max(r - l, b - t) + 1
  const mask = new Uint8Array(side * side),
    color = new Float32Array(side * side * 3)
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const px = Math.floor((l + r + 1) / 2 + ((x + 0.5) / side - 0.5) * size),
        py = Math.floor((t + b + 1) / 2 + ((y + 0.5) / side - 0.5) * size)
      if (px < 0 || py < 0 || px >= w || py >= h || !filled(px, py)) continue
      mask[y * side + x] = 1
      for (let j = 0; j < 3; j++) color[(y * side + x) * 3 + j] = read(py * w + px, j)
    }
  return { mask, color }
}
// The pictures have a plain studio backdrop. Walk in from the border across
// anything smooth, which also crosses soft shadows. What is left is the subject.
export function standing({ data, width: w, height: h }: Pixels): Uint8Array {
  const back = new Uint8Array(w * h),
    queue = new Int32Array(w * h)
  let n = 0
  const add = (i: number) => {
    if (!back[i]) {
      back[i] = 1
      queue[n++] = i
    }
  }
  for (let x = 0; x < w; x++) add(x), add((h - 1) * w + x)
  for (let y = 0; y < h; y++) add(y * w), add(y * w + w - 1)
  const edge = [0, 1, 2].map((j) => {
    let sum = 0
    for (let i = 0; i < n; i++) sum += data[queue[i] * 4 + j]
    return sum / n
  })
  // The floor is often lighter than the wall, so allow for the brightest border.
  const glow = [0, 1, 2].map((j) => {
    const all = Array.from(queue.subarray(0, n), (i) => data[i * 4 + j]).sort((a, b) => a - b)
    return all[Math.floor(all.length * 0.97)] - edge[j]
  })
  const lighter = Math.max(...glow) + 10
  for (let k = 0; k < n; k++) {
    const i = queue[k],
      x = i % w
    for (const q of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
      if (q < 0 || q >= w * h || back[q]) continue
      const step = Math.max(...[0, 1, 2].map((j) => Math.abs(data[q * 4 + j] - data[i * 4 + j])))
      const away = [0, 1, 2].map((j) => data[q * 4 + j] - edge[j])
      const tinted = Math.max(...away) - Math.min(...away)
      // A shadow only darkens. Anything clearly brighter is a pale subject.
      if (step < 5 && tinted < 22 && Math.max(...away) < lighter && Math.min(...away) > -70) add(q)
    }
  }
  return solid(back.map((b) => 1 - b), w, h)
}
// One stray pixel would throw off the framing, so skip specks.
function solid(mask: Uint8Array, w: number, h: number, share = 0.01): Uint8Array {
  const queue = new Int32Array(w * h)
  const piece = new Int32Array(w * h),
    sizes = [0]
  for (let start = 0; start < w * h; start++) {
    if (!mask[start] || piece[start]) continue
    const name = sizes.length
    piece[start] = name
    queue[0] = start
    let end = 1
    for (let k = 0; k < end; k++) {
      const i = queue[k],
        x = i % w
      for (const q of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
        if (q >= 0 && q < w * h && mask[q] && !piece[q]) {
          piece[q] = name
          queue[end++] = q
        }
    }
    sizes.push(end)
  }
  const least = Math.max(...sizes) * share
  return mask.map((_, i) => (sizes[piece[i]] > least ? 1 : 0))
}
// A hard shadow on the floor looks like part of the subject: gray, smooth and
// darker than the backdrop. Gray subjects look the same, so this is only a guess
// to be compared with the whole outline.
function unshaded({ data, width: w, height: h }: Pixels, mask: Uint8Array): Uint8Array | undefined {
  let wall = 0
  for (let x = 0; x < w; x++) wall += (data[x * 4] + data[x * 4 + 1] + data[x * 4 + 2]) / 3 / w
  const tone = (i: number) => (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3
  const gray = (i: number) => Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) - Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) < 16 && tone(i) < wall - 4
  const left = mask.slice()
  let gone = 0,
    all = 0
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue
    all++
    const x = i % w
    if (!gray(i) || tone(i) < wall - 130) continue
    if ([x ? i - 1 : i, x < w - 1 ? i + 1 : i, Math.max(i - w, x), Math.min(i + w, (h - 1) * w + x)].some((q) => Math.abs(tone(q) - tone(i)) > 9)) continue
    // Take the shadow's own soft edge along with it.
    for (let y = -2; y <= 2; y++)
      for (let k = -2; k <= 2; k++) {
        const q = i + y * w + k
        if (left[q] && gray(q)) {
          left[q] = 0
          gone++
        }
      }
  }
  return gone > all * 0.03 && gone < all * 0.6 ? solid(left, w, h, 0.05) : undefined
}
export function subject(picture: Pixels, mask = standing(picture)): View | undefined {
  const { data, width: w, height: h } = picture
  return frame((x, y) => mask[y * w + x], w, h, (i, j) => data[i * 4 + j] / 255)
}
export function project(position: ArrayLike<number>, tint: ArrayLike<number>, yaw: number, pitch: number): View | undefined {
  const grid = 72,
    depth = new Float32Array(grid * grid).fill(-Infinity),
    color = new Float32Array(grid * grid * 3)
  let reach = 0
  for (let i = 0; i < position.length; i += 3) reach = Math.max(reach, Math.hypot(position[i], position[i + 1], position[i + 2]))
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
  for (let i = 0; i < position.length; i += 3) {
    const x = position[i] * cy + position[i + 2] * sy,
      z = position[i + 2] * cy - position[i] * sy,
      y = position[i + 1] * cp - z * sp,
      d = position[i + 1] * sp + z * cp
    const at = Math.min(grid - 1, Math.floor((0.5 - y / reach / 2) * grid)) * grid + Math.min(grid - 1, Math.floor((0.5 + x / reach / 2) * grid))
    if (d <= depth[at]) continue
    depth[at] = d
    for (let j = 0; j < 3; j++) color[at * 3 + j] = tint[i + j]
  }
  return frame((x, y) => (depth[y * grid + x] > -Infinity ? 1 : 0), grid, grid, (i, j) => color[i * 3 + j])
}
// Outline overlap plus how well the pattern of light and color lines up.
export function likeness(a: View, b: View) {
  let both = 0,
    either = 0
  const mean = [0, 0, 0, 0, 0, 0]
  for (let i = 0; i < a.mask.length; i++) {
    if (a.mask[i] || b.mask[i]) either++
    if (!a.mask[i] || !b.mask[i]) continue
    both++
    for (let j = 0; j < 3; j++) {
      mean[j] += a.color[i * 3 + j]
      mean[j + 3] += b.color[i * 3 + j]
    }
  }
  if (!both) return 0
  let [ab, aa, bb] = [0, 1e-3 * both, 1e-3 * both]
  for (let i = 0; i < a.mask.length; i++)
    if (a.mask[i] && b.mask[i])
      for (let j = 0; j < 3; j++) {
        const p = a.color[i * 3 + j] - mean[j] / both,
          q = b.color[i * 3 + j] - mean[j + 3] / both
        ab += p * q
        aa += p * p
        bb += q * q
      }
  return both / either + ab / Math.sqrt(aa * bb)
}
// The turn, in radians about the upright axis, that brings the pictured side
// to the front. Zero when no side is clearly better.
export function findFront(position: ArrayLike<number>, tint: ArrayLike<number>, picture: Pixels): number {
  const mask = standing(picture),
    goal = subject(picture, mask)
  if (!goal) return 0
  const views = Array.from({ length: 48 }, (_, k) => [0, 0.12, 0.24, 0.42].map((pitch) => project(position, tint, (k * Math.PI) / 24, pitch)))
  const search = (goal: View) => {
    const rate = (k: number) => Math.max(...views[k].map((view) => (view ? likeness(goal, view) : 0)))
    let best = 0,
      score = rate(0) + 0.03
    for (let k = 1; k < 48; k++) {
      const yaw = (k * Math.PI) / 24
      // From behind, an outline is the mirror image of the front and scores
      // almost as well, so turning a model fully around takes clear evidence.
      const s = rate(k) - (Math.cos(yaw) < -0.6 ? 0.08 : 0)
      if (s > score) [best, score] = [yaw, s]
    }
    return { best, score }
  }
  const whole = search(goal),
    lit = unshaded(picture, mask),
    other = lit && subject(picture, lit),
    second = other && search(other)
  // Only a clearly better match may replace the plain reading of the picture.
  return second && second.score > whole.score + 0.1 ? second.best : whole.best
}
