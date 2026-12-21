import { test } from 'node:test'
import assert from 'node:assert/strict'
import { edgeMask, pack, unpack, alphaMask, threshold } from '../src/cutout.ts'

function fixture(width, height, pixel) {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set(pixel(x, y), 4 * (y * width + x))
  return { data, w: width, h: height }
}

test('a subject touching the corner is not sampled as a second background color', () => {
  const image = fixture(80, 80, (x, y) =>
    x * x + y * y < 12 * 12 ? [85, 21, 140, 255] : [250 + (x % 6), 252, 251, 255],
  )
  const edges = edgeMask(image)
  const mask = threshold(image, edges.mask)
  assert.equal(edges.plain, true)
  assert.equal(mask[0], 1)
  assert.equal(mask[12], 0)
  assert.equal(mask[6399], 0)
})

test('edge removal keeps an enclosed detail that matches the background', () => {
  const image = fixture(31, 31, (x, y) => {
    const r = Math.hypot(x - 15, y - 15)
    return r < 9 && r > 5 ? [121, 24, 187, 255] : [235, 235, 231, 255]
  })
  const mask = threshold(image, edgeMask(image).mask)
  assert.equal(mask[0], 0)
  assert.equal(mask[15 * 31 + 15], 1)
  assert.equal(mask[15 * 31 + 21], 1)
})

test('varied backgrounds are routed to subject detection', () => {
  const image = fixture(80, 80, (x, y) => [x * 3, y * 3, 10, 255])
  assert.equal(edgeMask(image).plain, false)
})

test('respect alpha even with a high subject score', () => {
  const image = fixture(2, 2, (x, y) => [0, 0, 0, x === y ? 0 : 255])
  assert.deepEqual(threshold(image, new Uint8Array(4).fill(255)), threshold(image, alphaMask(image)))
})

test('gallery mask and undo snapshots preserve every pixel, including the partial last byte', () => {
  const mask = Uint8Array.from({ length: 701 }, (_, i) => Number(i % 5 === 0))
  assert.deepEqual(unpack(pack(mask), mask.length), mask)
  assert.throws(() => unpack(pack(mask), mask.length + 8))
})
