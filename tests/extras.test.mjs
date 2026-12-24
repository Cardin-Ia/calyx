import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import qrcode from 'qrcode-generator'
import { hueOf, longest, mixText, mostFlowers, tidy, validKeepsake, validMix } from '../src/keepsake.ts'
import { blooms, findBloom, mixed } from '../src/blooms.ts'
import { giftLink, parseGift, shortLink } from '../src/note.ts'
import { occasions, unwritten } from '../src/occasions.ts'
import { validPlace, backdrops } from '../src/backdrops.ts'
import { findSeal } from '../src/seals.ts'
import { facts, shadesOf } from '../src/facts.ts'

const base = 'https://example.com/calyx/'
const settings = { hue: '0', glow: '69', speed: '100', density: '100', grain: '100', drift: '0', force: '100' }
const plain = { ascii: false, moonlight: false, spin: false, settings, rotation: [0, 0], zoom: 1, note: { prefix: '', to: '', message: '', from: '' }, specimen: 15 }
const link = (keepsake, more = {}) => giftLink({ ...plain, ...more, keepsake }, base)
const open = (url) => parseGift(new URL(url).hash, [0, 1], 12)

test('a mix keeps known flowers and never holds too many', () => {
  assert.deepEqual(validMix('rose.3,sego-lily.2,lavender.1'), { rose: 3, 'sego-lily': 2, lavender: 1 })
  assert.equal(validMix('nothing.4'), undefined)
  assert.equal(validMix('rose.-3,lily.x'), undefined)
  assert.equal(validMix(''), undefined)
  for (const raw of ['rose.9999', Object.fromEntries(blooms.map((b) => [b.id, 9]))]) {
    const total = Object.values(validMix(raw)).reduce((a, b) => a + b, 0)
    assert.equal(total, mostFlowers)
  }
  assert.equal(hueOf(mixed, { rose: 1, iris: 4 }), findBloom('iris').hue)
  assert.equal(hueOf('rose', { iris: 4 }), findBloom('rose').hue)
})
test('a mix and an opening date travel in the link', () => {
  const opens = 29700000
  const mix = { rose: 3, 'sego-lily': 2 }
  const sent = { kind: 'letter', flower: mixed, text: 'Hello\nyou', mix, opens }
  const back = open(link(sent)).keepsake
  assert.deepEqual(back.mix, mix)
  assert.equal(back.opens, opens)
  assert.equal(mixText(mix), 'rose.3,sego-lily.2')
})
test('only letters open on a date, and only bouquets hold a mix', () => {
  assert.equal(validKeepsake({ kind: 'wrapped', flower: 'rose', text: '', opens: 29700000 }).opens, undefined)
  for (const opens of ['soon', -4, 1.5, 9e9, null, '']) assert.equal(validKeepsake({ kind: 'letter', flower: 'rose', text: '', opens }).opens, undefined)
  assert.equal(validKeepsake({ kind: 'wrapped', flower: 'rose', text: '', mix: 'iris.3' }).mix, undefined)
})
test('a short link opens the same gift', () => {
  const full = link({ kind: 'letter', flower: 'iris', text: 'For you', seal: 'moon' }, { settings: { ...settings, glow: '80' }, backdrop: 'rain' })
  const short = shortLink(full)
  assert.ok(short.length < full.length - 60)
  const { settings: few, ...rest } = open(short)
  const { settings: all, ...same } = open(full)
  assert.deepEqual(rest, same)
  assert.equal(rest.backdrop, 'rain')
  // What is left out is what every page starts with.
  assert.deepEqual({ ...settings, ...few }, all)
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  for (const [key, value] of Object.entries(settings)) assert.ok(new RegExp(`id="${key}"[^>]*?value="${value}"`).test(page), key)
})
test('the longest letter still fits a QR code', () => {
  const words = tidy('Every day with you is my favorite. '.repeat(60), longest.letter)
  const q = qrcode(0, 'L')
  q.addData(shortLink(link({ kind: 'letter', flower: mixed, text: words, mix: { rose: 5 }, opens: 29700000 })))
  q.make()
  assert.ok(q.getModuleCount() <= 177)
  assert.ok(longest.letter >= words.length)
})
test('every occasion uses things that exist', () => {
  for (const o of occasions) {
    assert.ok(o.flower === mixed ? validMix(o.mix) : findBloom(o.flower), o.id)
    assert.equal(findSeal(o.seal)?.id, o.seal, o.id)
    assert.equal(validPlace(o.place, undefined).backdrop, o.place === 'midnight' ? undefined : o.place, o.id)
    for (const kind of ['letter', 'wrapped']) {
      assert.equal(tidy(o.words[kind], longest[kind]), o.words[kind], o.id)
      assert.ok(unwritten(o.words[kind]))
    }
  }
  assert.ok(unwritten('  '))
  assert.ok(!unwritten('My own words'))
})
test('every flower in the garden has colors, and all but the bouquet a fact', () => {
  const source = readFileSync(new URL('../src/garden.ts', import.meta.url), 'utf8')
  const order = JSON.parse(source.match(/order[^=]*= (\[[\d, ]+\])/)[1])
  for (const id of order) {
    assert.ok(shadesOf[id]?.length, String(id))
    if (id !== 6) assert.ok(facts[id], String(id))
  }
  for (const id of ['meadow', 'rain', 'evening']) assert.ok(backdrops.some((b) => b.id === id))
})
