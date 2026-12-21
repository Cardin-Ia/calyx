import { validateRecipe } from '../../src/recipe.ts'
import { chain, type Env, type Provider } from './providers.ts'
import { draw, pictureModels, picturesOn, type PictureModel } from './picture.ts'

// Calyx planner: two narrow, text-only endpoints. Not a proxy. /picture draws
// one reference picture for a 3D model (see picture.ts). /plan accepts one
// short description, asks the first eligible free provider for a recipe,
// validates it, and returns only the recipe and the provider name. It never
// logs user text, never stores it, and never forwards images.
export type Deps = { fetch: typeof fetch; now: () => number; providers?: Provider[] }
const cooldown = new Map<string, number>()
const disabled = new Set<string>()
const perIp = new Map<string, { day: string; n: number }>()
const local = new Map<string, { day: string; n: number }>()
export function resetState() {
  cooldown.clear()
  disabled.clear()
  perIp.clear()
  local.clear()
}
const day = (now: number) => new Date(now).toISOString().slice(0, 10)
function cors(origin: string | null, env: Env) {
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  return origin && allowed.includes(origin) ? origin : undefined
}
function reply(status: number, body: unknown, origin?: string, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...(origin ? { 'access-control-allow-origin': origin, vary: 'Origin' } : {}),
      ...extra,
    },
  })
}
async function hashIp(ip: string) {
  const data = new TextEncoder().encode('calyx:' + ip)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest).slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
