import test from 'node:test'
import assert from 'node:assert/strict'
import { planScene, applyEdit, looksLikeEdit } from '../src/planner.ts'
import { compileRecipe, validateRecipe, limits } from '../src/recipe.ts'
import { partStats } from '../src/parts.ts'
import { partShapes } from '../src/part.ts'
import { encodeLayers, decodeLayers, arrangementId } from '../src/arrangement.ts'
import { giftLink, parseGift } from '../src/note.ts'
import { effects, design } from '../src/design.ts'

const build = (text) => {
  const plan = planScene(text)
  assert.ok(plan.recipe, 'expected a recipe for ' + text)
  return compileRecipe(plan.recipe)
}
const count = (layers, test) => layers.filter(test).length

test('a golden flower with effects stays a single legible design', () => {
  const plan = planScene('A golden flower with orbiting stars shooting by with a fiery glow.')
  assert.equal(plan.simple, true)
  assert.equal(plan.recipe, undefined)
  const fx = effects('A golden flower with orbiting stars shooting by with a fiery glow.')
  assert.equal(fx & 7, 7)
  assert.equal(design('A golden flower with orbiting stars').base, 0xffb62e)
})
test('reed and cattail by a pond are separate habits with water and no daisy', () => {
  const layers = build('A reed and a cattail beside a pond with fireflies.')
  const pond = layers.find((l) => l.part?.shape === 'pond')
  assert.ok(pond)
  assert.equal(pond.part.fx & 128, 128)
  const plants = layers.filter((l) => l.kind === 'flower')
  assert.deepEqual(
    plants.map((l) => l.name),
    ['reed', 'cattail'],
  )
  assert.ok(plants.every((l) => !/daisy|flower|bloom/.test(l.prompt)))
  assert.ok(effects(plants.map((l) => l.prompt).join(' ')) & 16, 'fireflies kept')
  assert.deepEqual(design(plants[0].prompt).growth.parts, [1])
  assert.deepEqual(design(plants[1].prompt).growth.parts, [0])
})
test('obsidian rose keeps veins and embers and gets its own hollow crescent vessel', () => {
  const layers = build(
    'A translucent obsidian rose with molten gold veins, falling embers and a crescent crystal vase.',
  )
  const vase = layers.find((l) => l.part?.shape === 'crescent')
  const rose = layers.find((l) => l.kind === 'flower')
  assert.ok(vase && rose)
  assert.equal(vase.part.material, 'crystal')
  assert.equal(rose.parent, vase.id)
  const d = design(rose.prompt)
  assert.equal(d.vein, 0xffb62e)
  assert.equal(d.translucent, true)
  const fx = effects(rose.prompt)
  assert.equal(fx & (4 | 256 | 512), 4 | 256 | 512)
  const stats = partStats(vase.part)
  assert.ok(stats.meshes >= 2, 'hollow mesh shell plus rim')
  assert.ok(rose.y > vase.y, 'the rose stands in the mouth')
})
test('a terrarium contains a fern, mushrooms and a lantern resting on its floor', () => {
  const layers = build('A glass terrarium containing a miniature fern, mushrooms and a tiny brass lantern.')
  const shapes = layers.map((l) => l.part?.shape ?? l.name)
  assert.deepEqual(shapes, ['terrarium', 'fern', 'mushroom', 'lantern'])
  const [dome, fern, mush, lamp] = layers
  const floor = dome.y - 1.05 * dome.scale
  for (const [l, base] of [
    [mush, 0],
    [lamp, 0],
  ])
    assert.ok(Math.abs(l.y - base * l.scale - floor) < 0.02, 'contact ' + l.name)
  assert.ok(Math.abs(fern.y - 3.85 * fern.scale - floor) < 0.02, 'fern roots in soil')
  assert.ok(lamp.scale < dome.scale && mush.scale < dome.scale, 'plausible scale')
  assert.equal(lamp.part.fx & 1024, 1024)
  for (const l of [mush, lamp])
    assert.ok(Math.hypot(l.x - dome.x, l.z - dome.z) < 1.4 * dome.scale, 'inside the glass')
})
test('a wrapped bouquet has exact counts, and a scoped edit preserves everything else', () => {
  const text =
    'Wrap three pink tulips and two lavender sprigs in brown kraft paper, tie a velvet bow and add a handwritten card.'
  const layers = build(text)
  assert.equal(
    count(layers, (l) => l.name === 'tulip'),
    3,
  )
  assert.equal(
    count(layers, (l) => l.name === 'lavender'),
    2,
  )
  assert.ok(layers.find((l) => l.kind === 'holder' && l.style === 3))
  assert.ok(layers.find((l) => l.kind === 'ribbon' && l.style === 1))
  assert.ok(layers.find((l) => l.kind === 'card' && l.font === 1))
  assert.ok(layers.filter((l) => l.name === 'tulip').every((l) => /pink/.test(l.prompt)))
  assert.equal(new Set(layers.map((l) => l.id)).size, layers.length, 'stable unique ids')
  // A user edit made by hand must survive the conversational patch.
  layers[1].x = 0.123
  const edit = applyEdit('Make only the bow blue and move the card to the front.', layers)
  assert.equal(looksLikeEdit('Make only the bow blue and move the card to the front.'), true)
  assert.deepEqual(edit.unmatched, [])
  const bow = edit.layers.find((l) => l.kind === 'ribbon')
  const card = edit.layers.find((l) => l.kind === 'card')
  assert.equal(bow.color, '#307afa')
  assert.ok(card.z > Math.max(...edit.layers.filter((l) => l !== card).map((l) => l.z)))
  for (const [i, before] of layers.entries()) {
    if (before.kind === 'ribbon' || before.kind === 'card') continue
    assert.deepEqual(edit.layers[i], before)
  }
  const { color: _c, ...restBow } = bow
  const { color: _o, ...oldBow } = layers.find((l) => l.kind === 'ribbon')
  assert.deepEqual(restBow, oldBow)
  assert.equal(card.text, layers.find((l) => l.kind === 'card').text)
})
test('unknown objects are reported instead of becoming a flower', () => {
  const plan = planScene('a tiny teapot')
  assert.equal(plan.recipe, undefined)
  assert.equal(plan.simple, false)
  assert.deepEqual(plan.skipped, ['a tiny teapot'])
  assert.deepEqual(applyEdit('make the teapot red', build('a vase with two roses')).changed, [])
})
test('every part shape compiles to bounded geometry', () => {
  for (const shape of partShapes) {
    const s = partStats({ shape, material: 'glass', count: 48, height: 6, radius: 3, profile: Array(16).fill(2) })
    assert.ok(s.points > 0 && s.points <= 160000 + 60000, shape + ' points ' + s.points)
    for (const v of [...s.box.min.toArray(), ...s.box.max.toArray()])
      assert.ok(Number.isFinite(v) && Math.abs(v) < 16, shape + ' bounds')
  }
})
const base = { v: 1, units: 'calyx', seed: 3, title: 't', nodes: [{ id: 'a', kind: 'flower', prompt: 'rose' }] }
test('invalid and malicious recipes are rejected or neutralized', () => {
  assert.ok(validateRecipe(base).recipe)
  assert.equal(validateRecipe({ ...base, v: 2 }).recipe, undefined)
  assert.equal(validateRecipe('{nope').recipe, undefined)
  assert.equal(validateRecipe({ ...base, nodes: [] }).recipe, undefined)
  assert.equal(
    validateRecipe({
      ...base,
      nodes: [
        { id: 'a', kind: 'flower', prompt: 'x' },
        { id: 'a', kind: 'vase' },
      ],
    }).recipe,
    undefined,
  )
  assert.equal(validateRecipe({ ...base, nodes: [{ id: 'a', kind: 'script', prompt: 'x' }] }).recipe, undefined)
  assert.equal(
    validateRecipe({
      ...base,
      nodes: [
        { id: 'a', kind: 'vase', parent: 'b' },
        { id: 'b', kind: 'vase', parent: 'a' },
      ],
    }).recipe,
    undefined,
  )
  assert.equal(validateRecipe({ ...base, nodes: [{ id: 'a', kind: 'vase', parent: 'ghost' }] }).recipe, undefined)
  assert.equal(
    validateRecipe({
      ...base,
      nodes: Array.from({ length: limits.nodes + 1 }, (_, i) => ({ id: 'n' + i, kind: 'vase' })),
    }).recipe,
    undefined,
  )
  assert.equal(
    validateRecipe({
      ...base,
      nodes: [
        { id: 'a', kind: 'flower', prompt: 'rose', count: 24 },
        { id: 'b', kind: 'flower', prompt: 'x', count: 24 },
      ],
    }).recipe,
    undefined,
  )
  assert.equal(
    validateRecipe({ ...base, nodes: [{ id: 'a', kind: 'part', part: { shape: 'eval' } }] }).recipe,
    undefined,
  )
  assert.equal(validateRecipe('x'.repeat(limits.bytes + 1)).recipe, undefined)
  const r = validateRecipe({
    ...base,
    __proto__: { polluted: 1 },
    nodes: [
      {
        id: 'card',
        kind: 'card',
        text: '<img src=x onerror=alert(1)> https://evil.example/x javascript:alert(1) hi',
        fontSize: 1e9,
        scale: -5,
        at: [1e9, -1e9, NaN],
        onclick: 'alert(1)',
        shader: 'void main(){}',
      },
    ],
  }).recipe
  const card = r.nodes[0]
  assert.ok(!/[<>]|https?:|javascript:/.test(card.text))
  assert.equal(card.fontSize, 300)
  assert.equal(card.scale, 0.12)
  assert.deepEqual(card.at, [4, -4, 0])
  assert.equal(card.onclick, undefined)
  assert.equal(card.shader, undefined)
  assert.equal({}.polluted, undefined)
})
test('scenes with parts survive share links and older links still decode', () => {
  const layers = build('A glass terrarium containing a miniature fern, mushrooms and a tiny brass lantern.')
  const decoded = decodeLayers(encodeLayers(layers))
  const key = (l) => ({
    id: l.id,
    name: l.name,
    parent: l.parent,
    part: l.part,
    kind: l.kind,
    prompt: l.prompt,
    x: l.x,
    y: l.y,
    z: l.z,
    scale: l.scale,
    color: l.color,
  })
  assert.deepEqual(decoded.map(key), layers.map(key))
  assert.deepEqual(decodeLayers(encodeLayers(decoded)), decoded, 'stable round trip')
  const url = giftLink(
    {
      specimen: arrangementId,
      layers,
      note: { to: 'R', message: 'hi', from: 'C' },
      rotation: [0.1, 0.2],
      zoom: 1.2,
      ascii: false,
      moonlight: false,
      spin: false,
      settings: { hue: '0', glow: '85', speed: '90' },
    },
    'https://example.org/calyx/',
  )
  assert.ok(url.length < 6000, 'compact link ' + url.length)
  assert.equal(parseGift(new URL(url).hash, [0], 12).layers.length, layers.length)
  // A tampered part is rejected rather than rendered.
  const bad = layers.map((l) => (l.part ? { ...l, part: { shape: 'teleporter' } } : l))
  assert.equal(decodeLayers(encodeLayers(bad)), undefined)
  // A link from before recipes (20-column rows) still opens.
  const legacy = JSON.parse(JSON.stringify(build('a vase with two roses'))).map(({ id, name, parent, ...l }) => l)
  assert.equal(decodeLayers(encodeLayers(legacy)).length, legacy.length)
})
test('dandelions and small typos are understood', () => {
  for (const text of ['puff dandelion fglower', 'a dandelion clock', 'a fluffy dandelion seed puff']) {
    const plan = planScene(text)
    assert.ok(plan.recipe, text)
    assert.ok(
      compileRecipe(plan.recipe).some((l) => l.part?.shape === 'seedhead'),
      text,
    )
  }
  assert.deepEqual(planScene('puff dandelion fglower').corrected, [['fglower', 'flower']])
  const yellow = planScene('a yellow dandelion')
  assert.equal(yellow.simple, true)
  assert.match(yellow.prompt, /daisy/)
  assert.ok(planScene('a terarium with musrooms').recipe, 'typos in object names')
  assert.deepEqual(planScene('a tiny teapot').skipped, ['a tiny teapot'], 'real unknowns still reported')
})
test('absolute coordinates under a parent are not offset twice', () => {
  const { recipe } = validateRecipe({
    v: 1,
    units: 'calyx',
    seed: 1,
    title: 't',
    nodes: [
      { id: 'body', kind: 'part', at: [1, 2, 0], part: { shape: 'ellipsoid', material: 'matte' } },
      {
        id: 'head',
        kind: 'part',
        parent: 'body',
        anchor: 'center',
        at: [1.2, 2.1, 0],
        part: { shape: 'ellipsoid', material: 'matte' },
      },
      {
        id: 'hat',
        kind: 'part',
        parent: 'body',
        anchor: 'top',
        at: [0, 0.1, 0],
        part: { shape: 'ellipsoid', material: 'matte' },
      },
    ],
  })
  const [body, head, hat] = compileRecipe(recipe, { frame: false })
  assert.ok(Math.hypot(head.x - body.x, head.y - body.y) < 0.3, 'absolute position kept')
  assert.ok(hat.y > body.y, 'small offsets still snap to the anchor')
})
test('an unknown glowing subject is reported, not turned into a plant', () => {
  const plan = planScene('A glowing blue airship with long trailing sails')
  assert.ok(
    plan.skipped.some((s) => /airship/.test(s)),
    JSON.stringify(plan.skipped),
  )
  assert.equal(planScene('a golden flower with orbiting stars and a fiery glow').skipped.length, 0)
  assert.equal(planScene('a rose with glowing embers').skipped.length, 0)
})
test('repeats can form a ring hanging from a parent', () => {
  const { recipe } = validateRecipe({
    v: 1,
    units: 'calyx',
    seed: 1,
    title: 't',
    nodes: [
      { id: 'bell', kind: 'part', at: [0, 2, 0], part: { shape: 'shell', material: 'glow', height: 2 } },
      {
        id: 'tentacle',
        kind: 'part',
        parent: 'bell',
        at: [0, -1, 0],
        count: 8,
        arrange: 'ring',
        spread: 0.7,
        part: {
          shape: 'sweep',
          material: 'glow',
          path: [
            [0, 0, 0],
            [0, -2, 0],
          ],
        },
      },
    ],
  })
  const [bell, ...ring] = compileRecipe(recipe, { frame: false })
  assert.equal(ring.length, 8)
  for (const t of ring) {
    assert.ok(Math.abs(t.y - (bell.y - 1)) < 0.1, 'hangs from the bell')
    assert.ok(Math.abs(Math.hypot(t.x - bell.x, t.z - bell.z) - 0.7) < 0.01, 'on the ring')
  }
  assert.equal(
    validateRecipe({ ...recipe, nodes: [{ ...recipe.nodes[0], arrange: 'spiral-of-doom' }] }).recipe.nodes[0]
      .arrange,
    undefined,
  )
})

