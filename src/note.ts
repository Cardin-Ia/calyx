import { type Layer, arrangementId, encodeLayers, decodeLayers } from './arrangement.ts'
import { validateShape } from './design.ts'
import { type Keepsake, keepsakeIds, mixText, validKeepsake } from './keepsake.ts'
import { validPlace } from './backdrops.ts'
import { type Dyes, dyeText, validDyes } from './dye.ts'
import { ownsText, parseOwns } from './own.ts'
import { previewOf } from './share.ts'
export type Note = { prefix?: string; to: string; message: string; from: string }
export type Gift = {
  note: Note
  layers?: Layer[]
  keepsake?: Keepsake
  // Colors chosen for a garden flower.
  dyes?: Dyes
  shape?: number[]
  prompt?: string
  specimen: number
  ascii: boolean
  look?: 'solid'
  backdrop?: string
  shade?: string
  moonlight: boolean
  spin: boolean
  settings: Record<string, string>
  rotation: [number, number]
  zoom: number
}

// Only explicitly selected display settings go into a link. Never include
// upload data, thumbnails, gallery IDs or text from an inactive ASCII field.
export function giftLink(gift: Gift, base: string) {
  const url = new URL(previewOf(gift).path + '/', new URL('./', base.split(/[?#]/)[0]))
  const { to, message, from } = gift.note
  const params = new URLSearchParams({ to, message, from, flower: String(gift.specimen) })
  for (const key of ['ascii', 'spin', 'moonlight'] as const) if (gift[key]) params.set(key, '1')
  for (const key of ['hue', 'glow', 'speed', ...(gift.ascii ? ['glyph', 'letters'] : [])])
    params.set(key, gift.settings[key])
  for (const key of ['density', 'grain', 'drift', 'force'])
    if (gift.settings[key] !== undefined) params.set(key, gift.settings[key])
  if (gift.look === 'solid') params.set('look', 'solid')
  if (gift.backdrop) params.set('place', gift.backdrop)
  if (gift.shade) params.set('shade', gift.shade)
  if (gift.note.prefix !== undefined) params.set('prefix', gift.note.prefix)
  const dyes = gift.keepsake ? gift.keepsake.dyes : gift.dyes
  if (dyes) params.set('dye', dyeText(dyes))
  if (gift.layers) params.set('bouquet', encodeLayers(gift.layers))
  if (gift.keepsake) {
    params.set('flower', String(keepsakeIds[gift.keepsake.kind]))
    params.set('bloom', gift.keepsake.flower)
    params.set('words', gift.keepsake.text)
    if (gift.keepsake.seal) params.set('seal', gift.keepsake.seal)
    if (gift.keepsake.wrap) params.set('wrap', '1')
    if (gift.keepsake.paper) params.set('paper', gift.keepsake.paper)
    if (gift.keepsake.mix) params.set('mix', mixText(gift.keepsake.mix))
    if (gift.keepsake.own) params.set('own', ownsText(gift.keepsake.own))
    if (gift.keepsake.opens) params.set('opens', String(gift.keepsake.opens))
  }
  if (gift.shape) params.set('shape', gift.shape.join(','))
  if (gift.prompt) params.set('design', gift.prompt)
  params.set('x', gift.rotation[0].toFixed(3))
  params.set('y', (gift.rotation[1] % (2 * Math.PI)).toFixed(3))
  params.set('z', gift.zoom.toFixed(2))
  url.hash = 'gift=' + params.toString()
  return url.href
}
// The same link without anything that is the default, for a QR code.
const usual: Record<string, string> = { to: '', from: '', message: '', hue: '0', glow: '69', speed: '100', density: '100', grain: '100', drift: '0', force: '100', glyph: '3', letters: '', x: '0.000', y: '0.000', z: '1.00' }
export function shortLink(link: string) {
  const url = new URL(link)
  if (!url.hash.startsWith('#gift=')) return link
  const p = new URLSearchParams(url.hash.slice(6))
  for (const [key, value] of Object.entries(usual)) if (p.get(key) === value) p.delete(key)
  url.hash = 'gift=' + p.toString()
  return url.href
}
export function parseGift(hash: string, ids: number[], designedId: number): Gift | undefined {
  if (!hash.startsWith('#gift=') || hash.length > 65536) return
  const p = new URLSearchParams(hash.slice(6))
  const specimen = Number(p.get('flower'))
  const prompt = specimen === designedId ? p.get('design')?.trim().slice(0, 200) : undefined
  const layers = specimen === arrangementId ? decodeLayers(p.get('bouquet') ?? '') : undefined
  const kind = specimen === keepsakeIds.wrapped ? 'wrapped' : specimen === keepsakeIds.letter ? 'letter' : undefined
  const keepsake = kind && validKeepsake({ kind, flower: p.get('bloom'), text: p.get('words') ?? '', seal: p.get('seal'), wrap: p.get('wrap') === '1', paper: p.get('paper'), mix: p.get('mix'), opens: p.get('opens'), dyes: p.get('dye'), own: parseOwns(p.get('own')) })
  if (!p.get('flower') || (!ids.includes(specimen) && !prompt && !layers && !keepsake)) return
  const read = (key: string, n: number) => (p.get(key) ?? '').trim().slice(0, n)
  const number = (key: string, min: number, max: number, fallback: number) => {
    const v = Number(p.get(key))
    return p.has(key) && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback
  }
  const settings: Record<string, string> = {}
  for (const key of ['hue', 'glow', 'speed', 'glyph', 'letters', 'density', 'grain', 'drift', 'force']) {
    if (p.has(key)) settings[key] = p.get(key)!.slice(0, 48)
  }
  const dyes = keepsake || layers || prompt ? undefined : validDyes(p.get('dye'))
  return {
    ...(dyes ? { dyes } : {}),
    ...(layers ? { layers } : {}),
    ...(keepsake ? { keepsake } : {}),
    specimen,
    settings,
    prompt,
    ...(prompt && p.has('shape') ? { shape: validateShape(p.get('shape')!.split(',').map(Number)) } : {}),
    note: {
      ...(p.has('prefix') ? { prefix: read('prefix', 64) } : {}),
      to: read('to', 40),
      message: read('message', 300),
      from: read('from', 40),
    },
    moonlight: p.get('moonlight') === '1',
    spin: p.get('spin') === '1',
    ascii: p.get('ascii') === '1',
    ...(p.get('look') === 'solid' ? { look: 'solid' as const } : {}),
    ...validPlace(p.get('place'), p.get('shade')),
    rotation: [number('x', -1.6, 1.6, 0), number('y', -6.3, 6.3, 0)],
    zoom: number('z', 0.56, 3.8, 1),
  }
}

export function greeting(note: Note) {
  const prefix = (note.prefix ?? 'For').trim()
  return [prefix, note.to.trim() || (prefix === 'For' ? 'you' : '')].filter(Boolean).join(' ')
}

// Wrap names, explicit line breaks and long words. Grow the card vertically
// for longer messages so the downloadable version never truncates the note.
export function drawCard(canvas: HTMLCanvasElement, flower: HTMLCanvasElement, note: Note) {
  const ctx = canvas.getContext('2d')!
  const pink = '#ffc4d4'
  const lines: { text: string; font: string; color: string; y: number }[] = []
  let y = 1510
  function block(text: string, font: string, color: string, height: number) {
    if (!text) return
    ctx.font = font
    const add = (line: string) => {
      lines.push({ text: line, font, color, y: y + height * 0.5 })
      y += height
    }
    for (const para of text.replace(/\n{3,}/g, '\n\n').split('\n')) {
      let line = ''
      for (const word of para.split(/(\s+)/)) {
        if (ctx.measureText(line + word).width > 1240 && line) {
          add(line)
          line = ''
        }
        for (const ch of word) {
          if (ctx.measureText(line + ch).width > 1240) {
            add(line)
            line = ''
          }
          if (line || ch.trim()) line += ch
        }
      }
      add(line)
    }
    y += 32
  }
  block(greeting(note), '500 106px "Cormorant Garamond",serif', pink, 120)
  block(note.message, '500 66px "Cormorant Garamond", serif', '#fff5f9', 82)
  block(note.from && '— ' + note.from, 'italic 400 80px "Cormorant Garamond",serif', pink, 96)
  canvas.width = 1600
  canvas.height = Math.max(1920, y + 136)
  ctx.fillStyle = '#08060c'
  ctx.fillRect(0, 0, 1600, canvas.height)
  ctx.drawImage(flower, 0, 0, 1600, 1600)
  const fade = ctx.createLinearGradient(0, 1340, 0, 1540)
  fade.addColorStop(0, '#08060c00')
  fade.addColorStop(1, '#08060c')
  ctx.fillStyle = fade
  ctx.fillRect(0, 1340, 1600, 260)
  ctx.strokeStyle = '#ffc4d459'
  ctx.lineWidth = 3
  ctx.strokeRect(42, 42, 1516, canvas.height - 84)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const line of lines) {
    ctx.font = line.font
    ctx.fillStyle = line.color
    ctx.fillText(line.text, 800, line.y)
  }
  ctx.fillStyle = pink
  ctx.font = '500 36px "Cormorant Garamond",serif'
  ctx.fillText('✧   C A L Y X   ✧', 800, canvas.height - 102)
}
