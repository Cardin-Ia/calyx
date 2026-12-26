import { directPlan } from './gemini'
import { isWildlife } from './part'
import './studio.css'
import { paintCard } from './ornaments'
import { fonts } from './arrangement'
import { openStudio } from './studio'
import { setTrackers, clearTrackers, updateTrackers } from './hud'
import { magic } from './magic'
import { type Layer, arrangementId } from './arrangement'
import { assembly, dispose, emptyGeometry, updateAssembly } from './assembly'
import { planScene, applyEdit, looksLikeEdit, growsHere, unfamiliar } from './planner'
import { setupMaker } from './maker'
import { meshParticles } from './glb'
import type { Sculpture } from './models'
import { compileRecipe, layersToRecipe, mergeRecipe, type Recipe } from './recipe'
import { planOnline, onlineAvailable, consent } from './remote'
import { Soundtrack } from './music'
import { site } from './auth'
import { setupWriter, kindOf, keepsakeTitle } from './writer'
import { keepsakeIds, validKeepsake, type Keepsake, type Kind } from './keepsake'
import { saveScene, listScenes, removeScene, type Scene } from './gallery'
import { giftLink, parseGift, greeting, drawCard, type Note, type Gift } from './note'
import { kindAt, previewOf } from './share'
import { capture, exportPNG, download, thumbnail } from './export'
import './style.css'
import './writer.css'
import './type-face.css'
import './places.css'
import { loadType } from './words'
import { looks, lookOf, type Look } from './light'
import './extras.css'
import { facts } from './facts'
import { bloomOf, validDyes, type Dyes } from './dye'
import { setupWheel } from './wheel'
import { setupBrowser } from './browser'
import { setupTilt } from './tilt'
import { drawCode } from './qr'
import { canFilm, film } from './video'
import { backdrops, cssOf, validPlace, type Place } from './backdrops'
import {
  createElement,
  Trash2,
  Mail,
  Flower,
  Mountain,
  Copy,
  EyeOff,
  Sparkles,
  Flower2,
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
  Crosshair,
  ClipboardPaste,
  RotateCw,
  Rotate3d,
  Box,
  PenLine,
  BookOpen,
  Link,
  LayoutGrid,
  QrCode,
  Shuffle,
  Video,
} from 'lucide'
import { Quaternion, Vector2, Vector3, Box3, Points, Mesh, type BufferGeometry, type Group } from 'three'
import { recognize } from './reference'
import { infer } from './infer'
import { validateShape, design, colors as palette } from './design'
import { grow, exhibits, order, generate, designedId } from './garden'
import { Stage } from './light'
import { estimateDepth } from './depth'
import { sculpt, restoreCutout } from './photo'
import { prepare, pack, type Cutout } from './cutout'
import { editCutout } from './editor'
import { sat } from './particles'

const icons = {
  Trash2,
  Mail,
  Flower,
  Mountain,
  Copy,
  EyeOff,
  Sparkles,
  Flower2,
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
  Crosshair,
  ClipboardPaste,
  RotateCw,
  Rotate3d,
  Box,
  PenLine,
  BookOpen,
  Link,
  LayoutGrid,
  QrCode,
  Shuffle,
  Video,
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
let activeMade: Sculpture | undefined
let layers: Layer[] | undefined
let sceneGroup: Group | undefined
let lastEdited: number[] = []
let neuralShape: number[] | undefined
let promptText: string | undefined
let clean = false
const canvas = el('garden') as HTMLCanvasElement
const media = matchMedia('(prefers-reduced-motion: reduce)')
// Photos and 3D models have no place in the collection.
const importedId = 99
const buttons = order.map((i) => {
  const [title] = exhibits[i]
  const b = document.createElement('button')
  b.innerHTML = '<img alt="" src="./' + i + '.webp">' + title
  b.onclick = () => select(i)
  if (i === 10) b.className = 'princess'
  if (i === 6) b.className = 'last'
  b.setAttribute('aria-pressed', String(i === 0))
  nav.appendChild(b)
  return b
})
// Two keepsakes stand before the garden. They are not specimens, so they have
// their own buttons and numbers.
const keepsakeButtons = (['letter', 'wrapped'] as Kind[]).map((kind) => {
  const b = document.createElement('button')
  b.className = 'keepsake'
  b.innerHTML = '<img alt="" src="./' + kind + '.webp">' + (kind === 'letter' ? 'Letter' : 'Wrapped')
  b.setAttribute('aria-pressed', 'false')
  b.onclick = () => show(keepsakeIds[kind])
  nav.prepend(b)
  return { b, id: keepsakeIds[kind] }
})
// The whole collection as a grid. The button stays put while the row scrolls.
{
  const all = document.createElement('button')
  all.id = 'see-all'
  all.append(createElement(LayoutGrid), 'See all')
  nav.append(all)
  const browse = setupBrowser({
    order,
    name: (id) => exhibits[id][0],
    latin: (id) => exhibits[id][2],
    show: (id) => {
      tour(false)
      select(id)
    },
    current: () => index,
  })
  all.onclick = browse
}
const circle = [...keepsakeButtons.map((k) => k.id).reverse(), ...order]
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
// A link to a letter or a wrapped bouquet has no use for the first flower.
const straight = !!(parseGift(location.hash, order, designedId)?.keepsake ?? (location.hash ? undefined : kindAt(location.pathname)))
const stage = new Stage(canvas, straight ? emptyGeometry() : grow(0))
const { uniforms: u, composite: c, cloud } = stage
let writer: ReturnType<typeof setupWriter> | undefined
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
let filming = false
const pad = (i: number) => String(i).padStart(2, '0')
function resize() {
  // A film has a shape of its own.
  if (filming) return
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
  if (!gift.hidden && !clean) {
    const sideways = h <= 440 && w >= h
    const upper = h <= 550 ? 53 : 80
    const lower = sideways ? h - 8 : gift.offsetTop - 8
    dx = sideways ? -0.26 : 0
    dy = (upper + lower - h) / (2 * h)
    size =
      Math.max((8.3 * h) / Math.max(100, lower - upper), (8.1 * h) / (sideways ? w * 0.45 : w)) *
      (index === 2 ? 1.11 : 1)
  }
  const kept = writer?.current()
  if (kept && gift.hidden && !clean) {
    const box = writer!.box()
    if (mobile) {
      const caption = el('name').parentElement!
      const upper = caption.offsetTop + caption.offsetHeight + 6
      const lower = box ? box.top - 6 : (document.querySelector('.modes') as HTMLElement).getBoundingClientRect().top - 8
      dx = 0
      dy = (upper + lower - h) / (2 * h)
      size = Math.max(((kept.kind === 'letter' ? 6.2 : 7.2) * h) / w, (8.05 * h) / Math.max(120, lower - upper))
    } else {
      // Stay clear of the flowers above the collection.
      const upper = h <= 550 ? 46 : 78
      const lower = el('flower-pick').getBoundingClientRect().top - 6
      if (lower > upper) {
        dy = (upper + lower - h) / (2 * h)
        size = Math.max(size, (8.05 * h) / Math.max(120, lower - upper))
      }
    }
    if (!mobile && box) {
      // Center the scene between the title and the writing panel.
      const left = Math.min(w * 0.25, 330)
      dx = (left + box.left - w) / (2 * w)
      size = Math.max(size, (7 * h) / Math.max(200, box.left - left))
    }
  }
  if (clean) {
    dx = dy = 0
    size = (index === 2 ? 10 : 8.9) * Math.max(1, h / w)
  }
  stage.resize(w, h, dpr, size, dx, dy)
  letterSize()
  el('zoomText').textContent = navigator.maxTouchPoints ? 'Pinch to zoom' : 'Scroll to zoom'
}
function reset() {
  yaw = pitch = 0
  cloud.rotation.set(0, 0, 0)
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
function select(id: number, model?: BufferGeometry, prompt?: string, shape?: number[]) {
  if (index === id && !model) {
    reset()
    return
  }
  tourTime = 0
  fillNote()
  writer?.close()
  activePhoto = undefined
  activeCutout = undefined
  activeMade = undefined
  index = id
  promptText = prompt
  neuralShape = shape
  layers = undefined
  sceneGroup = undefined
  clearTrackers(el('hud'))
  el('trackers').hidden = true
  el('rearrange').hidden = id !== arrangementId
  el('revise').hidden = !prompt
  const kept = kindOf(id)
  const custom = !!model && !prompt && id !== arrangementId && !kept
  moonlight(false)
  el('moonlight').hidden = id !== 10
  el('refine').hidden = !custom
  el('stand').hidden = true
  el('name').parentElement!.classList.remove('model')
  el('latin').hidden = id === 10 || custom || !!prompt
  el('fact').textContent = model ? '' : (facts[id] ?? '')
  el('fact').hidden = !el('fact').textContent
  stage.replace(model ?? grow(id))
  dyeing(model ? '' : (bloomOf[id] ?? ''))
  if (prompt) magic(stage.cloud, stage, prompt, shape)
  input('depth').value = '100'
  cloud.scale.z = 1
  el('depth-row').hidden = !custom
  el('index').textContent = model ? '✧' : pad(order.indexOf(id) + 1)
  el('total').textContent = kept ? 'Gift' : model ? '3D' : pad(buttons.length)
  const [, name, latin] = exhibits[id] ?? ['', 'Your image', 'Sculpted from light']
  if (kept) el('name').innerHTML = kept === 'letter' ? 'Letter' : 'Wrapped <br>Bouquet'
  else if (id === arrangementId) {
    el('name').innerHTML = 'My <br>Bouquet'
    el('latin').hidden = true
  } else if (prompt) el('name').textContent = designName(prompt, shape)
  else el('name').innerHTML = name.replace(' ', ' <br>')
  el('latin').textContent = latin
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(id === order[i])))
  keepsakeButtons.forEach((k) => k.b.setAttribute('aria-pressed', String(id === k.id)))
  ;(keepsakeButtons.find((k) => k.id === id)?.b ?? buttons[order.indexOf(id)])?.scrollIntoView({
    behavior: media.matches ? 'instant' : 'smooth',
    inline: 'center',
    block: 'nearest',
  })
  reset()
  resize()
  transition = paused || kept ? 1 : 0
}
// Colors chosen for the flowers of the garden are remembered on this device.
// A link or a saved view brings its own and leaves these alone.
let myDyes: Dyes = {}
try {
  myDyes = validDyes(JSON.parse(localStorage.getItem('calyx-dyes') ?? '{}')) ?? {}
} catch {
  /* Start with the original colors. */
}
let bathed = '',
  bath: string | undefined
