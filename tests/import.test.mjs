// Pure geometry and file matching. Real files in every format are checked in
// a browser, because the loaders need one.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sampleSurfaces, cornerNormals, dropSpecks, weld } from '../src/mesh.ts'
import { bloom, join, locate, mainModel, shaded, share, unsupported } from '../src/geometry.ts'

// A unit cube as loose triangles, the way STL stores it.
const cube = (size = 1) => {
  const position = []
  for (const axis of [0, 1, 2]) for (const side of [0, 1]) {
    const [u, w] = [(axis + 1) % 3, (axis + 2) % 3]
    const corner = (a, b) => { const p = [0, 0, 0]; p[axis] = side; p[u] = a; p[w] = b; return p.map((v) => v * size) }
    const c = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)]
    for (const i of side ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) position.push(...c[i])
  }
  return { position: Float32Array.from(position), index: Uint32Array.from({ length: 36 }, (_, i) => i) }
}
test('loose triangles are joined whatever units the file uses', () => {
  for (const size of [0.001, 1, 5000]) {
    const p = share(cube(size))
    assert.equal(p.position.length / 3, 8)
    assert.equal(p.index.length, 36)
  }
  assert.equal(weld([{ data: [0, 0, 1, 1, 0, 0], width: 2 }], 3).count, 2)
})
test('a cube keeps crisp edges and outward normals at any scale', () => {
  for (const size of [0.001, 1, 5000]) {
    const { position, index } = cube(size)
    const n = cornerNormals(position, index)
    for (let i = 0; i < n.length; i += 3) {
      assert.ok(Math.max(...[0, 1, 2].map((j) => Math.abs(n[i + j]))) > 0.999)
      const out = [0, 1, 2].reduce((t, j) => t + n[i + j] * (position[i + j] / size - 0.5), 0)
      assert.ok(out > 0.49)
    }
    assert.equal(shaded(share(cube(size))).position.length / 3, 24, 'four corners on each of six faces')
  }
})
test('collapsed triangles are dropped and parts join with the right offsets', () => {
  const flat = share({ position: Float32Array.from([0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0]), index: Uint32Array.from([0, 1, 2, 0, 1, 3]) })
  assert.equal(flat.index.length, 3)
  const one = shaded(share(cube())), two = { ...shaded(share(cube())), color: new Float32Array(72).fill(0.5) }
  const all = join([one, two])
  assert.equal(Math.min(...all.index.slice(36)), 24)
  assert.deepEqual([all.color[0], all.color[72]], [1, 0.5], 'uncolored parts stay white')
})
test('only parts without color bloom, from the base to the top of the whole model', () => {
  const bare = { ...share(cube()), bare: true }, painted = { ...share(cube()), color: new Float32Array(24).fill(0.25) }
  bloom([bare, painted])
  assert.ok(painted.color.every((v) => v === 0.25))
  const at = (y) => { const i = bare.position.findIndex((v, k) => k % 3 === 1 && v === y) - 1; return [...bare.color.slice(i, i + 3)] }
  assert.ok(at(1).every((v, j) => v > at(0)[j]))
})
test('cut-out textures leave holes and vertex colors are blended', () => {
  const quad = { position: [0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], index: [0, 1, 2, 0, 2, 3], uv: [0, 0, 1, 0, 1, 1, 0, 1], tone: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], color: () => [1, 1, 1] }
  const whole = sampleSurfaces([quad], 4000).points.getAttribute('position').count
  const cut = sampleSurfaces([{ ...quad, solid: (u) => u < 0.5 }], 4000).points
  assert.ok(Math.abs(cut.getAttribute('position').count / whole - 0.5) < 0.02)
  const p = cut.getAttribute('position')
  for (let i = 0; i < p.count; i++) assert.ok(p.getX(i) <= 1e-6)
  assert.equal(cut.getAttribute('tint').getY(3), 0)
})
test('companion files are matched by the closest name', () => {
  const have = ['Elf/textures/wood.png', 'Elf/old/wood.png', 'Elf/My Skin.JPG']
  assert.equal(locate('C:\\art\\textures\\WOOD.png', have), have[0])
  assert.equal(locate('./old/wood.png', have), have[1])
  assert.equal(locate('my%20skin.jpg', have), have[2])
  assert.equal(locate('https://evil.example/a/none.png', have), undefined)
  assert.equal(locate('100%.png', ['100%.png']), '100%.png')
})
test('the model is picked out of a mixed set, with helpful refusals', () => {
  const f = (name, size = 1) => ({ name, size })
  assert.equal(mainModel([f('a.png'), f('a.mtl'), f('A.OBJ')]).name, 'A.OBJ')
  assert.equal(mainModel([f('small.stl', 1), f('big.stl', 9)]).name, 'big.stl')
  assert.equal(mainModel([f('part.stp')]).name, 'part.stp')
  assert.equal(mainModel([f('a.png')]), undefined)
  assert.match(unsupported(['x.blend']), /Blender.*GLB/)
  assert.match(unsupported(['x.mtl']), /\.obj/)
  assert.match(unsupported(['x.exe']), /not supported/)
})
test('imports have no way to reach the network', () => {
  const source = readFileSync(new URL('../src/convert.ts', import.meta.url), 'utf8')
  // Every loader that can request a file is given the closed library.
  for (const m of source.matchAll(/new (GLTFLoader|FBXLoader|OBJLoader|MTLLoader|ColladaLoader|USDLoader|ThreeMFLoader|AMFLoader|TDSLoader|VRMLLoader)\((\w*)\)/g)) assert.equal(m[2], 'manager', m[1])
  assert.ok(!/https?:\/\//.test(source.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')))
})

test('only specks that float clear of a generated model are dropped', () => {
  const piece = (x, size) => { const p = shaded(share(cube(size))); return { ...p, position: p.position.map((v, i) => v + (i % 3 === 0 ? x : 0)) } }
  const body = piece(0, 1), at = piece
  const near = join([body, at(1.005, 0.01)]), far = join([body, at(1.1, 0.01)]), big = join([body, at(1.5, 0.2)])
  assert.equal(dropSpecks(near.position, near.index).length, 72, 'a small part close to the body stays')
  assert.deepEqual([...dropSpecks(far.position, far.index)], [...far.index.slice(0, 36)], 'a speck in the air goes')
  assert.equal(dropSpecks(big.position, big.index).length, 72, 'a separate object stays')
})
