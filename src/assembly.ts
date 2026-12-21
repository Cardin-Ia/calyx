import * as T from 'three'
import { generate, grow } from './garden'
import { Cloud, v } from './particles'
import type { Stage } from './light'
import { limit, type Layer } from './arrangement'
import { restoreCutout, sculpt } from './photo'
import { magic } from './magic'
import { ornament } from './ornaments'
import { skin } from './skin'

export const emptyGeometry = () => new Cloud(1, 179, 1).geometry()
export function dispose(root: T.Object3D, shared: T.Material | T.Material[]) {
  root.traverse((object) => {
    if (object instanceof T.Mesh || object instanceof T.Points) {
      object.geometry.dispose()
      if (object.material !== shared) {
        object.material.map?.dispose()
        object.material.uniforms?.map?.value?.dispose?.()
        object.material.dispose()
      }
    }
  })
  root.removeFromParent()
}
export function place(obj: T.Object3D, l: Layer) {
  // Reserve independent depth ranges for explicitly stacked layers. Unordered
  // pieces still intersect in real 3D, including flowers inside a vase.
  const order = l.order ?? 0
  if (obj.userData.order !== order) {
    obj.userData.order = order
    const slots = 2 * limit + 1
    obj.traverse((node) => {
      if (!(node instanceof T.Mesh || node instanceof T.Points)) return
      node.renderOrder =
        limit +
        1 +
        order +
        (node instanceof T.Points && node !== obj
          ? 0.5
          : node instanceof T.Mesh && node.material.transparent
            ? 0.25
            : 0)
      node.onBeforeRender = (renderer: T.WebGLRenderer) =>
        renderer.getContext().depthRange((limit - order) / slots, (limit - order + 1) / slots)
      node.onAfterRender = (renderer: T.WebGLRenderer) => renderer.getContext().depthRange(0, 1)
    })
  }
  obj.position.set(l.x, l.y, l.z)
  obj.rotation.set(l.pitch ?? 0, l.yaw ?? 0, (l.angle * Math.PI) / 180, 'ZYX')
  obj.scale.set(l.scale, l.scale, l.scale * (l.depth ?? 1))
}
// Stratified samples bound GPU memory when a bouquet contains many full-size
// scans. Keep the original per-particle seed, shading and material flag.
function sample(source: T.BufferGeometry, l: Layer, count: number) {
  const attr = source.getAttribute('position') as T.InterleavedBufferAttribute
  const raw = attr.data.array
  const mask = source.getAttribute('pigment').array
  const size = Math.min(attr.count, count)
  const data = new Float32Array(size * 8)
  const pigment = new Uint8Array(size)
  const axis = v(1, 1, 1).normalize(),
    color = v()
  const angle = ((l.hue ?? 0) * Math.PI) / 180
  for (let i = 0; i < size; i++) {
    const j = Math.floor((i * attr.count) / size)
    for (let k = 0; k < 8; k++) data[i * 8 + k] = raw[j * 8 + k]
    if (angle)
      color
        .fromArray(data, i * 8 + 3)
        .applyAxisAngle(axis, angle)
        .toArray(data, i * 8 + 3)
    pigment[i] = mask[j]
  }
  const buffer = new T.InterleavedBuffer(data, 8)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.InterleavedBufferAttribute(buffer, 3, 0))
  g.setAttribute('tint', new T.InterleavedBufferAttribute(buffer, 3, 3))
  g.setAttribute('info', new T.InterleavedBufferAttribute(buffer, 2, 6))
  g.setAttribute('pigment', new T.BufferAttribute(pigment, 1))
  source.dispose()
  return g
}
// Build a decor mesh and give it a particle skin in the shared Calyx material.
export function decorate(l: Layer, stage: Stage) {
  const object = ornament(l)
  const shimmer = new T.Points(
    skin(object, { density: l.kind === 'card' ? 9000 : 2600, budget: l.kind === 'card' ? 9000 : 60000 }),
    stage.cloud.material,
  )
  shimmer.userData.skin = true
  object.add(shimmer)
  return object
}
export async function makeObject(l: Layer, stage: Stage, editor = false): Promise<T.Object3D> {
  let object: T.Object3D
  if (l.kind === 'flower' || l.kind === 'photo') {
    const p = l.photo
    const source = p?.photo
      ? sculpt(await restoreCutout(p.photo, p.cut, p.mask, p.method))
      : l.prompt
        ? generate(l.prompt, l.shape)
        : grow(l.style)
    object = new T.Points(sample(source, l, editor ? 165000 : 240000), stage.cloud.material)
    if (l.prompt) magic(object, stage, l.prompt, l.shape)
  } else object = decorate(l, stage)
  place(object, l)
  return object
}
export async function assembly(items: Layer[], stage: Stage) {
  const group = new T.Group()
  try {
    await document.fonts.ready
    for (const item of items) {
      group.add(await makeObject(item, stage))
      await new Promise((r) => setTimeout(r, 0))
    }
    return group
  } catch (error) {
    dispose(group, stage.cloud.material)
    throw error
  }
}
