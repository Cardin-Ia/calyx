import './style.css'
import {
  createElement,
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
} from 'lucide'
import { Vector2, type BufferGeometry } from 'three'
import { grow, exhibits } from './garden'
import { Stage } from './light'
import { sculpt } from './photo'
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
const dialog = document.querySelector('dialog')!
const canvas = el('garden') as HTMLCanvasElement
const media = matchMedia('(prefers-reduced-motion: reduce)')
const buttons = exhibits.map(([title], i) => {
  const b = document.createElement('button')
  b.innerHTML = '<img alt="" src="./' + i + '.webp">' + title
  b.onclick = () => select(i)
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
  const dpr = Math.max(1, Math.min(2.5, Math.max(devicePixelRatio, 1.5), Math.sqrt(4800000 / w / h)))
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
function select(id: number, model?: BufferGeometry) {
  if (index === id && !model) {
    reset()
    return
  }
  index = id
  const custom = !!model
  stage.replace(model ?? grow(id))
  input('depth').value = '100'
  cloud.scale.z = 1
  el('depth-row').hidden = !custom
  el('index').textContent = custom ? '✧' : pad(id + 1)
  el('total').textContent = custom ? '3D' : pad(buttons.length)
  const [, name, latin] = exhibits[id] ?? ['', 'Your image', 'Sculpted from light']
  el('name').innerHTML = name.replace(' ', ' <br>')
  el('latin').textContent = latin
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(id === i)))
  buttons[id]?.scrollIntoView({
    behavior: media.matches ? 'instant' : 'smooth',
    inline: 'center',
    block: 'nearest',
  })
  reset()
  resize()
  transition = paused ? 1 : 0
}
function next(step: number) {
  select(
    index === buttons.length
      ? step > 0
        ? 0
        : buttons.length - 1
      : (index + buttons.length + step) % buttons.length,
  )
}
el('prev').onclick = () => next(-1)
el('next').onclick = () => next(1)
el('reset').onclick = reset
function mode(ascii: boolean) {
  c.ascii.value = +ascii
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
function adjust() {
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
  adjust()
  reset()
}
el('save').onclick = () => {
  const ratio = canvas.clientWidth / canvas.clientHeight
  const w = ratio > 1 ? 3840 : Math.round(3840 * ratio),
    h = ratio > 1 ? Math.round(3840 / ratio) : 3840
  try {
    stage.resize(w, h, 1, stage.height, 0, 0)
    c.cell.value.multiplyScalar(Math.max(1, Math.min(w, h) / 1100))
    stage.render()
    canvas.toBlob((blob) => {
      if (!blob) {
        status('Could not save this image.')
        return
      }
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'Calyx-' + (exhibits[index]?.[0] ?? 'photo') + (c.ascii.value ? '-ASCII' : '') + '.png'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    })
  } finally {
    resize()
  }
}
el('import').onclick = () => {
  el('error').textContent = ''
  dialog.showModal()
}
let importing = false
async function load(file: File) {
  if (importing) return
  importing = true
  el('error').textContent = 'Building your point cloud…'
  try {
    const geometry = await sculpt(file, input('cut').checked)
    if (!dialog.open) {
      geometry.dispose()
      return
    }
    dialog.close()
    select(buttons.length, geometry)
    status('Adjust depth in scene settings')
  } catch {
    el('error').textContent = 'Could not read that image. Try a PNG, JPEG or WebP file.'
  } finally {
    input('file').value = ''
    importing = false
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
  if (dialog.open || e.target instanceof HTMLInputElement) return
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
  last = now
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