test('a jellyfish is a connected, editable sculpture, including after a gift round trip', () => {
  const layers = build('a blue jellyfish')
  assert.equal(layers.length, 1)
  assert.equal(layers[0].part.shape, 'jellyfish')
  assert.equal(layers[0].color, '#307afa')
  const edited = applyEdit('Make the tentacles longer and pink', layers)
  assert.equal(edited.layers[0].part.tip, '#fe74aa')
  assert.ok(edited.layers[0].part.width > layers[0].part.width)
  const restored = decodeLayers(encodeLayers(edited.layers))
  assert.deepEqual(restored[0].part, edited.layers[0].part)
  const stats = partStats(layers[0].part)
  assert.ok(stats.points > 120000)
  assert.ok(stats.box.max.x - stats.box.min.x > 3.9)
  assert.ok(stats.box.max.y - stats.box.min.y > 6)
})
test('curved tapered lofts stay finite and use their cross-section aspect', () => {
  const shape = {
    shape: 'sweep',
    material: 'matte',
    radius: 0.4,
    path: [
      [0, 0, 0],
      [0, 1, 0],
      [0, 2, 0],
    ],
    profile: [0, 1, 0.7, 0],
  }
  const round = partStats(shape)
  const flat = partStats({ ...shape, width: 0.1 })
  const area = ({ box }) => (box.max.x - box.min.x) * (box.max.z - box.min.z)
  assert.ok(area(flat) < 0.15 * area(round))
  assert.ok(flat.points > 1000)
})
