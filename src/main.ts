import { Soundtrack } from './music'
import { saveScene, listScenes, removeScene, type Scene } from './gallery'
import { exportPNG, download, thumbnail } from './export'
import './style.css'
import {
  createElement,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Maximize,
  Minimize,
  Upload,
  CodeXml,
  Pause,
  Play,
  SlidersHorizontal,
  RotateCcw,
  Download,
  Move,
  ScanSearch,
  X,
  ImagePlus,
  Images,
  BookmarkPlus,
  Share,
  ImageDown,
  GalleryHorizontalEnd,
  SkipForward,
  Moon,
  Brush,
  Eraser,
  Undo2,
} from 'lucide'
import { Vector2, type BufferGeometry } from 'three'
import { grow, exhibits } from './garden'
import { Stage } from './light'
import { sculpt, restoreCutout } from './photo'
import { prepare, pack, type Cutout } from './cutout'
import { editCutout } from './editor'
import { sat } from './particles'

const icons = {
  ArrowLeft,
  ArrowRight,
  Maximize,
  Upload,
  CodeXml,
  Pause,
  SlidersHorizontal,
  RotateCcw,
  Download,
  Move,
  ScanSearch,
  X,
  ImagePlus,
  Images,
  BookmarkPlus,
  Share,
  ImageDown,
  GalleryHorizontalEnd,
  SkipForward,
  Moon,
  Brush,
  Eraser,
  Undo2,
}
const el = (id: string) => document.getElementById(id)!
const input = (id: string) => el(id) as HTMLInputElement
document
  .querySelectorAll<HTMLElement>('[data-icon]')
  .forEach((i) => i.replaceWith(createElement(icons[i.dataset.icon as keyof typeof icons])))
for (let i = 0; i < 19; i++) {
  const angle = (i * Math.PI) / (i < 6 ? 3 : 6)
  const radius = i === 18 ? 0 : i < 6 ? 4.2 : 8
  el('dots').innerHTML +=
    '<circle cx="' +
    (10 + radius * Math.cos(angle)) +
    '" cy="' +
    (10 + radius * Math.sin(angle)) +
    '" r="' +
    (radius === 8 ? 1 : 1.35) +
    '"/>'
}
const nav = document.querySelector('nav')!
const dialog = el('upload') as HTMLDialogElement
let activePhoto: File | undefined, activeCutout: Cutout | undefined
const canvas = el('garden') as HTMLCanvasElement
const media = matchMedia('(prefers-reduced-motion: reduce)')
// Keep the original specimen IDs stable in existing saved scenes.
const order = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 6]
const buttons = order.map((i) => {
  const [title] = exhibits[i]
  const b = document.createElement('button')
  b.innerHTML = '<img alt="" src="./' + i + '.webp">' + title
  b.onclick = () => select(i)
  if (i === 10) b.className = 'princess'
  b.setAttribute('aria-pressed', String(i === 0))
  nav.appendChild(b)
  return b
})
let notice = 0
function status(text: string, ms = 2400) {
  clearTimeout(notice)
  el('status').hidden = false
  el('status').textContent = text
  notice = window.setTimeout(() => (el('status').hidden = true), ms)
}
if (!canvas.getContext('webgl2', { alpha: true, powerPreference: 'high-performance' })) {
  status('Enable WebGL 2 in your browser to view the interactive garden.', 1e9)
  throw new Error('WebGL 2 unavailable')
}
const stage = new Stage(canvas, grow(0))
const { uniforms: u, composite: c, cloud } = stage
let touring = false
let tourTime = 0
let index = 0,
  paused = false,
  yaw = 0,
  pitch = 0,
  zoom = 1,
  auto = 0,
  elapsed = 0,
  last = 0,
  transition = 1
let touching = false,
  tracking = false,
  fullRotation = false
