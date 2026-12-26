import * as T from 'three'

// Type set along any surface. Rows run across each petal and follow its curve,
// evenly spaced, so words bend with the flower. A surface without a direction
// of its own is covered evenly instead.
type Spot = { a: number; b: number; c: number; u: number; v: number }
export function typeset(from: T.BufferGeometry, gap: number, limit: number) {
  const at = from.getAttribute('position').array as Float32Array
  const index = from.getIndex()!.array
  const st = from.getAttribute('st')?.array as Float32Array | undefined
  const count = at.length / 3,
    tris = index.length / 3
  // Which piece each corner belongs to.
  const root = new Uint32Array(count).map((_, i) => i)
  const find = (i: number) => {
    while (root[i] !== i) i = root[i] = root[root[i]]
    return i
  }
  for (let i = 0; i < index.length; i += 3) {
    const a = find(index[i])
    root[find(index[i + 1])] = a
    root[find(index[i + 2])] = a
  }
  type Piece = { area: number; reach: number; low: number; high: number; tris: number[] }
  const pieces = new Map<number, Piece>()
  const areas = new Float32Array(tris)
  let total = 0
  for (let t = 0; t < tris; t++) {
    const [a, b, c] = [index[t * 3], index[t * 3 + 1], index[t * 3 + 2]]
    const x1 = at[b * 3] - at[a * 3], y1 = at[b * 3 + 1] - at[a * 3 + 1], z1 = at[b * 3 + 2] - at[a * 3 + 2]
    const x2 = at[c * 3] - at[a * 3], y2 = at[c * 3 + 1] - at[a * 3 + 1], z2 = at[c * 3 + 2] - at[a * 3 + 2]
    const area = Math.hypot(y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2) / 2
    areas[t] = area
    if (!(area > 0)) continue
    total += area
    const key = find(a)
    let piece = pieces.get(key)
    if (!piece) pieces.set(key, (piece = { area: 0, reach: 0, low: Infinity, high: -Infinity, tris: [] }))
    piece.area += area
    piece.tris.push(t)
    if (!st) continue
    const [s0, s1, s2] = [st[a * 2], st[b * 2], st[c * 2]]
    piece.low = Math.min(piece.low, s0, s1, s2)
    piece.high = Math.max(piece.high, s0, s1, s2)
    // How long the surface is for each step from base to tip.
    const e = s1 - s0, f = s2 - s0
    const slope = Math.hypot(e * x2 - f * x1, e * y2 - f * y1, e * z2 - f * z1) / (2 * area)
    if (slope > 1e-9) piece.reach += area / slope
  }
  // A larger surface gets larger type, never more than the limit.
  gap = Math.max(gap, Math.sqrt(total / 1.16 / limit))
  let seed = 179
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const spots: Spot[] = []
  const bare: number[] = []
  for (const piece of pieces.values()) {
    const span = piece.high - piece.low
    if (!(span > 1e-6)) {
      for (const t of piece.tris) bare.push(t)
      continue
    }
    const cell = gap * gap * 1.16
    // Florets smaller than a letter share one between them.
    if (piece.area < cell * 1.6) {
      if (rand() * cell > piece.area) continue
      const t = piece.tris[Math.floor(rand() * piece.tris.length)]
      spots.push({ a: index[t * 3], b: index[t * 3 + 1], c: index[t * 3 + 2], u: 1 / 3, v: 1 / 3 })
      continue
    }
    const rows = Math.max(1, Math.round(((piece.reach / piece.area) * span) / (gap * 1.16)))
    const lines: { from: number; to: number; long: number; t: number; p: [number, number]; q: [number, number] }[][] = Array.from({ length: rows }, () => [])
    for (const t of piece.tris) {
      const k = [index[t * 3], index[t * 3 + 1], index[t * 3 + 2]]
      const s = k.map((i) => ((st![i * 2] - piece.low) / span) * rows - 0.5)
      const last = Math.min(rows - 1, Math.floor(Math.max(...s)))
      for (let r = Math.max(0, Math.ceil(Math.min(...s))); r <= last; r++) {
        // Where this row crosses the triangle.
        const ends: [number, number][] = []
        for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) {
          if (s[i] > r === s[j] > r) continue
          const f = (r - s[i]) / (s[j] - s[i])
          const w = [0, 0, 0]
          w[i] = 1 - f
          w[j] = f
          ends.push([w[1], w[2]])
        }
        if (ends.length < 2) continue
        const place = ([u, v]: [number, number], list: ArrayLike<number>, n: number, o: number) => list[k[0] * n + o] * (1 - u - v) + list[k[1] * n + o] * u + list[k[2] * n + o] * v
        let [p, q] = ends
        let a = place(p, st!, 2, 1), b = place(q, st!, 2, 1)
        if (a > b) [a, b, p, q] = [b, a, q, p]
        const long = Math.hypot(...[0, 1, 2].map((o) => place(p, at, 3, o) - place(q, at, 3, o)))
        if (long > 0) lines[r].push({ from: a, to: b, long, t, p, q })
      }
    }
    for (const line of lines) {
      line.sort((x, y) => x.from + x.to - y.from - y.to)
      const width = line.reduce((n, l) => n + l.long, 0)
      const n = Math.floor(width / gap + 0.5)
      let k = 0,
        gone = 0
      for (let i = 0; i < n; i++) {
        const goal = ((i + 0.5) / n) * width
        while (k < line.length - 1 && gone + line[k].long < goal) gone += line[k++].long
        const l = line[k],
          f = Math.min(1, Math.max(0, (goal - gone) / l.long))
        spots.push({ a: index[l.t * 3], b: index[l.t * 3 + 1], c: index[l.t * 3 + 2], u: l.p[0] + (l.q[0] - l.p[0]) * f, v: l.p[1] + (l.q[1] - l.p[1]) * f })
      }
    }
  }
  if (bare.length) spots.push(...cover(bare, index, at, areas, gap, rand))

  const lists = Object.entries(from.attributes)
    .filter(([name, a]) => name !== 'st' && !(a instanceof T.InstancedBufferAttribute))
    .map(([name, a]) => ({ name, size: a.itemSize, from: a.array as Float32Array, to: new Float32Array(spots.length * a.itemSize) }))
  // Which letter of the words stands here, and an even random number.
  const sort = new Float32Array(spots.length * 2)
  spots.forEach((s, i) => {
    const w = 1 - s.u - s.v
    for (const l of lists) for (let j = 0; j < l.size; j++) l.to[i * l.size + j] = l.from[s.a * l.size + j] * w + l.from[s.b * l.size + j] * s.u + l.from[s.c * l.size + j] * s.v
    sort[i * 2] = i
    sort[i * 2 + 1] = rand()
  })
  const g = new T.BufferGeometry()
  for (const l of lists) g.setAttribute(l.name, new T.BufferAttribute(l.to, l.size))
  g.setAttribute('sort', new T.BufferAttribute(sort, 2))
  g.userData.gap = gap
  return g
}
function cover(bare: number[], index: ArrayLike<number>, at: Float32Array, areas: Float32Array, gap: number, rand: () => number) {
  const sums = new Float64Array(bare.length)
  let area = 0
  bare.forEach((t, i) => (sums[i] = area += areas[t]))
  const near = gap * 0.88
  const taken = new Map<number, number[]>()
  const key = (x: number, y: number, z: number) => ((x + 512) * 1048576 + (y + 512) * 1024 + z + 512) | 0
  const tries = Math.min(300000, Math.round((area / (gap * gap)) * 4))
  const found: (Spot & { x: number; y: number })[] = []
  let k = 0
  for (let n = 0; n < tries; n++) {
    const goal = ((n + rand()) / tries) * area
    while (k < sums.length - 1 && sums[k] < goal) k++
    let u = rand(), v = rand()
    if (u + v > 1) [u, v] = [1 - u, 1 - v]
    const [a, b, c] = [0, 1, 2].map((j) => index[bare[k] * 3 + j])
    const [x, y, z] = [0, 1, 2].map((j) => at[a * 3 + j] * (1 - u - v) + at[b * 3 + j] * u + at[c * 3 + j] * v)
    const cell = [Math.floor(x / near), Math.floor(y / near), Math.floor(z / near)]
    let free = true
    for (let i = -1; i <= 1 && free; i++)
      for (let j = -1; j <= 1 && free; j++)
        for (let l = -1; l <= 1 && free; l++) {
          const list = taken.get(key(cell[0] + i, cell[1] + j, cell[2] + l))
          if (list) for (let m = 0; m < list.length && free; m += 3) free = (list[m] - x) ** 2 + (list[m + 1] - y) ** 2 + (list[m + 2] - z) ** 2 > near * near
        }
    if (!free) continue
    const home = key(cell[0], cell[1], cell[2])
    const list = taken.get(home)
    if (list) list.push(x, y, z)
    else taken.set(home, [x, y, z])
    found.push({ a, b, c, u, v, x, y })
  }
  // Words read from left to right and top to bottom.
  return found.sort((p, q) => Math.round(q.y / gap) - Math.round(p.y / gap) || p.x - q.x)
}

// A letter catches the light of the petal it lies on. The petal itself is nearly
// dark behind it, so rows further back do not show through.
export const inkGLSL = `
vec3 inked(vec3 tint,vec3 n,vec3 eye){
  vec3 V=normalize(-eye),N=normalize(n);if(dot(N,V)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.45,.72,.62))));
  float rim=pow(1.-max(0.,dot(N,V)),2.5);
  // White petals stay white in the shade instead of turning gray.
  float pale=smoothstep(.45,.9,min(tint.r,min(tint.g,tint.b)));
  return tint*(mix(.5,.8,pale)+mix(.82,.5,pale)*key+.45*rim)+vec3(.05)*key*key;
}`
export const typeFragment = `
uniform sampler2D letters;uniform float letterCount;
varying vec3 ink;varying float nth;
void main(){
  float glyph=floor(mod(nth+.5,letterCount));
  vec2 cell=vec2(mod(glyph,8.),floor(glyph/8.));
  float a=smoothstep(.22,.62,texture2D(letters,(cell+gl_PointCoord)/8.,-.6).a);
  if(a<.12)discard;
  gl_FragColor=vec4(ink,a);
}`
