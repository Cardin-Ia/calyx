import { CanvasTexture, ClampToEdgeWrapping, LinearFilter, LinearMipmapLinearFilter, NearestFilter, NoColorSpace } from 'three'

// Typed letters for the keepsakes. JetBrains Mono ships with the site, so the
// lettering looks the same on every device.
export const typeface = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace'
// Strokes that follow an outline. They sit in front of the words in the atlas.
export const strokes = '/\\|_-'
export const loadType = () =>
  Promise.all(['500', '700'].map((w) => document.fonts.load(w + ' 20px "JetBrains Mono"'))).then(
    () => {},
    () => {},
  )

// Words become an unbroken ribbon of letters: “Bloom with grace” is woven as
// bloomwithgrace. Scripts the small type cannot draw fall back to a phrase.
export function ribbon(text: string, fallback: string) {
  const clean = (s: string) => s.normalize('NFKD').toLowerCase().replace(/[^!-~]/g, '')
  const words = clean(text)
  return (words.length >= 3 ? words : clean(fallback)).slice(0, 96)
}

// Drawn at the exact cell size in device pixels and never resampled, which is
// what keeps letters this small crisp.
export function wordAtlas(text: string, width: number, height: number) {
  const all = strokes + text
  const canvas = document.createElement('canvas')
  canvas.width = all.length * width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: false })!
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = '700 ' + height * 0.92 + 'px ' + typeface
  const base = Math.round(height * 0.78)
  for (let i = 0; i < all.length; i++) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(i * width, 0, width, height)
    ctx.clip()
    ctx.fillText(all[i], (i + 0.5) * width, base, width * 1.02)
    ctx.restore()
  }
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = ClampToEdgeWrapping
  texture.minFilter = texture.magFilter = NearestFilter
  texture.generateMipmaps = false
  texture.colorSpace = NoColorSpace
  return texture
}

// Letters for points, which appear at any size: one row, with mipmaps.
export const tile = 64
export function letterAtlas(text: string, spelled = false) {
  // Spelled keeps the words in order, so the nth letter is the nth tile.
  const letters = spelled ? text.slice(0, 64) : [...new Set(text)].slice(0, 60).join('')
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = tile * 8
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.font = '700 62px ' + typeface
  for (let i = 0; i < letters.length; i++)
    ctx.fillText(letters[i], ((i % 8) + 0.5) * tile, Math.floor(i / 8) * tile + 48, tile - 8)
  const map = new CanvasTexture(canvas)
  map.flipY = false
  map.colorSpace = NoColorSpace
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.anisotropy = 4
  return { map, letters }
}