const aim = new Vector2(-3, -3)
const pointers = new Map<number, Vector2>()
const pad = (i: number) => String(i).padStart(2, '0')
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const mobile = w <= 760 && h >= w
  const dpr = Math.max(1, Math.min(3, Math.max(devicePixelRatio, 2), Math.sqrt(8500000 / w / h)))
  const top = h <= 740 ? 78 : Math.max(24, h * 0.04) + 61
  const bottom = h <= 550 ? 85 : h <= 740 ? 148 : Math.max(22, h * 0.038) + Math.min(108, h * 0.1) + 75
  let size = (8.04 * h) / Math.max(180, h - top - bottom)
  let dx = 0.035,
    dy = (top - bottom) / (2 * h)
  if (mobile) {
    size = Math.max((7.36 * h) / (w - 48), (8.2 * h) / Math.max(h - 342, 100))
    dx = -0.023
    dy = -0.012
  } else size = Math.max(size, (h * 12) / w, 10.03)
  if (index === 2) size *= 1.11
  stage.resize(w, h, dpr, size, dx, dy)
  letterSize()
  el('zoomText').textContent = navigator.maxTouchPoints ? 'Pinch to zoom' : 'Scroll to zoom'
}
function reset() {
  yaw = pitch = 0
  cloud.rotation.set(0, 0, 0, 'YXZ')
  elapsed = auto = 0
  zoom = stage.zoom = 1
  tracking = false
  u.touch.value = 0
}
function moonlight(on: boolean) {
  stage.moonlight = on
  el('moonlight').setAttribute('aria-pressed', String(on))
}
el('moonlight').onclick = () => moonlight(!stage.moonlight)
el('refine').onclick = () => {
  if (!activeCutout) return
  editCutout(activeCutout, (updated) => {
    stage.replace(sculpt(updated))
    activeCutout = updated
  })
}
function select(id: number, model?: BufferGeometry) {
  if (index === id && !model) {
    reset()
    return
  }
  tourTime = 0
  activePhoto = undefined
  activeCutout = undefined
  index = id
  const custom = !!model
  moonlight(false)
  el('moonlight').hidden = id !== 10
  el('refine').hidden = !custom
  el('latin').hidden = id === 10 || custom
  stage.replace(model ?? grow(id))
  input('depth').value = '100'
  cloud.scale.z = 1
  el('depth-row').hidden = !custom
  el('index').textContent = custom ? '✧' : pad(order.indexOf(id) + 1)
  el('total').textContent = custom ? '3D' : pad(buttons.length)
  const [, name, latin] = exhibits[id] ?? ['', 'Your image', 'Sculpted from light']
  el('name').innerHTML = name.replace(' ', ' <br>')
  el('latin').textContent = latin
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(id === order[i])))
  buttons[order.indexOf(id)]?.scrollIntoView({
    behavior: media.matches ? 'instant' : 'smooth',
    inline: 'center',
    block: 'nearest',
  })
  reset()
  resize()
  transition = paused ? 1 : 0
}
function next(step: number) {
  const current = order.indexOf(index)
  const from = current < 0 && step < 0 ? 0 : current
  select(order[(from + step + order.length) % order.length])
}
function tour(enabled: boolean) {
  touring = enabled
  tourTime = 0
  el('tour').setAttribute('aria-pressed', String(enabled))
  el('tour').setAttribute('aria-label', enabled ? 'Stop garden tour' : 'Start garden tour')
  if (enabled) {
    if (activePhoto) select(0)
    if (paused) pause(false)
    status('Garden tour · New flower every 15 seconds')
  }
}
el('tour').onclick = () => tour(!touring)
el('prev').onclick = () => next(-1)
el('next').onclick = () => next(1)
el('reset').onclick = reset
function mode(ascii: boolean) {
  c.ascii.value = +ascii
  el('type-row').hidden = !ascii
  el('particles').setAttribute('aria-pressed', String(!ascii))
  el('ascii').setAttribute('aria-pressed', String(ascii))
}
el('particles').onclick = () => mode(false)
el('ascii').onclick = () => mode(true)
function pause(value: boolean) {
  paused = value
  el('pause').replaceChildren(createElement(paused ? Play : Pause))
  el('pause').setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion')
}
el('pause').onclick = () => pause(!paused)
pause(media.matches)
el('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    status('Full screen is unavailable in this browser.')
  }
}
document.onfullscreenchange = () => {
  el('full').replaceChildren(createElement(document.fullscreenElement ? Minimize : Maximize))
  el('full').setAttribute(
    'aria-label',
    (el('full').title = document.fullscreenElement ? 'Exit full screen' : 'Full screen'),
  )
}
if (!document.fullscreenEnabled) el('full').hidden = true
function settings(open: boolean) {
  el('adjust').hidden = !open
  el('tune').setAttribute('aria-expanded', String(open))
}
el('tune').onclick = () => settings(!!el('adjust').hidden)
el('close').onclick = () => settings(false)
document.addEventListener('pointerdown', (e) => {
  if (!(e.target as Element).closest('#adjust,#tune')) settings(false)
})
function letterSize() {
  const level = Number(input('glyph').value)
  const narrow = canvas.clientWidth <= 760
  const ratio = canvas.width / canvas.clientWidth
  const width =
    level === 1 ? 4 : Math.max(6, Math.round([0, 0, 4.8, 7.6, 10, 13][level] * ratio * (narrow ? 0.83 : 1)))
  c.cell.value.set(width, Math.round(width * 1.48))
}
function adjust() {
  letterSize()
  stage.setCharacters(input('letters').value)
  c.bloom.value = Number(input('glow').value) / 100
  c.hue.value = (Number(input('hue').value) * Math.PI) / 180
  cloud.scale.z = Number(input('depth').value) / 100
  fullRotation = input('spin').checked
}
el('adjust').oninput = adjust
el('defaults').onclick = () => {
  document.querySelectorAll<HTMLInputElement>('#adjust input').forEach((i) => {
    i.value = i.defaultValue
    i.checked = i.defaultChecked
  })
  music.setVolume(+input('volume').value)
  adjust()
  reset()
}
const music = new Soundtrack((title) => {
  el('track').textContent = title
})
const soundButton = el('sound') as HTMLButtonElement
let enabled = true
let audioRequest = 0
function updateAudio() {
  const waiting = enabled && music.pending
  const label = waiting ? 'Enable ambient synth' : enabled ? 'Mute ambient synth' : 'Play ambient synth'
  soundButton.setAttribute('aria-pressed', String(enabled))
  soundButton.setAttribute('aria-label', (soundButton.title = label))
  el('soundText').textContent = waiting ? 'Tap for sound' : enabled ? 'Sound on' : 'Sound off'
  el('mix').hidden = !enabled
}
async function sound(on: boolean) {
  const request = ++audioRequest
  enabled = on
  try {
    if (on) {
      const playback = music.play()
      updateAudio()
      await playback
    } else music.stop()
  } catch {
    if (request !== audioRequest) return
    music.stop()
    enabled = false
    status('Could not start audio. Check your browser’s sound settings.')
  }
  if (request === audioRequest) updateAudio()
}
// A blocked Web Audio resume may remain pending until a trusted interaction.
// Reuse that same context and keep mute usable throughout.
function unlock() {
  if (!enabled || !music.pending) return
  music
    .resume()
    ?.then(updateAudio)
    .catch(() => updateAudio())
}
for (const event of ['pointerdown', 'touchend', 'keydown', 'click']) {
  document.addEventListener(
    event,
    (e) => {
      if (!soundButton.contains(e.target as Node)) unlock()
    },
    { capture: true, passive: true },
  )
}
soundButton.onclick = () => (enabled && music.pending ? unlock() : void sound(!enabled))
el('remix').onclick = () => {
  unlock()
  music.next()
}
void sound(true)
input('volume').oninput = () => music.setVolume(+input('volume').value)

