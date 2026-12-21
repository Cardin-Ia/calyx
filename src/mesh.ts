import { BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute } from 'three'

// Turn a generated mesh into Calyx particles. Points are spread evenly by
// surface area, take their color from the texture and carry the surface
// normal, so the renderer can light a solid object from every angle.
export type Surface = {
  position: ArrayLike<number>
  index?: ArrayLike<number>
  uv?: ArrayLike<number>
  normal?: ArrayLike<number>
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
  const ids = new Map<string, number>()
  const around: number[][] = []
  const weld = Uint32Array.from({ length: position.length / 3 }, (_, i) => {
    const key = [0, 1, 2].map((j) => Math.round(position[i * 3 + j] * 1e5)).join()
    let id = ids.get(key)
    if (id === undefined) {
      ids.set(key, (id = ids.size))
      around.push([])
    }
    return id
  })
  const faces: [number, number, number][] = []
  for (let i = 0; i + 2 < index.length; i += 3) {
    faces.push(cross(position, index[i] * 3, index[i + 1] * 3, index[i + 2] * 3))
    for (let j = 0; j < 3; j++) around[weld[index[i + j]]].push(i / 3)
  }
  const size = faces.map((f) => Math.hypot(...f))
  const out = new Float32Array(faces.length * 9)
  faces.forEach((f, i) => {
    for (let j = 0; j < 3; j++) {
      const n = [0, 0, 0]
      for (const k of around[weld[index[i * 3 + j]]]) {
        const g = faces[k]
        if (k === i || f[0] * g[0] + f[1] * g[1] + f[2] * g[2] > 0.64 * size[i] * size[k]) for (let d = 0; d < 3; d++) n[d] += g[d]
      }
      const l = Math.hypot(...n) || 1
      for (let d = 0; d < 3; d++) out[i * 9 + j * 3 + d] = n[d] / l
    }
  })
  return out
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
    const flat = { ...s, position: expand(s.position, index, 3), uv: s.uv && expand(s.uv, index, 2) }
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
        const color = s.uv ? s.color(mix(s.uv, 2, 0), mix(s.uv, 2, 1), at, n) : s.color(0, 0, at, n)
        const o = made * 8
        for (let j = 0; j < 3; j++) data[o + j] = (at[j] - mid[j]) * scale
        const vary = 0.95 + 0.1 * rand()
        for (let j = 0; j < 3; j++) data[o + 3 + j] = color[j] * vary
        data[o + 6] = size * (0.82 + 0.36 * rand())
        // Seeds above .962 drift as dust. Keep a trace of it off a solid edge.
        data[o + 7] = rand() < 0.0025 ? 0.965 + rand() * 0.02 : rand() * 0.96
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
