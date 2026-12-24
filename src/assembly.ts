import * as T from 'three'
import { bloomOf, colorOf, dyed, keptIn } from './dye'
import { generate, grow } from './garden'
import { Cloud, v } from './particles'
import type { Stage } from './light'
import { limit, type Layer } from './arrangement'
import { isWildlife } from './part'
import { restoreCutout, sculpt } from './photo'
import { magic, enchant } from './magic'
import { buildPart } from './parts'
import { design, effects } from './design'
import { rgb } from './particles'
import { ornament } from './ornaments'
import { skin } from './skin'
import { meshParticles } from './glb'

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
  const bath = l.dye ? colorOf(l.dye) : undefined,
    keep = keptIn(bloomOf[l.style])
  for (let i = 0; i < size; i++) {
    const j = Math.floor((i * attr.count) / size)
    for (let k = 0; k < 8; k++) data[i * 8 + k] = raw[j * 8 + k]
    if (bath) dyed(color.fromArray(data, i * 8 + 3), bath, keep).toArray(data, i * 8 + 3)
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
  const cast = source.userData.cast
  if (cast)
    g.userData.cast = (detail = 1) => {
      // A bouquet holds many flowers, so each one is a little coarser.
      const solid: T.BufferGeometry = cast(detail * 0.6)
      const tint = solid.getAttribute('tint') as T.BufferAttribute
      if (angle || bath)
        for (let i = 0; i < tint.count; i++) {
          color.fromBufferAttribute(tint, i)
          if (bath) color.copy(dyed(color, bath, keep))
          color.applyAxisAngle(axis, angle).clampScalar(0, 1)
          tint.setXYZ(i, color.x, color.y, color.z)
        }
      return solid
    }
  return g
}
function hash(text = '') {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0
  return h % 2147483647
}
const defaultFx: Partial<Record<string, number>> = { pond: 128, lantern: 1024, candle: 1024 }
function partObject(l: Layer, stage: Stage) {
  const spec = l.part!
  const object = buildPart(
    spec,
    l.color,
    hash(l.id ?? l.name ?? spec.shape) || 179,
    stage.cloud.material as T.Material,
  )
  if (isWildlife(spec.shape)) {
    const original = stage.cloud.material as T.ShaderMaterial
    const shader = original.clone()
    shader.uniforms = original.uniforms
    const motion =
      spec.shape === 'fish' || spec.shape === 'koi'
        ? `
    p.z+=.095*pow(max(0.,2.-p.x),1.4)*sin(2.7*time+p.x*.85);
    p.y+=.11*sin(1.31*time+p.x*.64);`
        : spec.shape === 'moth' || spec.shape === 'butterfly'
          ? `
    if(pigment>1.5){
      float a=.31+.53*sin(3.65*time-abs(p.x)*.14);
      p.z+=abs(p.x)*sin(a);p.x*=cos(a);
    }
    p.y+=.12*sin(time*1.82);`
          : `
    if(pigment>1.5){
      float a=.55*sin(time*${spec.shape === 'hummingbird' ? '16.2' : '5.4'}-.24*p.y);
      vec2 wing=vec2(p.y-.23,abs(p.z)-.23);
      p.y=.23+dot(wing,vec2(cos(a),-sin(a)));
      p.z=sign(p.z)*(.23+dot(wing,vec2(sin(a),cos(a))));
    }
    p.y+=.098*sin(2.1*time);`
    shader.vertexShader = original.vertexShader.replace('vec3 p = position;', 'vec3 p = position;' + motion)
    object.userData.motion = { code: motion }
    object.material = shader
  }
  if (spec.shape === 'jellyfish') {
    // Share the scene clock, pause, camera response and export uniforms.
    const original = stage.cloud.material as T.ShaderMaterial
    const shader = original.clone()
    shader.uniforms = original.uniforms
    const swim = `
      float d=max(0.,1.5-position.y);
      float phase=time*1.82-d*.72;
      float pulse=sin(phase)*.074+.019*sin(2.*phase);
      p.xz*=1.+pulse*exp(-.46*d);
      p.y+=.12*sin(time*1.82-.9)-.74*pulse*max(0.,position.y-1.45);
      p.x+=.093*d*sin(phase*.68+position.z*.51);
      p.z+=.069*d*cos(phase*.61+position.x*.45);
    `
    shader.vertexShader = original.vertexShader.replace('vec3 p = position;', 'vec3 p = position;' + swim)
    object.userData.motion = { code: swim, clear: true }
    shader.depthWrite = false
    shader.blending = T.AdditiveBlending
    shader.fragmentShader = shader.fragmentShader.replace('vec4(col,intensity)', 'vec4(col,intensity*.48)')
    object.material = shader
  }
  // Rigid movement includes both particle and solid children. The renderer
  // restores the authored placement after every pass (including export tiles).
  if (spec.motion && spec.motion !== 'wave') {
    const travel = spec.travel ?? 0.45,
      tempo = spec.tempo ?? 1
    const serial = l.id?.match(/^(.*?)(\d+)$/)
    const phase = (hash(serial?.[1] ?? l.id ?? '') % 628) / 100 + Number(serial?.[2] ?? 0) * 2.399963
    const origin = v(),
      size = v(),
      orientation = new T.Quaternion(),
      target = v()
    const restore = () => {
      object.position.copy(origin)
      object.scale.copy(size)
      object.quaternion.copy(orientation)
    }
    object.userData.animate = () => {
      origin.copy(object.position)
      size.copy(object.scale)
      orientation.copy(object.quaternion)
      const u = stage.uniforms,
        beat = tempo * u.time.value + phase
      const x = Math.cos(beat),
        y = Math.sin(beat)
      switch (spec.motion) {
        case 'spin':
          object.rotateY(beat)
          break
        case 'orbit':
          object.position.addScaledVector(target.set(x, 0.43 * y, y), travel)
          break
        case 'pulse':
          object.scale.multiplyScalar(1 + 0.22 * travel * y)
          break
        case 'float':
          object.position.addScaledVector(target.set(0.33 * Math.cos(0.73 * beat), y, 0), travel)
          break
        case 'follow': {
          object.position.y += travel * 0.38 * y
          const parent = object.parent
          if (parent && u.touch.value > 0.001) {
            const cam = stage.camera
            const combined = target
              .copy(object.position)
              .applyMatrix4(parent.matrixWorld)
              .applyMatrix4(cam.matrixWorldInverse)
            // Pointer coordinates cover the whole viewport. Use the untiled
            // view size so export tiles all place a follower at one location.
            combined.x = ((u.pointer.value.x - stage.offsetX * 2) * stage.width * 0.5 + 1.22 * x) / cam.zoom
            combined.y = ((u.pointer.value.y - stage.offsetY * 2) * stage.height * 0.5 + 1.04 * y) / cam.zoom
            combined.applyMatrix4(cam.matrixWorld)
            object.position.lerp(parent.worldToLocal(combined), u.touch.value * 0.94)
          }
          break
        }
      }
      return restore
    }
  }
  if (spec.motion === 'wave') {
    // Mesh surfaces have already been sampled into the particle skin.
    for (const child of object.children) if (child instanceof T.Mesh) child.visible = false
    const swing = 'p.z+=travel*sin(tempo*time+p.y*2.+p.x);'
    const original = stage.cloud.material as T.ShaderMaterial
    const shader = object.material === original ? original.clone() : (object.material as T.ShaderMaterial)
    shader.uniforms = {
      ...original.uniforms,
      tempo: { value: spec.tempo ?? 1 },
      travel: { value: spec.travel ?? 0.45 },
    }
    shader.vertexShader =
      'uniform float tempo, travel;\n' +
      shader.vertexShader.replace(
        'vec3 p = position;',
        'vec3 p = position;' + swing,
      )
    object.userData.motion = {
      ...object.userData.motion,
      code: swing + (object.userData.motion?.code ?? ''),
      uniforms: { tempo: shader.uniforms.tempo, travel: shader.uniforms.travel },
    }
    object.material = shader
    object.frustumCulled = false
  }
  // Flame flicker belongs to lanterns and candles only.
  const fx =
    (spec.fx ?? defaultFx[spec.shape] ?? 0) &
    (spec.shape === 'lantern' || spec.shape === 'candle' ? ~0 : ~1024)
  const h = spec.height ?? 1
  enchant(object, stage, fx, {
    radius: (spec.radius ?? 1) * 2.3,
    flame: spec.shape === 'lantern' ? [0, 0.5 * h, 0] : [0, 0.86 * h, 0],
  })
  return object
}
// Sample particles whose colour matches the vein pigment so the light can
// travel along the real veins independently of the petals and embers.
function veinPoints(g: T.BufferGeometry, hex: number, max = 2600) {
  const tint = g.getAttribute('tint'),
    pos = g.getAttribute('position'),
    mask = g.getAttribute('pigment')
  const target = rgb(hex).normalize()
  const found: number[] = []
  const c = new T.Vector3()
  for (let i = 0; i < tint.count && found.length < max * 3 * 6; i++) {
    if (!mask.getX(i)) continue
    c.set(tint.getX(i), tint.getY(i), tint.getZ(i))
    if (c.length() > 0.25 && c.normalize().dot(target) > 0.992)
      found.push(pos.getX(i), pos.getY(i), pos.getZ(i))
  }
  const step = Math.max(1, Math.floor(found.length / 3 / max))
  const out: number[] = []
  for (let i = 0; i < found.length; i += 3 * step) out.push(found[i], found[i + 1], found[i + 2])
  return new Float32Array(out)
}
// Build a decor mesh and give it a particle skin in the shared Calyx material.
export function decorate(l: Layer, stage: Stage) {
  if (l.kind === 'part') return partObject(l, stage)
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
  if (l.photo?.made) {
    const model = await meshParticles(await l.photo.made.glb.arrayBuffer(), editor ? 130000 : 220000, l.photo.made)
    object = new T.Points(model.points, stage.cloud.material)
    object.add(...model.body(stage))
  } else if (l.kind === 'flower' || l.kind === 'photo') {
    const p = l.photo
    const source = p?.photo
      ? sculpt(await restoreCutout(p.photo, p.cut, p.mask, p.method, p.depthMap))
      : l.prompt
        ? generate(l.prompt, l.shape)
        : grow(l.style)
    object = new T.Points(sample(source, l, editor ? 165000 : 240000), stage.cloud.material)
    if (l.prompt) {
      magic(object, stage, l.prompt, l.shape)
      const d = design(l.prompt, l.shape)
      if (effects(l.prompt, l.shape) & 512 && d.vein !== null)
        enchant(object, stage, 512, { veins: veinPoints((object as T.Points).geometry, d.vein) })
    }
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
// Apply a validated edit to a live scene. Pieces whose content is unchanged
// keep their GPU objects, seeds and animation state; only their placement is
// refreshed. Changed or new pieces are rebuilt, removed ones are disposed.
const placement = ['x', 'y', 'z', 'angle', 'scale', 'pitch', 'yaw', 'depth', 'order'] as const
function content(l: Layer) {
  const copy: Record<string, unknown> = { ...l }
  for (const key of placement) delete copy[key]
  return JSON.stringify(copy)
}
export async function updateAssembly(group: T.Group, before: Layer[], after: Layer[], stage: Stage) {
  const old = [...group.children]
  const used = new Set<number>()
  const next: T.Object3D[] = []
  for (const [i, l] of after.entries()) {
    const j = before.findIndex(
      (b, k) => !used.has(k) && (l.id ? b.id === l.id : k === i) && content(b) === content(l),
    )
    if (j >= 0 && old[j]) {
      used.add(j)
      place(old[j], l)
      next.push(old[j])
    } else next.push(await makeObject(l, stage))
  }
  old.forEach((o, k) => {
    if (!used.has(k)) dispose(o, stage.cloud.material)
  })
  for (const o of next) group.add(o)
  return group
}
