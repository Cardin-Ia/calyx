import { blooms, findBloom, mixed } from './blooms'
import { emptyGeometry } from './assembly'
import { type Act, type Keepsake, type Kind, type Mix, hueOf, keepsakeIds, longest, starters, tidy, validKeepsake } from './keepsake'
import type { Stage } from './light'
import { drawSeal, findSeal, sealGroups } from './seals'
import { previewOf } from './share'
import { occasions, unwritten } from './occasions'
import { setupMixer } from './mixer'
import { loadType } from './words'

const el = (id: string) => document.getElementById(id)!
const label = (id: string, text: string) => (el(id).querySelector('span')!.textContent = text)
export const kindOf = (id: number) => (Object.keys(keepsakeIds) as Kind[]).find((k) => keepsakeIds[k] === id)
export const flowerName = (id: string) => (id === mixed ? 'Mixed flowers' : (findBloom(id)?.name ?? ''))
const mixName = (mix: Mix) => {
  const names = Object.keys(mix).map(flowerName)
  return names.length > 3 ? names.length + ' kinds of flowers' : names.join(', ')
}
export const keepsakeTitle = (k: Keepsake) =>
  k.kind === 'letter' ? 'Letter' : k.flower === mixed ? 'Mixed bouquet' : flowerName(k.flower) + ' bouquet'

