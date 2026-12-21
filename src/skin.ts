import * as T from 'three'
import { Cloud, v } from './particles.ts'

// Decor and generated objects share the flowers' particle language. Every
// triangle is sampled in proportion to its area, so a vase, a bow or an
// imported GLB gets an even skin with normals-based shading, sparkles and a
// little drifting dust. The meshes stay beneath as the solid body.
export type SkinOptions = { density?: number; budget?: number; seed?: number; dust?: number }
const key = v(-0.6, 0.62, 0.5).normalize()

function weight(material: T.Material) {
  const defines = (material as T.ShaderMaterial).defines ?? {}
  if (defines.GLASS || defines.FILM) return { amount: 0.4, spark: 0.06, glow: 1.25 }
  if (defines.METAL) return { amount: 1.25, spark: 0.035, glow: 1.15 }
  if (defines.PEARL) return { amount: 1.1, spark: 0.02, glow: 1.1 }
  return { amount: 1, spark: 0.008, glow: 0.92 }
}
function dyeOf(material: T.Material) {
  const m = material as T.ShaderMaterial & { color?: T.Color }
  const dye = m.uniforms?.dye?.value as T.Vector3 | undefined
  if (dye) return dye.clone()
  if (m.color) return v(m.color.r, m.color.g, m.color.b)
  return v(1, 0.9, 0.8)
}
export function surfaceArea(geometry: T.BufferGeometry, matrix = new T.Matrix4()) {
  const pos = geometry.getAttribute('position')
  const index = geometry.getIndex()
  const a = v(),
    b = v(),
    c = v()
  let total = 0
  const count = index ? index.count : pos.count
  for (let i = 0; i < count; i += 3) {
    const [i0, i1, i2] = index ? [index.getX(i), index.getX(i + 1), index.getX(i + 2)] : [i, i + 1, i + 2]
    a.fromBufferAttribute(pos, i0).applyMatrix4(matrix)
    b.fromBufferAttribute(pos, i1).applyMatrix4(matrix)
    c.fromBufferAttribute(pos, i2).applyMatrix4(matrix)
    total += b.sub(a).cross(c.sub(a)).length() / 2
  }
  return total
}
export function skin(root: T.Object3D, options: SkinOptions = {}, into?: Cloud) {
  const { density = 2600, budget = 70000, seed = 31, dust = 0.012 } = options
  root.updateMatrixWorld(true)
  const inverse = root.matrixWorld.clone().invert()
  type Tri = { a: T.Vector3; b: T.Vector3; c: T.Vector3; n: T.Vector3; area: number; mesh: number }
  const tris: Tri[] = []
  const meshes: { color: T.Vector3; amount: number; spark: number; glow: number }[] = []
  root.traverse((node) => {
    if (!(node instanceof T.Mesh) || node.userData.skin === false) return
    const material = Array.isArray(node.material) ? node.material[0] : node.material
    const w = weight(material)
    const matrix = inverse.clone().multiply(node.matrixWorld)
    const pos = node.geometry.getAttribute('position')
    const index = node.geometry.getIndex()
    const count = index ? index.count : pos.count
    const id = meshes.push({ color: dyeOf(material), ...w, amount: w.amount * (node.userData.skin ?? 1) }) - 1
    for (let i = 0; i < count; i += 3) {
      const [i0, i1, i2] = index ? [index.getX(i), index.getX(i + 1), index.getX(i + 2)] : [i, i + 1, i + 2]
      const a = v().fromBufferAttribute(pos, i0).applyMatrix4(matrix)
      const b = v().fromBufferAttribute(pos, i1).applyMatrix4(matrix)
      const c = v().fromBufferAttribute(pos, i2).applyMatrix4(matrix)
      const n = v().subVectors(b, a).cross(v().subVectors(c, a))
      const area = n.length() / 2
      if (!(area > 1e-9)) continue
      tris.push({ a, b, c, n: n.normalize(), area: area * meshes[id].amount, mesh: id })
    }
  })
  const total = tris.reduce((s, t) => s + t.area, 0)
  const target = Math.min(budget, Math.round(total * density))
  const cloud = into ?? new Cloud(1, seed, Math.max(1, target + 64))
  if (!target) return cloud.geometry()
  // Systematic sampling over the cumulative area keeps counts exact and even.
  const step = total / target
  let carry = cloud.rand() * step
  const p = v(),
    color = v()
  for (const t of tris) {
    let room = t.area
    const m = meshes[t.mesh]
    while (carry < room) {
      room -= carry
      carry = step
      let r1 = cloud.rand(),
        r2 = cloud.rand()
      if (r1 + r2 > 1) {
        r1 = 1 - r1
        r2 = 1 - r2
      }
      p.copy(t.a)
        .addScaledVector(v().subVectors(t.b, t.a), r1)
        .addScaledVector(v().subVectors(t.c, t.a), r2)
        .addScaledVector(t.n, 0.006)
      const facing = Math.abs(t.n.dot(key))
      const tone = (0.42 + 0.5 * facing + 0.14 * t.n.y + 0.12 * cloud.rand()) * m.glow
      color.copy(m.color)
      const sparkle = cloud.rand() < m.spark
      cloud.put(p, color, sparkle ? -0.9 - cloud.rand() * 0.6 : 0.42 + cloud.rand() * 0.5, tone)
      if (cloud.rand() < dust) cloud.dust(p, color, 0.16)
    }
    carry -= room
  }
  return cloud.geometry()
}
