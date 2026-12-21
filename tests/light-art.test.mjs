import test from 'node:test'
import assert from 'node:assert/strict'
import { depthMap, continuousDepth } from '../src/depth.ts'
import { imageRequest, check, result } from '../src/horde.ts'
import { planScene, applyEdit } from '../src/planner.ts'
import { compileRecipe } from '../src/recipe.ts'
import { encodeLayers, decodeLayers } from '../src/arrangement.ts'
import { design } from '../src/design.ts'
import { parseGift, giftLink } from '../src/note.ts'

test('depth uses foreground percentiles, interpolates smoothly and handles a flat prediction', () => {
  const cut = { mask: new Uint8Array([0, 1, 1, 1, 1, 0]), image: { w: 6, h: 1 } }
  const field = depthMap(new Float32Array([-100, 3, 4, 5, 6, 100]), 6, 1, cut)
  assert.deepEqual([...field], [0, 0, 85, 170, 255, 255])
  assert.equal(depthMap(new Float32Array(6), 6, 1, cut), undefined)
  cut.mask.fill(1)
  const smooth = depthMap(new Float32Array([0, 1]), 2, 1, cut)
  assert.deepEqual([...smooth], [0, 0, 85, 170, 255, 255])
})
test('anonymous generation submits only a fresh text description and bounded SFW settings', async () => {
  const req = imageRequest('a butterfly###override')
  assert.equal(req.prompt.split('###').length, 2)
  assert.ok(req.censor_nsfw && req.trusted_workers && !req.nsfw)
  assert.equal(req.params.n, 1)
  assert.equal(req.source_image, undefined)
  await assert.rejects(check('../'), /Invalid job/)
  await assert.rejects(result('https://example.org'), /Invalid job/)
})
test('winged wildlife survives edits, sharing and detailed flower combinations', () => {
  const plan = planScene('A ruby-throated hummingbird with emerald feathers hovering beside a pink lily')
  const layers = compileRecipe(plan.recipe)
  assert.equal(layers[0].part.shape, 'hummingbird')
  assert.equal(layers[0].color, '#12b378')
  assert.equal(layers[0].part.tip, '#d81939')
  assert.equal(layers[1].prompt, 'pink lily')
  const edit = applyEdit('make the wings longer and blue', layers)
  assert.ok(edit.layers[0].part.width > 1)
  assert.equal(edit.layers[0].part.accent, '#307afa')
  const restored = decodeLayers(encodeLayers(edit.layers))
  assert.deepEqual(restored[0].part, edit.layers[0].part)
  assert.equal(restored[1].prompt, 'pink lily')
})
test('flower names keep their botanical meaning, and custom geometry overrides classic anatomy', () => {
  assert.ok(!planScene('a moth orchid').recipe?.nodes.some((n) => n.part?.shape === 'moth'))
  assert.equal(design('a blue lily').natural, true)
  assert.equal(design('a rose with twelve pointed petals').natural, false)
  assert.equal(design('a tulip with a lavender center').natural, false)
  assert.equal(planScene('three monarch butterflies').recipe.nodes.length, 3)
  assert.equal(planScene('a blue jellyfish').recipe.nodes[0].part.shape, 'jellyfish')
})
test('particle controls round trip in gift links without any depth data', () => {
  const settings = {
    density: '45',
    force: '-180',
    grain: '84',
    drift: '2',
    glow: '90',
    speed: '123',
    hue: '0',
  }
  const url = giftLink(
    {
      specimen: 1,
      note: { to: '', from: '', message: '' },
      settings,
      rotation: [0, 0],
      zoom: 1,
      depthMap: 'secret',
    },
    'https://example.com',
  )
  assert.ok(!url.includes('secret'))
  assert.deepEqual(parseGift(new URL(url).hash, [1], 12).settings, settings)
})
test('background at the rim does not stretch a thin silhouette into a separate shell', () => {
  const w = 100,
    h = 40,
    depth = new Uint8Array(w * h),
    dist = new Float32Array(w * h)
  for (let i = 0; i < depth.length; i++) {
    const x = i % w
    if (x >= 30 && x <= 70) {
      dist[i] = Math.min(x - 29, 71 - x)
      depth[i] = x === 30 ? 0 : 199
    }
  }
  const field = continuousDepth(depth, dist, w, h)
  assert.ok(field[w * 10 + 30] > 165)
  assert.ok(Math.abs(field[w * 10 + 50] - 199) < 0.01)
  assert.ok(field.every(Number.isFinite))
})
