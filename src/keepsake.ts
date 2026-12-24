import type * as T from 'three'
import { blooms, mixed } from './blooms.ts'
import { findSeal } from './seals.ts'

// Two animated keepsakes: a bouquet that ties itself together and carries a
// tag, and a letter that turns into a flower. Both hold the visitor's words.
export type Kind = 'wrapped' | 'letter'
// A letter without a seal of its own is closed with a heart. It becomes one
// stem, or with wrap a whole bouquet of that flower. Paper takes the color of
// the flowers unless it is brown kraft.
export type Paper = 'kraft'
export type Keepsake = { kind: Kind; flower: string; text: string; seal?: string; wrap?: true; paper?: Paper }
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
  const { kind, flower, text, seal, wrap, paper } = raw as Record<string, unknown>
  if (kind !== 'wrapped' && kind !== 'letter') return
  const known = blooms.some((b) => b.id === flower) || flower === mixed
  const tied = kind === 'wrapped' || flower === mixed || (wrap === true && known)
  return {
    kind,
    flower: known ? (flower as string) : starters[kind].flower,
    text: typeof text === 'string' ? tidy(text, longest[kind]) : '',
    ...(kind === 'letter' && seal !== 'heart' && findSeal(seal) ? { seal: seal as string } : {}),
    ...(kind === 'letter' && wrap === true && known && flower !== mixed ? { wrap: true as const } : {}),
    ...(tied && paper === 'kraft' ? { paper: 'kraft' as const } : {}),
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
