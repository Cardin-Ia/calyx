import * as T from 'three'
import type { Layer } from './arrangement'

// Instrument-style trackers for composed scenes. Each piece gets corner
// brackets at its anchor; its label sits in a column beside the scene on a
// hairline leader, with its number, name and live coordinates. The names are
// the ones conversational edits understand ("make the lantern brighter").
type Mark = { object: T.Object3D; local: T.Vector3; node: HTMLElement; label: HTMLElement; coords: HTMLElement; x: number; y: number; side: number; follower: boolean }
let marks: Mark[] = []
let lines: SVGSVGElement | undefined
let scene: { object: T.Object3D; center: T.Vector3; radius: number } | undefined
const world = new T.Vector3(),
  clip = new T.Vector3(),
  edge = new T.Vector3()
const sign = (n: number) => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(2)
const svg = 'http://www.w3.org/2000/svg'

function anchor(object: T.Object3D) {
  const box = new T.Box3()
  if (object instanceof T.Points) {
    object.geometry.computeBoundingBox()
    box.copy(object.geometry.boundingBox!)
  } else {
    object.updateMatrixWorld(true)
    box.setFromObject(object).applyMatrix4(object.matrixWorld.clone().invert())
  }
  if (box.isEmpty()) return new T.Vector3()
  const c = box.getCenter(new T.Vector3())
  c.y = box.min.y + (box.max.y - box.min.y) * 0.62
  return c
}
export function setTrackers(root: HTMLElement, objects: T.Object3D[], layers: Layer[]) {
  root.replaceChildren()
  lines = document.createElementNS(svg, 'svg')
  lines.classList.add('leaders')
  root.append(lines)
  const parent = objects[0]?.parent
  if (parent) {
    parent.updateMatrixWorld(true)
    const sphere = new T.Box3().setFromObject(parent).getBoundingSphere(new T.Sphere())
    scene = { object: parent, center: parent.worldToLocal(sphere.center.clone()), radius: sphere.radius }
  }
  const nameOf = (i: number) => (layers[i]?.name ?? layers[i]?.part?.shape ?? layers[i]?.kind ?? 'piece').toUpperCase()
  marks = objects.map((object, i) => {
    // Consecutive repeats of one piece share a single label: "02–13 · TENTACLE ×12".
    const name = nameOf(i)
    const follower = i > 0 && nameOf(i - 1) === name
    let last = i
    while (last + 1 < objects.length && nameOf(last + 1) === name) last++
    const node = document.createElement('div')
    node.className = 'tracker'
    const label = document.createElement('span')
    label.className = 'tracker-label'
    label.hidden = follower
    const pad = (n: number) => String(n + 1).padStart(2, '0')
    label.textContent = (last > i ? pad(i) + '–' + pad(last) : pad(i)) + ' · ' + name + (last > i ? ' ×' + (last - i + 1) : '')
    const coords = document.createElement('small')
    label.append(coords)
    root.append(node, label)
    return { object, local: anchor(object), node, label, coords, x: 0, y: 0, side: 1, follower }
  })
}
export function clearTrackers(root: HTMLElement) {
  marks = []
  scene = undefined
  lines = undefined
  root.replaceChildren()
}
const project = (v: T.Vector3, camera: T.Camera, w: number, h: number) => {
  clip.copy(v).project(camera)
  return { x: (clip.x * 0.5 + 0.5) * w, y: (0.5 - clip.y * 0.5) * h, front: clip.z < 1 }
}
export function updateTrackers(camera: T.Camera, width: number, height: number) {
  if (!marks.length || !lines || !scene) return
  world.copy(scene.center)
  scene.object.localToWorld(world)
  const c = project(world, camera, width, height)
  edge.set(1, 0, 0).applyQuaternion((camera as T.PerspectiveCamera).quaternion).multiplyScalar(scene.radius * scene.object.scale.x).add(world)
  const r = Math.abs(project(edge, camera, width, height).x - c.x)
  // One column to the right of the scene, clear of the title on the left.
  const column = Math.min(c.x + r * 0.8 + Math.min(width * 0.05, 40), width - (width < 760 ? 168 : 230))
  for (const m of marks) {
    world.copy(m.local)
    m.object.localToWorld(world)
    const p = project(world, camera, width, height)
    m.x = p.x
    m.y = p.y
    m.side = 1
    m.node.hidden = !p.front
    m.label.hidden = !p.front || m.follower
    m.coords.textContent = sign(world.x) + ' ' + sign(world.y) + ' ' + sign(world.z)
  }
  // Stack labels on each side, at least one label height apart.
  const paths: string[] = []
  for (const side of [0, 1]) {
    const group = marks.filter((m) => m.side === side && !m.label.hidden).sort((a, b) => a.y - b.y)
    let floor = -Infinity
    for (const m of group) {
      const y = Math.max(m.y, floor + 30)
      floor = y
      const x = column
      m.node.style.transform = `translate(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px)`
      m.label.classList.toggle('flip', side === 0)
      m.label.style.transform = `translate(${x.toFixed(1)}px, ${(y - 8).toFixed(1)}px)`
      const elbow = x + (side ? -10 : 10)
      paths.push(`M${(m.x + (side ? 9 : -9)).toFixed(1)} ${m.y.toFixed(1)}L${elbow.toFixed(1)} ${y.toFixed(1)}L${(x + (side ? -2 : 2)).toFixed(1)} ${y.toFixed(1)}`)
    }
  }
  let path = lines.firstElementChild as SVGPathElement | null
  if (!path) {
    path = document.createElementNS(svg, 'path')
    lines.append(path)
  }
  path.setAttribute('d', paths.join(''))
}
