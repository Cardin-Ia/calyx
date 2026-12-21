import test from 'node:test'
import assert from 'node:assert/strict'
import { design } from '../src/design.ts'
import { parseGift, giftLink } from '../src/note.ts'

const gift = {
  specimen: 12,
  prompt: 'A pale lavender daisy with 20 pointed petals and a gold center',
  note: { to: 'A & B', message: 'Hello 🌻\n#1 + 2?', from: '李' },
  settings: { hue: '23', glow: '88', speed: '100', letters: 'CI', glyph: '3' },
  rotation: [0.2, -0.3],
  zoom: 1.05,
  ascii: true,
  moonlight: false,
  spin: true,
}
test('text controls geometry and pigments, with repeatable and bounded results', () => {
  const d = design(gift.prompt)
  assert.equal(d.species, 'daisy')
  assert.equal(d.petals, 20)
  assert.equal(d.base, 0xb295fa)
  assert.equal(d.center, 0xffb62e)
  assert.deepEqual(d, design(gift.prompt))
  assert.equal(design('a lily with 999 petals').petals, 60)
  assert.equal(design('three peach peonies with ruffled petals').cluster, true)
  assert.equal(design('a glowing blue lotus with silver tips').edge, 0xbcd6ed)
  assert.equal(design('six rounded petals').petals, 6)
})
test('a flower note round trips with line breaks, ASCII and a generated shape', () => {
  const link = new URL(giftLink(gift, 'https://example.com/calyx/'))
  assert.equal(link.search, '')
  assert.deepEqual(parseGift(link.hash, [0, 10], 12), gift)
})
test('hidden letters, photo data and gallery metadata stay local', () => {
  const link = giftLink(
    { ...gift, ascii: false, photo: 'SECRET', thumbnail: 'LOCAL' },
    'https://example.com/calyx/',
  )
  assert.doesNotMatch(link, /SECRET|LOCAL|letters|glyph/)
})
test('reject incomplete generated models and bound link parameters', () => {
  assert.equal(parseGift('#gift=flower=12', [0], 12), undefined)
  assert.equal(parseGift('#gift=flower=999', [0], 12), undefined)
  const safe = parseGift('#gift=flower=0&z=1e7&x=NaN&message=' + 'x'.repeat(301), [0], 12)
  assert.equal(safe.zoom, 3.8)
  assert.equal(safe.rotation[0], 0)
  assert.equal(safe.note.message.length, 300)
})