const savePanel = el('save-panel') as HTMLDialogElement
const library = el('library') as HTMLDialogElement
const rangeIds = ['glow', 'hue', 'speed', 'depth', 'glyph', 'letters']
const resolution = el('resolution') as HTMLSelectElement
const poster = el('poster') as HTMLImageElement
let defaultName = ''
let exported: File | undefined
let saving = false
document
  .querySelectorAll<HTMLElement>('[data-close]')
  .forEach((b) => (b.onclick = () => b.closest('dialog')!.close()))
function title() {
  return input('art-name').value.trim() || defaultName
}
function clearExport() {
  el('share').hidden = true
  exported = undefined
  el('saving').textContent = ''
}
resolution.onchange = clearExport
savePanel.onclose = clearExport
el('save').onclick = () => {
  if (saving) return
  defaultName = activePhoto?.name.replace(/\.[^.]+$/, '') || exhibits[index]?.[1] || 'Your image'
  input('art-name').value = defaultName.slice(0, 64)
  el('original').hidden = !activePhoto
  el('saving').textContent = ''
  // Capture the settled artwork, even if save is opened during a transition.
  transition = 1
  u.scatter.value = 0
  u.touch.value = 0
  stage.zoom = zoom
  poster.hidden = true
  savePanel.showModal()
  try {
    poster.src = thumbnail(stage, resize)
    poster.hidden = false
  } catch {
    poster.removeAttribute('src')
  }
}
el('original').onclick = () => {
  if (activePhoto) download(activePhoto, activePhoto.name)
}
el('keep').onclick = async () => {
  const keep = el('keep') as HTMLButtonElement
  keep.disabled = true
  try {
    await saveScene({
      id: crypto.randomUUID(),
      title: title(),
      saved: Date.now(),
      thumbnail: poster.src,
      photo: activePhoto,
      cut: activeCutout?.method !== 'Original',
      method: activeCutout?.method,
      mask: activeCutout ? pack(activeCutout.mask) : undefined,
      moonlight: stage.moonlight,
      specimen: index,
      zoom: stage.zoom,
      rotation: [cloud.rotation.x, cloud.rotation.y],
      time: u.time.value,
      ascii: !!c.ascii.value,
      spin: fullRotation,
      settings: Object.fromEntries(rangeIds.map((id) => [id, input(id).value])),
    })
    savePanel.close()
    status('Saved to My gallery')
  } catch {
    el('saving').textContent = 'Gallery storage is unavailable or full. Download a copy instead.'
  } finally {
    keep.disabled = false
  }
}
el('download').onclick = async () => {
  if (saving) return
  saving = true
  const button = el('download') as HTMLButtonElement
  button.disabled = resolution.disabled = true
  clearExport()
  const side = Number(resolution.value)
  const name =
    'Calyx-' + title().replace(/[^\p{L}\p{N}._ -]/gu, '_') + (c.ascii.value ? '-ASCII' : '') + '.png'
  el('saving').textContent = 'Rendering ' + (side === 7680 ? '8K' : '4K') + ' artwork…'
  try {
    await new Promise((r) => setTimeout(r, 50))
    if (!savePanel.open) return
    const blob = await exportPNG(stage, side, resize)
    if (!savePanel.open) return
    exported = new File([blob], name, { type: 'image/png' })
    download(exported, name)
    el('share').hidden = !navigator.canShare?.({ files: [exported] })
    el('saving').textContent = 'PNG ready. Check your downloads.'
  } catch {
    el('saving').textContent =
      side === 7680
        ? 'This device could not render 8K. Try 4K.'
        : 'Could not save the PNG. Check your available memory.'
  } finally {
    button.disabled = resolution.disabled = false
    saving = false
  }
}
el('share').onclick = async () => {
  if (!exported) return
  try {
    await navigator.share({ files: [exported] })
  } catch (error) {
    if ((error as Error).name !== 'AbortError')
      el('saving').textContent = 'Sharing failed. Use the Download button to save the PNG.'
  }
}
async function reopen(scene: Scene) {
  const info = el('library-status')
  info.textContent = 'Opening artwork…'
  try {
    const cutout = scene.photo
      ? await restoreCutout(scene.photo, scene.cut, scene.mask, scene.method)
      : undefined
    const model = cutout ? sculpt(cutout) : undefined
    if (!library.open) {
      model?.dispose()
      return
    }
    tour(false)
    // Legacy specimen 11 was the glowing variant. A photo takes priority
    // over numeric IDs because the collection has changed size over time.
    const legacyGlow = !scene.photo && scene.specimen === 11
    select(scene.photo ? buttons.length : legacyGlow ? 10 : scene.specimen, model)
    moonlight(index === 10 && (scene.moonlight ?? legacyGlow))
    activePhoto = scene.photo
    activeCutout = cutout
    for (const id of rangeIds) input(id).value = scene.settings[id] ?? input(id).defaultValue
    input('spin').checked = scene.spin
    adjust()
    mode(scene.ascii)
    yaw = scene.rotation[1]
    pitch = scene.rotation[0]
    cloud.rotation.set(pitch, yaw, 0, 'YXZ')
    u.time.value = scene.time
    stage.zoom = zoom = scene.zoom
    transition = 1
    u.scatter.value = 0
    tracking = false
    u.touch.value = 0
    library.close()
  } catch {
    info.textContent = 'This artwork could not be opened.'
  }
}
async function showGallery() {
  const info = el('library-status')
  const entries = el('entries')
  info.textContent = 'Loading…'
  entries.replaceChildren()
  if (!library.open) library.showModal()
  try {
    const items = await listScenes()
    if (!library.open) return
    info.textContent = items.length ? '' : 'Your gallery is empty. Open Save artwork to keep your first view.'
    for (const scene of items) {
      const entry = document.createElement('article')
      const button = document.createElement('button')
      button.className = 'reopen'
      const label = document.createElement('strong')
      const oldName = !scene.photo && [10, 11].includes(scene.specimen) && scene.title === 'Sleeping Princess'
      label.textContent = oldName ? exhibits[10][1] : scene.title
      const details = document.createElement('small')
      details.textContent =
        (scene.ascii ? 'ASCII' : 'Particles') + ' · ' + new Date(scene.saved).toLocaleDateString()
      const img = document.createElement('img')
      img.alt = ''
      img.loading = 'lazy'
      img.src = scene.thumbnail || './calyx.svg'
      button.append(img, label, details)
      button.onclick = () => reopen(scene)
      const remove = document.createElement('button')
      remove.className = 'remove'
      remove.title = 'Delete ' + label.textContent
      remove.setAttribute('aria-label', remove.title)
      remove.append(createElement(Trash2))
      remove.onclick = async () => {
        if (!confirm('Remove “' + label.textContent + '” from this gallery?')) return
        try {
          await removeScene(scene.id)
          await showGallery()
        } catch {
          info.textContent = 'Could not remove the artwork.'
        }
      }
      entry.append(button, remove)
      entries.append(entry)
    }
  } catch {
    info.textContent = 'This browser cannot access gallery storage.'
  }
}
library.onclose = () => el('entries').replaceChildren()
el('collection').onclick = showGallery
el('import').onclick = () => {
  el('error').textContent = ''
  dialog.showModal()
}
let importing: AbortController | undefined
dialog.onclose = () => {
  importing?.abort()
  importing = undefined
}
async function load(file: File) {
  importing?.abort()
  const job = (importing = new AbortController())
  const message = el('error')
  message.textContent = 'Reading image…'
  try {
    const cutout = await prepare(file, input('cut').checked, job.signal, () => {
      message.textContent = 'Finding the subject on this device…'
    })
    if (job.signal.aborted || !dialog.open) return
    const geometry = sculpt(cutout)
    dialog.close()
    tour(false)
    select(buttons.length, geometry)
    activePhoto = file
    activeCutout = cutout
    if (cutout.fallback) status('Subject detection unavailable. Use Edit cutout to refine the image.', 5000)
  } catch {
    if (!job.signal.aborted) message.textContent = 'Could not read that image. Try a PNG, JPEG or WebP file.'
  } finally {
    if (importing === job) importing = undefined
    input('file').value = ''
  }
}
input('file').onchange = () => {
  const file = input('file').files?.[0]
  if (file) load(file)
}
const drop = el('drop')
drop.ondragover = (e) => {
  e.preventDefault()
  drop.classList.add('over')
}
drop.ondragleave = () => drop.classList.remove('over')
drop.ondrop = (e) => {
  e.preventDefault()
  drop.classList.remove('over')
  const file = e.dataTransfer?.files[0]
  if (file) load(file)
}
function clampZoom(value: number) {
  return Math.max(0.56, Math.min(3.8, value))
}
canvas.onwheel = (e) => {
  e.preventDefault()
  zoom = clampZoom(zoom * Math.exp(-Math.sign(e.deltaY) * Math.min(0.2, Math.abs(e.deltaY) * 0.0016)))
}
function target(e: PointerEvent) {
  aim.set((2 * e.clientX) / canvas.clientWidth - 1, 1 - (2 * e.clientY) / canvas.clientHeight)
  if (!tracking) u.pointer.value.copy(aim)
  tracking = true
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, new Vector2(e.clientX, e.clientY))
  touching = true
  target(e)
}
function distance() {
  const [a, b] = pointers.values()
  return a.distanceTo(b)
}
canvas.onpointermove = (e) => {
  target(e)
  const prev = pointers.get(e.pointerId)
  if (!prev) return
  if (pointers.size === 1) {
    yaw += (e.clientX - prev.x) * 0.009
    pitch = Math.min(1.52, Math.max(-1.52, pitch + (e.clientY - prev.y) * 0.008))
    prev.set(e.clientX, e.clientY)
  } else {
    const old = distance()
    prev.set(e.clientX, e.clientY)
    if (old > 0) zoom = clampZoom((zoom * distance()) / old)
  }
}
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (e: PointerEvent) => {
      pointers.delete(e.pointerId)
      touching = !!pointers.size
      if (e.pointerType !== 'mouse') tracking = false
    }
