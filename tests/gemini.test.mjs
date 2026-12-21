import test from 'node:test'
import assert from 'node:assert/strict'
import { directPlan } from '../src/gemini.ts'
import { validateRecipe, compileRecipe } from '../src/recipe.ts'
import { encodeLayers, decodeLayers } from '../src/arrangement.ts'
import { shapeAppendages, planOnline, consent } from '../src/remote.ts'
import { planScene, applyEdit } from '../src/planner.ts'
import { partStats } from '../src/parts.ts'
const scene = {
  v: 1,
  units: 'calyx',
  title: 'Sail',
  seed: 179,
  nodes: [
    {
      kind: 'part',
      id: 'sail',
      name: 'Sail',
      color: '#1166cc',
      part: {
        shape: 'membrane',
        material: 'satin',
        motion: 'wave',
        path: [
          [0, 0, 0],
          [-1, 1, 0],
          [-2, 2, 1],
          [0, 3, 0],
          [0, 0, 0],
          [2, 1, 0],
          [1, 2, -1],
          [0, 3, 0],
        ],
      },
    },
  ],
}
const opts = { key: 'temporary-test-key', text: 'a twisting sail', signal: new AbortController().signal }
const gem = (recipe) =>
  Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(recipe) }] } }] })
test('a custom double-sided surface is bounded, editable and shareable', () => {
  const draft = structuredClone(scene)
  Object.assign(draft.nodes[0].part, { travel: 999, tempo: -500 })
  const { recipe } = validateRecipe(draft)
  const items = compileRecipe(recipe)
  const spec = items[0].part
  assert.equal(spec.travel, 3)
  assert.equal(spec.tempo, -6)
  assert.deepEqual(decodeLayers(encodeLayers(items))[0].part, spec)
  assert.ok(partStats(spec).points > 5000)
  draft.nodes[0].part.path.pop()
  assert.ok(!validateRecipe(draft).recipe)
})
test('Gemini reviews a rendered draft, only sending the key to Google in the request header', async () => {
  let calls = 0
  const result = await directPlan({
    ...opts,
    reference: 'reference',
    render: async (draft) => {
      assert.equal(draft.title, 'Sail')
      return 'draft-image'
    },
    fetcher: async (url, init) => {
      assert.equal(new URL(url).hostname, 'generativelanguage.googleapis.com')
      assert.equal(init.headers['x-goog-api-key'], opts.key)
      assert.equal(init.redirect, 'error')
      assert.ok(!init.body.includes(opts.key) && !url.includes(opts.key))
      const data = JSON.parse(init.body)
        .contents[0].parts.filter((p) => p.inlineData)
        .map((p) => p.inlineData.data)
      assert.deepEqual(data, calls ? ['reference', 'draft-image'] : ['reference'])
      return gem(calls++ ? { ...scene, title: 'Revised sail' } : scene)
    },
  })
  assert.equal(result.recipe.title, 'Revised sail')
  assert.equal(calls, 2)
})
test('malformed output is retried once and a failed review preserves the valid draft', async () => {
  let calls = 0
  const result = await directPlan({
    ...opts,
    render: async () => 'draft',
    fetcher: async () => [gem({}), gem(scene), new Response('', { status: 429 })][calls++],
  })
  assert.equal(result.recipe.title, 'Sail')
  assert.equal(calls, 3)
})
test('personal access never retries a refusal, auth failure or exhausted quota on another provider', async () => {
  for (const response of [
    new Response('', { status: 403 }),
    new Response('', { status: 429 }),
    Response.json({ promptFeedback: { blockReason: 'SAFETY' } }),
  ]) {
    let calls = 0
    await assert.rejects(
      directPlan({
        ...opts,
        fetcher: async () => {
          calls++
          return response
        },
      }),
    )
    assert.equal(calls, 1)
  }
})
test('native wildlife can follow the pointer around a flower and change motion on request', () => {
  const layers = compileRecipe(
    planScene(
      'A floating translucent golden lotus containing a miniature galaxy, with shooting stars orbiting its petals and glowing butterflies that follow my cursor',
    ).recipe,
  )
  assert.equal(layers.length, 4)
  assert.match(layers[0].prompt, /golden lotus.*miniature galaxy.*shooting stars/)
  assert.ok(layers.slice(1).every((l) => l.part.motion === 'follow' && l.part.shape === 'butterfly'))
  const edit = applyEdit('make the butterflies spin faster', layers)
  assert.ok(edit.layers.slice(1).every((l) => l.part.motion === 'spin'))
  assert.deepEqual(edit.layers[0], layers[0])
})
test('the older hosted planner can author new curved surfaces and preserve them through edits', async () => {
  const draft = structuredClone(scene)
  draft.nodes[0].part.shape = 'sweep'
  delete draft.nodes[0].part.motion
  draft.nodes[0].name = 'Wave Surface sail'
  shapeAppendages(draft)
  assert.equal(draft.nodes[0].part.shape, 'membrane')
  assert.equal(draft.nodes[0].part.motion, 'wave')
  const store = new Map()
  const config = {
    endpoint: 'https://example.org/plan',
    storage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
    fetch: async (_, init) => {
      const payload = JSON.parse(init.body)
      assert.equal(payload.scene.nodes[0].part.shape, 'sweep')
      delete payload.scene.nodes[0].part.motion
      return Response.json({ recipe: payload.scene })
    },
  }
  consent(config, true)
  const res = await planOnline('make it move', undefined, config, draft)
  assert.equal(res.recipe.nodes[0].part.motion, 'wave')
  assert.equal(res.recipe.nodes[0].part.shape, 'membrane')
})
