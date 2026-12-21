import { CanvasTexture, ClampToEdgeWrapping, LinearFilter } from 'three'

// The normal atlas uses typographic outlines. The separate 3x5 pixel grid
// is reserved for the smallest density setting.
export const characters = " .:,-'~!+=*^;/|()[]{}<>?xzvuoae07315ASXZHMRWK%#&@$"
export function atlas(text: string) {
  const tile = 36
  const canvas = document.createElement('canvas')
  canvas.width = text.length * tile
  canvas.height = 54
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 48px monospace'
  ctx.textAlign = 'center'
  for (let i = 0; i < text.length; i++) ctx.fillText(text[i], tile * (i + 0.5), 42, tile - 4)
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = ClampToEdgeWrapping
  texture.minFilter = texture.magFilter = LinearFilter
  texture.generateMipmaps = false
  return texture
}
