import test from 'node:test'
import assert from 'node:assert/strict'
import { blooms, findBloom, leaves, mixed } from '../src/blooms.ts'
import { longest, starters, tidy, validKeepsake, wrapLines, keepsakeIds } from '../src/keepsake.ts'
import { giftLink, parseGift } from '../src/note.ts'
import { Vector3 } from 'three'

const site = ['lily', 'rose', 'spider-lily', 'sunflower', 'lavender', 'hydrangea', 'lotus', 'poppy', 'tulip', 'princess']
const fresh = ['peony', 'daisy', 'iris', 'cherry-blossom', 'dahlia', 'calla']

test('every garden flower and six new ones can be wrapped or grown from a letter', () => {
  for (const id of [...site, ...fresh]) assert.ok(findBloom(id), id)
  assert.equal(blooms.length, site.length + fresh.length)
  assert.equal(new Set(blooms.map((b) => b.id)).size, blooms.length)
})

test('petals are finite surfaces that open from a smaller bud', () => {
  for (const bloom of blooms) {
    const patches = bloom.head()
    assert.ok(patches.length > 0, bloom.id)
    const reach = [0, 0]
    for (const p of patches) {
      assert.ok(p.order >= 0 && p.order <= 1, bloom.id + ' order')
      for (const u of [0, 0.5, 1])
        for (const t of [0, 0.5, 1]) {
          const color = p.tone(u, t)
          assert.ok([color.x, color.y, color.z].every((c) => Number.isFinite(c) && c >= 0), bloom.id + ' color')
          for (const open of [0, 1]) {
            const at = p.at(u, t, open)
            assert.ok([at.x, at.y, at.z].every(Number.isFinite), bloom.id)
            reach[open] = Math.max(reach[open], Math.hypot(at.x, at.z))
          }
        }
    }
    assert.ok(reach[0] < reach[1], bloom.id + ' opens')
    assert.ok(reach[1] < 2.2, bloom.id + ' stays near its stem')
    for (const leaf of leaves(bloom.leaf, (t) => new Vector3(0, t, 0), bloom.stem))
      for (const open of [0, 1]) assert.ok(leaf.at(0.5, 1, open).toArray().every(Number.isFinite), bloom.id + ' leaf')
  }
})

test('words from links and storage are cleaned', () => {
  assert.equal(validKeepsake(undefined), undefined)
  assert.equal(validKeepsake({ kind: 'bomb', flower: 'rose', text: 'x' }), undefined)
  assert.deepEqual(validKeepsake({ kind: 'letter', flower: 'constructor', text: 7 }), { kind: 'letter', flower: 'rose', text: '' })
  // Both can hold the mixed bouquet, and only a letter has a seal.
  assert.equal(validKeepsake({ kind: 'letter', flower: mixed, text: '' }).flower, mixed)
  assert.equal(validKeepsake({ kind: 'letter', flower: 'rose', text: '', seal: 'moon' }).seal, 'moon')
  assert.equal(validKeepsake({ kind: 'letter', flower: 'rose', text: '', seal: '<b>' }).seal, undefined)
  assert.equal(validKeepsake({ kind: 'wrapped', flower: 'rose', text: '', seal: 'moon' }).seal, undefined)
  assert.equal(validKeepsake({ kind: 'wrapped', flower: mixed, text: '' }).flower, mixed)
  assert.equal(validKeepsake({ kind: 'wrapped', flower: 'iris', text: 'a'.repeat(5000) }).text.length, longest.wrapped)
  assert.equal(tidy('a\u0000b\u202ec\r\nd\n\n\n\n\n\ne', 99), 'abc\nd\n\n\ne')
  assert.equal(tidy('🌷🌷🌷', 2), '🌷🌷')
})

test('a letter link carries the exact words and flower', () => {
  const base = { ascii: true, moonlight: false, spin: false, settings: { hue: '0', glow: '69', speed: '100', glyph: '3', letters: '' }, rotation: [0, 0], zoom: 1, note: { prefix: '', to: '', message: '', from: '' } }
  for (const keepsake of [starters.letter, starters.wrapped, { kind: 'letter', flower: mixed, seal: 'star', text: 'A & B = #1? 100%\n«Привет» 愛 🌷' }]) {
    const url = new URL(giftLink({ ...base, specimen: keepsakeIds[keepsake.kind], keepsake }, 'https://example.com/calyx/'))
    const back = parseGift(url.hash, [0, 1], 12)
    assert.deepEqual(back.keepsake, keepsake)
    assert.equal(back.specimen, keepsakeIds[keepsake.kind])
  }
  // Ordinary flowers are unchanged.
  assert.equal(parseGift(new URL(giftLink({ ...base, specimen: 1 }, 'https://example.com/')).hash, [0, 1], 12).keepsake, undefined)
})

test('lines wrap at words, keep the writer’s breaks and split endless words', () => {
  const fits = (n) => (line) => [...line.trimEnd()].length <= n
  assert.deepEqual(wrapLines('one two three', fits(7)), ['one two', 'three'])
  assert.deepEqual(wrapLines('a\n\nb', fits(9)), ['a', '', 'b'])
  assert.deepEqual(wrapLines('abcdefgh', fits(3)), ['abc', 'def', 'gh'])
  const text = 'Dear you, the garden kept growing long after you left it.'
  assert.equal(wrapLines(text, fits(16)).join(' '), text)
})
