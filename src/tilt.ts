// The scene turns a little as a phone is tilted.
type Asking = { requestPermission?: () => Promise<'granted' | 'denied'> }
const store = 'calyx-tilt'
export function setupTilt(box: HTMLInputElement, status: (text: string) => void) {
  const lean = { x: 0, y: 0 }
  let base: [number, number] | undefined
  const turned = (e: DeviceOrientationEvent) => {
    if (e.beta === null || e.gamma === null) return
    const side = screen.orientation?.angle ?? 0
    const [across, along] = side === 90 ? [e.beta, -e.gamma] : side === 270 ? [-e.beta, e.gamma] : [e.gamma, e.beta]
    // Angles jump when a phone passes upright. Start again from there.
    if (!base || Math.abs(across - base[0]) > 45 || Math.abs(along - base[1]) > 45) base = [across, along]
    // However the phone is held becomes the new middle after a while.
    base = [base[0] + (across - base[0]) * 0.008, base[1] + (along - base[1]) * 0.008]
    const ease = (v: number, most: number) => most * Math.tanh((v * 0.018) / most)
    lean.y = ease(across - base[0], 0.45)
    lean.x = ease(along - base[1], 0.22)
  }
  const listen = (on: boolean) => {
    removeEventListener('deviceorientation', turned)
    base = undefined
    lean.x = lean.y = 0
    if (on) addEventListener('deviceorientation', turned)
  }
  const kind = globalThis.DeviceOrientationEvent as unknown as Asking | undefined
  if (!kind || !navigator.maxTouchPoints || !matchMedia('(pointer: coarse)').matches) return lean
  box.closest('label')!.hidden = false
  const saved = localStorage.getItem(store)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const ask = async () => (await kind.requestPermission!()) === 'granted'
  box.onchange = async () => {
    const on = box.checked
    if (on && kind.requestPermission && !(await ask().catch(() => false))) {
      box.checked = false
      status('Motion access is off for this site. Reload Calyx to be asked again.')
      return
    }
    localStorage.setItem(store, on ? '1' : '0')
    listen(on)
  }
  // It starts on unless motion is unwelcome or it was turned off before.
  if (saved === '0' || (calm && !saved)) return lean
  // Phones that want to be asked first stay silent until then.
  listen(true)
  addEventListener('deviceorientation', () => (box.checked = localStorage.getItem(store) !== '0'), { once: true })
  if (saved === '1' && kind.requestPermission)
    // It was on before, so ask again at the first tap.
    addEventListener('click', () => void ask().catch(() => false), { once: true })
  return lean
}
