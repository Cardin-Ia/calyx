import { BufferAttribute, BufferGeometry, Color, Mesh, Vector3, Matrix3, NoColorSpace, type MeshStandardMaterial, type Object3D, type Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { sampleSurfaces, type Surface } from './mesh'
import { solidBody, type Stage } from './light'

export const maxGlb = 80 * 1024 * 1024
export function isGlb(data: ArrayBuffer) {
  return data.byteLength > 20 && data.byteLength <= maxGlb && new DataView(data).getUint32(0, true) === 0x46546c67
}
function reader(map: Texture | null, tint: number[]) {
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
  return (u: number, v: number): [number, number, number] => {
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
}
// A generated file is untrusted: the loader may only read data embedded in it.
export type Model = { points: BufferGeometry; body: (stage: Stage) => Object3D[] }
export async function meshParticles(data: ArrayBuffer, count: number, paint?: Surface['color']): Promise<Model> {
  if (!isGlb(data)) throw Error('The 3D service returned an unreadable model.')
  const loader = new GLTFLoader()
  loader.manager.setURLModifier((url) => {
    if (!/^(?:blob|data):/.test(url)) throw Error('External model resources are not allowed.')
    return url
  })
  const { scene } = await loader.parseAsync(data.slice(0), '')
  const surfaces: Surface[] = []
  const spent: { dispose(): void }[] = []
  const maps: (Texture | null)[] = []
  // TRELLIS exports face away from the viewer.
  scene.rotation.y = Math.PI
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
    surfaces.push({
      position,
      index: g.index ? Uint32Array.from(g.index.array) : undefined,
      uv: coords,
      normal: normals,
      color: coords ? reader(m.map, flat) : (paint ?? (() => flat as [number, number, number])),
    })
  })
  try {
    if (!surfaces.length) throw Error('The 3D service returned an empty model.')
    const { points, center, scale, placed } = sampleSurfaces(surfaces, count)
    return {
      points,
      body: (stage) =>
        placed.map(({ surface, index, normal }, k) => {
          const n = surface.position.length / 3
          const position = Float32Array.from(surface.position, (v, i) => (v - center[i % 3]) * scale)
          const color = new Float32Array(n * 3).fill(1)
          if (!maps[k])
            for (let i = 0; i < n; i++) {
              const at = [0, 1, 2].map((j) => surface.position[i * 3 + j]) as [number, number, number]
              const face = [0, 1, 2].map((j) => normal[i * 3 + j]) as [number, number, number]
              color.set(surface.color(0, 0, at, face), i * 3)
            }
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
          return solidBody(g, map, new Color(1, 1, 1), stage)
        }),
    }
  } finally {
    for (const item of spent) item.dispose()
  }
}
