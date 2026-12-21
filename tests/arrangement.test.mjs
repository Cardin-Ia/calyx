import test from 'node:test'
import assert from 'node:assert/strict'
import {
  layer,
  fromGallery,
  encodeLayers,
  decodeLayers,
  initialBouquet,
  arrangementId,
  limit,
} from '../src/arrangement.ts'
import { design, effects, validateShape } from '../src/design.ts'
import { greeting, giftLink, parseGift } from '../src/note.ts'
import { readFileSync } from 'node:fs'
import profiles from '../src/botany.json' with { type: 'json' }
import themes from '../src/themes.json' with { type: 'json' }

const shape = [12, 11.226, 2.112, 0.283, 0.56, 0.11, 0.933, 0.024, 0.047, 23]
const gift = {
  specimen: arrangementId,
  note: { prefix: 'Happy birthday,', to: 'Rae', message: 'Happy 🌼', from: 'E' },
  rotation: [0, 0],
  zoom: 1,
  ascii: false,
  moonlight: false,
  spin: false,
  settings: { hue: '1', glow: '85', speed: '90' },
  layers: [
    ...initialBouquet(),
    { ...layer('flower', 12), prompt: 'A golden flower', shape },
    { ...layer('card', 3), text: '♥\n<dear>', fontSize: 91, font: 2, ink: '#123456', angle: -36 },
  ],
}
test('arrangements carry AI measurements, typography, placement and custom greeting', () => {
  const url = new URL(giftLink(gift, 'https://example.org/calyx/'))
  const restored = parseGift(url.hash, [0], 12)
  assert.equal(restored.layers.length, gift.layers.length)
  assert.deepEqual(restored.layers.at(-1), gift.layers.at(-1))
  assert.deepEqual(restored.layers.at(-2).shape, shape)
  assert.equal(greeting(restored.note), 'Happy birthday, Rae')
  assert.equal(greeting({ prefix: '', to: 'Rae' }), 'Rae')
  assert.equal(greeting({ to: 'Rae' }), 'For Rae')
  assert.equal(greeting({ prefix: 'Congratulations!', to: '' }), 'Congratulations!')
})
test('exclude original photo payloads even inside a bouquet and reject malformed links', () => {
  const privateItem = fromGallery({ photo: 'secret', rotation: [0, 0], settings: {} })[0]
  assert.throws(() => giftLink({ ...gift, layers: [privateItem] }, 'https://example.org/calyx/'))
  assert.equal(decodeLayers('a_bad_link'), undefined)
  assert.equal(decodeLayers(encodeLayers(Array(limit + 1).fill(layer('card')))), undefined)
  assert.equal(decodeLayers(encodeLayers([layer('flower', 731)])), undefined)
  assert.equal(decodeLayers(encodeLayers([{ ...layer('card'), scale: 8800 }]))[0].scale, 2)
})
test('model outputs stay bounded and explicit prompt controls override inference', () => {
  assert.deepEqual(validateShape(shape), shape)
  assert.equal(validateShape([999, ...shape.slice(1)]), undefined)
  assert.equal(validateShape(shape.map((n, i) => (i === 1 ? 1e6 : n))), undefined)
  const d = design('a golden flower with 9 petals, orbiting stars shooting by and firey glow', shape)
  assert.equal(d.petals, 9)
  assert.equal(d.base, 0xffb62e)
  assert.equal(effects('orbiting stars shooting by with a fiery glow') & 7, 7)
  assert.equal(effects('frost and galaxies with hearts') & 40, 40)
  assert.equal(effects('fireflies') & 4, 0)
})
test('bundled reference embeddings match the model dimension and profile counts', () => {
  const b = readFileSync(new URL('../src/botany.bin', import.meta.url))
  assert.equal(b.length, 3 * (profiles.length + themes.length) * 384 * 4)
  for (let i = 0; i < b.length; i += 384 * 4) {
    let sum = 0
    for (let j = 0; j < 384; j++) sum += b.readFloatLE(i + j * 4) ** 2
    assert.ok(Math.abs(sum - 1) < 0.001)
  }
})
