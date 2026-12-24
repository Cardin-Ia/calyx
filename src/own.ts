import { type Layer, decodeLayers, encodeLayers } from './arrangement.ts'
import { validateShape } from './design.ts'
import { strFromU8, strToU8, deflateSync, inflateSync } from 'fflate'

// A flower from the visitor's own gallery, standing in a bouquet or a letter.
// One grown from words or arranged by hand is described here and can travel in
// a link. A photo or a 3D model stays on the device, and only its key is kept.
export type Own = { name: string; hue?: number; prompt?: string; shape?: number[]; layers?: Layer[] }
export type Owns = Record<string, Own>
export const ownKey = /^my-[a-z0-9]{4,12}$/
export const keyOf = (sceneId: string) => 'my-' + sceneId.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10).padEnd(4, '0')
export const mostOwn = 8

// Links and saved scenes are data from outside.
export function validOwns(raw: unknown): Owns | undefined {
  if (!raw || typeof raw !== 'object') return
  const owns: Owns = {}
  for (const [key, value] of Object.entries(raw).slice(0, mostOwn)) {
    if (!ownKey.test(key) || !value || typeof value !== 'object') continue
    const { name, hue, prompt, shape, layers } = value as Record<string, unknown>
    const turn = Number(hue)
    const words = typeof prompt === 'string' ? prompt.trim().slice(0, 200) : ''
    const numbers = words && Array.isArray(shape) ? validateShape(shape) : undefined
    owns[key] = {
      name: (typeof name === 'string' ? name.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 48) : '') || 'My flower',
      ...(turn && Math.abs(turn) <= 180 ? { hue: turn } : {}),
      ...(words ? { prompt: words, ...(numbers ? { shape: numbers } : {}) } : Array.isArray(layers) && layers.length ? { layers: layers as Layer[] } : {}),
    }
  }
  return Object.keys(owns).length ? owns : undefined
}
export const travels = (o: Own) => !!o.prompt || (!!o.layers && !o.layers.some((l) => l.kind === 'photo' || l.photo))
export function ownsText(owns: Owns) {
  if (!Object.values(owns).every(travels)) throw Error('This flower cannot leave the device')
  const plain = Object.fromEntries(Object.entries(owns).map(([key, { layers, ...rest }]) => [key, layers ? { ...rest, layers: encodeLayers(layers) } : rest]))
  return btoa(String.fromCharCode(...deflateSync(strToU8(JSON.stringify(plain))))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}
export function parseOwns(text: string | null): Owns | undefined {
  if (!text || text.length > 48000) return
  try {
    const bytes = inflateSync(Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)), { out: new Uint8Array(131072) })
    if (bytes.length >= 131072) return
    const raw = JSON.parse(strFromU8(bytes)) as Record<string, Record<string, unknown>>
    for (const own of Object.values(raw)) if (own?.layers !== undefined) own.layers = typeof own.layers === 'string' ? decodeLayers(own.layers) : undefined
    const owns = validOwns(raw)
    // A description that did not survive must not open as something else.
    return owns && Object.values(owns).every(travels) ? owns : undefined
  } catch {
    return
  }
}
