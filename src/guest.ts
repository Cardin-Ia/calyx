import * as T from 'three'
import { assembly, dispose } from './assembly'
import { bloomOf } from './dye'
import { findBloom, guests, mixed, type Bloom, type Skin } from './blooms'
import type { Scene } from './gallery'
import { generate } from './garden'
import { meshParticles } from './glb'
import type { Stage } from './light'
import { keyOf, type Own } from './own'
import { restoreCutout, sculpt } from './photo'

// A saved artwork as something a bouquet or a letter can hold. A flower of the
// garden is one Calyx already knows, in the color it was saved with.
export type Pick = { flower: string; dye?: string; own?: Own }
export function pickOf(s: Scene): Pick | undefined {
  if (s.keepsake) return
  const hue = Number(s.settings.hue) || 0
  const name = s.title || 'My flower'
  if (s.photo || s.made) return { flower: keyOf(s.id), own: { name, hue } }
  if (s.layers) return { flower: keyOf(s.id), own: { name, hue, layers: s.layers } }
  if (s.prompt) return { flower: keyOf(s.id), own: { name, hue, prompt: s.prompt, shape: s.shape } }
  const flower = bloomOf[s.specimen === 11 ? 10 : s.specimen]
  if (!flower) return
  const own = s.dyes?.[flower]
  const base = own ? parseInt(own, 16) : (findBloom(flower)?.hue ?? 0x9a7cf0)
  // The color slider turned this flower, so its bloom is dyed the same color.
  if (hue) return { flower, dye: turned(base, hue) }
  return { flower, dye: own }
}
const axis = new T.Vector3(1, 1, 1).normalize()
function turned(hex: number, degrees: number) {
  const c = new T.Vector3(hex >> 16, (hex >> 8) & 255, hex & 255).applyAxisAngle(axis, (degrees * Math.PI) / 180).clampScalar(0, 255)
  return c.toArray().map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')
}

type Part = { position: ArrayLike<number>; normal: ArrayLike<number>; index: ArrayLike<number>; tint(a: number, b: number, c: number, s: number, t: number): [number, number, number] }
// Rebuild surfaces of any kind as one even mesh. Points that share a small cell
// and face the same way become one, and large faces are divided first so that a
// picture on them is kept.
function even(parts: Part[], cell: number): Skin {
  const place = new Map<number, number>()
  const sum: number[] = [],
    count: number[] = [],
    index: number[] = []
  const span = 2048
  const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number, c: [number, number, number]) => {
    const side = Math.abs(nz) > 0.3 ? +(nz > 0) : 2 + (Math.abs(nx) > Math.abs(ny) ? +(nx > 0) : 2 + +(ny > 0))
    const key = (((Math.floor(x / cell) + 1024) * span + Math.floor(y / cell) + 1024) * span + Math.floor(z / cell) + 1024) * 8 + side
    let i = place.get(key)
    if (i === undefined) {
      place.set(key, (i = count.length))
      count.push(0)
      for (let k = 0; k < 9; k++) sum.push(0)
    }
    count[i]++
    const o = i * 9
    sum[o] += x; sum[o + 1] += y; sum[o + 2] += z
    sum[o + 3] += nx; sum[o + 4] += ny; sum[o + 5] += nz
    sum[o + 6] += c[0]; sum[o + 7] += c[1]; sum[o + 8] += c[2]
    return i
  }
  const seen = new Set<number>()
  const face = (a: number, b: number, c: number) => {
    if (a === b || b === c || a === c) return
    const [p, q, r] = a < b && a < c ? [a, b, c] : b < c ? [b, c, a] : [c, a, b]
    const key = (p * 262144 + q) * 262144 + r
    if (seen.has(key)) return
    // Beyond exact integers two faces may look alike, so keep both.
    if (key < Number.MAX_SAFE_INTEGER) seen.add(key)
    index.push(p, q, r)
  }
  for (const { position: p, normal: n, index: list, tint } of parts)
    for (let i = 0; i + 2 < list.length; i += 3) {
      const [a, b, c] = [list[i], list[i + 1], list[i + 2]]
      const long = (i: number, j: number) => Math.hypot(p[i * 3] - p[j * 3], p[i * 3 + 1] - p[j * 3 + 1], p[i * 3 + 2] - p[j * 3 + 2])
      const steps = Math.max(1, Math.min(160, Math.ceil(Math.max(long(a, b), long(b, c), long(a, c)) / cell)))
      const at = (s: number, t: number) => {
        const w = 1 - s - t
        const m = (d: ArrayLike<number>, k: number) => d[a * 3 + k] * w + d[b * 3 + k] * s + d[c * 3 + k] * t
        return put(m(p, 0), m(p, 1), m(p, 2), m(n, 0), m(n, 1), m(n, 2), tint(a, b, c, s, t))
      }
      let before = Array.from({ length: steps + 1 }, (_, k) => at(k / steps, 0))
      for (let j = 1; j <= steps; j++) {
        const row = Array.from({ length: steps - j + 1 }, (_, k) => at(k / steps, j / steps))
        for (let k = 0; k < row.length; k++) {
          face(before[k], before[k + 1], row[k])
          if (k + 1 < row.length) face(before[k + 1], row[k + 1], row[k])
        }
        before = row
      }
    }
  const skin: Skin = { position: new Float32Array(count.length * 3), normal: new Float32Array(count.length * 3), tint: new Float32Array(count.length * 3), index: Uint32Array.from(index) }
  count.forEach((size, i) => {
    const l = Math.hypot(sum[i * 9 + 3], sum[i * 9 + 4], sum[i * 9 + 5]) || 1
    for (let k = 0; k < 3; k++) {
      skin.position[i * 3 + k] = sum[i * 9 + k] / size
      skin.normal[i * 3 + k] = sum[i * 9 + 3 + k] / l
      skin.tint[i * 3 + k] = Math.min(1, Math.max(0, sum[i * 9 + 6 + k] / size))
    }
  })
  return skin
}
const again = (s: Skin): Part => ({
  ...s,
  tint: (a, b, c, u, t) => [0, 1, 2].map((k) => s.tint[a * 3 + k] * (1 - u - t) + s.tint[b * 3 + k] * u + s.tint[c * 3 + k] * t) as [number, number, number],
})

