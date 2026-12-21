import test from 'node:test'
import assert from 'node:assert/strict'
import { Cloud, rgb, v } from '../src/particles.ts'

test('only petals and stems opt into richer color, even when the point buffer grows', () => {
  const cloud = new Cloud(1, 179, 2)
  const original = new Cloud(1, 179, 2)
  const color = rgb(0xf41954)
  for (const part of ['petal', undefined, 'stem', undefined, undefined]) {
    cloud.put(v(), color, 1, 0.75, part)
    original.put(v(), color, 1, 0.75)
  }
  const model = cloud.geometry()
  const reference = original.geometry()
  assert.deepEqual([...model.getAttribute('pigment').array], [1, 0, 1, 0, 0])
  assert.deepEqual(model.getAttribute('tint').array, reference.getAttribute('tint').array)
})
