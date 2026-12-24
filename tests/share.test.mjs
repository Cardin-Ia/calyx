import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { giftLink, parseGift } from '../src/note.ts'
import { front, home, pictureOf, previewOf, previews, sharePage } from '../src/share.ts'
import { seals, waxAt } from '../src/seals.ts'
const order = JSON.parse(readFileSync('src/garden.ts', 'utf8').match(/export const order = (\[[^\]]+\])/)[1])

const html = readFileSync('index.html', 'utf8')
const base = { ascii: true, moonlight: false, spin: false, settings: { hue: '0', glow: '69', speed: '100', glyph: '3', letters: '' }, rotation: [0, 0], zoom: 1, note: { prefix: '', to: 'Sam', message: 'secret words', from: '' } }

test('every kind of gift has its own page, picture and title', () => {
  assert.equal(new Set(previews.map((p) => p.path)).size, previews.length)
  for (const p of [front, ...previews]) {
    assert.ok(existsSync('public/' + pictureOf(p)), pictureOf(p))
    const page = sharePage(html, p)
    assert.ok(page.includes('content="' + home + pictureOf(p) + '"'), p.path)
    assert.ok(page.includes('og:title" content="' + p.title + '"'), p.path)
    // An og:url would make some apps drop the gift from the link.
    assert.ok(!page.includes('og:url'))
    assert.equal(page.includes('<base '), !!p.path)
  }
})

test('links use the page for their gift and keep private words behind the #', () => {
  const at = (gift) => new URL(giftLink({ ...base, ...gift }, 'https://example.com/calyx/letter/moon/../../?a=1#gift=old'))
  const words = 'only for you'
  const cases = [
    [{ specimen: 15, keepsake: { kind: 'letter', flower: 'rose', text: words } }, 'letter/heart/'],
    [{ specimen: 15, keepsake: { kind: 'letter', flower: 'rose', text: words, seal: 'moon' } }, 'letter/moon/'],
    [{ specimen: 14, keepsake: { kind: 'wrapped', flower: 'lavender', text: words } }, 'bouquet/lavender/'],
    [{ specimen: 10 }, 'flower/silent-princess/'],
    [{ specimen: 13, layers: [] }, 'arranged/'],
    [{ specimen: 12, prompt: 'a red dahlia' }, 'made/'],
  ]
  for (const [gift, path] of cases) {
    const url = at(gift)
    assert.equal(url.pathname, '/calyx/' + path)
    assert.equal(url.search, '')
    assert.ok(previews.includes(previews.find((p) => p.path + '/' === path)))
    assert.ok(url.hash.includes('secret'))
  }
  assert.equal(previewOf({ specimen: 12 }).path, 'made')
})

test('seals are solid shapes that fit the envelope and split into two halves', () => {
  for (const s of seals) {
    let left = 0,
      right = 0
    for (let y = -1.6; y <= 1.6; y += 0.1)
      for (let x = -1.6; x <= 1.6; x += 0.1) {
        const h = s.height(x, y)
        assert.ok(Number.isFinite(h))
        if (h <= 0) continue
        assert.ok(Math.abs(x) < 1.36 && Math.abs(y) < 1.36, s.id + ' fits')
        assert.ok(waxAt(s, x, y).color.every(Number.isFinite))
        x < 0 ? left++ : right++
      }
    assert.ok(left > 25 && right > 25, s.id + ' has two halves')
  }
})

const { kindAt } = await import('../src/share.ts')
const notes = await import('../src/note.ts')
const { validPlace, backdrops } = await import('../src/backdrops.ts')
const wax = await import('../src/seals.ts')
const keep = await import('../src/keepsake.ts')
const plain = { ...base, ascii: false, specimen: 15 }
const roundTrip = (gift) => {
  const link = notes.giftLink(gift, 'https://example.test/')
  return { link, read: notes.parseGift(new URL(link).hash, [], 12) }
}

