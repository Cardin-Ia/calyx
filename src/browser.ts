import { shades, shadesOf, type Shade } from './facts'

// Every flower at a glance, sorted by color.
export function setupBrowser(host: { order: number[]; name(id: number): string; latin(id: number): string; show(id: number): void; current(): number }) {
  const dialog = document.getElementById('browser') as HTMLDialogElement
  const row = document.getElementById('browser-colors')!
  const grid = document.getElementById('browser-grid')!
  const cards = host.order.map((id) => {
    const b = document.createElement('button')
    const img = document.createElement('img')
    img.src = './' + id + '.webp'
    img.alt = ''
    img.loading = 'lazy'
    const name = document.createElement('strong')
    name.textContent = host.name(id)
    const latin = document.createElement('small')
    latin.textContent = host.latin(id)
    b.append(img, name, latin)
    b.onclick = () => {
      dialog.close()
      if (host.current() !== id) host.show(id)
    }
    grid.append(b)
    return { b, id }
  })
  const chips = (['all', ...Object.keys(shades)] as (Shade | 'all')[]).map((shade) => {
    const b = document.createElement('button')
    if (shade !== 'all') {
      const dot = document.createElement('i')
      dot.style.background = shades[shade]
      b.append(dot)
    }
    b.append(shade[0].toUpperCase() + shade.slice(1))
    b.onclick = () => pick(shade)
    row.append(b)
    return { b, shade }
  })
  function pick(shade: Shade | 'all') {
    for (const c of chips) c.b.setAttribute('aria-pressed', String(c.shade === shade))
    for (const c of cards) c.b.hidden = shade !== 'all' && !shadesOf[c.id].includes(shade)
  }
  return () => {
    pick('all')
    for (const c of cards) c.b.setAttribute('aria-pressed', String(c.id === host.current()))
    dialog.showModal()
    dialog.scrollTop = 0
  }
}
