import { Stage } from './light'
import { exhibits } from './garden'
import { design } from './design'
import { listScenes, type Scene } from './gallery'
import {
  stack,
  initialBouquet,
  fromGallery,
  layer,
  styles,
  fonts,
  typeNames,
  limit,
  type Layer,
  type Kind,
} from './arrangement'
import { makeObject, place, dispose, emptyGeometry, decorate } from './assembly'
import { bounds, pick } from './selection'
import type { Object3D } from 'three'

const el = (id: string) => document.getElementById(id)!
const field = (id: string) => el(id) as HTMLInputElement
const studio = el('studio') as HTMLDialogElement
const canvas = el('work') as HTMLCanvasElement
const box = el('selection')
const clamp = (n: number) => Number(Math.min(4, Math.max(-4, n)).toFixed(3))
let drop: { x: number; y: number } | undefined
function outline() {
  const obj = objects[selected]
  box.hidden = turn || !obj
  if (box.hidden) return
  const { x, y, right, bottom } = bounds(obj, stage.camera, canvas.clientWidth)
  box.hidden = right <= x || bottom <= y
  const l = items[selected]
  const sign = (n: number) => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(2)
  el('selection-label').textContent =
    String(selected + 1).padStart(2, '0') + ' · ' + title(l) + '   ' + sign(l.x) + ' ' + sign(l.y) + ' ' + sign(l.z)
  Object.assign(box.style, {
    left: canvas.offsetLeft + x + 'px',
    top: canvas.offsetTop + y + 'px',
    width: right - x + 'px',
    height: bottom - y + 'px',
  })
}
const strip = el('layer-strip')
const tray = el('tray')
const tabs = studio.querySelectorAll<HTMLButtonElement>('[data-tab]')
const title = (l: Layer) =>
  l.name
    ? l.name[0].toUpperCase() + l.name.slice(1)
    : l.kind === 'flower'
    ? l.prompt
      ? design(l.prompt, l.shape).species
      : exhibits[l.style][0]
    : typeNames[l.kind]
let stage: Stage
let items: Layer[] = [],
  objects: Object3D[] = [],
  selected = -1,
  busy = false,
  session = 0,
  turn = false
