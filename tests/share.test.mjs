import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { giftLink } from '../src/note.ts'
import { front, home, pictureOf, previewOf, previews, sharePage } from '../src/share.ts'
import { seals, waxAt } from '../src/seals.ts'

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