function dyeing(id: string, color = myDyes[id]) {
  bathed = id
  bath = id ? color : undefined
  stage.setDye(id, bath)
  el('tint').hidden = !id
  tintFace(bath)
  // A keepsake reports its own flowers once it is open.
  wheel?.refresh()
}
function tintFace(color?: string) {
  for (const b of [el('tint'), el('tint-flowers')]) b.style.setProperty('--own', color ? '#' + color : '')
}
const wheel = setupWheel({
  targets: () => {
    const kept = writer?.targets() ?? []
    if (kept.length || !bathed) return kept
    return [{ id: bathed, name: exhibits[index][1], image: './' + index + '.webp' }]
  },
  color: (id) => (writer?.current() ? writer.current()!.dyes?.[id] : bath),
  paint(id, color, done) {
    if (writer?.current()) {
      if (done) void writer.paint(id, color)
      return
    }
    bath = color
    stage.setDye(id, color)
    tintFace(color)
    if (!done) return
    if (color) myDyes[id] = color
    else delete myDyes[id]
    try {
      localStorage.setItem('calyx-dyes', JSON.stringify(myDyes))
    } catch {
      /* Private windows may refuse storage. */
    }
  },
})
function next(step: number) {
  const current = circle.indexOf(index)
  const from = current >= 0 ? current : circle.indexOf(order[0]) - (step > 0 ? step : 0)
  show(circle[(from + step + circle.length) % circle.length])
}
function tour(enabled: boolean) {
  touring = enabled
  tourTime = 0
  el('tour').setAttribute('aria-pressed', String(enabled))
  el('tour').setAttribute('aria-label', enabled ? 'Stop garden tour' : 'Start garden tour')
  if (enabled) {
    if (activePhoto || activeMade) select(0)
    if (paused) pause(false)
    status('Garden tour · New flower every 15 seconds')
  }
}
el('tour').onclick = () => tour(!touring)
el('prev').onclick = () => next(-1)
el('next').onclick = () => next(1)
el('reset').onclick = reset
function mode(look: Look) {
  if (look === 'ascii') void loadType().then(() => stage.refreshType())
  stage.setLook(look)
  el('type-row').hidden = look !== 'ascii'
  for (const id of looks) el(id).setAttribute('aria-pressed', String(id === look))
}
for (const id of looks) el(id).onclick = () => mode(id)
function pause(value: boolean) {
  paused = value
  el('pause').replaceChildren(createElement(paused ? Play : Pause))
  el('pause').dataset.label = paused ? 'Play' : 'Pause'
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
// Where the flowers stand. The visitor's own choice is remembered here.
let shade = '#7a2f5a'
function setPlace(place: Place, mine = false) {
  stage.setPlace(place)
  if (place.shade) shade = place.shade
  for (const b of el('place-list').querySelectorAll<HTMLElement>('[data-place]'))
    b.setAttribute('aria-pressed', String(b.dataset.place === (place.backdrop ?? 'midnight')))
  el('place-custom').hidden = place.backdrop !== 'custom'
  input('place-color').value = shade
  if (mine) localStorage.setItem('calyx-place', JSON.stringify(place))
}
for (const b of backdrops) {
  const button = document.createElement('button')
  button.dataset.place = b.id
  const face = document.createElement('span')
  if (b.kind > 2) face.style.background = `center/cover url(./places/${b.id}.webp)`
  else face.style.background = b.id === 'custom' ? 'conic-gradient(#d8456f,#c9812f,#3f9a5a,#2f7fae,#7a55c4,#d8456f)' : cssOf(b)
  button.append(face, b.name)
  button.onclick = () => setPlace(validPlace(b.id, shade), true)
  el('place-list').append(button)
}
input('place-color').oninput = () => setPlace({ backdrop: 'custom', shade: input('place-color').value }, true)
try {
  const kept = JSON.parse(localStorage.getItem('calyx-place') ?? '{}')
  setPlace(validPlace(kept.backdrop, kept.shade))
} catch {
  setPlace({})
}
function places(open: boolean) {
  el('places').hidden = !open
  el('place').setAttribute('aria-expanded', String(open))
  if (open) settings(false)
}
el('place').onclick = () => places(!!el('places').hidden)
el('places-close').onclick = () => places(false)
document.addEventListener('pointerdown', (e) => {
  if (!(e.target as Element).closest('#places,#place')) places(false)
})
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
  // Woven words read best small. Letters keep their size on any screen.
  const cell = Math.max(5, Math.round([0, 0.72, 0.86, 1, 1.4, 1.9][level] * ratio * (narrow ? 2.25 : 3.4)))
  c.cell.value.set(cell, Math.round(cell * 1.48))
  stage.typeScale = [0, 0.72, 0.86, 1, 1.4, 1.9][level]
}
function adjust() {
  letterSize()
  stage.setCharacters(input('letters').value)
  c.bloom.value = Number(input('glow').value) / 100
  c.hue.value = (Number(input('hue').value) * Math.PI) / 180
  u.density.value = Number(input('density').value) / 100
  u.grainSize.value = Number(input('grain').value) / 100
  u.drift.value = Number(input('drift').value) / 100
  u.force.value = Number(input('force').value) / 100
  cloud.scale.z = Number(input('depth').value) / 100
  fullRotation = input('spin').checked
}
el('adjust').oninput = adjust
el('defaults').onclick = () => {
  document.querySelectorAll<HTMLInputElement>('#adjust input:not(#tilt)').forEach((i) => {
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

const lean = setupTilt(input('tilt'), (text) => status(text, 5000))
el('fact').textContent = straight ? '' : facts[0]
el('fact').hidden = straight

// The page keeps finding its own files when the address changes.
const root = site()
{
  const base = document.querySelector('base') ?? document.createElement('base')
  base.href = root
  document.head.prepend(base)
}
// Opens a keepsake with the visitor's own words, or a given one.
const openKeepsake = (kind: Kind, k?: Keepsake, gift = false) => writer!.open(k, kind, gift)
writer = setupWriter({
  stage,
  clear(id) {
    select(id, emptyGeometry())
  },
  resize,
  status,
  address,
  backdrop: (id) => setPlace(validPlace(id, undefined)),
  code: showCode,
  changed: () => wheel.refresh(),
  paused: () => paused,
  play: () => pause(false),
  link: () =>
    giftLink({ ...view(), rotation: [0, 0], zoom: 1, note: { prefix: '', to: '', message: '', from: '' } }, site()),
})
function show(id: number) {
  const kind = kindOf(id)
  if (!kind) select(id)
  else if (index === id) (reset(), el('writer-replay').click())
  else void openKeepsake(kind)
}

const savePanel = el('save-panel') as HTMLDialogElement
const library = el('library') as HTMLDialogElement
const rangeIds = ['density', 'grain', 'drift', 'force', 'glow', 'hue', 'speed', 'depth', 'glyph', 'letters']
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
let reel: AbortController | undefined
savePanel.onclose = () => {
  reel?.abort()
  clearExport()
}
el('save').onclick = () => {
  if (saving) return
  const kept = writer!.current()
  defaultName = kept
    ? keepsakeTitle(kept)
    : layers
    ? 'My Bouquet'
    : promptText
      ? designName(promptText, neuralShape)
      : activeMade?.prompt || activePhoto?.name.replace(/\.[^.]+$/, '') || exhibits[index]?.[1] || 'Your image'
  input('art-name').value = defaultName.slice(0, 64)
  el('original').hidden = !activePhoto && !activeMade
  el('original').querySelector('span')!.textContent = activeMade ? 'Download 3D model (GLB)' : 'Download original'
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
  else if (activeMade)
    download(new File([activeMade.glb], 'Calyx model.glb', { type: 'model/gltf-binary' }), 'Calyx model.glb')
}
function view(): Omit<Gift, 'note'> {
  return {
    layers,
    keepsake: writer!.current(),
    ...(bath ? { dyes: { [bathed]: bath } } : {}),
    shape: neuralShape,
    prompt: promptText,
    moonlight: stage.moonlight,
    specimen: index,
    zoom: stage.zoom,
    rotation: [cloud.rotation.x, cloud.rotation.y],

    ascii: stage.look === 'ascii',
    ...(stage.look === 'solid' ? { look: 'solid' as const } : {}),
    ...stage.placed,
    spin: fullRotation,
    settings: Object.fromEntries(rangeIds.map((id) => [id, input(id).value])),
  }
}
function scene(title: string, thumbnail: string): Scene {
  return {
    ...view(),
    time: u.time.value,
    id: crypto.randomUUID(),
    title,
    thumbnail,
    saved: Date.now(),
    photo: activePhoto,
    made: activeMade,
    cut: activeCutout?.method !== 'Original',
    method: activeCutout?.method,
    depthMap: activeCutout?.depthMap,
    mask: activeCutout ? pack(activeCutout.mask) : undefined,
    guests: writer!.guests(),
  }
}
el('keep').onclick = async () => {
  const keep = el('keep') as HTMLButtonElement
  keep.disabled = true
  try {
    await saveScene(scene(title(), poster.src))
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
    'Calyx-' + title().replace(/[^\p{L}\p{N}._ -]/gu, '_') + (stage.look === 'ascii' ? '-ASCII' : stage.look === 'solid' ? '-Solid' : '') + '.png'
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
// Films are made while the garden rests, one frame at a time.
el('film-row').hidden = !canFilm()
el('film').onclick = async () => {
  if (reel) return reel.abort()
  if (saving) return
  saving = true
  const job = (reel = new AbortController())
  const [width, height] = (el('film-shape') as HTMLSelectElement).value.split('x').map(Number)
  const others = [el('download'), el('keep'), el('resolution'), el('film-shape'), el('film-mark')] as HTMLButtonElement[]
  const face = el('film').querySelector('span')!
  const bar = el('film-bar') as HTMLProgressElement
  clearExport()
  for (const o of others) o.disabled = true
  face.textContent = 'Cancel'
  bar.value = 0
  bar.hidden = el('film-view').hidden = false
  el('saving').textContent = 'Making your video. Keep this page open.'
  el('saving').scrollIntoView({ block: 'end' })
  const kept = writer!.current()
  const act = writer!.film()
  const turn = [cloud.rotation.x, cloud.rotation.y]
  const [time, near] = [u.time.value, stage.zoom]
  const wide = kept ? (kept.kind === 'letter' ? 6.6 : 7.6) : 8.1
  // A photo is nearly flat, so it sways. Everything else turns once around.
  const seconds = act?.seconds ?? 8
  filming = true
  try {
    const made = await film({
      stage,
      width,
      height,
      field: Math.max(kept ? 9 : 9.6, (wide * height) / width) * (index === 2 ? 1.1 : 1),
      seconds,
      mark: input('film-mark').checked,
      signal: job.signal,
      view: el('film-view') as HTMLCanvasElement,
      pose(t, dt) {
        u.time.value += dt
        act?.step(t, dt)
        const angle = act || activePhoto ? Math.sin((t / (act ? 9 : seconds)) * 2 * Math.PI) * (act ? 0.4 * act.sway() : 0.5) : (t / seconds) * 2 * Math.PI
        cloud.rotation.set(turn[0] * (act ? 0 : 1), (act ? 0 : turn[1]) + angle, 0)
      },
      progress: (part) => (bar.value = part),
    })
    const ending = made.name.slice(made.name.lastIndexOf('.'))
    exported = new File([made], 'Calyx-' + title().replace(/[^\p{L}\p{N}._ -]/gu, '_') + ending, { type: made.type })
    download(exported, exported.name)
    el('share').hidden = !navigator.canShare?.({ files: [exported] })
    el('saving').textContent = ending === '.mp4' ? 'Video ready. Check your downloads. It has no sound.' : 'Video ready as WebM, because this browser cannot make MP4. Some apps do not accept it.'
  } catch (error) {
    if ((error as Error).name === 'AbortError') el('saving').textContent = 'Video canceled.'
    else {
      console.warn(error)
      el('saving').textContent = 'This browser could not make the video. Try the square shape or an up-to-date Chrome or Safari.'
    }
  } finally {
    filming = false
    act?.done()
    u.time.value = time
    stage.zoom = near
    cloud.rotation.set(turn[0], turn[1], 0)
    resize()
    stage.invalidate()
    for (const o of others) o.disabled = false
    face.textContent = 'Save video'
    bar.hidden = el('film-view').hidden = true
    reel = undefined
    saving = false
  }
}
el('share').onclick = async () => {
  if (!exported) return
  try {
    await navigator.share({ files: [exported] })
  } catch (error) {
    if ((error as Error).name !== 'AbortError')
      el('saving').textContent = 'Sharing failed. The file is in your downloads.'
  }
}
function applyView(scene: Scene | Gift) {
  for (const id of rangeIds) input(id).value = scene.settings[id] ?? input(id).defaultValue
  input('spin').checked = scene.spin
  adjust()
  mode(lookOf(scene))
  setPlace(validPlace(scene.backdrop, scene.shade))
  if (bathed) {
    // The flower as it was sent or saved, also when that was its original color.
    bath = validDyes(scene.dyes)?.[bathed]
    stage.setDye(bathed, bath)
    tintFace(bath)
    wheel.refresh()
  }
  yaw = scene.rotation[1]
  pitch = scene.rotation[0]
  cloud.rotation.set(pitch, yaw, 0)
  u.time.value = 'time' in scene ? scene.time : 0
  stage.zoom = zoom = scene.zoom
  transition = 1
  u.scatter.value = 0
  tracking = false
  u.touch.value = 0
}
const studioDialog = el('studio') as HTMLDialogElement
// Piece labels name what conversational edits can target. On by default.
let trackersOn = localStorage.getItem('calyx-trackers') === '1'
function showTrackers() {
  el('trackers').hidden = false
  el('trackers').setAttribute('aria-pressed', String(trackersOn))
  if (trackersOn && sceneGroup && layers) setTrackers(el('hud'), sceneGroup.children, layers)
  else clearTrackers(el('hud'))
}
el('trackers').onclick = () => {
  trackersOn = !trackersOn
  localStorage.setItem('calyx-trackers', trackersOn ? '1' : '0')
  showTrackers()
}
el('arrange').onclick = el('rearrange').onclick = () => {
  tour(false)
  settings(false)
  void openStudio(layers, scene('', ''), async (items) => {
    const draft = readNote()
    if (!(await showAssembly(items, () => studioDialog.open))) throw Error()
    fillNote(draft)
    input('hue').value = '0'
    input('glow').value = '69'
    adjust()
  }).catch(() => {
    studioDialog.close()
    status('Could not load bouquet studio.')
  })
}
// Recipe scenes carry named pieces; older bouquets keep their own title.
function sceneTitle(items: Layer[]) {
  if (!items.some((l) => l.id)) return
  const vessel = items.find((l) => l.kind === 'holder' || l.kind === 'vase' || l.part)
  const flower = items.find((l) => l.kind === 'flower' && l.name)
  if (vessel && flower && (vessel.kind === 'holder' || vessel.kind === 'vase'))
    return flower.name + ' ' + (vessel.kind === 'holder' ? 'posy' : 'vase')
  return (vessel ?? flower ?? items.find((l) => l.name))?.name
}
async function showAssembly(items: Layer[], test = () => true, title = sceneTitle(items)) {
  await Promise.all(
    items
      .filter((l) => l.kind === 'card')
      .map((l) => document.fonts.load('48px "' + fonts[l.font!] + '"').catch(() => [])),
  )
  const group = await assembly(items, stage)
  if (!test()) {
    dispose(group, stage.cloud.material)
    return false
  }
  select(arrangementId, emptyGeometry())
  layers = items
  sceneGroup = group
  lastEdited = []
  stage.cloud.add(group)
  el('revise').hidden = false
  showTrackers()
  if (title) el('name').textContent = title[0].toUpperCase() + title.slice(1)
  // Zoom small scenes (often from AI designs) in to fill the view.
  const box = new Box3()
  group.updateMatrixWorld(true)
  // Measure the pieces themselves, not their animated effects.
  group.traverse((o) => {
    const g = (o as Points).geometry
    if (!g || g.getAttribute('motion') || !(o instanceof Points || o instanceof Mesh)) return
    g.computeBoundingBox()
    if (g.boundingBox) box.union(g.boundingBox.clone().applyMatrix4(o.matrixWorld))
  })
  const size = Math.max(box.max.y - box.min.y, (box.max.x - box.min.x) * 0.8)
  if (size > 0.05 && size < 4.5) {
    zoom = clampZoom(6.2 / size)
    const center = box.getCenter(new Vector3())
    group.position.sub(center.setZ(0))
  }
  return true
}
// Fewer points on phones and low-memory devices; the body beneath keeps shape.
const detail = () =>
  navigator.maxTouchPoints > 1 || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4 ? 320000 : 640000
async function showModel(made: Sculpture, test = () => true) {
  const model = await meshParticles(await made.glb.arrayBuffer(), detail(), made)
  if (!test()) {
    model.points.dispose()
    return false
  }
  tour(false)
  select(importedId, model.points)
  cloud.add(...model.body(stage))
  activeMade = { ...made, turn: model.turn }
  el('refine').hidden = el('depth-row').hidden = true
  // Long subjects may arrive side-on, so generated models can be turned too.
  el('stand').hidden = false
  el('name').parentElement!.classList.add('model')
  const title = made.prompt[0].toUpperCase() + made.prompt.slice(1)
  el('name').textContent = title.length > 46 ? title.slice(0, 44).replace(/\s+\S*$/, '') + '…' : title
  for (const id of rangeIds) input(id).value = input(id).defaultValue
  // Low glow keeps surface color and edges readable.
  input('glow').value = '24'
  adjust()
  // Open on a three-quarter view, where depth reads best.
  yaw = 0.55
  pitch = 0.12
  cloud.rotation.set(pitch, yaw, 0)
  return true
}
// Files do not always say which way is up or which side is the front.
let turning = false
async function quarter(axis: Vector3, angle = Math.PI / 2) {
  const made = activeMade
  if (!made || turning) return
  turning = true
  const view = [yaw, pitch, zoom]
  try {
    const turn = new Quaternion().setFromAxisAngle(axis, angle)
    if (made.turn) turn.multiply(new Quaternion().fromArray(made.turn))
    if (await showModel({ ...made, turn: turn.normalize().toArray() }, () => activeMade === made)) {
      ;[yaw, pitch, zoom] = view
      cloud.rotation.set(pitch, yaw, 0)
    }
  } finally {
    turning = false
  }
}
el('tip').onclick = () => quarter(new Vector3(1, 0, 0), -Math.PI / 2)
el('face-front').onclick = () => quarter(new Vector3(0, 1, 0))
async function reopen(scene: Scene) {
  const info = el('library-status')
  info.textContent = 'Opening artwork…'
  try {
    const cutout = scene.photo
      ? await restoreCutout(scene.photo, scene.cut, scene.mask, scene.method, scene.depthMap)
      : undefined
    const model = cutout ? sculpt(cutout) : scene.prompt ? generate(scene.prompt, scene.shape) : undefined
    if (!library.open) {
      model?.dispose()
      return
    }
    tour(false)
    // Legacy specimen 11 was the glowing variant. A photo takes priority
    // over numeric IDs because the collection has changed size over time.
    const legacyGlow = !scene.photo && scene.specimen === 11
    const kept = validKeepsake(scene.keepsake)
    if (kept) {
      writer!.bringGuests(scene.guests)
      if (!(await openKeepsake(kept.kind, kept, !!scene.note))) return
    } else if (scene.made) {
      if (!(await showModel(scene.made, () => library.open))) return
    } else if (scene.layers) {
      if (!(await showAssembly(scene.layers, () => library.open))) return
    } else
      select(
        scene.photo ? importedId : legacyGlow ? 10 : scene.specimen,
        model,
        scene.prompt,
        scene.shape,
      )
    moonlight(index === 10 && (scene.moonlight ?? legacyGlow))
    activePhoto = scene.photo
    activeCutout = cutout
    applyView(scene)
    fillNote(scene.note)
    if (scene.note) displayGift(scene.note, true)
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
        (scene.note ? 'Flower note' : { particles: 'Particles', ascii: 'ASCII', solid: 'Solid' }[lookOf(scene)]) +
        ' · ' +
        new Date(scene.saved).toLocaleDateString()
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
  dialog.removeAttribute('aria-busy')
}
// Everything stays in this browser: the file is read, rebuilt and shown here.
async function loadModel(files: File[]) {
  importing?.abort()
  const job = (importing = new AbortController())
  const message = el('error')
  dialog.scrollTo({ top: 0 })
  message.textContent = 'Opening the 3D model…'
  dialog.setAttribute('aria-busy', 'true')
  let known: (e: unknown) => e is Error = (e): e is Error => false
  try {
    const { convert, ImportError } = await import('./convert')
    known = (e): e is Error => e instanceof ImportError
    const made = await convert(files, job.signal, (text) => (message.textContent = text))
    if (job.signal.aborted || !dialog.open) return
    message.textContent = 'Placing particles…'
    await new Promise((ok) => setTimeout(ok, 30))
    const name = made.name.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim() || '3D model'
    const shown = await showModel(
      { id: crypto.randomUUID(), prompt: name, glb: made.glb, saved: Date.now(), file: made.name },
      () => !job.signal.aborted && dialog.open,
    )
    if (!shown) return
    dialog.close()
    status(made.notes[0] ?? made.triangles.toLocaleString() + ' triangles · Now in particles', made.notes.length ? 9000 : 4200)
  } catch (error) {
    if (job.signal.aborted) return
    message.textContent = known(error) ? error.message : 'That 3D model could not be shown. It may be too large for this device.'
    if (!known(error)) console.warn(error)
  } finally {
    if (importing === job) {
      importing = undefined
      dialog.removeAttribute('aria-busy')
    }
    input('model-file').value = ''
  }
}
const isImage = (f: File) => f.type.startsWith('image/') || /\.(?:png|jpe?g|webp|avif|gif|bmp|heic)$/i.test(f.name)
function take(files: File[]) {
  if (!files.length) return
  // Pictures on their own are photos. Next to a model they are its textures.
  if (files.every(isImage)) void load(files[0])
  else void loadModel(files)
}
// Dropped folders are opened, so a model arrives with its textures.
async function dropped(e: DragEvent): Promise<File[]> {
  const items = [...(e.dataTransfer?.items ?? [])].map((i) => i.webkitGetAsEntry?.()).filter((i) => !!i)
  if (!items.some((i) => i.isDirectory)) return [...(e.dataTransfer?.files ?? [])]
  const out: File[] = []
  const open = async (item: FileSystemEntry): Promise<void> => {
    if (out.length >= 2000) return
    if (item.isFile) {
      out.push(await new Promise<File>((ok, no) => (item as FileSystemFileEntry).file(ok, no)))
      return
    }
    const reader = (item as FileSystemDirectoryEntry).createReader()
    for (;;) {
      const some = await new Promise<FileSystemEntry[]>((ok, no) => reader.readEntries(ok, no))
      if (!some.length) return
      for (const one of some) await open(one)
    }
  }
  for (const item of items) await open(item)
  return out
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
    const neural = input('neural-depth').checked
    if (neural) {
      message.textContent = 'Estimating depth on this device…'
      cutout.depthMap = await estimateDepth(cutout, job.signal).catch(() => undefined)
      if (job.signal.aborted || !dialog.open) return
    }
    const geometry = sculpt(cutout)
    dialog.close()
    tour(false)
    select(importedId, geometry)
    activePhoto = file
    activeCutout = cutout
    if (neural)
      status(
        cutout.depthMap ? 'AI depth · Depth Anything V2' : 'AI depth unavailable · Used silhouette depth',
        4200,
      )
    if (cutout.fallback) status('Subject detection unavailable. Use Edit cutout to refine the image.', 5000)
  } catch {
    if (!job.signal.aborted) message.textContent = 'Could not read that image. Try a PNG, JPEG or WebP file.'
  } finally {
    if (importing === job) importing = undefined
    input('file').value = ''
  }
}
// Images can be pasted (Ctrl/⌘+V) or read with a button. They stay local.
function pastedImage(e: ClipboardEvent) {
  const item = [...(e.clipboardData?.items ?? [])].find(
    (i) => i.kind === 'file' && i.type.startsWith('image/'),
  )
  const file = item?.getAsFile()
  return file ? new File([file], file.name || 'pasted-image.png', { type: file.type }) : undefined
}
async function clipboardImage() {
  try {
    for (const item of await navigator.clipboard.read()) {
      const type = item.types.find((t) => t.startsWith('image/'))
      if (type) return new File([await item.getType(type)], 'pasted-image.' + type.split('/')[1], { type })
    }
  } catch {
    /* Permission denied or unsupported: the keyboard shortcut still works. */
  }
}
dialog.addEventListener('paste', (e) => {
  const file = pastedImage(e)
  if (!file) return
  e.preventDefault()
  load(file)
})
el('paste-import').onclick = async () => {
  const file = await clipboardImage()
  if (file) load(file)
  else el('error').textContent = 'No image on the clipboard. Copy an image, or press Ctrl+V (⌘V on Mac).'
}
input('file').onchange = () => {
  const file = input('file').files?.[0]
  if (file) load(file)
}
input('model-file').onchange = () => take([...(input('model-file').files ?? [])])
// The whole dialog accepts drops, so a near miss never leaves the page.
const drops = [el('drop-model'), el('drop')]
const light = (e?: DragEvent) =>
  drops.forEach((d) => d.classList.toggle('over', !!e && (e.target as Element | null)?.closest('.drop') === d))
dialog.ondragover = (e) => {
  e.preventDefault()
  light(e)
}
dialog.ondragleave = () => light()
dialog.ondrop = (e) => {
  e.preventDefault()
  light()
  dropped(e)
    .then(take)
    .catch(() => (el('error').textContent = 'Those files could not be opened. Use the button to choose them.'))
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
  if (document.querySelector('dialog[open]') || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
  if (e.key.toLowerCase() === 'h' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    cleanView(!clean)
    return
  }
  if (clean && e.key === 'Escape') {
    cleanView(false)
    return
  }
  if (!gift.hidden) {
    if (e.key === 'Escape') el('gift-exit').click()
    return
  }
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
  if (c.ascii.value) stage.setSubject(el('name').textContent!)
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
  if (filming) {
    requestAnimationFrame(frame)
    return
  }
  if (
    studioDialog.open ||
    compose.open ||
    savePanel.open ||
    library.open ||
    el('browser').hasAttribute('open') ||
    el('mixer').hasAttribute('open') ||
    qrDialog.open ||
    dialog.open ||
    el('editor').hasAttribute('open')
  ) {
    stage.render(true)
    requestAnimationFrame(frame)
    return
  }
  const ease = 1 - Math.exp(-dt * 12)
  if (!paused) {
    const step = (dt * Number(input('speed').value)) / 100
    u.time.value += step
    writer!.tick(step)
    if (!touching) {
      elapsed += step
      if (fullRotation) auto += step * 0.38
      else {
        const angle = Math.sin(elapsed * 0.41) * 0.46 * writer!.sway()
        auto += Math.atan2(Math.sin(angle - auto), Math.cos(angle - auto)) * ease * 0.21
      }
    }
  }
  transition = sat(transition + dt * 1.42)
  u.scatter.value = (1 - transition) ** 4 * 0.62
  u.pointer.value.lerp(aim, ease)
  u.touch.value += ((tracking && !dialog.open ? 1 : 0) - u.touch.value) * ease
  stage.zoom += (zoom - stage.zoom) * ease
  const still = paused || touching
  cloud.rotation.x += (pitch + (still ? 0 : lean.x) + 0.068 * Math.sin(elapsed * 0.63) - cloud.rotation.x) * ease
  cloud.rotation.y += (yaw + (still ? 0 : lean.y) + auto - cloud.rotation.y) * ease
  stage.render(paused)
  if (trackersOn && sceneGroup && layers)
    updateTrackers(stage.camera, canvas.clientWidth, canvas.clientHeight)
  requestAnimationFrame(frame)
}
function cleanView(enabled: boolean) {
  clean = enabled
  settings(false)
  document.querySelector('main')!.classList.toggle('clean', clean)
  resize()
}
el('clean').onclick = el('gift-clean').onclick = () => cleanView(true)
let tap: Vector2 | undefined
canvas.addEventListener('pointerdown', (e) => {
  tap = (clean || writer!.current()) && pointers.size === 1 ? new Vector2(e.clientX, e.clientY) : undefined
})
canvas.addEventListener('pointermove', (e) => {
  if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 7) tap = undefined
})
canvas.addEventListener('pointerup', (e) => {
  if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8) {
    if (clean) cleanView(false)
    else writer!.tap((2 * e.clientX) / canvas.clientWidth - 1, 1 - (2 * e.clientY) / canvas.clientHeight)
  }
  tap = undefined
})
const designer = el('designer') as HTMLDialogElement
const description = el('description') as HTMLTextAreaElement
function designName(prompt: string, shape?: number[]) {
  const name = design(prompt, shape).species
  return name[0].toUpperCase() + name.slice(1)
}
function swatches() {
  const tray = el('swatches')
  tray.replaceChildren()
  for (const match of description.value.matchAll(/#[0-9a-f]{6}\b/gi)) {
    const key = document.createElement('input')
    key.type = 'color'
    key.value = match[0]
    const pos = match.index
    const caption = description.value
      .slice(pos + 7)
      .trim()
      .split(' ')[0]
    const label = document.createElement('label')
    label.append(key, ['petals', 'leaves', 'center', 'seed'].includes(caption) ? caption : 'Color')
    key.oninput = () => {
      const s = description.value
      description.value = s.slice(0, pos) + key.value + s.slice(pos + 7)
    }
    tray.append(label)
  }
}
function summarize() {
  swatches()
  const text = description.value.trim()
  const d = design(text)
  el('recipe').textContent = input('ai').checked
    ? 'Add effects like fire, comets, orbiting stars, frost, hearts, galaxies or fireflies.'
    : d.growth
      ? designName(text)
      : text
        ? [
            designName(text),
            d.petals + ' petals per layer',
            d.layers + ' layer' + (d.layers > 1 ? 's' : ''),
            d.cluster ? '3 blooms' : '1 bloom',
          ].join(' · ')
        : 'Built on this device from recognized words. Try an example above.'
  input('generate').disabled = input('make-model').disabled = !text
}
input('ai').onchange = summarize
description.oninput = summarize
el('ideas')
  .querySelectorAll('button')
  .forEach(
    (b) =>
      (b.onclick = () => {
        input('continue').checked = false
        description.value = b.textContent!
        summarize()
      }),
  )
const reference = input('reference'),
  preview = el('preview-plant') as HTMLCanvasElement
const photoHelp = el('plant-help').textContent
const promptBusy = (busy: boolean) => {
  geminiPanel.inert = busy
  input('continue').disabled = busy
  description.disabled =
    input('generate').disabled =
    input('ai').disabled =
    input('online').disabled =
    input('paste-plant').disabled =
    input('choose-plant').disabled =
      busy
  el('ideas').inert = el('suggestions').inert = busy
}
el('choose-plant').onclick = () => reference.click()
reference.onchange = () => {
  const file = reference.files?.[0]
  reference.value = ''
  if (file) void usePlantPhoto(file)
}
designer.addEventListener('paste', (e) => {
  const file = pastedImage(e)
  if (!file) return
  e.preventDefault()
  void usePlantPhoto(file)
})
el('paste-plant').onclick = async () => {
  const file = await clipboardImage()
  if (file) void usePlantPhoto(file)
  else el('plant-help').textContent = 'No image on the clipboard. Copy an image, or press Ctrl+V (⌘V on Mac).'
}
async function usePlantPhoto(file: File) {
  if (request) return
  const controller = (request = new AbortController())
  const notify = (s: string) => (el('plant-help').textContent = s)
  promptBusy(true)
  el('suggestions').replaceChildren()
  preview.hidden = true
  notify('Reading photo…')
  try {
    const { recipes, matched } = await recognize(file, controller.signal, preview, notify)
    if (controller.signal.aborted) return
    preview.hidden = false
    input('continue').checked = false
    description.value = recipes[0]
    for (const text of recipes) {
      const b = document.createElement('button')
      b.textContent = text.split(/ with | and /)[0]
      b.onclick = () => {
        description.value = text
        summarize()
      }
      el('suggestions').append(b)
    }
    notify(
      matched
        ? 'Check the suggested plant and colors. Edit the description or try another match.'
        : 'Vision unavailable. I sampled colors from your photo. Type the plant name below.',
    )
  } catch {
    if (!controller.signal.aborted) notify('Could not read this photo. Try a clear PNG, JPEG or WebP.')
  } finally {
    if (request === controller) {
      request = undefined
      promptBusy(false)
      summarize()
    }
  }
}
el('create').onclick = el('revise').onclick = (event) => {
  preview.hidden = true
  el('suggestions').replaceChildren()
  el('plant-help').textContent = photoHelp
  const conversing = !!layers || !!promptText
  const editing = event.currentTarget === el('revise')
  el('continue-row').hidden = !conversing
  input('continue').checked = conversing && editing
  el('ai-notes').hidden = !lastNotes
  el('ai-notes').textContent = lastNotes ? 'Last design notes: ' + lastNotes : ''
  description.value = ''
  description.placeholder =
    editing && conversing
      ? promptText
        ? 'Change this design: ' + promptText
        : layers?.some((l) => l.part?.shape === 'jellyfish')
          ? 'Try “Make the tentacles longer and pink”'
          : 'Describe a change: “Make only the bow blue and move the card to the front”'
      : 'A red fox sleeping on a mossy log'
  summarize()
  geminiPanel.open = !!privateKey
  maker.refresh()
  designer.showModal()
}
input('continue').onchange = () => {
  if (promptText) {
    if (!input('continue').checked && !description.value) description.value = promptText
    else if (input('continue').checked && description.value === promptText) description.value = ''
    summarize()
  }
}
let request: AbortController | undefined
designer.onclose = () => {
  attached.value = ''
  personal.value = ''
  el('gem-report').textContent = ''
  request?.abort()
  request = undefined
  promptBusy(false)
}
const geminiPanel = el('gemini') as HTMLDetailsElement
const personal = input('gem-key'),
  attached = input('gem-file')
let privateKey = ''
function clearGemini() {
  privateKey = ''
  personal.value = ''
  attached.value = ''
  personal.hidden = false
  el('gem-forget').hidden = true
  el('gem-report').textContent = ''
}
el('gem-forget').onclick = clearGemini
window.addEventListener('pagehide', () => {
  if (privateKey) request?.abort()
  clearGemini()
})
async function jpeg(file: File) {
  const bitmap = await createImageBitmap(file)
  try {
    const pic = document.createElement('canvas')
    const scale = Math.min(1, 896 / Math.max(bitmap.width, bitmap.height))
    pic.width = Math.max(1, Math.round(bitmap.width * scale))
    pic.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = pic.getContext('2d')!
    ctx.fillStyle = '#888'
    ctx.fillRect(0, 0, pic.width, pic.height)
    ctx.drawImage(bitmap, 0, 0, pic.width, pic.height)
    return pic.toDataURL('image/jpeg', 0.9).split(',')[1]
  } finally {
    bitmap.close()
  }
}
async function renderDraft(recipe: Recipe, signal: AbortSignal) {
  const group = await assembly(compileRecipe(recipe), stage)
  const oldZoom = stage.zoom,
    oldScatter = u.scatter.value,
    oldTouch = u.touch.value
  // Render the proposed recipe in isolation. Neither the previous scene
  // (which can include private photos) nor the page UI goes into the review.
  try {
    signal.throwIfAborted()
    stage.scene.remove(cloud)
    stage.scene.add(group)
    stage.zoom = 1
    u.scatter.value = 0
    u.touch.value = 0
    return capture(stage, 640, 640, resize, 9).toDataURL('image/jpeg', 0.9).split(',')[1]
  } finally {
    dispose(group, cloud.material)
    stage.scene.add(cloud)
    stage.zoom = oldZoom
    u.scatter.value = oldScatter
    u.touch.value = oldTouch
    stage.invalidate()
    stage.render()
  }
}
el('gem-start').onclick = async () => {
  if (request) return
  const report = el('gem-report')
  const progress = (message: string) => (report.textContent = message)
  const file = attached.files?.[0]
  const text =
    description.value.trim() || (file ? 'Recreate the subject in this image as a detailed 3D sculpture.' : '')
  if (!text) {
    progress('Enter a description above or attach an image here.')
    return
  }
  const key = privateKey || personal.value.trim()
  if (!key) {
    progress('Enter a key from a free, unbilled AI Studio project.')
    personal.focus()
    return
  }
  privateKey = key
  personal.value = ''
  personal.hidden = true
  el('gem-forget').hidden = false
  const job = (request = new AbortController())
  const editing = input('continue').checked
  const sent = editing && layers ? layersToRecipe(layers) : undefined
  const scene: Recipe | undefined =
    sent ??
    (editing && promptText
      ? {
          v: 1,
          units: 'calyx',
          title: 'Current plant',
          seed: 179,
          nodes: [{ id: 'plant', kind: 'flower', prompt: promptText }],
        }
      : undefined)
  if (editing && layers && !sent) {
    progress('This arrangement has no compatible pieces. Uncheck Continue to start fresh.')
    request = undefined
    return
  }
  promptBusy(true)
  try {
    const result = await directPlan({
      key,
      text,
      scene,
      signal: job.signal,
      progress,
      reference: file ? await jpeg(file) : undefined,
      render: input('gem-review').checked ? (draft) => renderDraft(draft, job.signal) : undefined,
    })
    if (job.signal.aborted || !designer.open) return
    const recipe = result.recipe
    progress('Placing the final pieces…')
    tour(false)
    if (sent && layers && sceneGroup) {
      const next = mergeRecipe(layers, sent, recipe)
      await updateAssembly(sceneGroup, layers, next, stage)
      layers = next
      stage.invalidate()
      showTrackers()
      el('name').textContent = recipe.title
    } else {
      const note = readNote()
      if (
        !(await showAssembly(compileRecipe(recipe), () => designer.open && !job.signal.aborted, recipe.title))
      )
        return
      fillNote(note)
      input('hue').value = '0'
      input('glow').value = '78'
      adjust()
    }
    showNotes('')
    status('Gemini' + (result.review ? ' · ' + result.review : ''), 5500)
    designer.close()
  } catch (error) {
    if (!job.signal.aborted) {
      progress(
        error instanceof TypeError
          ? 'Could not connect to Google. Check your connection.'
          : error instanceof Error
            ? error.message
            : 'Could not generate a design.',
      )
    }
  } finally {
    if (request === job) {
      request = undefined
      promptBusy(false)
    }
  }
}

const maker = setupMaker({
  show: async (made) => {
    if (await showModel(made)) designer.close()
  },
  toast: status,
  dialog: designer,
  text: description,
})
input('make-model').onclick = () => {
  const text = description.value.trim()
  if (text && !request) maker.start(text)
}
const online = input('online')
online.closest('label')!.hidden = el('online-help').hidden = !onlineAvailable()
online.checked = consent()
online.onchange = () => {
  consent({}, online.checked)
  online.closest('label')!.classList.remove('nudge')
}
function seedOf(text: string) {
  let h = 179
  for (const ch of text) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0
  return h % 2147483647
}
// Apply a conversational edit to the current scene, keeping the camera,
// unaffected pieces and their seeds exactly as they are.
async function editScene(text: string) {
  const result = applyEdit(text, layers!, lastEdited)
  if (!result.changed.length) {
    el('recipe').textContent =
      'I could not match “' +
      (result.unmatched[0] ?? text) +
      '” to a piece. Name one, such as the bow, card, vase or tulips.'
    return
  }
  promptBusy(true)
  el('recipe').textContent =
    'Updating ' + result.changed.length + ' piece' + (result.changed.length > 1 ? 's' : '') + '…'
  try {
    await updateAssembly(sceneGroup!, layers!, result.layers, stage)
    stage.invalidate()
    layers = result.layers
    showTrackers()
    lastEdited = result.layers.flatMap((l, i) => (l.id && result.changed.includes(l.id) ? [i] : []))
    const note = result.summary.join(', ')
    status(
      note[0].toUpperCase() +
        note.slice(1) +
        (result.unmatched.length ? ' · Skipped: ' + result.unmatched.join('; ') : ''),
      5200,
    )
    designer.close()
  } catch {
    el('recipe').textContent = 'Could not apply that change. The scene is unchanged.'
  } finally {
    promptBusy(false)
  }
}
// Pieces a model leaves uncolored take the colors named in the request, in
// order, and glowing pieces a light cyan, never an arbitrary default.
function paintMissing(recipe: Recipe, text: string) {
  const named = [...text.toLowerCase().matchAll(/#[0-9a-f]{6}\b|[a-z]+/g)]
    .map((m) => m[0])
    .filter((w) => w.startsWith('#') || Object.hasOwn(palette, w))
    .map((w) => (w.startsWith('#') ? w : '#' + palette[w].toString(16).padStart(6, '0')))
  let k = 0
  for (const n of recipe.nodes) {
    if (n.color || n.part?.tip || n.part?.accent) continue
    n.color = named.length
      ? named[Math.min(k++, named.length - 1)]
      : n.part?.material === 'glow'
        ? '#9fe6ff'
        : '#f2d7e6'
  }
}
let corrected = '',
  lastNotes = ''
function showNotes(notes: string) {
  lastNotes = notes
  if (!notes) return
  // Keep detailed notes in the editor, outside the artwork.
  el('latin').textContent = notes.length > 220 ? notes.slice(0, 217).replace(/\s+\S*$/, '') + '…' : notes
  el('latin').title = notes
  el('latin').hidden = true
}
// A conversation turn: the model receives the current scene and the user's
// words and returns a revised scene. Unchanged pieces are not rebuilt.
async function continueScene(text: string) {
  const sent = layersToRecipe(layers!)
  const controller = (request = new AbortController())
  promptBusy(true)
  el('recipe').textContent = 'Thinking about your change…'
  try {
    const reply = await planOnline(text, controller.signal, {}, sent)
    if (controller.signal.aborted || !designer.open) return
    if (!reply.ok) {
      if (reply.reason === 'refused') {
        el('recipe').textContent = 'The AI declined this request.'
        return
      }
      request = undefined
      promptBusy(false)
      if (looksLikeEdit(text)) return editScene(text)
      el('recipe').textContent = 'The AI is unavailable right now (' + reply.reason + '). Try again shortly.'
      return
    }
    paintMissing(reply.recipe, text)
    const next = mergeRecipe(layers!, sent, reply.recipe)
    el('recipe').textContent = 'Rebuilding the changed pieces…'
    await updateAssembly(sceneGroup!, layers!, next, stage)
    stage.invalidate()
    layers = next
    showTrackers()
    if (reply.recipe.title && reply.recipe.title !== 'Current scene')
      el('name').textContent = reply.recipe.title
    showNotes(reply.notes)
    status('Designed by AI · ' + reply.provider, 4200)
    designer.close()
  } catch {
    el('recipe').textContent = 'Could not apply that change. The scene is unchanged.'
  } finally {
    if (request === controller) request = undefined
    promptBusy(false)
  }
}
async function composeScene(text: string) {
  const local = planScene(text, seedOf(text))
  corrected = local.prompt ?? text
  const fixes = local.corrected.map(([a, b]) => '“' + a + '” as “' + b + '”').join(', ')
  const recipe = local.recipe
  // Flowers, plants and arrangements have purpose-built geometry.
  const here = growsHere(text, local)
  if (here && local.simple) {
    if (text.length <= 200) corrected = text
    return false
  }
  // Anything the device cannot fully build goes to the 3D models. It is never
  // approximated with shapes or swapped for something else.
  if (!here || !recipe) {
    el('recipe').textContent = ''
    maker.start(text)
    return true
  }
  const items = compileRecipe(recipe)
  promptBusy(true)
  el('recipe').textContent = 'Growing ' + items.length + ' pieces…'
  try {
    tour(false)
    const draft = readNote()
    if (!(await showAssembly(items, () => designer.open, recipe.title))) return true
    fillNote(draft)
    input('hue').value = '0'
    input('glow').value = '85'
    adjust()
    status('Built on this device' + (fixes ? ' · Read ' + fixes : ''), 5200)
    designer.close()
  } finally {
    promptBusy(false)
  }
  return true
}
el('generate').onclick = async () => {
  const text = description.value.trim()
  if (!text || request) return
  if (promptText && input('continue').checked) {
    // Supply the previous subject even for elliptical follow-ups like
    // “more ruffled, with a gold center”. Explicit changes take precedence.
    const prior = promptText
    const strange = unfamiliar(text)
    if (strange.length) {
      el('recipe').textContent =
        'This flower can’t take on “' + strange.join('”, “') + '”. Uncheck Continue to make it with the AI 3D models instead.'
      return
    }
    if (online.checked && onlineAvailable()) {
      const controller = (request = new AbortController())
      promptBusy(true)
      el('recipe').textContent = 'Refining the plant…'
      try {
        const current: Recipe = {
          v: 1,
          units: 'calyx',
          title: designName(prior, neuralShape),
          seed: seedOf(prior),
          nodes: [{ id: 'plant', kind: 'flower', prompt: prior }],
        }
        const result = await planOnline(text, controller.signal, {}, current)
        if (controller.signal.aborted || !designer.open) return
        if (result.ok) {
          const nodes = result.recipe.nodes
          const first = nodes[0]
          if (nodes.length === 1 && first.kind === 'flower' && first.prompt && first.prompt !== prior) {
            corrected = first.prompt
          } else if (nodes.length > 1 || first.kind !== 'flower' || (first.count ?? 1) > 1) {
            paintMissing(result.recipe, text)
            const draft = readNote()
            if (await showAssembly(compileRecipe(result.recipe), () => designer.open, result.recipe.title)) {
              fillNote(draft)
              showNotes(result.notes)
              designer.close()
            }
            return
          } else corrected = ''
        } else if (result.reason === 'refused') {
          el('recipe').textContent = 'The AI declined this request.'
          return
        } else corrected = ''
      } finally {
        if (request === controller) {
          request = undefined
          promptBusy(false)
        }
      }
      if (corrected) return growDesign(corrected)
    }
    const revised = (text + ' ' + prior).trim()
    if (revised.length > 200) {
      el('recipe').textContent = 'Shorten the change or uncheck Continue to edit the full description.'
      return
    }
    return growDesign(revised)
  }
  if (layers && sceneGroup && input('continue').checked) {
    if (
      layers.some(
        (l) => isWildlife(l.part?.shape) || l.part?.shape === 'jellyfish' || l.part?.shape === 'membrane',
      )
    ) {
      const local = applyEdit(text, layers, lastEdited)
      if ((local.changed.length && !local.unmatched.length) || !online.checked || !onlineAvailable())
        return editScene(text)
    }
    if (online.checked && onlineAvailable()) return continueScene(text)
    if (looksLikeEdit(text)) return editScene(text)
  }
  if (await composeScene(text)) return
  return growDesign(corrected || text)
}
async function growDesign(text: string) {
  let shape: number[] | undefined
  if (input('ai').checked) {
    const controller = (request = new AbortController())
    promptBusy(true)
    el('recipe').textContent = 'Interpreting your description with MiniLM…'
    try {
      shape = validateShape(await infer(text, controller.signal))
      if (!shape) throw Error()
    } catch {
      if (controller.signal.aborted) return
      status('AI unavailable. Used the local rule-based generator.', 4500)
    } finally {
      if (request === controller) {
        promptBusy(false)
        request = undefined
      }
    }
    if (controller.signal.aborted || !designer.open) return
  }
  const draft = promptText ? readNote() : undefined
  tour(false)
  select(designedId, generate(text, shape), text, shape)
  if (shape) status('AI design · ' + designName(text, shape))
  if (draft) fillNote(draft)
  input('glow').value = design(text, shape).glow ? '115' : '69'
  input('hue').value = '0'
  adjust()
  designer.close()
}

const compose = el('compose') as HTMLDialogElement
const card = el('card') as HTMLCanvasElement
const gift = el('gift')
const noteStatus = el('note-status')
let flower: HTMLCanvasElement | undefined
let currentNote: Note | undefined
let cardFile: File | undefined
function readNote(): Note {
  return {
    prefix: input('prefix').value.trim(),
    to: input('recipient').value.trim(),
    message: input('message').value.trim(),
    from: input('sender').value.trim(),
  }
}
function fillNote(note?: Note) {
  input('prefix').value = note?.prefix ?? 'For'
  input('recipient').value = note?.to ?? ''
  input('message').value = note?.message ?? ''
  input('sender').value = note?.from ?? ''
}
function hasPhoto() {
  return !!activePhoto || !!activeMade || !!layers?.some((l) => l.kind === 'photo') || !!writer?.local()
}
function refreshCard() {
  noteStatus.textContent = ''
  input('manual-copy').hidden = true
  cardFile = undefined
  if (flower) drawCard(card, flower, readNote())
  el('send-link').hidden = !navigator.share || hasPhoto()
}
el('note-fields').oninput = refreshCard
el('send').onclick = () => {
  tour(false)
  transition = 1
  u.scatter.value = u.touch.value = 0
  stage.zoom = zoom
  writer!.settle()
  el('copy-link').hidden = el('note-code').hidden = hasPhoto()
  el('privacy').textContent = hasPhoto()
    ? 'Your photo stays on this device. Save the card as a PNG to send it.'
    : writer!.current()
      ? 'Anyone with the link can read your note and the words you wrote.'
    : layers
      ? 'Anyone with the link can read your note, cards and flower descriptions.'
      : promptText
        ? 'Anyone with the link can read your note and flower description.'
        : 'Anyone with the link can read your note and turn the flower. Save a PNG for a still card.'
  try {
    flower = capture(stage, 1600, 1600, resize, index === 2 ? 10.3 : 9.3)
  } catch {
    status('Unable to render the card. Try reloading Calyx.')
    return
  }
  compose.showModal()
  compose.scrollTop = 0
  refreshCard()
  document.fonts.ready.then(() => {
    if (flower) drawCard(card, flower, readNote())
  })
}
compose.onclose = () => {
  flower = undefined
  cardFile = undefined
  card.width = card.height = 1
}
const qrDialog = el('qr') as HTMLDialogElement
let codeFile: File | undefined
async function showCode(link: string, title: string) {
  const face = el('qr-card') as HTMLCanvasElement
  const note = el('qr-note')
  codeFile = undefined
  face.hidden = true
  input('qr-save').disabled = true
  el('qr-share').hidden = true
  note.textContent = 'Drawing the code…'
  qrDialog.showModal()
  try {
    const size = await drawCode(face, link, title)
    face.hidden = false
    // Every square should stay about half a millimeter wide in print.
    const cm = Math.max(3, Math.ceil((size * 0.5) / 10))
    note.textContent = 'Print it on a card or gift tag, at least ' + cm + ' cm (' + (cm / 2.54).toFixed(1) + ' in) wide. Anyone who scans it can read your words.'
    const blob = await new Promise<Blob | null>((ok) => face.toBlob(ok))
    if (!blob) throw Error()
    codeFile = new File([blob], 'Calyx-QR.png', { type: 'image/png' })
    input('qr-save').disabled = false
    el('qr-share').hidden = !navigator.canShare?.({ files: [codeFile] })
  } catch {
    note.textContent = 'Your words are too long for a QR code. Shorten them, or send the link instead.'
  }
}
el('qr-save').onclick = () => codeFile && download(codeFile, codeFile.name)
el('qr-share').onclick = () => codeFile && void navigator.share({ files: [codeFile] }).catch(() => {})
el('note-code').onclick = () => {
  if (!hasPhoto()) void showCode(noteURL(), previewOf({ keepsake: writer!.current(), layers, specimen: index }).title)
}
function noteURL() {
  return giftLink({ ...view(), note: readNote() }, site())
}
el('copy-link').onclick = async () => {
  if (hasPhoto()) return
  const url = noteURL()
  try {
    await navigator.clipboard.writeText(url)
    noteStatus.textContent = 'Link copied. Paste it into a message to send your flower.'
  } catch {
    const field = input('manual-copy')
    field.hidden = false
    field.value = url
    field.select()
    noteStatus.textContent = 'Copy the selected link to share your flower.'
  }
}
el('send-link').onclick = async () => {
  try {
    if (hasPhoto()) {
      if (cardFile) await navigator.share({ files: [cardFile] })
    } else await navigator.share({ title: 'A flower for you', url: noteURL() })
  } catch (e) {
    if ((e as Error).name !== 'AbortError')
      noteStatus.textContent = 'Sharing unavailable. Save the PNG to send instead.'
  }
}
el('card-png').onclick = () => {
  card.toBlob((blob) => {
    if (!blob || !compose.open) {
      noteStatus.textContent = 'Could not create this card.'
      return
    }
    const file = new File([blob], 'Calyx-flower.png', { type: 'image/png' })
    download(file, file.name)
    if (hasPhoto() && navigator.canShare?.({ files: [file] })) {
      cardFile = file
      el('send-link').hidden = false
    }
    noteStatus.textContent = 'Flower and note saved together as a PNG.'
  })
}
const reader = el('card-reader') as HTMLDialogElement
el('read-cards').onclick = () => {
  const cards = el('read-pages')
  cards.replaceChildren()
  for (const l of layers ?? []) {
    if (l.kind !== 'card') continue
    const page = document.createElement('canvas')
    page.setAttribute('aria-label', l.text || 'Decorated card')
    const body = document.createElement('p')
    body.textContent = l.text ?? ''
    body.dir = 'auto'
    paintCard(page, l)
    cards.append(page, body)
  }
  reader.showModal()
  reader.scrollTop = 0
}
function displayGift(note: Note, saved: boolean) {
  el('read-cards').hidden = !layers?.some((l) => l.kind === 'card')
  currentNote = note
  fillNote(note)
  el('dedication').textContent = greeting(note)
  el('words').textContent = note.message
  el('signature').textContent = note.from ? '— ' + note.from : ''
  el('gift-save').hidden = saved
  el('gift-exit').firstChild!.textContent = saved ? 'Edit & share' : 'Explore Calyx'
  gift.hidden = false
  el('letter').hidden = !(greeting(note) || note.message || note.from)
  el('letter').scrollTop = 0
  resize()
}
el('gift-exit').onclick = () => {
  const edit = el('gift-save').hidden
  gift.hidden = true
  currentNote = undefined
  if (location.hash.startsWith('#gift=')) history.replaceState(null, '', site())
  document.title = 'Calyx'
  resize()
  // A letter that is not open yet keeps its words to itself.
  if (writer!.locked()) return select(0)
  // The visitor may now write on it themselves.
  const kept = writer!.current()
  const draft = readNote()
  if (kept)
    void openKeepsake(kept.kind, kept).then(() => {
      if (!edit) return
      fillNote(draft)
      el('send').click()
    })
  else if (edit) el('send').click()
  else fillNote()
}
async function keepNote(received: boolean) {
  const button = el(received ? 'gift-save' : 'keep-note') as HTMLButtonElement
  button.disabled = true
  const note = received ? currentNote! : readNote()
  try {
    const thumb = thumbnail(stage, resize, index === 2 ? 10.3 : 9.3)
    await saveScene({ ...scene(greeting(note) || 'Flower note', thumb), note })
    if (received) status('Saved to My gallery')
    else noteStatus.textContent = 'Flower and note saved to My gallery on this device.'
  } catch {
    if (received) status('Gallery storage is unavailable or full.')
    else noteStatus.textContent = 'Gallery unavailable. Save the PNG instead.'
  } finally {
    button.disabled = false
  }
}
el('keep-note').onclick = () => keepNote(false)
el('gift-save').onclick = () => keepNote(true)
// Message apps read the address and nothing after the #, so the address names
// the keepsake that is open. The words stay out of it.
function address(path: string) {
  if (location.hash.startsWith('#gift=')) return
  const next = root + (path && path + '/')
  if (location.href.split('#')[0] !== next) history.replaceState(null, '', next)
}
// The address of a keepsake, opened without a message in it.
function openAddress() {
  const here = location.hash ? undefined : kindAt(location.pathname)
  if (!here) return
  const same = previewOf({ keepsake: writer!.draft(here.kind), specimen: 0 }).path === previewOf({ keepsake: here, specimen: 0 }).path
  return openKeepsake(here.kind, same ? undefined : here)
}
// Hides the site until a link's own item is on screen.
const arrival = document.documentElement.classList
let arrivals = 0
async function arrive(open: () => Promise<unknown> | undefined) {
  const mine = ++arrivals
  try {
    await open()
  } finally {
    // Two frames: one to draw the item and one to put it on screen.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (mine !== arrivals || !arrival.contains('arriving')) return
        arrival.remove('arriving')
        arrival.add('arrived')
      }),
    )
  }
}
async function openLink() {
  if (location.hash === '#stardust') {
    const recipe = planScene(el('stardust').textContent!).recipe!
    tour(false)
    gift.hidden = true
    if (await showAssembly(compileRecipe(recipe), () => location.hash === '#stardust', recipe.title)) {
      input('glow').value = '85'
      input('hue').value = '0'
      adjust()
    }
    return
  }
  const link = parseGift(location.hash, order, designedId)
  if (!link) {
    if (!gift.hidden) {
      gift.hidden = true
      currentNote = undefined
      fillNote()
      resize()
    }
    if (location.hash.startsWith('#gift=')) status('This flower link is incomplete.')
    return
  }
  document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((d) => d.close())
  tour(false)
  if (clean) cleanView(false)
  if (link.layers) {
    const hash = location.hash
    status('Arranging your flowers…', 30000)
    try {
      if (!(await showAssembly(link.layers, () => hash === location.hash))) return
      el('status').hidden = true
    } catch {
      status('Could not open this bouquet.')
      return
    }
  } else if (link.keepsake) {
    const hash = location.hash
    if (!(await openKeepsake(link.keepsake.kind, link.keepsake, true)) || hash !== location.hash) return
  } else
    select(
      link.specimen,
      link.prompt ? generate(link.prompt, link.shape) : undefined,
      link.prompt,
      link.shape,
    )
  moonlight(index === 10 && link.moonlight)
  applyView(link)
  displayGift(link.note, false)
}
window.addEventListener('hashchange', () => {
  if (location.hash.startsWith('#gift=')) {
    arrival.remove('arrived')
    arrival.add('arriving')
  }
  void arrive(openLink)
})
new ResizeObserver(() => {
  if (!gift.hidden) resize()
}).observe(gift)
// The first flower grew before its remembered color was read.
if (index === 0) dyeing(bloomOf[0])
void arrive(() => Promise.all([openLink(), openAddress()]))

window.addEventListener('resize', resize)
resize()
requestAnimationFrame(frame)
