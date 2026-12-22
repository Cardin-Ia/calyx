import { BufferAttribute, BufferGeometry, Color, Mesh, Vector3, Matrix3, NoColorSpace, type MeshStandardMaterial, type Object3D, type Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { dropSpecks, sampleSurfaces, type Surface } from './mesh'
import { solidBody, type Stage } from './light'
import type { Sculpture } from './models'

export const maxGlb = 80 * 1024 * 1024
export function isGlb(data: ArrayBuffer) {
  return data.byteLength > 20 && data.byteLength <= maxGlb && new DataView(data).getUint32(0, true) === 0x46546c67
}
type Reader = Surface['color'] & { solid?: Surface['solid'] }
function reader(map: Texture | null, tint: number[], cut = 0): Reader {
  const image = map?.image as (CanvasImageSource & { width: number; height: number }) | undefined
  if (!map || !image?.width) return () => tint as [number, number, number]
  const canvas = document.createElement('canvas')
  const w = (canvas.width = Math.min(2048, image.width)),
    h = (canvas.height = Math.min(2048, image.height))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(image, 0, 0, w, h)
  const px = ctx.getImageData(0, 0, w, h).data
  canvas.width = canvas.height = 0
  // Bilinear lookup. The renderer works in display space, so keep sRGB values.
  const read: Reader = (u, v) => {
    const x = (((u % 1) + 1) % 1) * w - 0.5,
      y = (((map.flipY ? 1 - v : v) % 1) + 1) % 1 * h - 0.5
    const x0 = Math.floor(x),
      y0 = Math.floor(y),
      fx = x - x0,
      fy = y - y0
    const at = (i: number, j: number, k: number) =>
      px[(Math.min(h - 1, Math.max(0, j)) * w + Math.min(w - 1, Math.max(0, i))) * 4 + k]
    return [0, 1, 2].map(
      (k) =>
        (((at(x0, y0, k) * (1 - fx) + at(x0 + 1, y0, k) * fx) * (1 - fy) +
          (at(x0, y0 + 1, k) * (1 - fx) + at(x0 + 1, y0 + 1, k) * fx) * fy) /
          255) *
        tint[k],
    ) as [number, number, number]
  }
  if (cut)
    read.solid = (u, v) => {
      const x = Math.min(w - 1, Math.floor((((u % 1) + 1) % 1) * w)),
        y = Math.min(h - 1, Math.floor(((((map.flipY ? 1 - v : v) % 1) + 1) % 1) * h))
      return px[(y * w + x) * 4 + 3] >= cut * 255
    }
  return read
}
// A generated file is untrusted: the loader may only read data embedded in it.
export type Model = { points: BufferGeometry; body: (stage: Stage) => Object3D[] }
// Expose dark subjects like a photographer would, so they stand out from the
// night backdrop. Bright ones are untouched and black stays black.
export function brighten(tint: BufferAttribute, wanted = 0.4, most = 1.6) {
  let sum = 0
  for (let i = 0; i < tint.count; i++) sum += tint.getX(i) * 0.3 + tint.getY(i) * 0.59 + tint.getZ(i) * 0.11
  const gain = Math.min(most, Math.max(1, wanted / Math.max(sum / Math.max(1, tint.count), 1e-3)))
  if (gain > 1)
    for (let i = 0; i < tint.count; i++)
      tint.setXYZ(i, Math.min(1, tint.getX(i) * gain), Math.min(1, tint.getY(i) * gain), Math.min(1, tint.getZ(i) * gain))
  return gain
}
export async function meshParticles(data: ArrayBuffer, count: number, from: Pick<Sculpture, 'file' | 'turn'> = {}): Promise<Model> {
  if (!isGlb(data)) throw Error('This 3D model could not be read.')
  const loader = new GLTFLoader()
  loader.manager.setURLModifier((url) => {
    if (!/^(?:blob|data):/.test(url)) throw Error('External model resources are not allowed.')
    return url
  })
  const { scene } = await loader.parseAsync(data.slice(0), '')
  const surfaces: Surface[] = []
  const spent: { dispose(): void }[] = []
  const maps: (Texture | null)[] = [],
    cuts: number[] = []
  // Generated and imported models both face the viewer already. Imports also
  // keep whatever quarter turns the visitor gave them.
  if (from.turn) scene.quaternion.fromArray(from.turn)
  scene.updateMatrixWorld(true)
  scene.traverse((node) => {
    if (!(node instanceof Mesh)) return
    const g = node.geometry,
      m = (Array.isArray(node.material) ? node.material[0] : node.material) as MeshStandardMaterial
    spent.push(g, m)
    const pos = g.getAttribute('position'),
      uv = g.getAttribute('uv'),
      normal = g.getAttribute('normal')
    const position = new Float32Array(pos.count * 3)
    const p = new Vector3()
    for (let i = 0; i < pos.count; i++) p.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld).toArray(position, i * 3)
    let normals: Float32Array | undefined
    if (normal) {
      const turn = new Matrix3().getNormalMatrix(node.matrixWorld)
      normals = new Float32Array(pos.count * 3)
      for (let i = 0; i < pos.count; i++) p.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize().toArray(normals, i * 3)
    }
    const flat = m.color ? m.color.clone().convertLinearToSRGB().toArray() : [0.8, 0.8, 0.8]
    let coords: Float32Array | undefined
    if (uv && m.map) coords = Float32Array.from({ length: uv.count * 2 }, (_, i) => (i % 2 ? uv.getY(i >> 1) : uv.getX(i >> 1)))
    maps.push(coords ? m.map : null)
    cuts.push(m.alphaTest || 0)
    const shade = g.getAttribute('color')
    let tone: Float32Array | undefined
    if (shade) {
      const c = new Color()
      tone = new Float32Array(pos.count * 3)
      for (let i = 0; i < pos.count; i++) c.setRGB(shade.getX(i), shade.getY(i), shade.getZ(i)).convertLinearToSRGB().toArray(tone, i * 3)
    }
    const read = coords ? reader(m.map, flat, m.alphaTest) : undefined
    surfaces.push({
      position,
      index: g.index ? (from.file ? Uint32Array.from(g.index.array) : dropSpecks(position, g.index.array)) : undefined,
      uv: coords,
      normal: normals,
      tone,
      solid: read?.solid,
      color: read ?? (() => flat as [number, number, number]),
    })
  })
  try {
    if (!surfaces.length) throw Error('This 3D model has no surfaces to show.')
    const { points, center, scale, placed } = sampleSurfaces(surfaces, count)
    const gain = brighten(points.getAttribute('tint') as BufferAttribute)
    return {
      points,
      body: (stage) =>
        placed.map(({ surface, index, normal }, k) => {
          const n = surface.position.length / 3
          const position = Float32Array.from(surface.position, (v, i) => (v - center[i % 3]) * scale)
          const color = surface.tone ? Float32Array.from(surface.tone) : new Float32Array(n * 3).fill(1)
          if (!maps[k])
            for (let i = 0; i < n; i++) {
              const at = [0, 1, 2].map((j) => surface.position[i * 3 + j]) as [number, number, number]
              const face = [0, 1, 2].map((j) => normal[i * 3 + j]) as [number, number, number]
              surface.color(0, 0, at, face).forEach((v, j) => (color[i * 3 + j] *= v))
            }
          for (let i = 0; i < color.length; i++) color[i] *= gain
          const g = new BufferGeometry()
          g.setAttribute('position', new BufferAttribute(position, 3))
          g.setAttribute('normal', new BufferAttribute(Float32Array.from(normal), 3))
          g.setAttribute('color', new BufferAttribute(color, 3))
          g.setAttribute('uv', new BufferAttribute(Float32Array.from(surface.uv ?? new Float32Array(n * 2)), 2))
          g.setIndex(new BufferAttribute(Uint32Array.from(index), 1))
          const map = maps[k]
          // Shade in display space, like the particles.
          if (map) {
            map.colorSpace = NoColorSpace
            map.anisotropy = 4
            map.needsUpdate = true
          }
          return solidBody(g, map, new Color(1, 1, 1), stage, cuts[k])
        }),
    }
  } finally {
    for (const item of spent) item.dispose()
  }
}