let finish: (items: Layer[], send: boolean) => Promise<void>
let gallery: Scene[] = []
const history: { items: Layer[]; selected: number }[] = []
function remember() {
  history.push({ items: items.map((l) => ({ ...l })), selected })
  if (history.length > 24) history.shift()
  field('undo-layer').disabled = false
}
function notice(text: string) {
  el('studio-status').textContent = text
}
function wait(value: boolean) {
  busy = value
  el('supplies').inert = value
  strip.inert = value
  field('undo-layer').disabled = value || !history.length
  for (const id of ['apply-studio', 'send-studio']) field(id).disabled = value || !items.length
  field('clear-items').disabled = value || !items.length
}
function render() {
  if (!studio.open || !stage) return
  const w = Math.round(canvas.clientWidth * Math.min(2, 1200 / canvas.clientWidth))
  if (w < 2) return
  if (canvas.width !== w || canvas.height !== w) stage.resize(w, w, 1, 9.6)
  stage.render()
  outline()
}
new ResizeObserver(render).observe(canvas)
function refresh() {
  strip.replaceChildren()
  items.forEach((l, i) => {
    const b = document.createElement('button')
    b.textContent = i + 1 + ' · ' + title(l)
    b.setAttribute('aria-pressed', String(i === selected))
    b.onclick = () => {
      selected = i
      refresh()
    }
    strip.append(b)
  })
  const chosen = strip.children[selected] as HTMLElement
  if (chosen)
    strip.scrollLeft +=
      chosen.getBoundingClientRect().left -
      strip.getBoundingClientRect().left +
      (chosen.offsetWidth - strip.clientWidth) / 2
  outline()
  const l = items[selected]
  el('inspector').hidden = !l
  wait(busy)
  if (!l) return
  el('selected-title').textContent = title(l)
  el('material').hidden = l.kind === 'flower' || l.kind === 'photo'
  el('paper').hidden = l.kind !== 'card'
  el('paint-name').textContent = l.kind === 'card' ? 'Paper' : 'Color'
  field('dye').value = l.color
  el('style-layer').replaceChildren(...styles[l.kind].map((name, i) => new Option(name, String(i))))
  field('style-layer').value = String(l.style)
  field('inscription').value = l.text ?? ''
  field('ink').value = l.ink ?? '#000000'
  field('trim').value = l.accent ?? '#000000'
  field('card-font').value = String(l.font ?? 0)
  field('font-size').value = String(l.fontSize ?? 60)
  el('font-size-value').textContent = String(l.fontSize ?? 60)
  for (const key of keys)
    field('piece-' + key).value = String(l[key === 'size' ? 'scale' : key === 'depth' ? 'z' : key] ?? 0)
}
function resetTurn() {
  turn = false
  el('turn').setAttribute('aria-pressed', 'false')
  el('studio-help').textContent = 'Drag an item to move it. Pull a corner to resize.'
  stage.cloud.rotation.set(0, 0, 0)
}
function discard() {
  objects.forEach((obj) => dispose(obj, stage.cloud.material))
  items = []
  objects = []
  selected = -1
}
async function add(incoming: Layer[], record = true, pick = items.length + incoming.length - 1) {
  if (busy) return
  if (incoming.length + items.length > limit) {
    notice('Up to ' + limit + ' items. Remove an item first.')
    return
  }
  if (drop && incoming.length) {
    const dx = drop.x - incoming[0].x,
      dy = drop.y - incoming[0].y
    for (const l of incoming) {
      l.x = clamp(l.x + dx)
      l.y = clamp(l.y + dy)
    }
  }
  const token = session
  wait(true)
  notice('Arranging…')
  resetTurn()
  const built: Object3D[] = []
  try {
    await new Promise((r) => setTimeout(r, 20))
    for (const l of incoming) {
      if (token !== session || !studio.open) return
      built.push(await makeObject(l, stage, true))
    }
    if (token !== session || !studio.open) return
    if (record) remember()
    items.push(...incoming)
    for (const obj of built) {
      stage.cloud.add(obj)
      objects.push(obj)
    }
    built.length = 0
    selected = pick
    notice(items.length ? '' : 'Add a flower or a gallery item.')
    refresh()
    render()
    if (record && items[selected]?.kind === 'card') el('inscription').scrollIntoView({ block: 'nearest' })
  } catch {
    notice('This item could not be loaded. Try another.')
  } finally {
    built.forEach((o) => dispose(o, stage.cloud.material))
    if (token === session) wait(false)
  }
}
function offer(label: string, action: () => void, image?: string) {
  const b = document.createElement('button')
  b.textContent = label
  b.title = label
  if (image) {
    const img = document.createElement('img')
    img.draggable = false
    img.src = image
    img.alt = ''
    b.prepend(img)
  }
  b.draggable = true
  b.ondragstart = (e) => {
    dragAction = action
    e.dataTransfer?.setData('text/plain', label)
  }
  b.ondragend = () => (dragAction = undefined)
  b.onclick = action
  tray.append(b)
}
function category(tab: string) {
  tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === tab)))
  tray.replaceChildren()
  tray.dataset.list = tab
  tray.scrollTop = 0
  if (tab === 'flowers') {
    exhibits.forEach(([name], id) =>
      offer(
        name,
        () => {
          const l = layer('flower', id)
          const n = items.filter((x) => x.kind === 'flower' || x.kind === 'photo').length
          l.angle = n ? (n % 2 ? 1 : -1) * Math.min(48, 15 * Math.ceil(n / 2)) : 0
          l.x = -l.angle * 0.044
          l.y = 0.85 + Math.cos(n * 2) * 0.35
          l.z = Math.min(n * 0.13, 0.84)
          add([l])
        },
        './' + id + '.webp',
      ),
    )
  } else if (tab === 'gallery') {
    if (!gallery.length) tray.textContent = 'Save a flower or photo model to My gallery first.'
    gallery.forEach((s) => offer(s.title, () => add(fromGallery(s)), s.thumbnail))
  } else {
    const kinds: Kind[] = tab === 'card' ? ['card'] : ['vase', 'holder', 'ribbon', 'charm']
    for (const kind of kinds)
      styles[kind].forEach((style, i) =>
        offer(
          style + ' · ' + typeNames[kind],
          () => add([layer(kind, i)]),
          kind === 'card' ? undefined : './decor/' + kind + i + '.webp',
        ),
      )
  }
}
tabs.forEach((b) => (b.onclick = () => category(b.dataset.tab!)))
el('card-font').replaceChildren(
  ...fonts.map((font, i) => new Option(font.replace(' Variable', ''), String(i))),
)
const keys = ['size', 'angle', 'depth', 'x', 'y', 'pitch'] as const
function bind(id: string, write: (l: Layer, value: string) => void, rebuild = false) {
  const input = field(id)
  let editing = false
  input.oninput = () => {
    if (busy || !items[selected]) return
    if (!editing) remember()
    editing = true
    const l = items[selected]
    write(l, input.value)
    if (rebuild) {
      dispose(objects[selected], stage.cloud.material)
      objects[selected] = decorate(l, stage)
      stage.cloud.add(objects[selected])
    }
    place(objects[selected], l)
    render()
  }
  input.onchange = input.onblur = () => {
    editing = false
  }
}
for (const key of keys)
  bind('piece-' + key, (l, x) => {
    l[key === 'size' ? 'scale' : key === 'depth' ? 'z' : key] = Number(x)
  })
