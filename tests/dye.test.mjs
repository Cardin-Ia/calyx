import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { Vector3 } from 'three'
import { bloomOf, colorOf, dyed, dyeText, keptIn, pastel, spotOf, tinted, validDyes } from '../src/dye.ts'
import { blooms, findBloom, mixed } from '../src/blooms.ts'
import { giftLink, parseGift, shortLink } from '../src/note.ts'
import { validKeepsake } from '../src/keepsake.ts'
import { keyOf, ownKey, ownsText, parseOwns, validOwns } from '../src/own.ts'
import { decodeLayers, encodeLayers, fromGallery, layer } from '../src/arrangement.ts'
import { previewOf } from '../src/share.ts'

// The same list as in garden.ts, which needs a browser.
const order = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 16, 17, 18, 19, 20, 21, 22, 6]
const base = 'https://example.com/calyx/'
const settings = { hue: '0', glow: '69', speed: '100', density: '100', grain: '100', drift: '0', force: '100' }
const plain = { ascii: false, moonlight: false, spin: false, settings, rotation: [0, 0], zoom: 1, note: { prefix: '', to: '', message: '', from: '' }, specimen: 15 }
const open = (gift) => parseGift(new URL(shortLink(giftLink({ ...plain, ...gift }, base))).hash, order, 12)
const near = (a, b) => a.distanceTo(b)

test('every color on the wheel is a light pastel and can be found again', () => {
  for (let i = 0; i < 24; i++)
    for (const s of [0, 0.5, 1]) {
      const hex = pastel(i / 24, s)
      assert.match(hex, /^[0-9a-f]{6}$/)
      const c = colorOf(hex)
      assert.ok(c.x * 0.3 + c.y * 0.59 + c.z * 0.11 > 0.68, hex)
      const [turn, strength] = spotOf(hex)
      assert.ok(near(colorOf(pastel(turn, strength)), c) < 0.05, hex)
    }
})
test('every flower of the garden has a wheel of its own', () => {
  for (const id of order) assert.ok(bloomOf[id] === mixed || findBloom(bloomOf[id]), String(id))
  assert.equal(new Set(order.map((id) => bloomOf[id])).size, order.length)
})
test('petals take the color while leaves and pollen keep theirs', () => {
  const blue = colorOf('b5d3ff')
  const red = new Vector3(0.95, 0.15, 0.25),
    leaf = new Vector3(0.12, 0.45, 0.2),
    pollen = new Vector3(1, 0.62, 0.15)
  const petal = dyed(red, blue, keptIn('rose'))
  assert.ok(petal.z > petal.x && petal.y > 0.6)
  assert.ok(near(dyed(leaf, blue, keptIn('rose')), leaf) < 0.01)
  assert.ok(near(dyed(pollen, blue, keptIn('lily')), pollen) < 0.01)
  // Orange petals are petals on a dahlia.
  assert.ok(near(dyed(pollen, blue, keptIn('dahlia')), pollen) > 0.4)
  for (const b of blooms) {
    const before = b.head(),
      after = tinted(b, { [b.id]: 'b5d3ff' }).head()
    assert.equal(before.length, after.length)
    assert.ok(before.some((p, i) => near(p.tone(0.5, 0.6), after[i].tone(0.5, 0.6)) > 0.08), b.id)
  }
})
test('colors travel in links and unsafe ones are dropped', () => {
  assert.deepEqual(validDyes('rose.FFC0D0,iris.xyz,nothing.ffffff'), { rose: 'ffc0d0' })
  assert.equal(validDyes('rose.red;}'), undefined)
  assert.equal(dyeText({ rose: 'ffc0d0', mixed: 'aabbcc' }), 'rose.ffc0d0,mixed.aabbcc')
  assert.deepEqual(open({ specimen: 1, dyes: { rose: 'b5d3ff' } }).dyes, { rose: 'b5d3ff' })
  const kept = { kind: 'letter', flower: mixed, text: 'Hi', mix: { rose: 2, iris: 1 }, dyes: { rose: 'ffc0d0', iris: 'c0d8ff' } }
  assert.deepEqual(open({ keepsake: kept }).keepsake.dyes, kept.dyes)
})
test('a colored flower keeps its color in an arrangement', () => {
  const [l] = fromGallery({ specimen: 1, dyes: { rose: 'b5d3ff' }, rotation: [0, 0], settings })
  assert.equal(l.dye, 'b5d3ff')
  assert.equal(decodeLayers(encodeLayers([l]))[0].dye, 'b5d3ff')
})

const key = keyOf('1234abcd-5678-90ab-cdef-1234567890ab')
test('a saved design travels inside a letter or a bouquet', () => {
  assert.match(key, ownKey)
  const own = { [key]: { name: 'Teal orchid', prompt: 'a teal orchid' } }
  const single = open({ keepsake: { kind: 'letter', flower: key, text: 'Hi', own, dyes: { [key]: 'ffc0d0' } } }).keepsake
  assert.equal(single.flower, key)
  assert.deepEqual(single.own, own)
  assert.deepEqual(single.dyes, { [key]: 'ffc0d0' })
  const mix = { [key]: 2, rose: 3 }
  const many = open({ keepsake: { kind: 'wrapped', flower: mixed, text: 'Hi', mix, own } }).keepsake
  assert.deepEqual(many.mix, mix)
  assert.deepEqual(many.own, own)
  const layers = [layer('vase', 0), layer('flower', 1)]
  assert.equal(parseOwns(ownsText({ [key]: { name: 'Vase', layers } }))[key].layers.length, 2)
  assert.equal(previewOf({ keepsake: { kind: 'wrapped', flower: key, text: '' }, specimen: 14 }).path, 'bouquet/mixed')
})
test('a photo or 3D model is never put in a link or swapped for something else', () => {
  const own = { [key]: { name: 'My dog' } }
  assert.throws(() => giftLink({ ...plain, keepsake: { kind: 'letter', flower: key, text: '', own } }, base))
  assert.throws(() => ownsText({ [key]: { name: 'x', layers: [{ ...layer('photo', 0), kind: 'photo' }] } }))
  const forged = giftLink({ ...plain, keepsake: { kind: 'letter', flower: 'rose', text: '' } }, base) + '&own=' + btoa('junk')
  assert.equal(parseGift(new URL(forged).hash, order, 12).keepsake.own, undefined)
})
test('saved flowers from outside are checked and unused ones dropped', () => {
  assert.equal(validOwns({ __proto__x: { name: 'a' }, 'my-<b>': { name: 'b' } }), undefined)
  assert.equal(validOwns({ [key]: { name: 'x'.repeat(200), hue: 9999 } })[key].name.length, 48)
  assert.equal(validKeepsake({ kind: 'letter', flower: 'rose', text: '', own: { [key]: { name: 'a' } } }).own, undefined)
  assert.equal(validKeepsake({ kind: 'letter', flower: key, text: '' }).flower, 'rose')
  assert.deepEqual(validKeepsake({ kind: 'wrapped', flower: mixed, text: '', mix: { [key]: 2, rose: 1 } }).mix, { rose: 1 })
})
test('no color is on before one is chosen', () => {
  // Three.js starts a Vector4 with w at 1, which would switch the dye on.
  const light = readFileSync(new URL('../src/light.ts', import.meta.url), 'utf8')
  const starts = light.match(/dye: \{ value: new T\.Vector4\([^)]*\) \}/g)
  assert.equal(starts.length, 2)
  for (const s of starts) assert.match(s, /\(0, 0, 0, 0\)/)
})
