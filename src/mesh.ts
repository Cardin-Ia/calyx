import { BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute } from 'three'

// Turn a generated mesh into Calyx particles. Points are spread evenly by
// surface area, take their color from the texture and carry the surface
// normal, so the renderer can light a solid object from every angle.
export type Surface = {
  position: ArrayLike<number>
  index?: ArrayLike<number>
  uv?: ArrayLike<number>
  normal?: ArrayLike<number>
  // Display-space color per vertex, multiplied with the color below.
  tone?: ArrayLike<number>
  // Cut-out textures such as leaves: nothing is drawn where this is false.
  solid?: (u: number, v: number) => boolean
  // Display-space color at a texture coordinate, or at a point when there is no texture.
  color: (u: number, v: number, at: [number, number, number], normal: [number, number, number]) => [number, number, number]
}
// The object fills a sphere of this radius so rotation never crops it.
export const meshExtent = 3.55
const grain = 0.0186 // World-space particle diameter for size 1, matching Stage.render.

// One normal per triangle corner, averaged over the neighbors at that position
// that face a similar way. Curves shade smoothly and hard edges stay hard.
// UV seams duplicate vertices, so neighbors are found by position.
export function cornerNormals(position: ArrayLike<number>, index: ArrayLike<number>) {
  const { id, count } = weld([{ data: position, width: 3 }], position.length / 3)
  const faces = Math.floor(index.length / 3)
  const face = new Float64Array(faces * 4)
  // Faces around each point, packed into one list.
  const start = new Uint32Array(count + 1)
  for (let i = 0; i < faces * 3; i++) start[id[index[i]] + 1]++
  for (let i = 0; i < count; i++) start[i + 1] += start[i]
  const fill = start.slice(),
    around = new Uint32Array(faces * 3)
  for (let i = 0; i < faces; i++) {
    const n = cross(position, index[i * 3] * 3, index[i * 3 + 1] * 3, index[i * 3 + 2] * 3)
    face.set([...n, Math.hypot(...n)], i * 4)
    for (let j = 0; j < 3; j++) around[fill[id[index[i * 3 + j]]]++] = i
  }
  const out = new Float32Array(faces * 9)
  for (let i = 0; i < faces; i++) {
    const a = i * 4
    for (let j = 0; j < 3; j++) {
      const w = id[index[i * 3 + j]]
      let x = face[a],
        y = face[a + 1],
        z = face[a + 2]
      // A hub shared by hundreds of faces needs only a sample of them.
      const stride = Math.max(1, Math.ceil((start[w + 1] - start[w]) / 96))
      for (let k = start[w]; k < start[w + 1]; k += stride) {
        const b = around[k] * 4
        if (b === a) continue
        if (face[a] * face[b] + face[a + 1] * face[b + 1] + face[a + 2] * face[b + 2] > 0.64 * face[a + 3] * face[b + 3]) {
          x += face[b]
          y += face[b + 1]
          z += face[b + 2]
        }
      }
      const l = Math.hypot(x, y, z) || 1
      out[i * 9 + j * 3] = x / l
      out[i * 9 + j * 3 + 1] = y / l
      out[i * 9 + j * 3 + 2] = z / l
    }
  }
  return out
}
// Finds rows that hold the same values, whatever the model's units. Returns a
// shared id for every row and one source row per id.
export type Column = { data: ArrayLike<number>; width: number; step?: number }
export function weld(columns: Column[], rows: number) {
  const steps = columns.map(({ data, step }) => {
    if (step) return step
    let lo = Infinity,
      hi = -Infinity
    for (let i = 0; i < data.length; i++) {
      if (data[i] < lo) lo = data[i]
      if (data[i] > hi) hi = data[i]
    }
    return (hi - lo) / 1e6 || 1
  })
  const width = columns.reduce((n, c) => n + c.width, 0)
  const cells = new Int32Array(rows * width)
  columns.reduce((at, { data, width: w }, c) => {
    for (let i = 0; i < rows; i++) for (let j = 0; j < w; j++) cells[i * width + at + j] = Math.round(data[i * w + j] / steps[c])
    return at + w
  }, 0)
  let size = 16
  while (size < rows * 2) size *= 2
  const table = new Int32Array(size).fill(-1)
  const id = new Uint32Array(rows),
    first = new Uint32Array(rows)
  let count = 0
  for (let i = 0; i < rows; i++) {
    let h = 0
    for (let j = 0; j < width; j++) h = Math.imul(h ^ cells[i * width + j], 0x9e3779b1) ^ (h >>> 15)
    h = (h ^ (h >>> 16)) & (size - 1)
    for (;;) {
      const found = table[h]
      if (found < 0) {
        table[h] = count
        first[count] = i
        id[i] = count++
        break
      }
      let same = true
      for (let j = 0; same && j < width; j++) same = cells[first[found] * width + j] === cells[i * width + j]
      if (same) {
        id[i] = found
        break
      }
      h = (h + 1) & (size - 1)
    }
  }
  return { id, first: first.slice(0, count), count }
}
const expand = (d: ArrayLike<number>, index: ArrayLike<number>, w: number) =>
  Float32Array.from({ length: index.length * w }, (_, i) => d[index[Math.floor(i / w)] * w + (i % w)])
