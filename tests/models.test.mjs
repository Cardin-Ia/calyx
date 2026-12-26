// Plumbing only: parsing, cancellation, fallback, sign-in and sampling math.
// These use fake Spaces and say nothing about how a model looks. Visual
// evidence comes from eval/, which runs the real models.
import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleSurfaces, cornerNormals, meshExtent } from '../src/mesh.ts'
import { buildMesh, drawPicture, explain, fileUrl, imageSpaces, meshSpaces, meshSpacesFor, pictureEndpoint, run, SpaceError } from '../src/spaces.ts'
import { picturePrompt } from '../src/picture.ts'
import { handle, resetState } from '../worker/src/index.ts'
import { pictureModels } from '../worker/src/picture.ts'
import { account, challenge, clientId, finishSignIn } from '../src/auth.ts'
import { readFileSync } from 'node:fs'

const store = (init = {}) => {
  const m = new Map(Object.entries(init))
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), m }
}
function job(events, hang = false) {
  const state = { cancelled: false }
  return {
    state,
    async cancel() { state.cancelled = true },
    async *[Symbol.asyncIterator]() {
      for (const e of events) yield e
      if (hang) await new Promise(() => {})
    },
  }
}
const data = (...d) => [{ type: 'status', stage: 'pending', position: 0 }, { type: 'data', data: d }, { type: 'status', stage: 'complete' }]
const fail = (title, message) => [{ type: 'status', stage: 'error', title, message }]
const file = (name, space = 'x') => ({ url: `https://${space}.hf.space/gradio_api/file=/tmp/${name}` })
const bytes = async () => new Response(new Blob(['glTF....']))
const options = (connect, extra = {}) => ({ signal: new AbortController().signal, report: () => {}, connect, fetch: bytes, ...extra })

