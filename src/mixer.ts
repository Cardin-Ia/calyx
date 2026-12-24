import { blooms } from './blooms'
import type { Bloom } from './blooms'
import { mostFlowers, validMix, type Mix } from './keepsake'

// Choose how many of each flower go into the bouquet.
type Kind = Pick<Bloom, 'id' | 'name'> & { image: string }
export function setupMixer(use: (mix: Mix) => void) {
  const dialog = document.getElementById('mixer') as HTMLDialogElement
  const list = document.getElementById('mixer-list')!
  const total = document.getElementById('mixer-total')!
  const done = document.getElementById('mixer-use') as HTMLButtonElement
  const count: Mix = {}
  const sum = () => Object.values(count).reduce((a, b) => a + b, 0)
  const row = (bloom: Kind) => {
    const line = document.createElement('div')
    const img = document.createElement('img')
    img.src = bloom.image
    img.alt = ''
    img.loading = 'lazy'
    const name = document.createElement('span')
    name.textContent = bloom.name
    const less = document.createElement('button')
    const more = document.createElement('button')
    const n = document.createElement('output')
    less.textContent = '−'
    more.textContent = '+'
    less.setAttribute('aria-label', 'Fewer: ' + bloom.name)
    more.setAttribute('aria-label', 'More: ' + bloom.name)
    const step = (by: number) => {
      count[bloom.id] = Math.max(0, (count[bloom.id] ?? 0) + by)
      draw()
    }
    less.onclick = () => step(-1)
    more.onclick = () => step(1)
    line.append(img, name, less, n, more)
    line.title = bloom.name
    return { id: bloom.id, line, less, more, n }
  }
  const known = blooms.map((b) => row({ id: b.id, name: b.name, image: './blooms/' + b.id + '.webp' }))
  let rows = known
  function draw() {
    const all = sum()
    for (const r of rows) {
      const n = count[r.id] ?? 0
      r.n.textContent = String(n)
      r.less.disabled = !n
      r.more.disabled = all >= mostFlowers
      r.line.classList.toggle('some', n > 0)
    }
    total.textContent = all + (all === 1 ? ' flower' : ' flowers') + (all >= mostFlowers ? ' · That is a full bouquet' : '')
    done.disabled = !all
  }
  function set(mix: Mix) {
    for (const id of Object.keys(count)) delete count[id]
    Object.assign(count, mix)
    draw()
  }
  document.getElementById('mixer-surprise')!.onclick = () => {
    const pool = [...blooms].sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 3))
    set(Object.fromEntries(pool.map((b) => [b.id, 2 + Math.floor(Math.random() * 4)])))
  }
  document.getElementById('mixer-clear')!.onclick = () => set({})
  done.onclick = () => {
    const mix = validMix(count)
    dialog.close()
    if (mix) use(mix)
  }
  // Flowers from the gallery stand above the ones Calyx grows.
  return (mix: Mix, saved: Kind[] = []) => {
    rows = [...saved.map(row), ...known]
    list.replaceChildren(...rows.map((r) => r.line))
    set(mix)
    dialog.showModal()
    dialog.scrollTop = 0
  }
}
