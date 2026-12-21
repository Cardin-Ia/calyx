import { movements, isWildlife } from './part.ts'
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
      reason:
        'disabled' | 'cooldown' | 'timeout' | 'quota' | 'refused' | 'invalid' | 'offline' | 'unavailable'
      retryAfter?: number
    }
export type RemoteConfig = {
  endpoint?: string
  fetch?: typeof fetch
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
  now?: () => number
  timeout?: number
}
const cacheKey = 'calyx-surface-v' + plannerVersion
const coolKey = 'calyx-plan-cooldown'
const consentKey = 'calyx-online-planning'
function env(): string | undefined {
  try {
    return (
      (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_CALYX_PLANNER_URL || undefined
    )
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
const botanical =
  /\b(flower|bloom|plant|bouquet|petal|orchid|rose|lily|sunflower|tulip|daisy|lavender|fern|lotus|poppy|dahlia|garden|vine|blossom|cactus|leaves|floral|tree|grass|peony|cherry|hydrangea|branch|succulent)s?\b/i
const winged =
  /\b(\w*bird|butterfl(?:y|ies)|moth|dragonfl(?:y|ies)|eagle|parrot|owl|sparrow|falcon|phoenix|dove|dragon|bee)s?\b/i
function brief(text: string, repair = false) {
  const anatomy = winged.test(text)
    ? 'Include both broad curved wings (each at least as long as the torso), distinct eyes, and fine anatomy. Show a three-quarter side view. '
    : botanical.test(text)
      ? 'Use kind flower with prompt for complete plants. Face isolated blooms toward camera (rot [62,0,0]). '
      : ''
  const guidance =
    ' Isolate only the requested subjects. ' +
    anatomy +
    'Use absolute at coordinates, no parents. Each kind part MUST nest shape and material like {"id":"core","name":"Body","kind":"part","at":[0,0,0],"color":"#186592","part":{"shape":"ellipsoid","size":[1,0.6,0.5],"material":"matte"}}. Use sweeps (path relative to at, height 1) and shells with 6-12 profile radius multipliers, width for depth ratio (1 round, 0.1 flat), curl for twist and wave for fluting. Join surfaces. Fill central 6 units. For broad thin surfaces (wings, fabric, fins, sails), use a sweep named "Surface wing" etc with exactly 8 local path points: 4 cubic Bezier controls on one edge followed by 4 on opposite edge in SAME direction. Use radius .05 for thin surfaces. Prefix a moving node name with "Float ", "Spin ", "Wave ", "Follow " (cursor), "Orbit " or "Pulse ". ' +
    (repair
      ? 'Rebuild from scratch. Previous response lost the main subject. Use 6 to 12 simple connected part nodes.'
      : '')
  return text.length + guidance.length <= 1500 ? text + guidance : text.slice(0, 1500)
}

// A syntactically valid partial reply may have lost the entire subject.
// Inspect actual parts, never the title or the planner's prose.
export function missingSubject(text: string, recipe: Recipe) {
  const solids = recipe.nodes.filter((n) => n.part && !['bloom', 'leaf', 'seedhead'].includes(n.part.shape))
  if (
    winged.test(text) &&
    !/moth orchid|butterfly (?:bush|pea|orchid)|bird of paradise/i.test(text) &&
    !/\b(?:wingless|folded|perched)\b/i.test(text)
  ) {
    if (solids.some((n) => isWildlife(n.part?.shape) && !['koi', 'fish'].includes(n.part!.shape)))
      return false
    return solids.length < 3 || !recipe.nodes.some((n) => /wing|feather/i.test(n.id + ' ' + n.name))
  }
  if (!botanical.test(text) && !solids.length && recipe.nodes.every((n) => n.kind === 'flower' || n.part)) {
    return !recipe.nodes.some((n) =>
      n.prompt
        ?.toLowerCase()
        .split(/\W+/)
        .some((w) => w.length >= 4 && text.toLowerCase().includes(w)),
    )
  }
  return false
}
// Small radii are often supplied for the shaft of a wing or fin. Expand
// that shaft into a tapered blade and keep the root at the attachment.
export function shapeAppendages(recipe: Recipe) {
  for (const n of recipe.nodes) {
    const p = n.part
    if (p && n.name) {
      const prefix = n.name.split(' ')[0].toLowerCase()
      const moving = movements.find((m) => m === prefix)
      if (moving) {
        p.motion = moving
        n.name = n.name.slice(prefix.length).trim() || n.id
      }
      if (p.shape === 'sweep' && p.path?.length === 8 && /^surface\b/i.test(n.name)) {
        p.shape = 'membrane'
        p.radius = Math.min(0.22, p.radius ?? 0.05)
        n.name = n.name.replace(/^surface\s*/i, '') || 'Surface'
      }
    }
    if (!p || p.shape !== 'sweep' || !p.path || !/wing|feather|flipper|dorsal fin/i.test(n.id + ' ' + n.name))
      continue
    const a = p.path[0],
      b = p.path[p.path.length - 1]
    const span = Math.hypot(...a.map((x, i) => x - b[i])) * (p.height ?? 1)
    if ((p.radius ?? 0.05) >= span * 0.115) continue
    p.radius = Math.min(3, span * 0.215)
    p.width = 0.14
    p.curl = p.curl ?? 0.085
    p.profile = [0.18, 0.75, 1, 0.89, 0.7, 0.42, 0.08]
    p.wave = p.wave ?? 0.05
  }
}
// The deployed version-one planner predates animated native shapes.
// Preserve them as whole named pieces when asking for scene edits.
function portable(scene: Recipe) {
  const copy = structuredClone(scene)
  for (const node of copy.nodes) {
    const part = node.part
    if (!part) continue
    if (part.shape === 'membrane') part.shape = 'sweep'
    else if (isWildlife(part.shape) || part.shape === 'jellyfish') {
      node.name = node.name ?? part.shape
      node.part = { shape: 'ellipsoid', material: part.material, size: [2, 2, 1] }
    }
  }
  return copy
}
function restoreParts(scene: Recipe, reply: Recipe) {
  for (const n of reply.nodes) {
    const old = scene.nodes.find((p) => p.id === n.id)?.part
    if (!old || !n.part) continue
    if ((isWildlife(old.shape) || old.shape === 'jellyfish') && n.part.shape === 'ellipsoid')
      n.part = structuredClone(old)
    if (old.shape === 'membrane' && n.part.shape === 'sweep' && n.part.path?.length === 8)
      n.part.shape = 'membrane'
    if (old.motion && !n.part.motion)
      Object.assign(n.part, { motion: old.motion, tempo: old.tempo, travel: old.travel })
  }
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
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await (config.fetch ?? fetch)(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          v: plannerVersion,
          text: scene ? text.slice(0, 1500) : brief(text, attempt > 0),
          ...(scene ? { scene: portable(scene) } : {}),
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
      if (!scene && missingSubject(text, recipe)) continue
      shapeAppendages(recipe)
      if (scene) restoreParts(scene, recipe)
      const provider = typeof body.provider === 'string' ? body.provider.slice(0, 24) : 'online'
      const notes = typeof body.notes === 'string' ? body.notes.replace(/[<>]/g, '').slice(0, 600) : ''
      const entries = Object.entries({ ...cache, [key]: { r: recipe, p: provider, t: now, n: notes } })
        .sort((a, b) => b[1].t - a[1].t)
        .slice(0, 30)
      s.setItem(cacheKey, JSON.stringify(Object.fromEntries(entries)))
      return { ok: true, recipe, provider, cached: false, notes }
    }
    return { ok: false, reason: 'invalid' }
  } catch {
    if (signal?.aborted) return { ok: false, reason: 'offline' }
    return { ok: false, reason: controller.signal.aborted ? 'timeout' : 'offline' }
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}
