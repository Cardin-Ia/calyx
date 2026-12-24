import { blooms, findBloom, mixed } from './blooms'
import { emptyGeometry } from './assembly'
import { type Act, type Keepsake, type Kind, keepsakeIds, longest, starters, tidy, validKeepsake } from './keepsake'
import type { Stage } from './light'
import { drawSeal, findSeal, sealGroups } from './seals'
import { previewOf } from './share'
import { loadType } from './words'

const el = (id: string) => document.getElementById(id)!
const label = (id: string, text: string) => (el(id).querySelector('span')!.textContent = text)
export const kindOf = (id: number) => (Object.keys(keepsakeIds) as Kind[]).find((k) => keepsakeIds[k] === id)
export const flowerName = (id: string) => (id === mixed ? 'Mixed flowers' : (findBloom(id)?.name ?? ''))
export const keepsakeTitle = (k: Keepsake) =>
  k.kind === 'letter' ? 'Love letter' : k.flower === mixed ? 'Mixed bouquet' : flowerName(k.flower) + ' bouquet'

type Host = {
  stage: Stage
  // Clear the garden for a keepsake with this number.
  clear(id: number): void
  resize(): void
  status(text: string, ms?: number): void
  paused(): boolean
  play(): void
  link(): string
  // The address follows what is open, so a copied one shows the right picture.
  address(path: string): void
}
type Tag = Act & { hit?(x: number, y: number): boolean; bloom?(): void; present?(): void }

// Words written on a keepsake survive a reload of this tab, nothing more.
const store = 'calyx-keepsakes'
function drafts(): Record<Kind, Keepsake> {
  try {
    const saved = JSON.parse(sessionStorage.getItem(store) ?? '{}')
    const read = (kind: Kind) => {
      const k = validKeepsake(saved[kind])
      return k?.kind === kind ? k : { ...starters[kind] }
    }
    return { wrapped: read('wrapped'), letter: read('letter') }
  } catch {
    return { wrapped: { ...starters.wrapped }, letter: { ...starters.letter } }
  }
}

