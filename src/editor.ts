import { alphaMask, edgeMask, subjectMask, threshold, pack, unpack, type Cutout, type Method } from './cutout'

const byId = (id: string) => document.getElementById(id)!
const editor = byId('editor') as HTMLDialogElement
const canvas = byId('preview') as HTMLCanvasElement
const brush = byId('brush') as HTMLInputElement
const undo = byId('undo') as HTMLButtonElement
const apply = byId('apply') as HTMLButtonElement
const message = byId('editor-note')
const methods = editor.querySelectorAll<HTMLButtonElement>('[data-method]')
const tools = editor.querySelectorAll<HTMLButtonElement>('[data-paint]')
const ctx = canvas.getContext('2d')!
let job: AbortController | undefined

// The preview dims removed pixels instead of hiding them so the user can
// still trace and restore a fine edge. Edits commit only when Apply is tapped.
export function editCutout(current: Cutout, commit: (next: Cutout) => void) {
  const { image } = current
  const { data, w, h } = image
  let mask = current.mask.slice(),
    method = current.method
  let paint = 0
  const history: { bits: Uint8Array; method: Method }[] = []
  canvas.width = w
  canvas.height = h
  const pixels = ctx.createImageData(w, h)
  let pending = 0
  function draw() {
    pending = 0
    let kept = 0
    for (let i = 0; i < mask.length; i++) {
      const k = i * 4
      kept += mask[i]
      pixels.data[k] = data[k]
      pixels.data[k + 1] = data[k + 1]
      pixels.data[k + 2] = data[k + 2]
      pixels.data[k + 3] = mask[i] ? data[k + 3] : data[k + 3] * 0.12
    }
    ctx.putImageData(pixels, 0, 0)
    apply.disabled = !kept || !!job
    undo.disabled = !history.length || !!job
    for (const b of methods) {
      b.setAttribute('aria-pressed', String(method === b.dataset.method))
      b.disabled = !!job
    }
    if (!job)
      message.textContent = kept
        ? 'Dimmed areas will be removed. Paint to refine the edges.'
        : 'The cutout is empty. Restore part of your subject or choose Original.'
  }
  function remember() {
    history.push({ bits: pack(mask), method })
    if (history.length > 24) history.shift()
  }
  undo.onclick = () => {
    const last = history.pop()
    if (!last) return
    mask = unpack(last.bits, w * h)
    method = last.method
    draw()
  }
  for (const button of methods)
    button.onclick = async () => {
      const next = button.dataset.method as Method
      let nextMask: Uint8Array<ArrayBuffer>
      if (next === 'Subject') {
        const task = (job = new AbortController())
        draw()
        message.textContent = 'Finding the subject on this device…'
        try {
          current.subject ??= await subjectMask(image, task.signal)
          nextMask = threshold(image, current.subject)
        } catch {
          if (task.signal.aborted) return
          job = undefined
          draw()
          message.textContent = 'Subject detection unavailable. Try Edges or use the brush.'
          return
        }
        if (task.signal.aborted) return
        job = undefined
      } else if (next === 'Edges') {
        nextMask = threshold(image, edgeMask(image).mask)
      } else {
        nextMask = threshold(image, alphaMask(image), 49)
      }
      remember()
      method = next
      mask = nextMask
      draw()
    }
  function setPaint(value: number) {
    paint = value
    for (const b of tools) b.setAttribute('aria-pressed', String(Number(b.dataset.paint) === value))
  }
  for (const b of tools) b.onclick = () => setPaint(Number(b.dataset.paint))
  setPaint(0)
  let prev: { x: number; y: number; id: number } | undefined
  function stroke(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    const x = ((e.clientX - rect.left) * w) / rect.width
    const y = ((e.clientY - rect.top) * h) / rect.height
    const r = (Number(brush.value) * w) / rect.width / 2
    const dx = x - (prev?.x ?? x),
      dy = y - (prev?.y ?? y)
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (0.45 * r)))
    for (let j = 0; j < steps; j++) {
      const cx = x - (j * dx) / steps,
        cy = y - (j * dy) / steps
      for (let row = Math.max(0, Math.floor(cy - r)); row <= Math.min(h - 1, cy + r); row++) {
        const span = Math.sqrt(Math.max(0, r * r - (row - cy) ** 2))
        for (let col = Math.max(0, Math.ceil(cx - span)); col <= Math.min(w - 1, cx + span); col++) {
          const i = row * w + col
          if (data[i * 4 + 3] > 48) mask[i] = paint
        }
      }
    }
    prev = { x, y, id: e.pointerId }
    if (!pending) pending = requestAnimationFrame(draw)
  }
  canvas.onpointerdown = (e) => {
    if (job || prev) return
    canvas.setPointerCapture(e.pointerId)
    remember()
    stroke(e)
  }
  canvas.onpointermove = (e) => {
    if (prev?.id === e.pointerId) stroke(e)
  }
  canvas.onlostpointercapture = (e) => {
    if (prev?.id === e.pointerId) prev = undefined
  }
  apply.onclick = () => {
    if (job || !mask.includes(1)) return
    commit({ depthMap: current.depthMap, image, method, mask, subject: current.subject })
    editor.close()
  }
  editor.onclose = () => {
    job?.abort()
    job = undefined
    cancelAnimationFrame(pending)
    history.length = 0
    canvas.onpointerdown = canvas.onpointermove = canvas.onlostpointercapture = null
    apply.onclick = undo.onclick = null
    for (const b of [...methods, ...tools]) b.onclick = null
    editor.onclose = null
  }
  draw()
  editor.showModal()
}
