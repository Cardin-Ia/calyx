import assert from 'node:assert/strict'
import test from 'node:test'
import { cutScene } from '../src/scene.ts'

const n = 512
// Discs on the studio backdrop: [x, y, radius, color].
function photo(discs, wall = 208) {
  const data = new Uint8ClampedArray(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let c = [wall, wall, wall + 2]
    for (const [cx, cy, r, color] of discs) if (Math.hypot(x - cx, y - cy) < r) c = color
    data.set([...c, 255], (y * n + x) * 4)
  }
  return { data, width: n, height: n }
}
test('two subjects that barely touch are both kept in the cutout', () => {
  const { alpha, parts } = cutScene(photo([[160, 200, 80, [30, 120, 60]], [312, 260, 82, [240, 140, 170]]]))
  assert.equal(parts, 2)
  assert.equal(alpha[200 * n + 160], 255)
  assert.equal(alpha[260 * n + 312], 255)
  assert.equal(alpha[20 * n + 20], 0)
})
test('a single subject is left to the 3D service', () => {
  assert.equal(cutScene(photo([[256, 256, 120, [200, 40, 40]]])).parts, 1)
})
test('a small extra does not make a scene', () => {
  assert.equal(cutScene(photo([[220, 256, 120, [200, 40, 40]], [440, 256, 22, [40, 40, 40]]])).parts, 1)
})
test('backdrop trapped in a ring is opened', () => {
  const { alpha } = cutScene(photo([[150, 256, 100, [40, 90, 160]], [150, 256, 40, [208, 208, 210]], [390, 256, 80, [220, 60, 60]]]))
  assert.equal(alpha[256 * n + 150], 0)
  assert.equal(alpha[256 * n + 80], 255)
})
