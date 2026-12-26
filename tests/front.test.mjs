import test from 'node:test'
import assert from 'node:assert/strict'
import { findFront, subject } from '../src/front.ts'
import { tintGlass } from '../src/mesh.ts'

// An upright figure with a red face on +z, a blue back and one arm on +x.
function figure() {
  const at = [], tint = []
  const block = (c, half, color) => {
    for (let i = 0; i < 9000; i++) {
      const p = [0, 1, 2].map((j) => c[j] + half[j] * (2 * ((i * [0.7548, 0.5698, 0.3247][j]) % 1) - 1)), axis = i % 3
      p[axis] = c[axis] + half[axis] * (i % 2 ? 1 : -1)
      at.push(...p)
      tint.push(...color(p))
    }
  }
  block([0, 0, 0], [0.3, 0.9, 0.2], (p) => (p[2] > 0.19 ? [0.9, 0.2, 0.2] : p[2] < -0.19 ? [0.2, 0.2, 0.9] : [0.6, 0.6, 0.6]))
  block([0.5, 0.4, 0], [0.25, 0.08, 0.08], () => [0.9, 0.9, 0.9])
  return [Float32Array.from(at), Float32Array.from(tint)]
}
const turn = (at, a) => at.map((_, i) => { const k = i - (i % 3), x = at[k], z = at[k + 2]; return [x * Math.cos(a) + z * Math.sin(a), at[k + 1], z * Math.cos(a) - x * Math.sin(a)][i % 3] })
// The studio picture: a grey sweep, a soft shadow and the figure from the front.
function photo(hard = false) {
  const n = 128, data = new Uint8ClampedArray(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const X = (x / n - 0.5) * 2.6, Y = (0.5 - y / n) * 2.6
    let c = [190, 190, 192].map((v) => v - (Y < -0.8 ? 30 * Math.exp(-X * X * 3) * Math.min(1, (-0.8 - Y) * 5) : 0))
    if (Math.abs(X) < 0.3 && Math.abs(Y) < 0.9) c = [230, 50, 50]
    else if (X > 0.25 && X < 0.75 && Math.abs(Y - 0.4) < 0.08) c = [232, 232, 232]
    else if (hard && X > -0.2 && X < 1.2 && Y > -1.05 && Y < -0.75) c = [112, 112, 110]
    data.set([...c, 255], (y * n + x) * 4)
  }
  return { data, width: n, height: n }
}
test('the pictured side is found whichever way a model arrives', () => {
  const [at, tint] = figure(), picture = photo()
  for (const quarter of [0, 1, 2, 3]) {
    const arrived = (quarter * Math.PI) / 2
    const total = ((findFront(turn(at, arrived), tint, picture) + arrived) * 180) / Math.PI % 360
    assert.ok(Math.min(total, 360 - total) <= 15.5, `arrived at ${quarter * 90}, ended at ${total}`)
  }
})
test('a hard shadow on the floor does not turn a model around', () => {
  const [at, tint] = figure(), picture = photo(true)
  for (const arrived of [0, Math.PI]) {
    const total = ((findFront(turn(at, arrived), tint, picture) + arrived) * 180) / Math.PI % 360
    assert.ok(Math.min(total, 360 - total) <= 15.5, `ended at ${total}`)
  }
})
test('pale parts and soft shadows are told apart', () => {
  const { mask } = subject(photo())
  const share = mask.reduce((a, b) => a + b, 0) / mask.length
  assert.ok(share > 0.3 && share < 0.42, String(share))
})
test('a blank picture leaves the model as it came', () => {
  const [at, tint] = figure()
  assert.equal(findFront(at, tint, { data: new Uint8ClampedArray(64 * 64 * 4).fill(200), width: 64, height: 64 }), 0)
})
test('glass in a generated picture turns dark, everything else is untouched', () => {
  const px = new Uint8ClampedArray([255, 255, 255, 0, 200, 40, 40, 255, 255, 255, 255, 128])
  assert.equal(tintGlass(px), true)
  assert.deepEqual([...px.slice(0, 8)], [26, 30, 38, 255, 200, 40, 40, 255])
  assert.ok(px[8] < 150 && px[11] === 255)
  assert.equal(tintGlass(new Uint8ClampedArray([9, 9, 9, 255])), false)
})