function stripNulls(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripNulls)
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== null).map(([k, v]) => [k, stripNulls(v)]))
  return value
}
// Keep every valid piece of an imperfect design rather than discarding it all:
// drop pieces that fail on their own, detach missing parents, and trim repeats.
function salvage(raw: unknown) {
  const r = raw as { nodes?: unknown[] }
  if (!r || typeof r !== 'object' || !Array.isArray(r.nodes)) return
  const base = { ...(raw as object), v: 1, units: 'calyx' }
  const seen = new Set<string>()
  let total = 0
  const nodes = r.nodes.flatMap((item, i) => {
    if (!item || typeof item !== 'object') return []
    const n = { ...(item as Record<string, unknown>) }
    let id = String(n.id ?? '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^[^a-z]+/, '').slice(0, 24)
    if (!id || seen.has(id)) id = 'piece-' + (i + 1)
    n.id = id
    const one = validateRecipe({ ...base, nodes: [{ ...n, parent: undefined }] }).recipe
    if (!one) return []
    const count = Math.min(one.nodes[0].count ?? 1, 32 - total)
    if (count < 1) return []
    total += count
    seen.add(id)
    if (count !== (one.nodes[0].count ?? 1)) n.count = count
    return [n]
  })
  for (const n of nodes) if (typeof n.parent !== 'string' || !seen.has(n.parent as string)) delete n.parent
  return validateRecipe({ ...base, nodes }).recipe
}
export function parseRecipe(text: string) {
  const body = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '')
  let raw: unknown
  try {
    raw = stripNulls(JSON.parse(body))
  } catch {
    return { refused: false, recipe: undefined, notes: '' }
  }
  const title = (raw as { title?: unknown })?.title
  if (title === 'refused') return { refused: true, recipe: undefined, notes: '' }
  const notes = (raw as { art_direction?: unknown })?.art_direction
  return {
    refused: false,
    recipe: validateRecipe(raw).recipe ?? salvage(raw),
    // The model's own reasoning, as plain text only.
    notes: typeof notes === 'string' ? notes.replace(/<[^>]*>/g, ' ').replace(/[<>\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600) : '',
  }
}
// Per-visitor limits (the platform rate limiter when bound, plus a daily cap),
// then a global daily budget kept under the free allowance. Each route has its
// own counters. Returns what ran out, if anything did.
async function spend(route: string, mineMax: number, allMax: number, request: Request, env: Env, today: string) {
  const ip = await hashIp(request.headers.get('cf-connecting-ip') ?? 'unknown')
  if (env.RATE_LIMITER && !(await env.RATE_LIMITER.limit({ key: ip })).success) return 'slow down'
  const mine = perIp.get(route + ip)
  const count = mine?.day === today ? mine.n : 0
  if (count >= mineMax) return 'daily'
  perIp.set(route + ip, { day: today, n: count + 1 })
  if (perIp.size > 5000) perIp.clear()
  if (env.BUDGET) {
    const key = route + ':' + today
    const used = Number((await env.BUDGET.get(key)) ?? 0)
    if (used >= allMax) return 'budget'
    await env.BUDGET.put(key, String(used + 1), { expirationTtl: 172800 })
    return
  }
  const all = local.get(route)
  const used = all?.day === today ? all.n : 0
  if (used >= allMax) return 'budget'
  local.set(route, { day: today, n: used + 1 })
}
async function picture(raw: string, request: Request, env: Env, origin: string, now: number) {
  let text = '',
    seed = 0,
    models: PictureModel[] = ['klein', 'schnell']
  try {
    const body = JSON.parse(raw) as { v?: unknown; text?: unknown; seed?: unknown; model?: unknown }
    if (body.v !== 1 || typeof body.text !== 'string') throw Error()
    text = body.text.replace(/[\u0000-\u001f\u007f]/g, ' ').trim()
    seed = Number.isInteger(body.seed) ? Math.abs(body.seed as number) % 2147483647 : Math.floor(Math.random() * 2147483647)
    // Comparisons may name one of the listed models; nothing else is accepted.
    if (body.model !== undefined) {
      if (typeof body.model !== 'string' || !Object.hasOwn(pictureModels, body.model)) throw Error()
      models = [body.model as PictureModel]
    }
  } catch {
    return reply(400, { error: 'body' }, origin)
  }
  if (text.length < 3 || text.length > 1200 || /\b(?:https?|javascript|data):/i.test(text)) return reply(400, { error: 'text' }, origin)
  if (!picturesOn(env)) return reply(503, { error: 'disabled' }, origin, { 'retry-after': '3600' })
  const over = await spend('picture', Number(env.PICTURE_PER_IP ?? 20), Number(env.PICTURE_DAILY ?? 80), request, env, day(now))
  if (over) return reply(429, { error: over }, origin, { 'retry-after': over === 'slow down' ? '60' : '3600' })
  const tried: string[] = []
  for (const model of models) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 25000)
    const out = await draw(model, text, seed, env, controller.signal).finally(() => clearTimeout(timer))
    if (out.ok)
      return new Response(out.image, {
        headers: {
          'content-type': out.type,
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
          'x-calyx-model': pictureModels[model],
          'access-control-expose-headers': 'x-calyx-model',
          'access-control-allow-origin': origin,
          vary: 'Origin',
        },
      })
    if (out.kind === 'refused') return reply(422, { error: 'refused' }, origin)
    // Both models draw on the same daily allowance.
    if (out.kind === 'quota') return reply(429, { error: 'allowance' }, origin, { 'retry-after': '3600' })
    tried.push(model + ': ' + out.kind + (out.status ? ' ' + out.status : ''))
  }
  return reply(503, { error: 'unavailable', tried }, origin, { 'retry-after': '60' })
}
// Workers require fetch to be called unbound from any other object.
const platform: Deps = { fetch: (input, init) => fetch(input, init), now: () => Date.now() }
export async function handle(request: Request, env: Env, deps: Deps = platform) {
  const origin = cors(request.headers.get('origin'), env)
  const url = new URL(request.url)
  if (request.method === 'OPTIONS') {
    if (!origin) return new Response(null, { status: 403 })
    return new Response(null, {
      status: 204,
      headers: {
        'access-control-allow-origin': origin,
        'access-control-allow-methods': 'POST',
        'access-control-allow-headers': 'content-type',
        'access-control-max-age': '86400',
        vary: 'Origin',
      },
    })
  }
  const providers = (deps.providers ?? chain).filter((p) => p.enabled(env))
  if (request.method === 'GET' && url.pathname === '/health')
    return reply(200, { providers: providers.map((p) => p.name), pictures: picturesOn(env), version: 2 }, origin)
  if (url.pathname !== '/plan' && url.pathname !== '/picture') return reply(404, { error: 'not found' }, origin)
  if (request.method !== 'POST') return reply(405, { error: 'method' }, origin, { allow: 'POST' })
  // Browsers send Origin; CORS alone is not protection, so budgets follow.
  if (!origin) return reply(403, { error: 'origin' })
  if (!/^application\/json\b/.test(request.headers.get('content-type') ?? '')) return reply(415, { error: 'type' }, origin)
  const length = Number(request.headers.get('content-length') ?? 0)
  if (length > 49152) return reply(413, { error: 'size' }, origin)
  const raw = await request.text()
  if (raw.length > 49152) return reply(413, { error: 'size' }, origin)
  if (url.pathname === '/picture') return picture(raw, request, env, origin, deps.now())
  let text = '',
    scene: unknown
  try {
    const body = JSON.parse(raw) as { v?: unknown; text?: unknown; scene?: unknown }
    if (body.v !== 1 || typeof body.text !== 'string') throw Error()
    text = body.text.replace(/[\u0000-\u001f\u007f]/g, ' ').trim()
    // An optional current scene for edits, accepted only if it is itself valid.
    if (body.scene !== undefined) {
      scene = validateRecipe(body.scene).recipe
      if (!scene) throw Error()
    }
  } catch {
    return reply(400, { error: 'body' }, origin)
  }
  if (text.length < 3 || text.length > 1500 || /\b(?:https?|javascript|data):/i.test(text)) return reply(400, { error: 'text' }, origin)
  if (!providers.length) return reply(503, { error: 'disabled' }, origin, { 'retry-after': '3600' })
  const now = deps.now()
  const today = day(now)
  const over = await spend('day', Number(env.PER_IP_DAILY ?? 20), Number(env.DAILY_LIMIT ?? 200), request, env, today)
  if (over) return reply(429, { error: over }, origin, { 'retry-after': over === 'slow down' ? '60' : '3600' })
  const deadline = now + 30000
  let wait = 3600
  // Outcome per provider (status codes only) so failures can be diagnosed
  // without logging anyone's text.
  const tried: string[] = []
  for (const p of providers) {
    if (disabled.has(p.name)) continue
    const until = cooldown.get(p.name) ?? 0
    if (until > deps.now()) {
      wait = Math.min(wait, Math.ceil((until - deps.now()) / 1000))
      continue
    }
    const left = deadline - deps.now()
    if (left < 2000) break
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), Math.min(14000, left))
    let attempt
    try {
      const brief = scene ? 'Current scene:\n' + JSON.stringify(scene) + '\n\nChange requested: ' + text : text
      attempt = await p.run(brief, env, controller.signal, deps.fetch)
    } catch {
      attempt = { ok: false as const, kind: controller.signal.aborted ? ('transient' as const) : ('invalid' as const) }
    } finally {
      clearTimeout(timer)
    }
    if (attempt.ok) {
      const parsed = parseRecipe(attempt.text)
      if (parsed.refused) return reply(422, { error: 'refused' }, origin)
      if (parsed.recipe) return reply(200, { recipe: parsed.recipe, provider: p.name, notes: parsed.notes }, origin)
      tried.push(p.name + ': unusable design')
      continue
    }
    tried.push(p.name + ': ' + attempt.kind + (attempt.status ? ' ' + attempt.status : ''))
    if (attempt.kind === 'refused') return reply(422, { error: 'refused' }, origin)
    if (attempt.kind === 'auth') disabled.add(p.name)
    if (attempt.kind === 'quota' || attempt.kind === 'transient') {
      const seconds = Math.min(86400, attempt.retryAfter ?? (attempt.kind === 'quota' ? 60 : 20))
      cooldown.set(p.name, deps.now() + seconds * 1000)
      wait = Math.min(wait, seconds)
    }
  }
  return reply(503, { error: 'unavailable', tried }, origin, { 'retry-after': String(Math.max(30, wait)) })
}
export default { fetch: (request: Request, env: Env) => handle(request, env) }
