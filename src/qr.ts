import { shortLink } from './note'

// A small card with a code that opens the gift. The code is made on this device.
export async function drawCode(canvas: HTMLCanvasElement, link: string, title: string) {
  const { default: qrcode } = await import('qrcode-generator')
  await document.fonts.load('500 60px "Cormorant Garamond"').catch(() => [])
  const text = shortLink(link)
  const make = (level: 'M' | 'L') => {
    const q = qrcode(0, level)
    q.addData(text)
    q.make()
    return q
  }
  // Stronger correction while there is room. Throws when the link is too long.
  let code = make('L')
  if (code.getModuleCount() < 90) code = make('M')
  const n = code.getModuleCount()
  const cell = Math.max(6, Math.floor(960 / n))
  const side = cell * n
  const edge = Math.max(110, cell * 4)
  const width = side + edge * 2
  const ctx = canvas.getContext('2d')!
  canvas.width = width
  canvas.height = side + edge + 330
  ctx.fillStyle = '#fffafb'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#2a0f1d'
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (code.isDark(r, k)) ctx.fillRect(edge + k * cell, edge + r * cell, cell, cell)
  ctx.textAlign = 'center'
  ctx.font = '500 74px "Cormorant Garamond", serif'
  ctx.fillText(title, width / 2, edge + side + 130, width - 80)
  ctx.fillStyle = '#9a4767'
  ctx.font = '500 42px "Cormorant Garamond", serif'
  ctx.fillText('Scan with a phone camera  ·  Calyx', width / 2, edge + side + 205, width - 80)
  return n
}
