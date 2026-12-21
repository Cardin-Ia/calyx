// Part-level schema shared by recipes, layers and links. No imports, so
// arrangement.ts and recipe.ts can both depend on it without a cycle.
export const wildlife = ['bird', 'hummingbird', 'butterfly', 'moth', 'fish', 'koi'] as const
export const isWildlife = (s?: string) => wildlife.some((w) => w === s)
export const partShapes = [
  ...wildlife,
  'mushroom',
  'lantern',
  'terrarium',
  'pond',
  'crescent',
  'stone',
  'moss',
  'candle',
  'revolve',
  'sweep',
  'cluster',
  'seedhead',
  'shell',
  'bloom',
  'leaf',
  'ellipsoid',
  'torus',
  'jellyfish',
  'membrane',
] as const
export const materials = [
  'matte',
  'glaze',
  'glass',
  'crystal',
  'metal',
  'satin',
  'velvet',
  'paper',
  'film',
  'pearl',
  'glow',
  'water',
] as const
// Bit positions match design.effects() for the first seven entries.
export const effectNames = [
  'orbit',
  'shooting',
  'fire',
  'frost',
  'sparkle',
  'hearts',
  'galaxy',
  'ripple',
  'falling',
  'veins',
  'flicker',
] as const
export type PartShape = (typeof partShapes)[number]
export type Material = (typeof materials)[number]
export type Effect = (typeof effectNames)[number]
export type Vec3 = [number, number, number]
export const movements = ['float', 'spin', 'orbit', 'wave', 'follow', 'pulse'] as const
export type PartSpec = {
  motion?: (typeof movements)[number]
  travel?: number
  tempo?: number
  shape: PartShape
  material: Material
  accent?: string
  count?: number
  height?: number
  radius?: number
  profile?: number[]
  path?: Vec3[]
  fx?: number
  // Explicit geometry chosen by a planner instead of a named profile.
  size?: Vec3
  petals?: number
  layers?: number
  cup?: number
  point?: number
  curl?: number
  wave?: number
  disc?: number
  width?: number
  tip?: string
}
export const partLimits = { profile: 16, path: 8, count: 48 }
export const clamp = (x: unknown, min: number, max: number, def: number) =>
  typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : def
export const hex = (x: unknown) =>
  typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x) ? x.toLowerCase() : undefined
export const pick = <T extends string>(x: unknown, list: readonly T[]) =>
  typeof x === 'string' && (list as readonly string[]).includes(x) ? (x as T) : undefined
// Plain text only: drop control characters, markup brackets and links.
export function clean(x: unknown, n: number) {
  if (typeof x !== 'string') return undefined
  return x
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f<>]/g, '')
    .replace(/\b(?:https?|javascript|data|file|blob):\S*/gi, '')
    .slice(0, n)
}
export const vec = (x: unknown, r: number): Vec3 | undefined =>
  Array.isArray(x) && x.length === 3 ? (x.map((n) => clamp(n, -r, r, 0)) as Vec3) : undefined

export function validatePart(raw: unknown): PartSpec | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return
  const p = raw as Record<string, unknown>
  const shape = pick(p.shape, partShapes)
  if (!shape) return
  const part: PartSpec = { shape, material: pick(p.material, materials) ?? 'matte' }
  const motion = pick(p.motion, movements)
  if (motion) {
    part.motion = motion
    if (p.travel !== undefined) part.travel = clamp(p.travel, 0, 3, 0.45)
    if (p.tempo !== undefined) part.tempo = clamp(p.tempo, -6, 6, 1)
  }
  const accent = hex(p.accent)
  if (accent) part.accent = accent
  if (p.count !== undefined) part.count = Math.round(clamp(p.count, 1, partLimits.count, 1))
  if (p.height !== undefined) part.height = clamp(p.height, 0.1, 6, 1)
  if (p.radius !== undefined) part.radius = clamp(p.radius, 0.05, 3, 1)
  if (Array.isArray(p.profile) && p.profile.length >= 2 && p.profile.length <= partLimits.profile)
    part.profile = p.profile.map((n) => clamp(n, 0, 2, 0.5))
  if (Array.isArray(p.path) && p.path.length >= 2 && p.path.length <= partLimits.path) {
    const path = p.path.map((q) => vec(q, 4))
    if (path.every(Boolean)) part.path = path as Vec3[]
  }
  if (shape === 'membrane' && part.path?.length !== 8) return
  const size =
    Array.isArray(p.size) && p.size.length === 3
      ? (p.size.map((n) => clamp(n, 0.02, 3, 0.5)) as Vec3)
      : undefined
  if (size) part.size = size
  const tip = hex(p.tip)
  if (tip) part.tip = tip
  const ranges: [keyof PartSpec, number, number, boolean][] = [
    ['petals', 3, 60, true],
    ['layers', 1, 6, true],
    ['cup', 0, 1.2, false],
    ['point', 0.1, 1.2, false],
    ['curl', 0, 0.75, false],
    ['wave', 0, 0.14, false],
    ['disc', 0, 0.45, false],
    ['width', 0.1, 2, false],
  ]
  for (const [key, min, max, integer] of ranges)
    if (p[key] !== undefined) {
      const value = clamp(p[key], min, max, min)
      ;(part as Record<string, unknown>)[key] = integer ? Math.round(value) : value
    }
  if (p.fx !== undefined) part.fx = Math.round(clamp(p.fx, 0, (1 << effectNames.length) - 1, 0))
  return part
}