export function setupWriter(host: Host) {
  const { stage } = host
  const panel = el('writer')
  const field = el('writer-text') as HTMLTextAreaElement
  const mine = drafts()
  let now: Keepsake | undefined
  let act: Tag | undefined
  // A letter someone received stays sealed until they open it.
  let sealed = false
  let received = false
  let job = 0
  const wide = () => innerWidth >= 1180 && innerHeight > 600
  let shown: boolean | undefined

  function keep() {
    if (!now || received) return
    mine[now.kind] = { ...now }
    try {
      sessionStorage.setItem(store, JSON.stringify(mine))
    } catch {
      /* Private windows may refuse storage. The words stay in memory. */
    }
  }
  // The flowers are always in reach: above the collection, or inside the sheet
  // that covers it on a phone.
  const picker = el('flower-pick')
  const phone = matchMedia('(max-width: 760px) and (orientation: portrait)')
  function place() {
    picker.hidden = !now || received
    const inside = phone.matches && !panel.hidden
    if (inside === (picker.parentElement === panel)) return
    if (inside) panel.querySelector('.writer-line')!.after(picker)
    else document.querySelector('footer nav')!.before(picker)
    mark(false)
  }
  phone.addEventListener('change', () => {
    place()
    host.resize()
  })
  function toggle(open: boolean) {
    panel.hidden = !open || !now || received
    place()
    el('write').setAttribute('aria-expanded', String(!panel.hidden))
    host.resize()
  }
  function labels() {
    if (!now) return
    const letter = now.kind === 'letter'
    const reading = act?.reading()
    const text = letter ? (reading ? 'Let it bloom' : 'Read letter') : reading ? 'Put tag back' : 'Read tag'
    label('writer-read', text)
    label('gift-play', sealed ? 'Open letter' : text)
    el('gift-replay').hidden = !received || sealed
    el('gift-play').hidden = !received
  }
  function count() {
    if (!now) return
    const left = longest[now.kind] - field.value.length
    el('writer-count').textContent = left < longest[now.kind] / 4 ? left + ' left' : now.kind === 'letter' ? 'Your words become the petals' : 'Your words weave the bouquet'
  }
  const flowers = el('writer-flowers')
  for (const id of [...blooms.map((b) => b.id), mixed]) {
    const b = document.createElement('button')
    b.dataset.flower = id
    b.title = flowerName(id)
    const img = document.createElement('img')
    img.src = id === mixed ? './6.webp' : './blooms/' + id + '.webp'
    img.alt = ''
    img.loading = 'lazy'
    b.append(img, id === mixed ? 'Bouquet' : flowerName(id))
    b.onclick = () => choose(id)
    flowers.append(b)
  }
  const wax = el('seals')
  for (const s of Object.values(sealGroups).flat().map((id) => findSeal(id)!)) {
    const b = document.createElement('button')
    const face = document.createElement('canvas')
    b.dataset.seal = s.id
    b.title = s.name
    b.setAttribute('aria-label', s.name + ' seal')
    drawSeal(face, s)
    b.append(face)
    b.onclick = () => stamp(s.id)
    wax.append(b)
  }
  // One stem, or a wrapped bouquet of the same flower.
  const form = el('letter-form')
  for (const b of form.querySelectorAll('button')) b.onclick = () => void shape(b.dataset.form === 'wrapped')
  const paper = el('paper-form')
  for (const b of paper.querySelectorAll('button')) b.onclick = () => void rewrap(b.dataset.paper === 'kraft')
  function address() {
    host.address(now && !received ? previewOf({ keepsake: now, specimen: 0 }).path : '')
  }
  function mark(smoothly = true) {
    flowers.querySelectorAll('button').forEach((b) => {
      const on = b.dataset.flower === now?.flower
      b.setAttribute('aria-pressed', String(on))
      if (on && !picker.hidden) {
        const left = b.offsetLeft - (flowers.clientWidth - b.clientWidth) / 2
        flowers.scrollTo({ left, behavior: smoothly && !host.paused() ? 'smooth' : 'instant' })
      }
    })
    wax.hidden = now?.kind !== 'letter'
    el('flower-pick-label').textContent = wax.hidden ? 'Change the flower' : 'Flower'
    wax.querySelectorAll('button').forEach((b) => {
      const on = b.dataset.seal === (now?.seal ?? 'heart')
      b.setAttribute('aria-pressed', String(on))
      if (on && !wax.hidden) wax.scrollTo({ left: b.offsetLeft - (wax.clientWidth - b.clientWidth) / 2, behavior: smoothly && !host.paused() ? 'smooth' : 'instant' })
    })
    form.hidden = wax.hidden || now?.flower === mixed
    form.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.form === 'wrapped') === !!now?.wrap)))
    paper.hidden = !now || (now.kind === 'letter' && !now.wrap && now.flower !== mixed)
    paper.style.setProperty('--match', '#' + (findBloom(now?.flower ?? '')?.hue ?? 0x9a7cf0).toString(16).padStart(6, '0'))
    paper.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.paper === 'kraft') === (now?.paper === 'kraft'))))
    if (now) el('latin').textContent = flowerName(now.flower)
  }
  async function build(k: Keepsake) {
    const mineNow = ++job
    const [make] = await Promise.all([
      k.kind === 'wrapped' ? import('./wrapped').then((m) => m.wrappedBouquet) : import('./loveletter').then((m) => m.loveLetter),
      import('./type-face.css'),
    ])
    await loadType()
    // Another flower or scene may have been chosen while the type loaded.
    if (mineNow !== job || now?.kind !== k.kind) return false
    stage.replace(emptyGeometry())
    act = make(now.flower, now.text, stage, now.seal, now.wrap, now.paper) as Tag
    stage.cloud.add(act.group)
    host.resize()
    return true
  }
  async function open(k: Keepsake | undefined, kind: Kind, gift = false) {
    const next = k ?? mine[kind]
    host.clear(keepsakeIds[kind])
    now = { ...next }
    received = gift
    sealed = gift && kind === 'letter'
    const letter = kind === 'letter'
    field.maxLength = longest[kind]
    field.value = now.text
    field.placeholder = letter ? 'Write whatever you like' : 'A few words for the tag'
    field.rows = letter ? 5 : 3
    field.setAttribute('aria-label', letter ? 'Letter' : 'Tag message')
    el('writer-title').textContent = letter ? 'Your letter' : 'Your tag'
    label('write', letter ? 'Write the letter' : 'Write on the tag')
    el('write').hidden = false
    el('gift-text').textContent = gift ? now.text : ''
    count()
    address()
    toggle(shown ?? wide())
    mark(false)
    labels()
    try {
      if (!(await build(now))) return false
    } catch (error) {
      console.warn(error)
      if (now) host.status('Could not open this. Check your connection and reload Calyx.', 6000)
      return false
    }
    if (host.paused() && !sealed) act!.settle()
    labels()
    return true
  }
  function close() {
    job++
    act = undefined
    if (!now) return
    now = undefined
    sealed = received = false
    address()
    panel.hidden = true
    place()
    el('write').hidden = true
    el('gift-text').textContent = ''
    el('gift-play').hidden = el('gift-replay').hidden = true
    stage.dress(0)
  }
  async function choose(flower: string) {
    if (!now) return
    const again = flower === now.flower
    now.flower = flower
    if (flower === mixed) delete now.wrap
    await regrow(again)
  }
  async function shape(wrapped: boolean) {
    if (now?.kind !== 'letter' || now.flower === mixed) return
    const again = wrapped === !!now.wrap
    if (wrapped) now.wrap = true
    else delete now.wrap
    await regrow(again)
  }
  async function rewrap(kraft: boolean) {
    if (!now) return
    const again = kraft === (now.paper === 'kraft')
    if (kraft) now.paper = 'kraft'
    else delete now.paper
    await regrow(again)
  }
  async function regrow(again: boolean) {
    if (!now) return
    mark()
    keep()
    address()
    if (!again && !(await build(now).catch(() => false))) return
    if (!act) return
    if (host.paused()) act.settle()
    // A letter turns straight into the new flower. A bouquet is tied afresh.
    else if (act.bloom) act.bloom()
    else act.replay()
    labels()
    stage.invalidate()
  }
  // A new seal is shown on the closed letter, which then opens again.
  async function stamp(id: string) {
    if (now?.kind !== 'letter' || !findSeal(id)) return
    if (id === 'heart') delete now.seal
    else now.seal = id
    mark()
    keep()
    address()
    if (!(await build(now).catch(() => false)) || !act) return
    act.present?.()
    labels()
    stage.invalidate()
  }
  function read(on: boolean) {
    if (!act) return
    act.read(on, host.paused())
    labels()
    stage.invalidate()
  }
  function replay() {
    if (!act) return
    if (host.paused()) host.play()
    act.replay()
    labels()
  }
  // Break the seal. Without motion, the open page is shown at once.
  function unseal() {
    if (!sealed) return
    sealed = false
    if (host.paused()) read(true)
    labels()
  }
  let waiting = 0
  field.oninput = () => {
    if (!now) return
    now.text = tidy(field.value, longest[now.kind])
    count()
    cancelAnimationFrame(waiting)
    waiting = requestAnimationFrame(() => {
      if (!now || !act) return
      act.write(now.text)
      if (!act.reading()) read(true)
      stage.invalidate()
      keep()
    })
  }
  field.onfocus = () => {
    panel.classList.add('typing')
    read(true)
    host.resize()
  }
  field.onblur = () => {
    panel.classList.remove('typing')
    if (act?.reading()) read(false)
    host.resize()
  }
  field.onkeydown = (e) => {
    if (e.key === 'Escape') field.blur()
  }
  el('writer-done').onclick = () => field.blur()
  el('write').onclick = () => toggle((shown = !!panel.hidden))
  el('writer-close').onclick = () => toggle((shown = false))
  el('writer-replay').onclick = el('gift-replay').onclick = replay
  el('writer-read').onclick = () => read(!act?.reading())
  el('gift-play').onclick = () => (sealed ? unseal() : read(!act?.reading()))
  el('writer-link').onclick = async () => {
    const url = host.link()
    if (navigator.maxTouchPoints && navigator.share) {
      try {
        await navigator.share({ title: previewOf({ keepsake: now, specimen: 0 }).title, url })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      host.status('Link copied. Anyone with it can read your words.', 4200)
    } catch {
      prompt('Copy this link', url)
    }
  }
  // Keep the sheet above an on-screen keyboard.
  const view = window.visualViewport
  view?.addEventListener('resize', () => {
    const covered = Math.max(0, innerHeight - view.height * view.scale)
    panel.style.setProperty('--keyboard', (covered > 90 && document.activeElement === field ? covered : 0) + 'px')
    if (now) host.resize()
  })
  return {
    open,
    close,
    current: () => (now ? { ...now } : undefined),
    // The panel's place on screen while it is open.
    box: () => (now && !panel.hidden ? panel.getBoundingClientRect() : undefined),
    tick(seconds: number) {
      if (act && !(sealed && act.time() > 0.75)) act.tick(seconds)
    },
    sway: () => act?.sway() ?? 1,
    // A tap opens a sealed letter, or lifts and lowers the tag.
    tap(x: number, y: number) {
      if (sealed) unseal()
      else if (act?.reading()) read(false)
      else if (act?.hit?.(x, y)) read(true)
    },
    draft: (kind: Kind) => mine[kind],
    settle() {
      sealed = false
      act?.read(false, true)
      act?.settle()
      labels()
    },
  }
}
