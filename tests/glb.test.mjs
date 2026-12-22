import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const source = readFileSync(new URL('../src/glb.ts', import.meta.url), 'utf8')
test('generated models are shown from the front, without a half turn', () => {
  assert.doesNotMatch(source, /Math\.PI/)
})
test('the view tilts toward the viewer, so a turning model never leans', () => {
  assert.match(readFileSync(new URL('../src/light.ts', import.meta.url), 'utf8'), /rotation\.order = 'XYZ'/)
  assert.doesNotMatch(readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8'), /YXZ/)
})
