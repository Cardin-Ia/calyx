import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { planOnline, consent, onlineAvailable, endpoint } from '../src/remote.ts'
import { handle, resetState, parseRecipe } from '../worker/src/index.ts'
import { chain, hosts, extractText } from '../worker/src/providers.ts'

const recipe = {
  v: 1,
  units: 'calyx',
  seed: 1,
  title: 'teapot',
  nodes: [
    { id: 'pot', kind: 'part', part: { shape: 'revolve', material: 'glaze', profile: [0.4, 0.9, 1, 0.8, 0.3] } },
  ],
}
const memory = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }
}
const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } })

test('online planning is off without an endpoint or the visitor’s consent', async () => {
  const storage = memory()
  let calls = 0
  const fetch = async () => (calls++, json(200, { recipe, provider: 'Groq' }))
  assert.equal(onlineAvailable({}), false)
  assert.equal((await planOnline('a teapot', undefined, { storage, fetch })).reason, 'disabled')
  assert.equal(
    (await planOnline('a teapot', undefined, { endpoint: 'https://p.example/plan', storage, fetch })).reason,
    'disabled',
  )
  assert.equal(endpoint({ endpoint: 'http://evil.example/plan' }), undefined, 'https only')
  assert.equal(endpoint({ endpoint: 'https://u:p@p.example/plan' }), undefined, 'no credentials in URL')
  assert.equal(endpoint({ endpoint: 'https://p.example/plan?key=secret' }), undefined, 'no query strings')
  assert.equal(calls, 0)
})
test('the client sends text only, validates, caches and honors Retry-After', async () => {
  const storage = memory()
  consent({ storage }, true)
  const sent = []
  let now = 1000
  let mode = 'ok'
  const fetch = async (url, init) => {
    sent.push({ url, init })
    if (mode === 'ok') return json(200, { recipe, provider: 'Groq' })
    if (mode === '429') return json(429, { error: 'quota' }, { 'retry-after': '120' })
    if (mode === 'bad') return json(200, { recipe: { v: 1, nodes: [{ id: 'X!', kind: 'shader' }] } })
    if (mode === 'slow')
      return new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted'))))
  }
  const config = { endpoint: 'https://p.example/plan', storage, fetch, now: () => now, timeout: 50 }
  const first = await planOnline('A teapot ', undefined, config)
  assert.equal(first.ok, true)
  assert.equal(first.provider, 'Groq')
  assert.deepEqual(Object.keys(JSON.parse(sent[0].init.body)), ['v', 'text'])
  assert.equal(sent[0].init.credentials, 'omit')
  assert.equal((await planOnline('a teapot', undefined, config)).cached, true, 'normalized cache hit')
  assert.equal(sent.length, 1)
  mode = 'bad'
  assert.equal((await planOnline('a kettle', undefined, config)).reason, 'invalid')
  mode = 'slow'
  assert.equal((await planOnline('a lamp', undefined, config)).reason, 'timeout')
  mode = '429'
  const limited = await planOnline('a jug', undefined, config)
  assert.deepEqual([limited.reason, limited.retryAfter], ['quota', 120])
  const calls = sent.length
  now += 60000
  assert.equal((await planOnline('a cup', undefined, config)).reason, 'cooldown')
  assert.equal(sent.length, calls, 'no request while cooling down')
  now += 61000
  mode = 'ok'
  assert.equal((await planOnline('a cup', undefined, config)).ok, true)
})

const env = (extra = {}) => ({
  ALLOWED_ORIGINS: 'https://cardin-ia.github.io',
  GEMINI_ENABLED: 'true',
  GROQ_ENABLED: 'true',
  WORKERS_AI_ENABLED: 'true',
  GEMINI_API_KEY: 'test-key-a',
  GROQ_API_KEY: 'test-key-b',
  ...extra,
})
const ask = (text = 'a porcelain teapot with roses', init = {}) =>
  new Request('https://planner.example/plan', {
    method: 'POST',
    headers: {
      origin: 'https://cardin-ia.github.io',
      'content-type': 'application/json',
      'cf-connecting-ip': '203.0.113.' + Math.floor(Math.random() * 250),
      ...(init.headers ?? {}),
    },
    body: init.body ?? JSON.stringify({ v: 1, text }),
  })
const fakeAi = (impl) => ({ run: impl })
const providerReply = (text) => ({
  gemini: json(200, { candidates: [{ finishReason: 'STOP', content: { parts: [{ text }] } }] }),
  groq: json(200, { choices: [{ message: { content: text } }] }),
})

