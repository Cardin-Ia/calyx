import type * as T from 'three'
import { blooms, findBloom, mixed } from './blooms.ts'
import { type Dyes, steep, validDyes } from './dye.ts'
import { ownKey, type Owns, validOwns } from './own.ts'
import { findSeal } from './seals.ts'

// Two animated keepsakes: a bouquet that ties itself together and carries a
// tag, and a letter that turns into a flower. Both hold the visitor's words.
export type Kind = 'wrapped' | 'letter'
// A letter without a seal of its own is closed with a heart. It becomes one
// stem, or with wrap a whole bouquet of that flower. Paper takes the color of
// the flowers unless it is brown kraft.
export type Paper = 'kraft'
// How many of each flower a mixed bouquet holds, when the visitor chose them.
export type Mix = Record<string, number>
// A letter may ask to stay closed until a moment, in minutes since 1970. The
// words are inside the link, so this is a surprise and not a lock.
export type Keepsake = { kind: Kind; flower: string; text: string; seal?: string; wrap?: true; paper?: Paper; mix?: Mix; opens?: number; dyes?: Dyes; own?: Owns }
export const mostFlowers = 30
export function validMix(raw: unknown): Mix | undefined {
  const pairs: [string, unknown][] = typeof raw === 'string' ? raw.slice(0, 600).split(',').map((s) => s.split('.') as [string, string]) : raw && typeof raw === 'object' ? Object.entries(raw) : []
  const mix: Mix = {}
  let left = mostFlowers
  const mine = pairs.map(([id]) => id).filter((id) => ownKey.test(id))
  for (const b of [...mine.map((id) => ({ id })), ...blooms]) {
    const n = Math.min(left, Math.floor(Number(pairs.find(([id]) => id === b.id)?.[1])))
    if (!(n > 0)) continue
    mix[b.id] = n
    left -= n
  }
  return left < mostFlowers ? mix : undefined
}
export const mixText = (mix: Mix) => Object.entries(mix).map(([id, n]) => id + '.' + n).join(',')
// The color a keepsake is steeped in. A chosen mix follows its main flower.
export function hueOf(flower: string, mix?: Mix, dyes?: Dyes) {
  const main = flower === mixed && mix ? Object.entries(mix).reduce((a, b) => (b[1] > a[1] ? b : a))[0] : flower
  const dye = dyes?.[main] ?? (flower === mixed ? dyes?.[mixed] : undefined)
  return dye ? steep(dye) : (findBloom(main)?.hue ?? 0x9a7cf0)
}
export const wrappedId = 14,
  letterId = 15
export const keepsakeIds: Record<Kind, number> = { wrapped: wrappedId, letter: letterId }
export const longest: Record<Kind, number> = { wrapped: 120, letter: 700 }
export const starters: Record<Kind, Keepsake> = {
  wrapped: { kind: 'wrapped', flower: 'lavender', text: 'Bloom with grace' },
  letter: {
    kind: 'letter',
    flower: 'rose',
    text: 'If I could give you one thing,\nI’d let you see yourself\nthe way I do.',
  },
}
// Links and saved scenes are data from outside, so everything is checked.
export function validKeepsake(raw: unknown): Keepsake | undefined {
  if (!raw || typeof raw !== 'object') return
  const { kind, flower, text, seal, wrap, paper, mix, opens, dyes, own } = raw as Record<string, unknown>
  if (kind !== 'wrapped' && kind !== 'letter') return
  const owns = validOwns(own)
  const known = blooms.some((b) => b.id === flower) || flower === mixed || !!owns?.[flower as string]
  const chosen = flower === mixed ? validMix(mix) : undefined
  // A saved flower that came without its description is left out of a mix.
  if (chosen) for (const id of Object.keys(chosen)) if (ownKey.test(id) && !owns?.[id]) delete chosen[id]
  const used = Object.entries(owns ?? {}).filter(([id]) => id === flower || chosen?.[id])
  const colors = validDyes(dyes)
  const minute = Number(opens)
  const tied = kind === 'wrapped' || flower === mixed || (wrap === true && known)
  return {
    kind,
    flower: known ? (flower as string) : starters[kind].flower,
    text: typeof text === 'string' ? tidy(text, longest[kind]) : '',
    ...(kind === 'letter' && seal !== 'heart' && findSeal(seal) ? { seal: seal as string } : {}),
    ...(kind === 'letter' && wrap === true && known && flower !== mixed ? { wrap: true as const } : {}),
    ...(tied && paper === 'kraft' ? { paper: 'kraft' as const } : {}),
    ...(chosen && Object.keys(chosen).length ? { mix: chosen } : {}),
    ...(used.length ? { own: Object.fromEntries(used) } : {}),
    ...(colors ? { dyes: colors } : {}),
    // Until the year 2100.
    ...(kind === 'letter' && Number.isInteger(minute) && minute > 0 && minute < 68374080 ? { opens: minute } : {}),
  }
}
// Keep line breaks, drop other control characters, never split an emoji.
export function tidy(text: string, limit: number) {
  const clean = text
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/\n{4,}/g, '\n\n\n')
  return [...clean].slice(0, limit).join('')
}

export type Act = {
  group: T.Group
  // Advance the scene. It never runs while the site is paused.
  tick(seconds: number): void
  replay(): void
  // Jump to the finished picture.
  settle(): void
  write(text: string): void
  finished(): boolean
  time(): number
  // Bring the tag or the page forward and hold it there.
  read(on: boolean, instantly?: boolean): void
  reading(): boolean
  // How far the scene may sway by itself, from 0 to 1.
  sway(): number
}

// Break a message into lines that fit, keeping the writer's own breaks.
export function wrapLines(text: string, fits: (line: string) => boolean) {
  const lines: string[] = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(/(\s+)/)) {
      if (!word) continue
      if (fits(line + word)) {
        line += word
        continue
      }
      if (line.trim()) lines.push(line.trimEnd())
      line = ''
      if (!word.trim()) continue
      for (const ch of word) {
        if (line && !fits(line + ch)) {
          lines.push(line)
          line = ''
        }
        line += ch
      }
    }
    lines.push(line.trimEnd())
  }
  return lines
}
