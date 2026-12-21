import { account, clientId, finishSignIn, signIn, signOut } from './auth'
import { buildMesh, drawPicture, explain, type Picture } from './spaces'
import { listModels, removeModel, saveDraft, saveModel, takeDraft, type Made } from './models'

// Description → reference picture → approval → 3D model. Nothing else is ever
// shown in place of a result: a failure says what happened and what to do.
type Host = {
  show: (made: Made) => Promise<void>
  toast: (text: string, ms?: number) => void
  dialog: HTMLDialogElement
  text: HTMLTextAreaElement
}
const el = (id: string) => document.getElementById(id)!
const button = (id: string) => el(id) as HTMLButtonElement
export function setupMaker(host: Host) {
  const panel = el('maker'),
    bar = el('maker-bar') as HTMLProgressElement,
    image = el('maker-picture') as HTMLImageElement
  let prompt = '',
    picture: Picture | undefined,
    finished: Made | undefined,
    job: AbortController | undefined,
    clock = 0,
    again: (() => void) | undefined
  const say = (text: string) => (el('maker-state').textContent = text)
  function controls(state: 'busy' | 'picture' | 'failed' | 'ready') {
    panel.hidden = false
    panel.setAttribute('aria-busy', String(state === 'busy'))
    bar.hidden = el('maker-time').hidden = state !== 'busy'
    button('maker-cancel').hidden = state !== 'busy'
    button('maker-accept').hidden = button('maker-redraw').hidden = state !== 'picture'
    button('maker-retry').hidden = state !== 'failed'
    button('maker-open').hidden = state !== 'ready'
    // An approved picture survives a failed 3D step, so it can be reused.
    image.hidden = !picture
    panel.scrollIntoView({ block: 'nearest' })
  }
  function display(blob?: Blob) {
    if (image.src.startsWith('blob:')) URL.revokeObjectURL(image.src)
    if (blob) image.src = URL.createObjectURL(blob)
    else image.removeAttribute('src')
  }
  function report(text: string, fraction?: number) {
    say(text)
    if (fraction === undefined || !Number.isFinite(fraction)) bar.removeAttribute('value')
    else bar.value = Math.min(1, Math.max(0, fraction))
  }
  async function work<T>(first: string, task: (signal: AbortSignal) => Promise<T>, retry: () => void) {
    if (job) return
    const mine = (job = new AbortController())
    const began = Date.now()
    const tick = () => {
      const s = Math.round((Date.now() - began) / 1000)
      el('maker-time').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
    }
    tick()
    clock = window.setInterval(tick, 1000)
    report(first)
    controls('busy')
    try {
      return await task(mine.signal)
    } catch (error) {
      const e = explain(error)
      again = retry
      controls('failed')
      say(
        e.message +
          (e.kind === 'quota'
            ? (e.retry ? ' Try again ' + e.retry + '.' : ' It refills 24 hours after you first used it.') +
              (account() ? '' : ' Signing in with a free Hugging Face account gives you more.')
            : e.kind === 'cancelled'
              ? ''
              : e.kind === 'refused'
                ? ' Try different wording.'
                : ' Nothing was built. Try again in a few minutes.'),
      )
      el('maker-account').classList.toggle('nudge', e.kind === 'quota' && !account())
      if (!host.dialog.open && e.kind !== 'cancelled') host.toast('3D model stopped · Open Create for details', 6000)
    } finally {
      window.clearInterval(clock)
      if (job === mine) job = undefined
    }
  }
  const seed = () => Math.floor(Math.random() * 2147483647)
  async function draw(text: string, number = seed()) {
    prompt = text
    picture = undefined
    finished = undefined
    display()
    el('maker-title').textContent = text
    const made = await work(
      'Drawing a reference picture',
      (signal) => drawPicture(text, number, { token: account()?.token, signal, report }),
      () => void draw(text),
    )
    if (!made) return
    picture = made
    display(made.blob)
    controls('picture')
    offer()
  }
  const offer = () =>
    say(
      'Is this what you want? The 3D model will follow this picture.' +
        (account() || !clientId()
          ? ' Building it uses a large part of your free daily GPU time.'
          : ' Building needs a free Hugging Face sign-in. Your picture will be kept.'),
    )
  async function leave() {
    if (picture) await saveDraft({ ...picture, prompt }).catch(() => {})
    await signIn(host.text.value)
  }
  async function build(number = seed()) {
    const from = picture
    if (!from) return
    // Signed-out visitors get too little GPU time to finish, so ask first
    // rather than spend it on a model that cannot complete.
    if (!account() && clientId()) return void leave().catch((e) => say(e.message))
    const began = Date.now()
    const mesh = await work(
      'Starting the 3D model…',
      (signal) => buildMesh(from.blob, number, { token: account()?.token, signal, report }),
      () => void build(),
    )
    if (!mesh) return
    finished = {
      id: crypto.randomUUID(),
      prompt,
      glb: mesh.blob,
      picture: from.blob,
      imageSpace: from.space,
      imageSeed: from.seed,
      meshSpace: mesh.space,
      meshSeed: mesh.seed,
      seconds: Math.round((Date.now() - began) / 1000),
      saved: Date.now(),
    }
    // Store first. A finished model must not be lost to a rendering problem.
    await saveModel(finished).catch(() => host.toast('This browser could not keep a copy of the model.'))
    void recent()
    controls('ready')
    say('Your 3D model is ready.')
    if (host.dialog.open) await reveal(finished)
    else host.toast('Your 3D model is ready · Open Create to view', 9000)
  }
  async function reveal(made: Made) {
    try {
      await host.show(made)
    } catch (error) {
      say(error instanceof Error ? error.message : 'This model could not be displayed.')
    }
  }
  async function recent() {
    const row = el('maker-recent')
    const items = await listModels().catch(() => [] as Made[])
    row.querySelectorAll('img').forEach((i) => URL.revokeObjectURL(i.src))
    row.replaceChildren()
    el('maker-history').hidden = !items.length
    for (const made of items) {
      const open = document.createElement('button')
      open.type = 'button'
      open.title = made.prompt
      const thumb = document.createElement('img')
      thumb.alt = ''
      thumb.src = URL.createObjectURL(made.picture)
      const label = document.createElement('span')
      label.textContent = made.prompt
      open.append(thumb, label)
      open.onclick = () => void reveal(made)
      const remove = document.createElement('button')
      remove.type = 'button'
      remove.className = 'forget'
      remove.textContent = '×'
      remove.setAttribute('aria-label', 'Delete ' + made.prompt)
      remove.onclick = async () => {
        await removeModel(made.id).catch(() => {})
        void recent()
      }
      const cell = document.createElement('div')
      cell.append(open, remove)
      row.append(cell)
    }
  }
  function identity() {
    const a = account()
    el('maker-who').textContent = a
      ? 'Signed in as ' + a.name + '. A free account can build about one 3D model a day.'
      : 'Pictures are free to try. Building in 3D needs a free Hugging Face account, about one model a day.'
    button('maker-sign').textContent = a ? 'Sign out' : 'Sign in with Hugging Face'
    button('maker-sign').hidden = !a && !clientId()
    if (a) el('maker-account').classList.remove('nudge')
  }
  button('maker-cancel').onclick = () => job?.abort()
  button('maker-accept').onclick = () => void build()
  button('maker-redraw').onclick = () => void draw(prompt)
  button('maker-retry').onclick = () => again?.()
  button('maker-open').onclick = () => finished && void reveal(finished)
  button('maker-sign').onclick = () => {
    if (account()) {
      signOut()
      identity()
    } else void leave().catch((e) => say(e.message))
  }
  identity()
  void finishSignIn().then(async (back) => {
    if (!back) return
    identity()
    host.text.value = back.draft
    host.toast(back.error ?? 'Signed in with Hugging Face')
    host.dialog.showModal()
    host.text.dispatchEvent(new Event('input'))
    const kept = await takeDraft().catch(() => undefined)
    if (!kept || picture || job) return
    picture = kept
    prompt = kept.prompt
    el('maker-title').textContent = prompt
    display(kept.blob)
    controls('picture')
    offer()
  })
  return {
    busy: () => !!job,
    refresh: () => {
      identity()
      void recent()
    },
    start: (text: string) => {
      if (!job) void draw(text)
    },
  }
}