test('the worker rejects foreign origins, wrong methods, oversized and malformed bodies', async () => {
  resetState()
  const deps = { fetch: async () => assert.fail('no provider call'), now: () => 0 }
  assert.equal(
    (await handle(new Request('https://planner.example/plan', { method: 'POST', body: '{}' }), env(), deps))
      .status,
    403,
  )
  assert.equal((await handle(ask('x', { headers: { origin: 'https://evil.example' } }), env(), deps)).status, 403)
  assert.equal(
    (
      await handle(
        new Request('https://planner.example/plan', { headers: { origin: 'https://cardin-ia.github.io' } }),
        env(),
        deps,
      )
    ).status,
    405,
  )
  assert.equal(
    (await handle(ask('', { body: JSON.stringify({ v: 1, text: 'x'.repeat(60000) }) }), env(), deps)).status,
    413,
  )
  assert.equal((await handle(ask('x'.repeat(1501)), env(), deps)).status, 400)
  assert.equal(
    (await handle(ask('', { body: JSON.stringify({ v: 1, text: 'make it blue', scene: { v: 9 } }) }), env(), deps))
      .status,
    400,
    'invalid scene',
  )
  assert.equal((await handle(ask('', { body: 'nope' }), env(), deps)).status, 400)
  assert.equal((await handle(ask('see https://evil.example now'), env(), deps)).status, 400)
  assert.equal(
    (await handle(new Request('https://planner.example/anything', { method: 'POST' }), env(), deps)).status,
    404,
    'not a generic proxy',
  )
  const none = await handle(ask(), { ALLOWED_ORIGINS: 'https://cardin-ia.github.io' }, deps)
  assert.equal(none.status, 503, 'disabled until configured')
})
test('the worker falls back across free providers and validates the result', async () => {
  resetState()
  const urls = []
  const fetch = async (url) => {
    urls.push(new URL(url).hostname)
    if (url.includes('googleapis')) return json(429, {}, { 'retry-after': '90' })
    return providerReply(JSON.stringify(recipe)).groq
  }
  const res = await handle(ask(), env({ AI: fakeAi(async () => assert.fail('not needed')) }), {
    fetch,
    now: () => 0,
  })
  assert.equal(res.status, 200)
  const body = await res.json()
  assert.equal(body.provider, 'Groq')
  assert.equal(body.recipe.nodes[0].part.shape, 'revolve')
  assert.ok(
    urls.every((h) => hosts.includes(h)),
    'only documented free API hosts',
  )
  // Gemini is now cooling down and is skipped without a request.
  urls.length = 0
  await handle(ask('a glass bottle'), env(), { fetch, now: () => 1000 })
  assert.deepEqual(urls, ['api.groq.com'])
})
test('invalid output moves on; Workers AI answers when the others are exhausted', async () => {
  resetState()
  const fetch = async (url) =>
    url.includes('googleapis') ? providerReply('{"v":1,"nodes":"no"}').gemini : json(500, {})
  const ai = fakeAi(async () => ({ response: '```json\n' + JSON.stringify(recipe) + '\n```' }))
  const res = await handle(ask(), env({ AI: ai }), { fetch, now: () => 0 })
  assert.equal(res.status, 200)
  assert.equal((await res.json()).provider, 'Workers AI')
})
test('when every provider is exhausted the worker says so with Retry-After', async () => {
  resetState()
  const fetch = async () => json(429, {}, { 'retry-after': '600' })
  const ai = fakeAi(async () => {
    throw new Error('3036: account limited, daily free allocation of neurons exceeded')
  })
  const res = await handle(ask(), env({ AI: ai }), { fetch, now: () => 0 })
  assert.equal(res.status, 503)
  assert.ok(Number(res.headers.get('retry-after')) >= 30)
})
test('a safety refusal stops the chain instead of trying another provider', async () => {
  resetState()
  const urls = []
  const fetch = async (url) => {
    urls.push(url)
    return json(200, { promptFeedback: { blockReason: 'SAFETY' } })
  }
  const res = await handle(ask(), env(), { fetch, now: () => 0 })
  assert.equal(res.status, 422)
  assert.equal(urls.length, 1)
  assert.equal(parseRecipe(JSON.stringify({ ...recipe, title: 'refused' })).refused, true)
})
test('bad credentials disable a provider; budgets cap visitors and the day', async () => {
  resetState()
  let gemini = 0
  const fetch = async (url) =>
    url.includes('googleapis') ? (gemini++, json(403, {})) : providerReply(JSON.stringify(recipe)).groq
  await handle(ask(), env(), { fetch, now: () => 0 })
  await handle(ask('another teapot'), env(), { fetch, now: () => 0 })
  assert.equal(gemini, 1, 'misconfigured key is not retried')
  resetState()
  const same = (t) => ask(t, { headers: { 'cf-connecting-ip': '198.51.100.7' } })
  const deps = { fetch, now: () => 0 }
  const statuses = []
  for (let i = 0; i < 4; i++)
    statuses.push((await handle(same('teapot ' + i), env({ PER_IP_DAILY: '3' }), deps)).status)
  assert.deepEqual(statuses, [200, 200, 200, 429])
  resetState()
  let day = 0
  for (let i = 0; i < 3; i++) day = (await handle(ask('vase ' + i), env({ DAILY_LIMIT: '2' }), deps)).status
  assert.equal(day, 429)
  let limited = false
  const limiter = { limit: async () => ({ success: (limited = !limited) && false }) }
  resetState()
  assert.equal((await handle(ask(), env({ RATE_LIMITER: limiter }), deps)).status, 429)
})
test('extracts text from every documented Workers AI response shape', () => {
  assert.equal(extractText({ response: 'a' }), 'a')
  assert.equal(extractText({ choices: [{ message: { content: 'b' } }] }), 'b')
  assert.equal(extractText({ output: [{ content: [{ type: 'output_text', text: 'c' }] }] }), 'c')
  assert.equal(extractText({ response: { v: 1 } }), '{"v":1}')
})

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (/node_modules|\.git$|^dist$|\.wrangler/.test(name)) return []
    return statSync(path).isDirectory() ? files(path) : [path]
  })
}
test('no personal keys, paid planner routes or remote photo uploads exist in the source', () => {
  const root = new URL('..', import.meta.url).pathname
  const sources = files(root).filter(
    (f) => /\.(ts|mjs|js|json|jsonc|html|md|example|toml)$/.test(f) && !/package-lock/.test(f),
  )
  for (const f of sources) {
    const text = readFileSync(f, 'utf8')
    assert.ok(
      !/AIza[0-9A-Za-z_-]{30,}|gsk_[0-9A-Za-z]{20,}|sk-[0-9A-Za-z]{20,}/.test(text),
      'key-like string in ' + f,
    )
  }
  const front = files(join(root, 'src'))
    .filter((f) => f.endsWith('.ts'))
    .map((f) => [f, readFileSync(f, 'utf8')])
  for (const [f, text] of front) {
    assert.ok(!/GEMINI_API_KEY|GROQ_API_KEY|VITE_[A-Z_]*KEY/.test(text), 'secret name in frontend ' + f)
    if (/reference|photo|cutout|vision|subject|editor/.test(f))
      assert.ok(!/remote/.test(text), 'photo code must not reach the network planner: ' + f)
  }
  const worker = readFileSync(join(root, 'worker/src/providers.ts'), 'utf8')
  assert.ok(!/billing|upgrade|paid|checkout/i.test(worker.replace(/never upgrade/g, '')))
  assert.deepEqual([...hosts], ['generativelanguage.googleapis.com', 'api.groq.com'])
  assert.deepEqual(
    chain.map((p) => p.name),
    ['Gemini', 'Groq', 'Workers AI'],
  )
  const config = readFileSync(join(root, 'worker/wrangler.jsonc'), 'utf8')
  for (const flag of ['GEMINI_ENABLED', 'GROQ_ENABLED', 'WORKERS_AI_ENABLED'])
    assert.match(config, new RegExp('"' + flag + '": "false"'))
})