test('a link keeps the look, the place and the wrapped letter', () => {
  const keepsake = { kind: 'letter', flower: 'tulip', text: 'hi', seal: 'tree', wrap: true }
  const { link, read } = roundTrip({ ...plain, look: 'solid', backdrop: 'custom', shade: '#336699', keepsake })
  assert.match(link, /\/letter\/tree\/#/)
  assert.deepEqual(read.keepsake, keepsake)
  assert.equal(read.look, 'solid')
  assert.equal(read.backdrop, 'custom')
  assert.equal(read.shade, '#336699')
})
test('links made before the new looks still open as they were', () => {
  const { link, read } = roundTrip({ ...plain, ascii: true, keepsake: { kind: 'letter', flower: 'rose', text: 'hi' } })
  assert.doesNotMatch(link, /look=|place=|shade=|wrap=/)
  assert.equal(read.ascii, true)
  assert.equal(read.look, undefined)
  assert.equal(read.backdrop, undefined)
})
test('places and shades from outside are checked', () => {
  assert.deepEqual(validPlace('nowhere', '#fff'), {})
  assert.deepEqual(validPlace('winter', '#336699'), { backdrop: 'winter' })
  assert.equal(validPlace('custom', 'url(x)').shade, '#7a2f5a')
  for (const id of ['winter', 'christmas']) assert.ok(backdrops.some((b) => b.id === id))
})
test('a mixed letter is a bouquet already, so it carries no wrap', () => {
  assert.equal(keep.validKeepsake({ kind: 'letter', flower: 'mixed', text: '', wrap: true }).wrap, undefined)
  assert.equal(keep.validKeepsake({ kind: 'wrapped', flower: 'rose', text: '', wrap: true }).wrap, undefined)
})
test('an address without a message opens its own kind', () => {
  assert.equal(kindAt('/calyx/letter/tree/').seal, 'tree')
  assert.equal(kindAt('/calyx/letter/heart').kind, 'letter')
  assert.equal(kindAt('/calyx/bouquet/spider-lily/').flower, 'spider-lily')
  assert.equal(kindAt('/calyx/'), undefined)
  assert.equal(kindAt('/calyx/letter/nothing/'), undefined)
})
test('every seal has one place in the row', () => {
  assert.deepEqual(Object.values(wax.sealGroups).flat().sort(), wax.seals.map((s) => s.id).sort())
})
test('kraft paper travels with a bouquet, and only with one', () => {
  for (const keepsake of [
    { kind: 'wrapped', flower: 'rose', text: 'hi', paper: 'kraft' },
    { kind: 'letter', flower: 'tulip', text: 'hi', wrap: true, paper: 'kraft' },
    { kind: 'letter', flower: 'mixed', text: 'hi', paper: 'kraft' },
  ])
    assert.deepEqual(roundTrip({ ...plain, keepsake }).read.keepsake, keepsake)
  assert.equal(keep.validKeepsake({ kind: 'letter', flower: 'rose', text: '', paper: 'kraft' }).paper, undefined)
  assert.equal(keep.validKeepsake({ kind: 'wrapped', flower: 'rose', text: '', paper: 'gold' }).paper, undefined)
})
test('every flower in the bouquets has a garden number, a card and a preview', () => {
  const ids = [16, 17, 18, 19, 20, 21, 22]
  const paths = ids.map((specimen) => previewOf({ specimen }).path)
  assert.deepEqual(paths, ['sego-lily', 'peony', 'daisy', 'iris', 'cherry-blossom', 'dahlia', 'calla-lily'].map((p) => 'flower/' + p))
  assert.equal(new Set(previews.map((p) => p.path)).size, previews.length)
  for (const p of previews) assert.ok(existsSync(new URL('../public/' + pictureOf(p), import.meta.url)), p.path)
  for (const id of ids) assert.ok(existsSync(new URL('../public/' + id + '.webp', import.meta.url)), id + '.webp')
  for (const specimen of ids) assert.equal(parseGift(new URL(giftLink({ ...base, specimen }, 'https://x.test/')).hash, order, 12)?.specimen, specimen)
  // Numbers kept for saved scenes and keepsakes never show a flower.
  for (const specimen of [11, 12, 13, 14, 15]) assert.equal(previewOf({ specimen }).path, 'made')
  assert.equal(keep.validKeepsake({ kind: 'letter', flower: 'sego-lily', text: '', wrap: true }).flower, 'sego-lily')
})