bind(
  'style-layer',
  (l, x) => {
    const standard = l.color === layer(l.kind, l.style).color
    l.style = Number(x)
    if (standard && l.kind !== 'card') field('dye').value = l.color = layer(l.kind, l.style).color
  },
  true,
)
bind('dye', (l, x) => (l.color = x), true)
bind('ink', (l, x) => (l.ink = x), true)
bind('trim', (l, x) => (l.accent = x), true)
bind('card-font', (l, x) => (l.font = Number(x)), true)
bind(
  'font-size',
  (l, x) => {
    l.fontSize = Number(x)
    el('font-size-value').textContent = x
  },
  true,
)
bind('inscription', (l, x) => (l.text = x), true)
el('clone-layer').onclick = () => {
  const l = items[selected]
  if (l) add([{ ...l, x: Math.min(4, l.x + 0.32), y: Math.min(4, l.y + 0.28), z: Math.min(3, l.z + 0.12) }])
}
el('remove-layer').onclick = () => {
  if (!items[selected]) return
  remember()
  dispose(objects[selected], stage.cloud.material)
  items.splice(selected, 1)
  objects.splice(selected, 1)
  selected = Math.min(selected, items.length - 1)
  notice('')
  refresh()
  render()
}
el('clear-items').onclick = () => {
  remember()
  discard()
  refresh()
  render()
  notice('Choose items to start a new composition.')
}
el('undo-layer').onclick = () => {
  const prev = history.pop()
  if (!prev) return
  discard()
  void add(prev.items, false, prev.selected)
}
let dragAction: (() => void) | undefined
canvas.ondragover = (e) => {
  if (dragAction) e.preventDefault()
}
canvas.ondrop = (e) => {
  if (!dragAction) return
  e.preventDefault()
  const r = canvas.getBoundingClientRect()
  drop = { x: ((e.clientX - r.left) / r.width - 0.5) * 9.6, y: (0.5 - (e.clientY - r.top) / r.height) * 9.6 }
  dragAction()
  drop = undefined
  dragAction = undefined
}
for (const id of ['front-layer', 'back-layer'])
  el(id).onclick = () => {
    if (!items[selected] || busy) return
    remember()
    stack(items, selected, id === 'front-layer')
    objects.forEach((obj, i) => place(obj, items[i]))
    render()
  }
let drag:
  | { id: number; x: number; y: number; start: Layer; changed: boolean; anchor?: { x: number; y: number } }
  | undefined
