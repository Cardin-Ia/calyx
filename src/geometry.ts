import { cornerNormals, weld, type Column } from './mesh.ts'

// Imported geometry on its way to one clean model. Everything is in world
// space, with linear colors, and flat arrays only.
export type Part = {
  position: Float32Array
  index: Uint32Array
  uv?: Float32Array
  normal?: Float32Array
  color?: Float32Array
  // The file gave this part no color at all.
  bare?: boolean
}
const pick = (data: ArrayLike<number>, rows: ArrayLike<number>, w: number) => {
  const out = new Float32Array(rows.length * w)
  for (let i = 0; i < rows.length; i++) for (let j = 0; j < w; j++) out[i * w + j] = data[rows[i] * w + j]
  return out
}
// Share identical vertices. Many formats store every triangle on its own.
export function share(p: Part): Part {
  const columns: Column[] = [{ data: p.position, width: 3 }]
  if (p.uv) columns.push({ data: p.uv, width: 2, step: 1e-5 })
  if (p.normal) columns.push({ data: p.normal, width: 3, step: 0.004 })
  if (p.color) columns.push({ data: p.color, width: 3, step: 0.002 })
  const { id, first } = weld(columns, p.position.length / 3)
  const index = new Uint32Array(p.index.length)
  let n = 0
  for (let i = 0; i + 2 < p.index.length; i += 3) {
    const a = id[p.index[i]],
      b = id[p.index[i + 1]],
      c = id[p.index[i + 2]]
    if (a === b || b === c || a === c) continue
    index[n++] = a
    index[n++] = b
    index[n++] = c
  }
  return {
    bare: p.bare,
    position: pick(p.position, first, 3),
    uv: p.uv && pick(p.uv, first, 2),
    normal: p.normal && pick(p.normal, first, 3),
    color: p.color && pick(p.color, first, 3),
    index: index.slice(0, n),
  }
}
// Smooth across curves, crisp at edges, for parts that came without normals.
export function shaded(p: Part): Part {
  if (p.normal) return p
  return share({
    bare: p.bare,
    position: pick(p.position, p.index, 3),
    uv: p.uv && pick(p.uv, p.index, 2),
    color: p.color && pick(p.color, p.index, 3),
    normal: cornerNormals(p.position, p.index),
    index: Uint32Array.from({ length: p.index.length }, (_, i) => i),
  })
}
export function join(parts: Part[]): Part {
  const rows = parts.reduce((n, p) => n + p.position.length / 3, 0)
  const out: Part = {
    position: new Float32Array(rows * 3),
    normal: new Float32Array(rows * 3),
    index: new Uint32Array(parts.reduce((n, p) => n + p.index.length, 0)),
  }
  if (parts.some((p) => p.uv)) out.uv = new Float32Array(rows * 2)
  if (parts.some((p) => p.color)) out.color = new Float32Array(rows * 3).fill(1)
  let row = 0,
    at = 0
  for (const p of parts) {
    out.position.set(p.position, row * 3)
    out.normal!.set(p.normal!, row * 3)
    // Slivers have no direction of their own.
    for (let i = row * 3; i < (row + p.position.length / 3) * 3; i += 3) {
      const l = Math.hypot(out.normal![i], out.normal![i + 1], out.normal![i + 2])
      if (l < 0.5) out.normal!.set([0, 1, 0], i)
      else for (let j = 0; j < 3; j++) out.normal![i + j] /= l
    }
    if (p.uv) out.uv!.set(p.uv, row * 2)
    if (p.color) out.color!.set(p.color, row * 3)
    for (let i = 0; i < p.index.length; i++) out.index[at++] = p.index[i] + row
    row += p.position.length / 3
  }
  return out
}
// Printing and CAD formats often carry no color. Those parts bloom from deep
// rose at the base to pale blush at the top, like the rest of the garden.
const petals = [
  [0.2, 0.012, 0.1],
  [0.72, 0.12, 0.29],
  [1, 0.5, 0.52],
  [1, 0.83, 0.7],
]
export function bloom(parts: Part[]) {
  let lo = Infinity,
    hi = -Infinity
  for (const p of parts)
    for (let i = 1; i < p.position.length; i += 3) {
      lo = Math.min(lo, p.position[i])
      hi = Math.max(hi, p.position[i])
    }
  for (const p of parts) {
    if (!p.bare) continue
    p.color = new Float32Array(p.position.length)
    for (let i = 0; i < p.position.length; i += 3) {
      const t = ((p.position[i + 1] - lo) / (hi - lo || 1)) * (petals.length - 1)
      const k = Math.min(petals.length - 2, Math.floor(t))
      for (let j = 0; j < 3; j++) p.color[i + j] = petals[k][j] + (petals[k + 1][j] - petals[k][j]) * (t - k)
    }
  }
}
// The file name match a model asks for: exact path first, then the longest
// shared ending, so "C:\\art\\tex\\wood.PNG" finds "tex/wood.png" or "wood.png".
export function locate(wanted: string, names: string[]) {
  const tidy = (s: string) => {
    try {
      s = decodeURIComponent(s)
    } catch {
      /* A stray % is part of the name. */
    }
    return s.replace(/\\/g, '/').replace(/^\.\//, '').toLowerCase().split('/').filter(Boolean)
  }
  const want = tidy(wanted.replace(/^[a-z]+:\/\/[^/]*/i, '').replace(/[?#].*$/, ''))
  let best: string | undefined,
    score = 0
  for (const name of names) {
    const have = tidy(name)
    let n = 0
    while (n < want.length && n < have.length && want[want.length - 1 - n] === have[have.length - 1 - n]) n++
    if (n > score) {
      score = n
      best = name
    }
  }
  return best
}
// Which file is the model, when several arrive together.
export const formats = ['glb', 'gltf', 'fbx', 'usdz', 'usdc', 'usda', 'usd', 'obj', 'dae', '3mf', 'step', 'stp', 'iges', 'igs', 'brep', 'brp', '3ds', 'ply', 'stl', 'amf', 'wrl', 'vrml', 'kmz'] as const
export type Format = (typeof formats)[number]
export const extension = (name: string) => name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? ''
export function mainModel(files: { name: string; size: number }[]) {
  const rank = (f: { name: string }) => formats.indexOf(extension(f.name) as Format)
  return files.filter((f) => rank(f) >= 0).sort((a, b) => rank(a) - rank(b) || b.size - a.size)[0]
}
const elsewhere: Record<string, string> = {
  blend: 'Blender',
  max: '3ds Max',
  ma: 'Maya',
  mb: 'Maya',
  c4d: 'Cinema 4D',
  skp: 'SketchUp',
  '3dm': 'Rhino',
  sldprt: 'SolidWorks',
  sldasm: 'SolidWorks',
  f3d: 'Fusion',
  ipt: 'Inventor',
  iam: 'Inventor',
  catpart: 'CATIA',
  dwg: 'AutoCAD',
  dxf: 'AutoCAD',
  zpr: 'ZBrush',
  ztl: 'ZBrush',
}
export function unsupported(names: string[]) {
  for (const name of names) {
    const app = elsewhere[extension(name)]
    if (app) return 'Only ' + app + ' can open .' + extension(name) + ' files. Export it as GLB, FBX or STEP and import that.'
  }
  if (names.some((n) => /\.(?:mtl|bin)$/i.test(n))) return 'That is only part of a model. Choose the .obj or .gltf file together with it.'
  if (names.some((n) => /\.(?:rar|7z|gz|tar)$/i.test(n))) return 'Unpack that archive first, or use a ZIP.'
  return 'That file type is not supported. Try GLB, FBX, OBJ, USDZ, STL, 3MF or STEP.'
}