import { layersToRecipe, mergeRecipe, compileRecipe as compile } from '../src/recipe.ts'
import { planScene as plan } from '../src/planner.ts'
test('a conversation turn sends the scene and keeps untouched pieces exactly', async () => {
  const layers = compile(
    plan(
      'Wrap three pink tulips and two lavender sprigs in brown kraft paper, tie a velvet bow and add a handwritten card.',
    ).recipe,
  )
  layers.push({ kind: 'flower', style: 1, x: 2, y: 0, z: 0, angle: 0, scale: 0.5, color: '#ffe2c2', hue: 30 })
  const sent = layersToRecipe(layers)
  assert.ok(
    sent.nodes.every((n) => n.id),
    'every piece has an id',
  )
  // The model recolors the bow, adds a butterfly and leaves the rest alone.
  const revised = structuredClone(sent)
  revised.nodes.find((n) => n.kind === 'ribbon').color = '#2a5bd7'
  revised.nodes.push({
    id: 'butterfly',
    kind: 'part',
    name: 'butterfly',
    at: [1, 2, 0.5],
    part: { shape: 'ellipsoid', material: 'glow', size: [0.1, 0.05, 0.3] },
  })
  const next = mergeRecipe(layers, sent, revised)
  assert.equal(next.length, layers.length + 1)
  for (const [i, l] of layers.entries()) {
    if (l.kind === 'ribbon') assert.equal(next[i].color, '#2a5bd7')
    else assert.equal(next[i], l, 'unchanged piece is the same object')
  }
  assert.equal(next.at(-1).part.shape, 'ellipsoid')
  assert.equal(next[layers.length - 1].hue, 30, 'preset flower keeps its hue')
  const storage = memory()
  consent({ storage }, true)
  let body
  const fetch = async (_, init) => (
    (body = JSON.parse(init.body)),
    json(200, { recipe: revised, provider: 'Groq', notes: 'A cobalt bow reads against kraft.' })
  )
  const reply = await planOnline(
    'make the bow blue and add a butterfly',
    undefined,
    { endpoint: 'https://p.example/plan', storage, fetch },
    sent,
  )
  assert.equal(reply.ok, true)
  assert.equal(reply.notes, 'A cobalt bow reads against kraft.')
  assert.equal(body.scene.nodes.length, sent.nodes.length)
})
test('the worker passes the model’s reasoning and the scene to providers', async () => {
  resetState()
  let prompt
  const fetch = async (url, init) => {
    const b = JSON.parse(init.body)
    prompt = b.messages[1].content
    assert.equal(b.reasoning_effort, 'medium')
    assert.equal(b.response_format.json_schema.schema.required[0], 'art_direction')
    return providerReply(JSON.stringify({ ...recipe, art_direction: 'A squat <b>body</b> with a curved spout.' }))
      .groq
  }
  const scene = { ...recipe }
  const res = await handle(
    ask('', { body: JSON.stringify({ v: 1, text: 'make it taller', scene }) }),
    env({ GEMINI_ENABLED: 'false' }),
    { fetch, now: () => 0 },
  )
  const out = await res.json()
  assert.equal(out.notes, 'A squat body with a curved spout.')
  assert.match(prompt, /^Current scene:/)
  assert.match(prompt, /Change requested: make it taller$/)
})
test('strict-mode rejections retry in JSON mode and imperfect designs are salvaged', async () => {
  resetState()
  const modes = []
  const fetch = async (url, init) => {
    const b = JSON.parse(init.body)
    modes.push(b.response_format.type)
    if (b.response_format.type === 'json_schema') return json(400, { error: { message: 'schema not supported' } })
    const design = {
      art_direction: 'x',
      v: 1,
      units: 'calyx',
      seed: 2,
      title: 'Mixed',
      nodes: [
        { id: 'Good Bloom', kind: 'part', part: { shape: 'bloom', material: 'matte', petals: 7 } },
        { id: 'bad', kind: 'part', part: { shape: 'hologram' } },
        { id: 'leaf', kind: 'part', parent: 'missing', part: { shape: 'leaf', material: 'matte' }, count: 40 },
      ],
    }
    return providerReply(JSON.stringify(design)).groq
  }
  const res = await handle(ask('a mixed scene'), env({ GEMINI_ENABLED: 'false' }), { fetch, now: () => 0 })
  assert.equal(res.status, 200)
  assert.deepEqual(modes, ['json_schema', 'json_object'])
  const nodes = (await res.json()).recipe.nodes
  assert.deepEqual(
    nodes.map((n) => n.id),
    ['good-bloom', 'leaf'],
  )
  assert.equal(nodes[1].parent, undefined)
  assert.ok(nodes[1].count <= 24)
  resetState()
  const failing = await handle(ask('a vase'), env({ GEMINI_ENABLED: 'false' }), {
    fetch: async () => json(401, {}),
    now: () => 0,
  })
  assert.deepEqual((await failing.json()).tried, ['Groq: auth 401'])
})

test('retry a missing subject once, without caching a misleading title', async () => {
  const storage = memory()
  consent({ storage }, true)
  let calls = 0
  const config = {
    endpoint: 'https://p.example/plan',
    storage,
    fetch: async () => {
      calls++
      return json(200, {
        recipe: {
          ...recipe,
          title: 'Hummingbird',
          nodes: [{ id: 'flower', kind: 'flower', prompt: 'red flower' }],
        },
      })
    },
  }
  const result = await planOnline('ruby throated hummingbird', undefined, config)
  assert.equal(result.ok, false)
  assert.equal(result.reason, 'invalid')
  assert.equal(calls, 2)
})