test('real service messages become clear, truthful errors', () => {
  const quota = explain({ title: 'ZeroGPU quota exceeded', message: 'You have exceeded your ZeroGPU quota (180s requested vs. 180s left). Try again in 23:59:58. Authenticate with a Hugging Face token for more quota' })
  assert.deepEqual([quota.kind, quota.retry], ['quota', 'in 24 hours'])
  assert.match(quota.message, /reserves 180 seconds and 180 are left/)
  assert.equal(explain({ message: 'quota exceeded. Try again in 2:07:10' }).retry, 'in 2 h 7 min')
  const unknown = explain({ message: 'You have exceeded your free ZeroGPU quota (60s requested vs. 0s left). Try again in 0:00:00.' })
  assert.deepEqual([unknown.kind, unknown.retry], ['quota', undefined], 'never promises a retry time it was not given')
  const runs = explain({ title: 'ZeroGPU quota exceeded', message: 'You have exceeded your ZeroGPU runs limit.' })
  assert.deepEqual([runs.kind, runs.retry], ['quota', undefined])
  assert.match(runs.message, /all your free Hugging Face runs/)
  assert.match(unknown.message, /all your free Hugging Face runs/, 'older Spaces word the same limit as zero seconds')
  assert.equal(explain({ title: 'ZeroGPU illegal duration', message: 'The requested GPU duration (360s) is larger than the maximum allowed.' }).kind, 'down')
  assert.equal(explain({ message: '404: Not Found' }).kind, 'down')
  assert.equal(explain(new DOMException('x', 'AbortError')).kind, 'cancelled')
  assert.equal(explain({ message: 'CUDA assertion' }).kind, 'bad')
})
test('the description reaches the picture model unaltered and first', () => {
  for (const text of ['a green dragon with open wings', 'three blue mugs, one cracked']) assert.ok(picturePrompt(text + '. ').startsWith(text + '. Show everything'))
  assert.equal(imageSpaces[0].args('p', 5).seed, 5)
  assert.equal(imageSpaces[0].args('p', 5).random_seed, false)
})
test('a service that is down falls back to its mirror; exhausted quota does not', async () => {
  const seen = []
  const picture = await drawPicture('a mug', 7, options(async (space) => {
    seen.push(space)
    return { submit: () => job(space === imageSpaces[0].id ? fail('', '404: Not Found') : data(file('a.webp'))) }
  }))
  assert.deepEqual(seen, imageSpaces.map((s) => s.id))
  assert.equal(picture.space, imageSpaces[1].id, 'reports the service actually used')
  seen.length = 0
  await assert.rejects(drawPicture('a mug', 7, options(async (space) => (seen.push(space), { submit: () => job(fail('ZeroGPU quota exceeded', 'quota')) }))), (e) => e.kind === 'quota')
  assert.equal(seen.length, 1, 'quota is not dodged by switching services')
})
const site = 'https://cardin-ia.github.io'
const jpeg = btoa(String.fromCharCode(0xff, 0xd8, 0xff, 0xe0, 1, 2, 3))
const ask = (body, headers = {}) => new Request('https://w.dev/picture', { method: 'POST', headers: { origin: site, 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) })
const ai = (run) => ({ ALLOWED_ORIGINS: site, AI: { run } })
test('the worker draws a picture from fixed wording and reports the model used', async () => {
  resetState()
  let model, form
  const res = await handle(ask({ v: 1, text: 'a green mug', seed: 9 }), ai(async (m, input) => {
    model = m
    form = await new Response(input.multipart.body, { headers: { 'content-type': input.multipart.contentType } }).formData()
    return { image: jpeg }
  }))
  assert.deepEqual([res.status, res.headers.get('content-type'), res.headers.get('x-calyx-model')], [200, 'image/jpeg', pictureModels.klein])
  assert.equal(model, pictureModels.klein)
  assert.deepEqual([form.get('prompt'), form.get('seed'), form.get('width'), form.get('height')], [picturePrompt('a green mug'), '9', '1024', '1024'])
  assert.equal((await res.arrayBuffer()).byteLength, 7)
  let plain
  await handle(ask({ v: 1, text: 'a green mug', seed: 9, model: 'schnell' }), ai(async (_, input) => ((plain = input), { image: jpeg })))
  assert.deepEqual(Object.keys(plain).sort(), ['prompt', 'steps'], 'the live schema rejects anything else')
})
test('the picture route is narrow, capped and never tries to get around an empty allowance', async () => {
  resetState()
  let calls = 0
  const env = ai(async () => (calls++, { image: jpeg }))
  const status = async (body, headers, e = env) => (await handle(ask(body, headers), e)).status
  assert.equal(await status({ v: 1, text: 'a mug' }, { origin: 'https://evil.example' }), 403)
  assert.equal(await status({ v: 1, text: 'see https://evil.example' }), 400)
  assert.equal(await status({ v: 1, text: 'x'.repeat(1201) }), 400)
  assert.equal(await status({ v: 1, text: 'a mug', model: '@cf/other' }), 400)
  assert.equal(await status({ v: 1, text: 'a mug', model: 'toString' }), 400)
  assert.equal(await status({ v: 1, text: 'a mug' }, {}, { ALLOWED_ORIGINS: site }), 503)
  assert.equal(await status({ v: 1, text: 'a mug' }, {}, { ...env, PICTURES_ENABLED: 'false' }), 503)
  assert.equal(calls, 0)
  assert.equal(await status({ v: 1, text: 'a mug' }, {}, { ...env, PICTURE_DAILY: '1' }), 200)
  assert.equal(await status({ v: 1, text: 'a mug' }, {}, { ...env, PICTURE_DAILY: '1' }), 429)
  resetState(); calls = 0
  const failing = (message) => ai(async () => { calls++; throw Error(message) })
  assert.equal(await status({ v: 1, text: 'a mug' }, {}, failing('4006: you have used up your daily free allocation of 10,000 neurons')), 429)
  assert.equal(calls, 1)
  assert.equal(await status({ v: 1, text: 'a mug' }, {}, failing('3030: Input prompt has been flagged')), 422)
  calls = 0
  const down = await handle(ask({ v: 1, text: 'a private mug' }), failing('3040: Capacity temporarily exceeded for a private mug'))
  assert.equal(calls, 2, 'a busy model falls back to the second')
  assert.deepEqual([down.status, (await down.json()).tried], [503, ['klein: transient 3040', 'schnell: transient 3040']])
})
test('the site uses the Worker first, then the visitor’s own runs, and respects a refusal', async () => {
  assert.equal(pictureEndpoint('https://p.example.workers.dev/plan'), 'https://p.example.workers.dev/picture')
  for (const bad of [undefined, '', 'http://p.dev/plan', 'https://p.dev/other', 'https://u:p@p.dev/plan']) assert.equal(pictureEndpoint(bad), undefined)
  const spaces = []
  const connect = async (s) => (spaces.push(s), { submit: () => job(data(file('a.webp'))) })
  const draw = (reply, extra = {}) => drawPicture('a mug', 7, options(connect, { pictures: 'https://w.dev/picture', fetch: async (url, init) => (url === 'https://w.dev/picture' ? reply(JSON.parse(init.body)) : bytes()), ...extra }))
  const made = await draw((body) => (assert.deepEqual(body, { v: 1, text: 'a mug', seed: 7 }), new Response('jpg', { headers: { 'content-type': 'image/jpeg', 'x-calyx-model': pictureModels.klein } })))
  assert.deepEqual([made.space, spaces], [pictureModels.klein, []])
  for (const code of [404, 429, 503]) assert.equal((await draw(() => new Response('{}', { status: code }))).space, imageSpaces[0].id)
  spaces.length = 0
  await assert.rejects(draw(() => new Response('{}', { status: 422 })), (e) => e.kind === 'refused')
  const control = new AbortController()
  const waiting = draw(() => new Promise(() => {}), { signal: control.signal })
  control.abort()
  await assert.rejects(waiting, (e) => e.kind === 'cancelled')
  assert.deepEqual(spaces, [], 'neither a refusal nor a cancel spends the visitor’s run')
})
test('a mesh is built from the approved picture, in one reservation first, and failure returns nothing', async () => {
  const calls = []
  const picture = new Blob(['png'])
  const reply = (endpoint) => (endpoint === '/preprocess_image' ? data(file('cut.webp')) : /glb$/.test(endpoint) ? data(file('m.glb')) : data('<div>'))
  const connect = (broken) => async (space) => ({ submit: (endpoint, args) => (calls.push([space, endpoint, args]), job(space === broken ? fail('', '404: Not Found') : reply(endpoint))) })
  const mesh = await buildMesh(picture, 3, options(connect()))
  assert.deepEqual(calls.map((c) => c[1]), ['/image_to_glb'])
  assert.deepEqual([calls[0][2].image, calls[0][2].seed], [picture, 3])
  assert.equal(mesh.space, meshSpaces[0].id)
  calls.length = 0
  const second = await buildMesh(picture, 3, options(connect(meshSpaces[0].id)))
  assert.deepEqual(calls.map((c) => c[1]), ['/image_to_glb', '/start_session', '/preprocess_image', '/image_to_3d', '/extract_glb'])
  assert.equal(second.space, meshSpaces[1].id, 'reports the service actually used')
  await assert.rejects(buildMesh(picture, 3, options(async () => ({ submit: () => job(data('<div>')) }))), (e) => e instanceof SpaceError && e.kind === 'bad')
  await assert.rejects(buildMesh(picture, 3, options(async () => { throw Error('Could not connect') })), (e) => e.kind === 'down')
})
test('an owner’s Space goes first only when it is a valid Space name', () => {
  assert.equal(meshSpacesFor('someone/trellis-2')[0].id, 'someone/trellis-2')
  for (const bad of [undefined, '', 'https://evil.example', 'a/b/c']) assert.equal(meshSpacesFor(bad)[0].id, 'Upsampler/trellis-2')
})
test('cancelling stops the remote job at once', async () => {
  const control = new AbortController()
  const j = job([{ type: 'status', stage: 'pending', position: 3 }], true)
  const reports = []
  const work = run({ submit: () => j }, '/generate', {}, control.signal, (t) => reports.push(t), 'Drawing')
  await new Promise((r) => setTimeout(r, 5))
  control.abort()
  await assert.rejects(work, (e) => e.kind === 'cancelled')
  assert.equal(j.state.cancelled, true)
  assert.deepEqual(reports, ['Waiting in the free queue · 3 ahead'])
})
test('progress shows the model’s own steps and silence times out', async () => {
  const seen = []
  const events = [{ type: 'status', stage: 'generating', progress_data: [{ desc: 'Sampling <b>shape', index: 3, length: 12 }] }, ...data('ok')]
  await run({ submit: () => job(events) }, '/x', {}, new AbortController().signal, (t, f) => seen.push([t, f]), 'Shaping')
  assert.deepEqual(seen[0], ['Shaping · Sampling bshape', 0.25])
  await assert.rejects(run({ submit: () => job([], true) }, '/x', {}, new AbortController().signal, () => {}, '', 15), (e) => e.kind === 'down')
})
test('files are accepted only from Spaces over HTTPS', () => {
  assert.equal(fileUrl([[{ image: file('a.png') }]]), file('a.png').url)
  assert.equal(fileUrl({ url: 'https://evil.example/m.glb' }), undefined)
  assert.equal(fileUrl({ url: 'https://evil.example/.hf.space/m.glb' }), undefined)
  assert.equal(fileUrl({ url: 'http://x.hf.space/m.glb' }), undefined)
  assert.equal(fileUrl([file('v.mp4'), file('m.glb')], /\.glb$/), file('m.glb').url)
})
test('sign-in verifies state, uses PKCE and never leaves the code in the address', async () => {
  assert.equal(await challenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'), 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM')
  const flow = JSON.stringify({ verifier: 'v', state: 's', draft: 'a fox' })
  const cleaned = []
  const back = (q, s, get) => finishSignIn(new URL('https://cardin-ia.github.io/calyx/' + q), s, get, (u) => cleaned.push(u))
  let sent
  const get = async (url, init) => (/token$/.test(url) ? ((sent = init.body), Response.json({ access_token: 'hf_oauth_x', expires_in: 28800 })) : Response.json({ preferred_username: 'cardin' }))
  const good = store({ 'calyx-hf-flow': flow })
  assert.deepEqual(await back('?code=c&state=s', good, get), { draft: 'a fox' })
  assert.equal(sent.get('code_verifier'), 'v')
  assert.equal(sent.has('client_secret'), false)
  assert.equal(account(good).name, 'cardin')
  assert.equal(account(good, Date.now() + 9e7), undefined, 'expires')
  const forged = store({ 'calyx-hf-flow': flow })
  assert.match((await back('?code=c&state=other', forged, () => assert.fail('must not exchange'))).error, /verified/)
  assert.equal(account(forged), undefined)
  assert.equal(await back('?code=c&state=s', store(), get), undefined, 'ignores codes it did not ask for')
  assert.deepEqual(new Set(cleaned), new Set(['https://cardin-ia.github.io/calyx/']))
  const doc = JSON.parse(readFileSync(new URL('../public/oauth-client.json', import.meta.url)))
  assert.equal(doc.client_id, clientId('https://cardin-ia.github.io/calyx/', ''))
  assert.equal(doc.client_secret, undefined)
  assert.equal(clientId('http://localhost:5173/', ''), undefined)
})
// A box with sides 1 × 2 × 4: known areas and normals.
const box = () => {
  const position = [], index = [], s = [0.5, 1, 2]
  for (const axis of [0, 1, 2]) for (const side of [-1, 1]) {
    const [u, w] = [(axis + 1) % 3, (axis + 2) % 3], base = position.length / 3
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0]; p[axis] = side * s[axis]; p[u] = a * s[u]; p[w] = b * s[w]; position.push(...p) }
    index.push(...(side > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((i) => i + base))
  }
  return { position, index, color: (u, v, at, n) => n.map(Math.abs) }
}
test('points spread evenly by area, keep hard edges and point outward', () => {
  const { points, scale } = sampleSurfaces([box()], 28000)
  const pos = points.getAttribute('position'), n = points.getAttribute('facing')
  assert.ok(Math.abs(pos.count - 28000) <= 1)
  const count = [0, 0, 0]
  let far = 0
  for (let i = 0; i < pos.count; i++) {
    const p = [pos.getX(i), pos.getY(i), pos.getZ(i)], f = [n.getX(i), n.getY(i), n.getZ(i)]
    const axis = f.findIndex((x) => Math.abs(x) > 0.99)
    assert.notEqual(axis, -1, 'flat faces keep flat normals')
    assert.ok(p[axis] * f[axis] > 0)
    count[axis]++
    far = Math.max(far, Math.hypot(...p))
  }
  // Faces: x 2×4×2=16, y 1×4×2=8, z 1×2×2=4.
  for (const [i, area] of [16, 8, 4].entries()) assert.ok(Math.abs(count[i] - 1000 * area) < 30, count.join())
  assert.ok(far <= meshExtent + 1e-4 && far > meshExtent * 0.97)
  assert.ok(Math.abs(scale - meshExtent / Math.hypot(0.5, 1, 2)) < 1e-6)
})
test('normals weld across texture seams and empty meshes are rejected', () => {
  const quad = [0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, -0.3, 0, 1, 0]
  const n = cornerNormals(quad, [0, 1, 2, 3, 4, 5])
  assert.deepEqual([...n.slice(3, 6)], [...n.slice(9, 12)], 'a gentle fold is smooth')
  assert.throws(() => sampleSurfaces([{ position: [0, 0, 0, 0, 0, 0, 0, 0, 0], color: () => [1, 1, 1] }], 10), /no visible surface/)
})

