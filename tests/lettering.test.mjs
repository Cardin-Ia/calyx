import test from 'node:test'
import assert from 'node:assert/strict'
import { BufferAttribute, BufferGeometry } from 'three'
import { typeset } from '../src/lettering.ts'

// A curved petal, wide in the middle and pointed at both ends.
function petal(size = 1, directed = true, x0 = 0) {
  const n = 24
  const at = [], st = [], tint = [], index = []
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const t = j / n, u = (i / n) * 2 - 1
      at.push(x0 + size * u * 0.5 * Math.sin(Math.PI * t), size * t, size * 0.2 * u * u * Math.sin(Math.PI * t))
      st.push(...(directed ? [t, i / n] : [0, 0]))
      tint.push(t, 0, 1 - t)
      if (i < n && j < n) {
        const a = j * (n + 1) + i
        index.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1)
      }
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  g.setAttribute('tint', new BufferAttribute(new Float32Array(tint), 3))
  g.setAttribute('st', new BufferAttribute(new Float32Array(st), 2))
  g.setIndex(index)
  return g
}
const points = (g) => {
  const p = g.getAttribute('position')
  return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)])
}

test('letters run in even rows across a petal, in reading order', () => {
  const gap = 0.05
  const g = typeset(petal(), gap, 1e6)
  const all = points(g)
  const rows = Map.groupBy(all, (p) => p[1].toFixed(3))
  // One unit of flat petal holds 17 rows. Its cupped sides are a little longer.
  assert.ok(rows.size >= 17 && rows.size <= 21, rows.size + ' rows')
  for (const row of rows.values())
    for (let i = 1; i < row.length; i++) {
      const step = Math.hypot(row[i][0] - row[i - 1][0], row[i][2] - row[i - 1][2])
      assert.ok(row[i][0] > row[i - 1][0], 'left to right')
      assert.ok(step > gap * 0.6 && step < gap * 1.6, 'step ' + step)
    }
  // Every letter lies on the petal and takes the color found there.
  const tint = g.getAttribute('tint')
  all.forEach(([, y], i) => assert.ok(Math.abs(tint.getX(i) - y) < 1e-4))
  assert.equal(g.getAttribute('sort').getX(5), 5)
})
test('a surface without a direction is still covered evenly', () => {
  const gap = 0.06
  const all = points(typeset(petal(1, false), gap, 1e6))
  assert.ok(all.length > 90, all.length + ' letters')
  for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(...all[i].map((x, k) => x - all[j][k])) > gap * 0.8)
})
test('the number of letters stays within its limit', () => {
  const g = typeset(petal(8), 0.02, 3000)
  assert.ok(g.getAttribute('position').count < 3300)
  assert.ok(g.userData.gap > 0.02)
})