type Host = {
  stage: Stage
  // Clear the garden for a keepsake with this number.
  clear(id: number): void
  resize(): void
  status(text: string, ms?: number): void
  paused(): boolean
  play(): void
  link(): string
  // Stand the keepsake somewhere else.
  backdrop(id: string): void
  code(link: string, title: string): void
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
  // A letter with a date stays closed for the person who received it.
  const locked = () => received && now?.kind === 'letter' && !!now.opens && now.opens * 60000 > Date.now()
  const day = (minutes: number) => new Date(minutes * 60000).toLocaleString(undefined, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })
  function remaining(ms: number) {
    const s = Math.ceil(ms / 1000)
    const parts: [number, string][] = [[Math.floor(s / 86400), 'day'], [Math.floor(s / 3600) % 24, 'hour'], [Math.floor(s / 60) % 60, 'minute'], [s % 60, 'second']]
    const from = Math.max(0, parts.findIndex(([n]) => n > 0))
    return parts.slice(from, from + 2).filter(([n]) => n > 0).map(([n, unit]) => n + ' ' + unit + (n === 1 ? '' : 's')).join(' ')
  }
  let waited = false
  setInterval(() => {
    if (waited || locked()) labels()
  }, 1000)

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
    const wait = locked()
    el('gift-play').hidden = !received || wait
    const note = el('gift-wait')
    if (wait) {
      note.querySelector('b')!.textContent = remaining(now.opens! * 60000 - Date.now())
      note.querySelector('span')!.textContent = 'Opens ' + day(now.opens!)
    }
    if (wait !== waited) {
      waited = wait
      note.hidden = !wait
      el('gift-text').textContent = received && !wait ? now.text : ''
      host.resize()
    }
  }
  function count() {
    if (!now) return
    const left = longest[now.kind] - field.value.length
    el('writer-count').textContent = left < longest[now.kind] / 4 ? left + ' left' : now.kind === 'letter' ? 'Your words become the petals' : 'Your words weave the bouquet'
  }
  const chips = el('occasions')
  for (const o of occasions) {
    const b = document.createElement('button')
    b.textContent = o.name
    b.dataset.occasion = o.id
    b.onclick = () => void celebrate(o)
    chips.append(b)
  }
  const mixer = setupMixer((mix) => {
    if (!now) return
    now.flower = mixed
    now.mix = mix
    delete now.wrap
    void regrow(false)
  })
  el('mix-flowers').onclick = () => {
    if (now) mixer(now.mix ?? (now.flower === mixed ? { rose: 3, 'sego-lily': 2, lavender: 3 } : { [now.flower]: 3 }))
  }
  // Opening on a date.
  const dated = el('opens-on') as HTMLInputElement
  const moment = el('opens-at') as HTMLInputElement
  const local = (ms: number) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  function dates() {
    el('opens-row').hidden = now?.kind !== 'letter'
    dated.checked = !!now?.opens
    moment.hidden = !now?.opens
    moment.min = local(Date.now())
    if (now?.opens) moment.value = local(now.opens * 60000)
  }
  dated.onchange = () => {
    if (!now) return
    if (dated.checked) {
      // Tomorrow morning is a fair first guess.
      const next = new Date()
      next.setDate(next.getDate() + 1)
      next.setHours(9, 0, 0, 0)
      now.opens = Math.floor(next.getTime() / 60000)
      host.status('It counts down until then. The words are inside the link, so it is a surprise and not a lock.', 6500)
    } else delete now.opens
    dates()
    keep()
  }
  moment.onchange = () => {
    if (!now) return
    const at = Math.floor(new Date(moment.value).getTime() / 60000)
    if (at * 60000 > Date.now()) now.opens = at
    else host.status('Choose a time that is still to come.', 3200)
    dates()
    keep()
  }
  async function celebrate(o: (typeof occasions)[number]) {
    if (!now) return
    const { kind } = now
    now.flower = o.flower
    if (o.mix) now.mix = { ...o.mix }
    if (o.flower === mixed) delete now.wrap
    if (kind === 'letter') {
      if (o.seal === 'heart') delete now.seal
      else now.seal = o.seal
    }
    // Never write over someone's own words.
    if (unwritten(now.text)) {
      now.text = field.value = o.words[kind]
      count()
    } else host.status('Set for ' + o.name.toLowerCase() + '. Your own words stay as they are.', 3600)
    host.backdrop(o.place)
    await regrow(false)
    if (!host.paused()) act?.replay()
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
    paper.style.setProperty('--match', '#' + hueOf(now?.flower ?? mixed, now?.mix).toString(16).padStart(6, '0'))
    paper.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.paper === 'kraft') === (now?.paper === 'kraft'))))
    if (now) el('latin').textContent = now.flower === mixed && now.mix ? mixName(now.mix) : flowerName(now.flower)
    el('mix-flowers').setAttribute('aria-pressed', String(now?.flower === mixed && !!now.mix))
    chips.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(occasions.some((o) => o.id === b.dataset.occasion && o.words[now?.kind ?? 'letter'] === now?.text))))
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
    act = make(now.flower, now.text, stage, now.seal, now.wrap, now.paper, now.flower === mixed ? now.mix : undefined) as Tag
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
    el('gift-text').textContent = gift && !locked() ? now.text : ''
    waited = false
    el('gift-wait').hidden = true
    count()
    dates()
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
    el('gift-play').hidden = el('gift-replay').hidden = el('gift-wait').hidden = true
    waited = false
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
    if (locked()) return host.status('This letter opens ' + day(now!.opens!) + '.', 3600)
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
  el('writer-code').onclick = () => host.code(host.link(), now?.kind === 'letter' ? 'A letter for you' : 'A bouquet for you')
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
    locked,
    // The same scene for a film: from the start, one step at a time.
    film() {
      const mine = act
      if (!mine || !now) return
      const tag = now.kind === 'wrapped' && !!now.text.trim()
      let length = 0
      // Find the end without drawing anything.
      mine.replay()
      while (!mine.finished() && length < 60) (mine.tick(0.1), (length += 0.1))
      const over = length
      mine.replay()
      return {
        seconds: over + (tag ? 6.4 : 3.5),
        step(t: number, dt: number) {
          // Hold the tag up to the camera once everything is tied.
          if (tag && t > over + 1 && t < over + 4.8) {
            if (!mine.reading()) mine.read(true)
          } else if (mine.reading()) mine.read(false)
          mine.tick(dt)
        },
        sway: () => mine.sway(),
        done() {
          if (mine === act) {
            mine.read(false, true)
            mine.settle()
            labels()
          }
        },
      }
    },
    settle() {
      sealed = false
      act?.read(false, true)
      act?.settle()
      labels()
    },
  }
}
