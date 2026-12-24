import { pastel, spotOf } from './dye'

// A round picker of pastel colors. The flower stays in view while it is used.
export type Target = { id: string; name: string; image: string }
type Host = {
  // What can be colored now, the one being colored first in the list.
  targets(): Target[]
  color(id: string): string | undefined
  // done is false while a finger is still moving.
  paint(id: string, color: string | undefined, done: boolean): void
}
const el = (id: string) => document.getElementById(id)!

export function setupWheel(host: Host) {
  const panel = el('wheel')
  const disk = el('wheel-disk') as HTMLCanvasElement
  const knob = el('wheel-knob')
  const who = el('wheel-who')
  let target = ''
  let turn = 0,
    strength = 0
  const side = (disk.width = disk.height = 220)
  let drawn = false
  function draw() {
    if (drawn) return
    drawn = true
    const ctx = disk.getContext('2d')!
    const image = ctx.createImageData(side, side)
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const dx = (x + 0.5) / side - 0.5,
          dy = (y + 0.5) / side - 0.5
        const r = Math.hypot(dx, dy) * 2
        if (r > 1.02) continue
        const c = parseInt(pastel((Math.atan2(dy, dx) / (2 * Math.PI) + 1) % 1, r), 16)
        image.data.set([c >> 16, (c >> 8) & 255, c & 255, 255], (y * side + x) * 4)
      }
    ctx.putImageData(image, 0, 0)
  }
  function show() {
    const list = host.targets()
    if (!list.length) return close()
    if (!list.some((t) => t.id === target)) target = list[0].id
    who.hidden = list.length < 2
    who.replaceChildren(
      ...list.map((t) => {
        const b = document.createElement('button')
        const img = document.createElement('img')
        img.src = t.image
        img.alt = ''
        b.append(img)
        b.title = t.name
        b.setAttribute('aria-label', t.name)
        b.setAttribute('aria-pressed', String(t.id === target))
        const own = host.color(t.id)
        if (own) b.style.setProperty('--own', '#' + own)
        b.onclick = () => {
          target = t.id
          show()
        }
        return b
      }),
    )
    const now = list.find((t) => t.id === target)!
    el('wheel-name').textContent = now.name
    const color = host.color(target)
    if (color) [turn, strength] = spotOf(color)
    place(color)
  }
  function place(color?: string) {
    knob.hidden = !color
    const a = turn * 2 * Math.PI
    knob.style.left = 50 + 50 * strength * Math.cos(a) + '%'
    knob.style.top = 50 + 50 * strength * Math.sin(a) + '%'
    knob.style.background = color ? '#' + color : ''
    ;(el('wheel-reset') as HTMLButtonElement).disabled = !color
    disk.setAttribute('aria-valuenow', String(Math.round(turn * 360)))
    disk.setAttribute('aria-valuetext', color ? 'Hue ' + Math.round(turn * 360) + '°, strength ' + Math.round(strength * 100) + '%' : 'Original color')
  }
  function use(done: boolean) {
    const color = pastel(turn, strength)
    host.paint(target, color, done)
    place(color)
    if (done && !who.hidden) who.querySelector<HTMLElement>('[aria-pressed="true"]')?.style.setProperty('--own', '#' + color)
  }
  function at(e: PointerEvent) {
    const r = disk.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5
    strength = Math.min(1, Math.hypot(x, y) * 2)
    if (strength > 0.02) turn = (Math.atan2(y, x) / (2 * Math.PI) + 1) % 1
  }
  let holding = false
  disk.onpointerdown = (e) => {
    holding = true
    disk.setPointerCapture(e.pointerId)
    at(e)
    use(false)
  }
  disk.onpointermove = (e) => {
    if (!holding) return
    at(e)
    use(false)
  }
  disk.onpointerup = disk.onpointercancel = () => {
    if (holding) use(true)
    holding = false
  }
  let typed = 0
  disk.onkeydown = (e) => {
    const step = { ArrowRight: [1 / 36, 0], ArrowLeft: [-1 / 36, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]
    if (!step) return
    e.preventDefault()
    e.stopPropagation()
    if (!host.color(target) && !strength) strength = 0.8
    turn = (turn + step[0] + 1) % 1
    strength = Math.max(0, Math.min(1, strength + step[1]))
    use(false)
    clearTimeout(typed)
    typed = window.setTimeout(() => use(true), 350)
  }
  el('wheel-reset').onclick = () => {
    host.paint(target, undefined, true)
    strength = 0
    show()
  }
  const buttons = [el('tint'), el('tint-flowers')]
  function close() {
    if (panel.hidden) return
    panel.hidden = true
    for (const b of buttons) b.setAttribute('aria-expanded', 'false')
  }
  for (const b of buttons)
    b.onclick = () => {
      if (!panel.hidden) return close()
      draw()
      panel.hidden = false
      for (const x of buttons) x.setAttribute('aria-expanded', 'true')
      show()
    }
  el('wheel-close').onclick = close
  panel.onkeydown = (e) => {
    if (e.key === 'Escape') close()
  }
  return {
    close,
    // Call when another flower is shown.
    refresh() {
      if (!panel.hidden) show()
    },
  }
}