canvas.onpointerleave = () => (tracking = false)
document.onkeydown = (e) => {
  if (document.querySelector('dialog[open]') || e.target instanceof HTMLInputElement) return
  if (e.key === 'Escape') settings(false)
  if (e.key === 'ArrowRight') next(1)
  if (e.key === 'ArrowLeft') next(-1)
  if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault()
    pause(!paused)
  }
  if (e.key === '+' || e.key === '=') zoom = clampZoom(zoom * 1.15)
  if (e.key === '-') zoom = clampZoom(zoom / 1.15)
}
function frame(now: number) {
  const dt = Math.min(0.068, (now - last) / 1000)
  if (
    touring &&
    !touching &&
    !paused &&
    !document.hidden &&
    !document.querySelector('dialog[open]') &&
    el('adjust').hidden
  ) {
    tourTime += Math.min((now - last) / 1000, 1)
    if (tourTime >= 15) next(1)
  }
  last = now
  if (savePanel.open || library.open || dialog.open || el('editor').hasAttribute('open')) {
    stage.render(true)
    requestAnimationFrame(frame)
    return
  }
  const ease = 1 - Math.exp(-dt * 12)
  if (!paused) {
    const step = (dt * Number(input('speed').value)) / 100
    u.time.value += step
    if (!touching) {
      elapsed += step
      if (fullRotation) auto += step * 0.38
      else {
        const angle = Math.sin(elapsed * 0.41) * 0.46
        auto += Math.atan2(Math.sin(angle - auto), Math.cos(angle - auto)) * ease * 0.21
      }
    }
  }
  transition = sat(transition + dt * 1.42)
  u.scatter.value = (1 - transition) ** 4 * 0.62
  u.pointer.value.lerp(aim, ease)
  u.touch.value += ((tracking && !dialog.open ? 1 : 0) - u.touch.value) * ease
  stage.zoom += (zoom - stage.zoom) * ease
  cloud.rotation.x += (pitch + 0.068 * Math.sin(elapsed * 0.63) - cloud.rotation.x) * ease
  cloud.rotation.y += (yaw + auto - cloud.rotation.y) * ease
  stage.render(paused)
  requestAnimationFrame(frame)
}
window.addEventListener('resize', resize)
resize()
requestAnimationFrame(frame)
