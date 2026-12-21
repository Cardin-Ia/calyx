import traits from '../src/traits.json' with { type: 'json' }
import structures from '../src/structures.json' with { type: 'json' }
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  stack,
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
  assert.equal(b.length, 3 * (profiles.length + themes.length + structures.length + traits.length) * 384 * 4)
  for (let i = 0; i < b.length; i += 384 * 4) {
    let sum = 0
    for (let j = 0; j < 384; j++) sum += b.readFloatLE(i + j * 4) ** 2
    assert.ok(Math.abs(sum - 1) < 0.001)
  }
})
test('composed growth habits take precedence over a flower score and survive links', () => {
  const measurements = [...shape, 4, 0.35]
  const d = design('a reed and cattail with fireflies', measurements)
  assert.deepEqual(d.growth.parts, [1, 0])
  assert.equal(d.growth.mix, false)
  assert.equal(d.growth.count, 2)
  assert.equal(d.species, 'reed & cattail')
  assert.equal(d.spiral, 0.35)
  assert.equal(design('two cattails').growth.count, 2)
  assert.equal(design('a rose surrounded by ferns').growth.mix, true)
  assert.equal(design('a spiral moonflower').spiral, 1)
  assert.equal(design('a lone green plant', [...shape, 5]).species, 'fern')
  assert.equal(validateShape([...shape, 11.5]), undefined)
  assert.equal(validateShape([...measurements, 12]), undefined)
  const l = { ...layer('flower', 12), prompt: 'a reed and cattail', shape: measurements }
  assert.deepEqual(decodeLayers(encodeLayers([l]))[0].shape, measurements)
})
test('vision bank has a normalized vector per label and nine visual references', () => {
  const data = readFileSync(new URL('../src/vision.bin', import.meta.url))
  assert.equal(data.length, (profiles.length + structures.length + 9) * 512 * 4)
  for (let j = 0; j < data.length; j += 512 * 4) {
    let sum = 0
    for (let i = 0; i < 512; i++) sum += data.readFloatLE(j + 4 * i) ** 2
    assert.ok(Math.abs(1 - sum) < 0.001)
  }
})
test('front and back stay bounded and preserve tilt with both new wraps', () => {
  const layers = [...initialBouquet(), layer('holder', 3), layer('holder', 4)]
  layers.at(-1).pitch = 0.43
  for (let i = 0; i < 80; i++) {
    const j = i % layers.length,
      front = i % 3 !== 0
    stack(layers, j, front)
    const ranks = layers.map((l) => l.order ?? 0)
    assert.ok(ranks.every((x) => Math.abs(x) <= limit))
    assert.equal(ranks[j], front ? Math.max(...ranks) : Math.min(...ranks))
    assert.equal(ranks.filter((x) => x === ranks[j]).length, 1)
  }
  assert.deepEqual(decodeLayers(encodeLayers(layers)).slice(-2), layers.slice(-2))
})

test('photo suggestions keep multiword species with the text model unavailable', () => {
  const spider = design('Spider lily with #f0704b petals and a #2c0703 center')
  assert.equal(spider.species, 'spider lily')
  assert.equal(spider.base, 0xf0704b)
  assert.equal(spider.neural, false)
  assert.equal(design('lily of the valley').species, 'lily of the valley')
  assert.equal(design('lavender daisy').species, 'daisy')
  assert.equal(design('hydrangea with blue petals').species, 'hydrangea')
})