function cross(p: ArrayLike<number>, a: number, b: number, c: number): [number, number, number] {
  const x1 = p[b] - p[a],
    y1 = p[b + 1] - p[a + 1],
    z1 = p[b + 2] - p[a + 2]
  const x2 = p[c] - p[a],
    y2 = p[c + 1] - p[a + 1],
    z2 = p[c + 2] - p[a + 2]
  return [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]
}
// Solid surfaces in the same space as their particles, for the body beneath.
export type Placed = { surface: Surface; index: ArrayLike<number>; normal: ArrayLike<number> }
export function sampleSurfaces(surfaces: Surface[], count: number, seed = 1) {
  let state = seed >>> 0 || 1
  const rand = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  // Center on the bounding box and scale by the farthest vertex.
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity]
  for (const s of surfaces)
    for (let i = 0; i < s.position.length; i++) {
      lo[i % 3] = Math.min(lo[i % 3], s.position[i])
      hi[i % 3] = Math.max(hi[i % 3], s.position[i])
    }
  const mid = lo.map((v, i) => (v + hi[i]) / 2)
  let reach = 0
  for (const s of surfaces)
    for (let i = 0; i < s.position.length; i += 3)
      reach = Math.max(reach, Math.hypot(s.position[i] - mid[0], s.position[i + 1] - mid[1], s.position[i + 2] - mid[2]))
  if (!(reach > 0) || !Number.isFinite(reach)) throw Error('The model has no visible surface.')
  const scale = meshExtent / reach
  const prepared = surfaces.map((s) => {
    const index = s.index ?? Uint32Array.from({ length: s.position.length / 3 }, (_, i) => i)
    if (s.normal) return { s, index, normal: s.normal }
    const flat = { ...s, position: expand(s.position, index, 3), uv: s.uv && expand(s.uv, index, 2), tone: s.tone && expand(s.tone, index, 3) }
    return { s: flat, index: Uint32Array.from({ length: index.length }, (_, i) => i), normal: cornerNormals(s.position, index) }
  })
  let area = 0
  for (const { s, index } of prepared)
    for (let i = 0; i + 2 < index.length; i += 3)
      area += Math.hypot(...cross(s.position, index[i] * 3, index[i + 1] * 3, index[i + 2] * 3)) / 2
  if (!(area > 0)) throw Error('The model has no visible surface.')
  const step = area / count
  const data = new Float32Array(count * 8)
  const facing = new Int8Array(count * 4)
  // Overlap neighbors enough to close the surface while keeping visible grain.
  const size = Math.sqrt((4 * 1.9 * area * scale * scale) / (Math.PI * count)) / grain
  let made = 0,
    carry = step * rand()
  for (const { s, index, normal } of prepared) {
    const p = s.position
    for (let i = 0; i + 2 < index.length; i += 3) {
      const a = index[i],
        b = index[i + 1],
        c = index[i + 2]
      const face = cross(p, a * 3, b * 3, c * 3)
      const twice = Math.hypot(...face)
      let room = twice / 2
      if (!(room > 0)) continue
      // A low-discrepancy sequence spreads points evenly inside each face.
      let u = rand(),
        v = rand()
      while (carry <= room && made < count) {
        room -= carry
        carry = step
        u = (u + 0.7548776662466927) % 1
        v = (v + 0.5698402909980532) % 1
        let s1 = u,
          s2 = v
        if (s1 + s2 > 1) {
          s1 = 1 - s1
          s2 = 1 - s2
        }
        const s0 = 1 - s1 - s2
        const mix = (d: ArrayLike<number>, w: number, j: number) => d[a * w + j] * s0 + d[b * w + j] * s1 + d[c * w + j] * s2
        const at: [number, number, number] = [mix(p, 3, 0), mix(p, 3, 1), mix(p, 3, 2)]
        let n: [number, number, number] = [mix(normal, 3, 0), mix(normal, 3, 1), mix(normal, 3, 2)]
        const l = Math.hypot(...n)
        // Fall back to the face where a supplied normal disagrees with it.
        const agree = l ? (n[0] * face[0] + n[1] * face[1] + n[2] * face[2]) / (l * twice) : 0
        n = agree < 0.35 ? [face[0] / twice, face[1] / twice, face[2] / twice] : [n[0] / l, n[1] / l, n[2] / l]
        if (s.solid && s.uv && !s.solid(mix(s.uv, 2, 0), mix(s.uv, 2, 1))) continue
        const color = s.uv ? s.color(mix(s.uv, 2, 0), mix(s.uv, 2, 1), at, n) : s.color(0, 0, at, n)
        const o = made * 8
        for (let j = 0; j < 3; j++) data[o + j] = (at[j] - mid[j]) * scale
        const vary = 0.95 + 0.1 * rand()
        for (let j = 0; j < 3; j++) data[o + 3 + j] = color[j] * vary * (s.tone ? mix(s.tone, 3, j) : 1)
        data[o + 6] = size * (0.82 + 0.36 * rand())
        // Seeds above .962 drift as dust. Keep a trace of it off a solid edge.
        data[o + 7] = rand() < 0.0008 ? 0.965 + rand() * 0.02 : rand() * 0.96
        for (let j = 0; j < 3; j++) facing[made * 4 + j] = Math.round(n[j] * 127)
        made++
      }
      carry -= room
    }
  }
  const g = new BufferGeometry()
  const buffer = new InterleavedBuffer(data.subarray(0, made * 8), 8)
  g.setAttribute('position', new InterleavedBufferAttribute(buffer, 3, 0))
  g.setAttribute('tint', new InterleavedBufferAttribute(buffer, 3, 3))
  g.setAttribute('info', new InterleavedBufferAttribute(buffer, 2, 6))
  g.setAttribute('pigment', new BufferAttribute(new Uint8Array(made), 1))
  g.setAttribute('facing', new BufferAttribute(facing.subarray(0, made * 4), 4, true))
  return { points: g, center: mid as [number, number, number], scale, placed: prepared.map((p) => ({ surface: p.s, index: p.index, normal: p.normal })) as Placed[] }
}

