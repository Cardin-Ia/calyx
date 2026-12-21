import { validateRecipe, type Recipe } from './recipe.ts'

// Optional online planning through Calyx's own Cloudflare Worker. Disabled
// unless a public endpoint is configured AND the visitor opts in. Only the
// typed description is sent: never photos, notes, gallery data or keys. The
// worker chooses a free provider; this client adds timeouts, cooldowns,
// Retry-After handling, caching and strict validation of the reply.
export const plannerVersion = 1
export type RemoteResult =
  | { ok: true; recipe: Recipe; provider: string; cached: boolean; notes: string }
  | {
      ok: false
      reason: 'disabled' | 'cooldown' | 'timeout' | 'quota' | 'refused' | 'invalid' | 'offline' | 'unavailable'
      retryAfter?: number
    }
export type RemoteConfig = {
  endpoint?: string
  fetch?: typeof fetch
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
  now?: () => number
  timeout?: number
}
const cacheKey = 'calyx-sculpture-v' + plannerVersion
const coolKey = 'calyx-plan-cooldown'
const consentKey = 'calyx-online-planning'
function env(): string | undefined {
  try {
    return (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_CALYX_PLANNER_URL || undefined
  } catch {
    return undefined
  }
}
type Store = NonNullable<RemoteConfig['storage']>
function memory(): Store {
  const map = new Map<string, string>()
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  }
}
function store(config: RemoteConfig): Store {
  if (config.storage) return config.storage
  try {
    return globalThis.localStorage ?? memory()
  } catch {
    return memory()
  }
}
export function endpoint(config: RemoteConfig = {}) {
  const url = config.endpoint ?? env()
  if (!url) return
  try {
    const u = new URL(url)
    // HTTPS only (localhost allowed for development), no credentials or query.
    if (u.username || u.password || u.search || u.hash) return
    if (u.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) return
    return u.href
  } catch {
    return
  }
}
export function onlineAvailable(config: RemoteConfig = {}) {
  return !!endpoint(config)
}
export function consent(config: RemoteConfig = {}, value?: boolean) {
  const s = store(config)
  if (value !== undefined) value ? s.setItem(consentKey, '1') : s.removeItem(consentKey)
  return s.getItem(consentKey) === '1'
}
function hashText(text: string) {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0
  return h.toString(36)
}
export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '')
    .trim()
    .slice(0, 1500)
}
function readCache(config: RemoteConfig): Record<string, { r: unknown; p: string; t: number; n?: string }> {
  try {
    return JSON.parse(store(config).getItem(cacheKey) ?? '{}')
  } catch {
    return {}
  }
}
// These fields already pass through the deployed v1 worker. Give the model
// the renderer's geometry contract without requiring a new hosted backend.
function brief(text: string) {
  const guidance =
    ' Model only requested subjects, no scenery or labels. Use one flower node with its own descriptive prompt per complete plant. Face isolated bloom heads toward camera (rot [62,0,0]). For organic forms sculpt the actual silhouette via sweep with a local curved spine (path from [0,0,0], height 1) and 6-12 profile radius multipliers along it. Sweep and shell support width as depth ratio (1 round, 0.1 flat wing), curl in turns for twist, wave for fluting. Keep thin details narrow and tapered. Join pieces at their surfaces. Give asymmetric natural poses.'
  return text.length + guidance.length <= 1500 ? text + guidance : text.slice(0, 1500)
}
export async function planOnline(
  text: string,
  signal?: AbortSignal,
  config: RemoteConfig = {},
  scene?: Recipe,
): Promise<RemoteResult> {
  const url = endpoint(config)
  if (!url || !consent(config)) return { ok: false, reason: 'disabled' }
  const now = (config.now ?? Date.now)()
  const s = store(config)
  const key = normalize(text) + (scene ? '|' + hashText(JSON.stringify(scene)) : '')
  const cache = readCache(config)
  const hit = cache[key]
  if (hit) {
    const { recipe } = validateRecipe(hit.r)
    if (recipe) return { ok: true, recipe, provider: hit.p, cached: true, notes: hit.n ?? '' }
  }
  const until = Number(s.getItem(coolKey) ?? 0)
  if (until > now) return { ok: false, reason: 'cooldown', retryAfter: Math.ceil((until - now) / 1000) }
  const controller = new AbortController()
  const abort = () => controller.abort()
  signal?.addEventListener('abort', abort)
  const timer = setTimeout(abort, config.timeout ?? 25000)
  try {
    const response = await (config.fetch ?? fetch)(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        v: plannerVersion,
        text: scene ? text.slice(0, 1500) : brief(text),
        ...(scene ? { scene } : {}),
      }),
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (response.status === 429 || response.status === 503) {
      const retry = Math.min(86400, Math.max(30, Number(response.headers.get('retry-after')) || 300))
      s.setItem(coolKey, String(now + retry * 1000))
      return { ok: false, reason: 'quota', retryAfter: retry }
    }
    if (response.status === 422) return { ok: false, reason: 'refused' }
    if (!response.ok) return { ok: false, reason: 'unavailable' }
    const body = (await response.json()) as { recipe?: unknown; provider?: unknown; notes?: unknown }
    const { recipe } = validateRecipe(body?.recipe)
    if (!recipe) return { ok: false, reason: 'invalid' }
    const provider = typeof body.provider === 'string' ? body.provider.slice(0, 24) : 'online'
    const notes = typeof body.notes === 'string' ? body.notes.replace(/[<>]/g, '').slice(0, 600) : ''
    const entries = Object.entries({ ...cache, [key]: { r: recipe, p: provider, t: now, n: notes } })
      .sort((a, b) => b[1].t - a[1].t)
      .slice(0, 30)
    s.setItem(cacheKey, JSON.stringify(Object.fromEntries(entries)))
    return { ok: true, recipe, provider, cached: false, notes }
  } catch {
    if (signal?.aborted) return { ok: false, reason: 'offline' }
    return { ok: false, reason: controller.signal.aborted ? 'timeout' : 'offline' }
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}