el('turn').onclick = () => {
  if (turn) resetTurn()
  else {
    turn = true
    el('turn').setAttribute('aria-pressed', 'true')
    el('studio-help').textContent = 'Drag to look around. Tap Turn view again to place items.'
  }
  render()
}
let lastTap: { time: number; x: number; y: number } | undefined
canvas.onpointerdown = box.onpointerdown = (e: PointerEvent) => {
  if (busy || drag || !items.length || e.button !== 0) return
  const rect = canvas.getBoundingClientRect(),
    corner = (e.target as HTMLElement).dataset.corner
  if (!turn && !corner) {
    const hits = pick(
      objects,
      stage.camera,
      (e.clientX - rect.left) / rect.width,
      (e.clientY - rect.top) / rect.height,
      e.pointerType === 'touch',
    )
    const repeat =
      lastTap &&
      e.timeStamp - lastTap.time < 420 &&
      Math.hypot(lastTap.x - e.clientX, lastTap.y - e.clientY) < 7
    lastTap = { time: e.timeStamp, x: e.clientX, y: e.clientY }
    const k =
      (e.altKey || repeat) && hits.length ? (hits.findIndex((h) => h.i === selected) + 1) % hits.length : 0
    selected = hits[k]?.i ?? -1

    refresh()
    if (selected < 0) return
  }
  e.preventDefault()
  canvas.setPointerCapture(e.pointerId)
  const b = box.getBoundingClientRect()
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    start: { ...items[selected] },
    changed: false,
    anchor: corner
      ? { x: corner.endsWith('e') ? b.left : b.right, y: corner.startsWith('s') ? b.top : b.bottom }
      : undefined,
  }
}
canvas.onpointermove = (e) => {
  if (busy || !drag || drag.id !== e.pointerId) return
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  if (!drag.changed && Math.hypot(dx, dy) < 2) return
  if (turn) {
    stage.cloud.rotation.y += dx * 0.012
    stage.cloud.rotation.x += dy * 0.012
    drag.x = e.clientX
    drag.y = e.clientY
  } else {
    const l = items[selected]
    if (!l) return
    if (!drag.changed) remember()
    lastTap = undefined
    drag.changed = true
    const { anchor, start } = drag
    const units = (9.6 * (1 - l.z / 20)) / canvas.clientWidth
    if (anchor) {
      const x = drag.x - anchor.x,
        y = drag.y - anchor.y
      const ratio = 1 + (x * dx + y * dy) / Math.max(1, x * x + y * y)
      l.scale = Number(Math.min(2, Math.max(0.12, start.scale * ratio)).toFixed(3))
      const r = canvas.getBoundingClientRect()
      const ax = (anchor.x - r.left - r.width / 2) * units,
        ay = (r.top + r.height / 2 - anchor.y) * units
      l.x = clamp(ax + ((start.x - ax) * l.scale) / start.scale)
      l.y = clamp(ay + ((start.y - ay) * l.scale) / start.scale)
      field('piece-size').value = String(l.scale)
    } else {
      l.x = clamp(start.x + dx * units)
      l.y = clamp(start.y - dy * units)
    }
    field('piece-x').value = String(l.x)
    field('piece-y').value = String(l.y)
    place(objects[selected], l)
  }
  render()
}
canvas.onlostpointercapture = () => (drag = undefined)
studio.addEventListener('keydown', (e) => {
  if (
    busy ||
    drag ||
    e.target instanceof HTMLTextAreaElement ||
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLSelectElement
  )
    return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    el('undo-layer').click()
    return
  }
  if (!items[selected] || turn) return
  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault()
    el('remove-layer').click()
    return
  }
  if (e.key === '[' || e.key === ']') {
    e.preventDefault()
    el(e.key === '[' ? 'back-layer' : 'front-layer').click()
  }
})
async function apply(send: boolean) {
  if (!items.length || busy) return
  wait(true)
  notice('Preparing 3D scene…')
  try {
    await finish([...items], send)
    studio.close()
    if (send) el('send').click()
  } catch {
    notice('Could not finish this arrangement. Try fewer items.')
  } finally {
    wait(false)
  }
}
el('apply-studio').onclick = () => apply(false)
el('send-studio').onclick = () => apply(true)
studio.onclose = () => {
  session++
  drag = undefined
  lastTap = undefined
  gallery = []
  history.length = 0
  discard()
  tray.replaceChildren()
  strip.replaceChildren()
  stage.renderer.renderLists.dispose()
  wait(false)
}
export async function openStudio(current: Layer[] | undefined, source: Scene, done: typeof finish) {
  const token = ++session
  finish = done
  stage ??= new Stage(canvas, emptyGeometry())
  studio.showModal()
  wait(true)
  notice('Opening studio…')
  const saved = await listScenes().catch(() => [])
  await Promise.all(fonts.slice(0, 4).map((f) => document.fonts.load('48px "' + f + '"').catch(() => [])))
  if (token !== session || !studio.open) return
  gallery = saved
  category('flowers')
  wait(false)
  const initial = current
    ? structuredClone(current)
    : source.photo || source.made || source.prompt
      ? fromGallery(source)
      : initialBouquet()
  await add(initial, false, current || initial.length < 3 ? initial.length - 1 : 2)
}