function pixels(map: T.Texture | null | undefined) {
  const image = map?.image as (CanvasImageSource & { width: number; height: number }) | undefined
  if (!map || !image?.width) return
  const canvas = document.createElement('canvas')
  const w = (canvas.width = Math.min(1024, image.width)),
    h = (canvas.height = Math.min(1024, image.height))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(image, 0, 0, w, h)
  const { data } = ctx.getImageData(0, 0, w, h)
  const wrap = (x: number) => ((x % 1) + 1) % 1
  return (u: number, t: number) => {
    const o = (Math.min(h - 1, Math.floor(wrap(map.flipY ? 1 - t : t) * h)) * w + Math.min(w - 1, Math.floor(wrap(u) * w))) * 4
    return [data[o] / 255, data[o + 1] / 255, data[o + 2] / 255]
  }
}
// Read every surface below an object, whatever it was made from.
function surfaces(root: T.Object3D) {
  root.updateMatrixWorld(true)
  const parts: Part[] = []
  const spare: T.BufferGeometry[] = []
  root.traverse((o) => {
    let g: T.BufferGeometry
    let color = new T.Color(1, 1, 1),
      map: T.Texture | null | undefined
    if (o instanceof T.Points && o.geometry.userData.cast) spare.push((g = o.geometry.userData.cast(1)))
    else if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && o.visible) {
      g = o.geometry
      const m = (Array.isArray(o.material) ? o.material[0] : o.material) as T.MeshStandardMaterial & T.ShaderMaterial
      map = m.uniforms?.map?.value ?? m.map
      if (m.color) color = m.color.clone().convertLinearToSRGB()
    } else return
    const at = g.getAttribute('position'),
      shade = g.getAttribute('tint') ?? g.getAttribute('color'),
      uv = g.getAttribute('uv')
    if (!at?.count) return
    if (!g.getAttribute('normal')) g.computeVertexNormals()
    const facing = g.getAttribute('normal')
    const position = new Float32Array(at.count * 3),
      normal = new Float32Array(at.count * 3)
    const v = new T.Vector3(),
      turn = new T.Matrix3().getNormalMatrix(o.matrixWorld)
    for (let i = 0; i < at.count; i++) {
      v.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld).toArray(position, i * 3)
      v.fromBufferAttribute(facing, i).applyMatrix3(turn).normalize().toArray(normal, i * 3)
    }
    const read = uv && pixels(map)
    const tone = (i: number, k: number) => (shade ? shade.getComponent(i, k) : 1)
    parts.push({
      position,
      normal,
      index: g.index?.array ?? Uint32Array.from({ length: at.count }, (_, i) => i),
      tint(a, b, c, s, t) {
        const w = 1 - s - t
        const ink = read?.(uv.getX(a) * w + uv.getX(b) * s + uv.getX(c) * t, uv.getY(a) * w + uv.getY(b) * s + uv.getY(c) * t)
        return [0, 1, 2].map((k) => (tone(a, k) * w + tone(b, k) * s + tone(c, k) * t) * color.toArray()[k] * (ink?.[k] ?? 1)) as [number, number, number]
      },
    })
  })
  for (const g of spare) g.dispose()
  return parts
}
const finest = 90000
// The color most of the petals have, for paper, ribbon and letters.
function mainColor(skin: Skin) {
  const bins = Array.from({ length: 24 }, () => [0, 0, 0, 0])
  for (let i = 0; i < skin.tint.length; i += 3) {
    const [r, g, b] = [skin.tint[i], skin.tint[i + 1], skin.tint[i + 2]]
    const high = Math.max(r, g, b),
      d = high - Math.min(r, g, b)
    const h = d < 1e-4 ? 0 : (high === r ? ((g - b) / d + 6) % 6 : high === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6
    // Leaves are the ground a flower stands on, not its color.
    const weight = (high ? d / high : 0) * high * (h > 0.18 && h < 0.45 ? 0.12 : 1)
    const bin = bins[Math.min(23, Math.floor(h * 24))]
    bin[0] += r * weight; bin[1] += g * weight; bin[2] += b * weight; bin[3] += weight
  }
  const best = bins.reduce((a, b) => (b[3] > a[3] ? b : a))
  if (best[3] < skin.tint.length * 0.004) return 0xcfc4e6
  const c = best.slice(0, 3).map((x) => x / best[3])
  const lift = 0.95 / Math.max(...c)
  return parseInt(c.map((x) => Math.round(Math.min(1, x * lift) * 255).toString(16).padStart(2, '0')).join(''), 16)
}
const waiting = new Map<string, Promise<Bloom>>()
// Photos and models are read from the artwork itself. Others grow again.
export async function welcome(key: string, own: Own, stage: Stage, scene?: Scene): Promise<Bloom> {
  const known = guests.get(key)
  if (known) return known
  if (!waiting.has(key)) waiting.set(key, raise(key, own, stage, scene).finally(() => waiting.delete(key)))
  return waiting.get(key)!
}
async function raise(key: string, own: Own, stage: Stage, scene?: Scene): Promise<Bloom> {
  const root = new T.Group()
  const shared = stage.cloud.material
  let parts: Part[]
  try {
    if (own.prompt) root.add(new T.Points(generate(own.prompt, own.shape), shared))
    else if (own.layers) {
      // Its cards stay behind: this keepsake has a tag or a page for words.
      root.add(await assembly(own.layers.filter((l) => l.kind !== 'card'), stage))
    } else if (scene?.made) {
      const model = await meshParticles(await scene.made.glb.arrayBuffer(), 1000, scene.made)
      model.points.dispose()
      root.add(...model.body(stage))
    } else if (scene?.photo) root.add(new T.Points(sculpt(await restoreCutout(scene.photo, scene.cut, scene.mask, scene.method, scene.depthMap)), shared))
    else throw Error('This flower is no longer in the gallery.')
    parts = surfaces(root)
  } finally {
    dispose(root, shared)
  }
  const box = new T.Box3()
  const v = new T.Vector3()
  for (const p of parts) for (let i = 0; i < p.position.length; i += 3) box.expandByPoint(v.fromArray(p.position, i))
  const size = box.getSize(new T.Vector3())
  if (!(size.y > 0) && !(size.x > 0)) throw Error('There is nothing to show in this artwork.')
  // One unit tall, or a little wider than that at most, standing on the ground.
  const scale = 1 / Math.max(size.y, size.x / 1.05, size.z / 1.05)
  const middle = box.getCenter(new T.Vector3())
  for (const p of parts) {
    const list = p.position as Float32Array
    for (let i = 0; i < list.length; i += 3) {
      list[i] = (list[i] - middle.x) * scale
      list[i + 1] = (list[i + 1] - box.min.y) * scale
      list[i + 2] = (list[i + 2] - middle.z) * scale
    }
  }
  let fine = even(parts, 1 / 230)
  for (let cell = 1 / 180; fine.position.length / 3 > finest; cell *= 1.25) fine = even([again(fine)], cell)
  if (own.hue) {
    const angle = (own.hue * Math.PI) / 180
    for (let i = 0; i < fine.tint.length; i += 3) v.fromArray(fine.tint, i).applyAxisAngle(axis, angle).clampScalar(0, 1).toArray(fine.tint, i)
  }
  const sizes = new Map<number, Skin>()
  const bloom: Bloom = {
    id: key,
    name: own.name,
    hue: mainColor(fine),
    stem: 0x5f8f4e,
    leaf: 'none',
    size: 1,
    heads: 7,
    scale: 1.7,
    tilt: 0,
    head: () => [],
    skin(most) {
      if (fine.position.length / 3 <= most) return fine
      let less = sizes.get(most)
      if (!less) {
        less = fine
        for (let cell = 1 / 120; less.position.length / 3 > most; cell *= 1.22) less = even([again(less)], cell)
        sizes.set(most, less)
      }
      return less
    },
  }
  guests.set(key, bloom)
  return bloom
}
export const isGuest = (id: string) => id !== mixed && id.startsWith('my-')