test('only descriptions Calyx fully understands stay on the device', async () => {
  const { growsHere, correct } = await import('../src/planner.ts')
  const other = ['a red apple', 'a cat', 'a rose gold ring', 'a cat wearing a flower crown', 'a tree house', 'a wooden bowl of fruit', 'a rock guitarist', 'a painting of a rose', 'a lamb', 'a hummingbird beside a pink lily', 'a candle', 'a marble statue of a woman holding a rose']
  for (const text of other) assert.equal(growsHere(text), false, text)
  const plants = ['a pale lavender daisy with 20 pointed petals and a gold center', 'a cascade of lilac wisteria with silver tips', 'a wilting black rose with dew', 'sunflowers in a clay pot', 'A reed and a cattail beside a pond with fireflies', 'Wrap three pink tulips and two lavender sprigs in brown kraft paper, tie a velvet bow and add a handwritten card', 'An animated luminous blue jellyfish with long violet tentacles']
  for (const text of plants) assert.equal(growsHere(text), true, text)
  assert.deepEqual(correct('a lamb and a handle').fixes, [])
})
test('“Draw another” can use the second picture model and falls back to the first', async () => {
  const sent = []
  const draw = (reply, text = 'a green mug.') => drawPicture(text, 7, { signal: new AbortController().signal, report() {}, pictures: 'https://w.dev/picture', fetch: async (_, init) => (sent.push(JSON.parse(init.body)), reply(sent.at(-1))) }, true)
  const ok = (body) => new Response(new Uint8Array(4), { headers: { 'content-type': 'image/jpeg', 'x-calyx-model': body.model ?? 'klein' } })
  assert.equal((await draw(ok)).space, 'schnell')
  assert.match(sent[0].text, /^a green mug\. Only this/)
  const back = await draw((body) => (body.model ? new Response('', { status: 503 }) : ok(body)))
  assert.equal(back.space, 'klein')
  assert.equal(sent.at(-1).text, 'a green mug.')
  const long = 'a mug '.repeat(190).trim()
  await draw(ok, long)
  assert.equal(sent.at(-1).text, long, 'a long description is never cut short')
  const before = sent.length
  await assert.rejects(draw(() => new Response('', { status: 422 })), (e) => e.kind === 'refused')
  assert.equal(sent.length, before + 1, 'a refusal is not dodged by switching models')
})