// Image-to-3D models can leave a speck hanging in the air, such as the end of a
// whisker. Drop pieces that are both tiny and clear of everything else. Small
// parts that touch the subject, or nearly do, always stay.
export function dropSpecks(position: ArrayLike<number>, index: ArrayLike<number>, tiny = 0.001, clear = 0.02): Uint32Array {
  const all = Uint32Array.from(index),
    { id, count } = weld([{ data: position, width: 3 }], position.length / 3),
    parent = Int32Array.from({ length: count }, (_, i) => i)
  const find = (x: number) => {
    while (parent[x] !== x) x = parent[x] = parent[parent[x]]
    return x
  }
  for (let i = 0; i < all.length; i += 3)
    for (const k of [1, 2]) parent[find(id[all[i + k]])] = find(id[all[i]])
  const area = new Float64Array(count),
    low = [Infinity, Infinity, Infinity],
    high = [-Infinity, -Infinity, -Infinity]
  let total = 0
  for (let i = 0; i < all.length; i += 3) {
    const [a, b, c] = [all[i] * 3, all[i + 1] * 3, all[i + 2] * 3]
    const u = [0, 1, 2].map((j) => position[b + j] - position[a + j]),
      v = [0, 1, 2].map((j) => position[c + j] - position[a + j])
    const size = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2
    area[find(id[all[i]])] += size
    total += size
    for (let j = 0; j < 3; j++) {
      low[j] = Math.min(low[j], position[a + j])
      high[j] = Math.max(high[j], position[a + j])
    }
  }
  const small = (v: number) => area[find(id[v])] < total * tiny
  const body = new Set<number>(),
    specks = new Map<number, Set<number>>()
  for (const v of all)
    if (small(v)) {
      const root = find(id[v])
      if (!specks.has(root)) specks.set(root, new Set())
      specks.get(root)!.add(v)
    } else body.add(v)
  // Many small pieces are a style, not a mistake.
  if (!specks.size || specks.size > 60 || !body.size) return all
  const reach = (Math.max(...high.map((h, j) => h - low[j])) * clear) ** 2
  const solid = [...body]
  const loose = new Set<number>()
  for (const [root, points] of specks) {
    const near = [...points].some((p) =>
      solid.some((q) => {
        let d = 0
        for (let j = 0; j < 3; j++) d += (position[p * 3 + j] - position[q * 3 + j]) ** 2
        return d < reach
      }),
    )
    if (!near) loose.add(root)
  }
  return loose.size ? all.filter((_, i) => !loose.has(find(id[all[i - (i % 3)]]))) : all
}
// Generated models keep how see-through glass is in the picture's alpha but are
// labeled opaque, which paints windows white. Show glass dark, as it looks
// against the night backdrop.
const glass = [26, 30, 38]
export function tintGlass(px: { [i: number]: number; length: number }) {
  let changed = false
  for (let i = 0; i < px.length; i += 4) {
    const a = px[i + 3] / 255
    if (a > 0.95) continue
    for (let j = 0; j < 3; j++) px[i + j] = px[i + j] * a + glass[j] * (1 - a)
    px[i + 3] = 255
    changed = true
  }
  return changed
}
