import { plan, namedFlower } from './plan.ts'
import structures from './structures.json' with { type: 'json' }
import flowers from './botany.json' with { type: 'json' }
// English descriptions map to a small botanical vocabulary. Each profile
// sets petals, whorls, cup height, tip sharpness, disk radius and pigments.
const profiles: Record<string, [number, number, number, number, number, string, string]> = {
  daisy: [22, 1, 0.09, 0.35, 0.205, 'white', 'gold'],
  sunflower: [36, 2, 0.14, 0.74, 0.35, 'yellow', 'brown'],
  lily: [6, 1, 0.48, 0.78, 0.08, 'pink', 'gold'],
  lotus: [12, 3, 0.58, 0.8, 0.14, 'pink', 'yellow'],
  rose: [7, 6, 0.74, 0.34, 0.045, 'crimson', 'burgundy'],
  tulip: [6, 1, 1.05, 0.46, 0.09, 'pink', 'black'],
  poppy: [5, 1, 0.28, 0.35, 0.17, 'red', 'black'],
  peony: [11, 5, 0.61, 0.34, 0.09, 'blush', 'gold'],
  dahlia: [18, 5, 0.35, 0.83, 0.095, 'coral', 'gold'],
  chrysanthemum: [34, 5, 0.52, 0.54, 0.11, 'orange', 'gold'],
  magnolia: [9, 1, 0.48, 0.5, 0.1, 'ivory', 'pink'],
  hibiscus: [5, 1, 0.18, 0.33, 0.075, 'coral', 'yellow'],
  cosmos: [8, 1, 0.15, 0.32, 0.14, 'magenta', 'gold'],
  anemone: [9, 1, 0.22, 0.35, 0.21, 'purple', 'black'],
  orchid: [5, 1, 0.32, 0.48, 0.11, 'violet', 'yellow'],
  cherry: [5, 1, 0.16, 0.38, 0.08, 'blush', 'pink'],
  iris: [6, 1, 0.26, 0.51, 0.08, 'indigo', 'gold'],
  bloom: [10, 2, 0.36, 0.62, 0.125, 'violet', 'gold'],
}
export const colors: Record<string, number> = {
  blue: 0x307afa,
  cobalt: 0x2350ca,
  sapphire: 0x1857d4,
  periwinkle: 0x9698ff,
  plum: 0x8c3988,
  wine: 0x82254c,
  champagne: 0xffdfac,
  apricot: 0xff9966,
  salmon: 0xff8080,
  terracotta: 0xd75035,
  charcoal: 0x362936,
  snow: 0xfffaff,
  azure: 0x268bff,
  sky: 0x72cbff,
  teal: 0x11b5a6,
  turquoise: 0x23e5cf,
  aqua: 0x27efff,
  cyan: 0x27efff,
  navy: 0x283483,
  indigo: 0x5224bd,
  lavender: 0xb295fa,
  lilac: 0xd7a1ff,
  violet: 0x9649ff,
  purple: 0x9332e7,
  pink: 0xfe74aa,
  blush: 0xffbfd1,
  rose: 0xf74183,
  magenta: 0xf113ad,
  fuchsia: 0xfa18b6,
  red: 0xfe2339,
  ruby: 0xd81939,
  scarlet: 0xff2611,
  crimson: 0xd60c45,
  burgundy: 0x860b36,
  orange: 0xff7218,
  peach: 0xffad80,
  coral: 0xff635d,
  amber: 0xff960f,
  yellow: 0xffdc28,
  gold: 0xffb62e,
  white: 0xfffafa,
  cream: 0xffefbc,
  ivory: 0xfff9dd,
  silver: 0xbcd6ed,
  black: 0x261932,
  brown: 0x702618,
  green: 0x49c661,
  emerald: 0x12b378,
  mint: 0x7effbd,
  lime: 0xb1f54a,
  obsidian: 0x2e2340,
  onyx: 0x2a2630,
  jet: 0x241c2c,
  brass: 0xd2a149,
  copper: 0xd77a45,
  bronze: 0xb07a3a,
  sage: 0x9cbf8f,
  olive: 0x8a9a3b,
  moss: 0x6e9a45,
  kraft: 0xc9935d,
  tan: 0xd2a679,
  beige: 0xead7b5,
}
export function validateShape(value: unknown): number[] | undefined {
  if (!Array.isArray(value) || ![9, 10, 11, 12].includes(value.length) || !Number.isInteger(value[0])) return
  const bounds = [
    [0, flowers.length - 1],
    [3, 60],
    [1, 6],
    [0, 1.2],
    [0.1, 1.2],
    [0.025, 0.4],
    [0.3, 1.7],
    [0, 0.14],
    [0, 0.75],
    [0, 127],
    [0, structures.length + 1],
    [0, 1],
  ]
  if (value.length >= 11 && !Number.isInteger(value[10])) return
  return value.every((x, i) => Number.isFinite(x) && x >= bounds[i][0] && x <= bounds[i][1])
    ? value
    : undefined
}
export function effects(prompt: string, shape?: number[]) {
  const patterns = [
    /orbit|circl(ing|e of stars)|saturn|halo|planet|constellation|stars? (?:around|spin)/i,
    /shooting|meteor|comet|streaks? of light/i,
    /fire(?!fl)|fiery|flam|ember|molten|blazing|inferno|lava/i,
    /ice |icy|snow|freez|frost|winter|frozen/i,
    /sparkle|firefl|fairy|glitter|pixie/i,
    /hearts|heart.shaped|heart confetti/i,
    /galaxy|galactic|nebula|cosmic|milky way/i,
    /\bripples?\b(?! petal)|rippling water|\bpond\b|\blake\b/i,
    /(?:falling|drifting|raining|tumbling|cascading) (?:\w+ )?(?:embers?|sparks?|ash|cinders?)|(?:embers?|sparks?|ash|cinders?) (?:falling|drifting|raining)/i,
    /(?:molten|glowing|luminous|shining|light(?:ed)?|liquid|burning) (?:\w+ )?vein|veins? (?:of|that) (?:glow|light)/i,
  ]
  return patterns.reduce((bits, p, i) => (p.test(prompt) ? bits | (1 << i) : bits), shape?.[9] ?? 0)
}
export function design(prompt: string, shape?: number[]) {
  let seed = 179
  for (const letter of prompt) seed = (Math.imul(seed, 31) + letter.charCodeAt(0)) >>> 0
  const text = prompt
    .toLowerCase()
    .replaceAll('-', ' ')
    .replace(/\bgolden\b/g, 'gold')
    .replace(/\bcentre\b/g, 'center')
    .replace(/\bwater lily\b/g, 'lotus')
    .replace(/\bdaisies\b/g, 'daisy')
    .replace(/\blilies\b/g, 'lily')
    .replace(/\bpeonies\b/g, 'peony')
    .replace(/\bcactuses\b/g, 'cacti')
  const free = shape?.[10] === structures.length + 1
  const growth = plan(text, free ? 0 : shape?.[10])
  // If inference is off or unavailable, use a named species' actual dimensions.
  // Keep the original rules for the classic generator and its saved links.
  let literal = false
  if (!shape) {
    const name = namedFlower(text)
    if (name && !Object.hasOwn(profiles, name)) {
      const id = flowers.findIndex((row) => String(row[0]).toLowerCase() === name)
      shape = [id, ...flowers[id].slice(2, 10).map(Number)]
      literal = true
    }
  }
  const family = shape ? flowers[shape[0]] : undefined
  const species = family
    ? String(family[0]).toLowerCase()
    : (Object.keys(profiles).find((key) => new RegExp('\\b' + key + 's?\\b').test(text)) ?? 'bloom')
  const [count, rings, depth, point, disc, base, pollen] =
    shape && family
      ? ([
          Math.round(shape[1]),
          Math.round(shape[2]),
          shape[3],
          shape[4],
          shape[5],
          String(family[10]),
          String(family[11]),
        ] as const)
      : profiles[species]
  const words = [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
  ]
  function quantity(noun: string) {
    const match = text.match(new RegExp('\\b(\\d+|' + words.join('|') + ')(?: [a-z]+){0,3} ' + noun + '\\b'))
    if (!match || / (with|of|and|in|layers?|petals?) /.test(match[0])) return 0
    return Number(match[1]) || Math.max(0, words.indexOf(match[1]))
  }
  const petals = quantity('petal(?:s|ed)?')
  const layers = quantity('layers?')
  const fx = effects(prompt, shape)
  const palette: string[] = []
  let center = pollen,
    edge = '',
    leaf = '',
    vein = ''
  for (const match of text.matchAll(/#[0-9a-f]{6}\b|[a-z]+/g)) {
    const name = match[0]
    if (
      (family && species.split(' ').includes(name)) ||
      !(Object.hasOwn(colors, name) || name.startsWith('#')) ||
      name === species
    )
      continue
    const after = text.slice(match.index + name.length)
    const before = text.slice(0, match.index)
    if (
      /^ (?:fluffy |bright |glowing )?(center|middle|core|pollen|heart|stamen|disk)/.test(after) ||
      /center (?:is |of )?$/.test(before)
    )
      center = name
    else if (/^ (tip|rim|edge|border|fringe)/.test(after) || /(?:tipped|edged) (?:in |with )?$/.test(before))
      edge = name
    else if (/^ (leaves|leaf|stem)/.test(after)) leaf = name
    else if (
      /^ (?:\w+ )?(veins?|veining|veined)/.test(after) ||
      /(?:veins?|veined) (?:of |in |with )?$/.test(before)
    )
      vein = name
    else palette.push(name)
  }
  if (fx & 4 && !palette.length) palette.push('orange', 'gold')
  if (fx & 8 && !palette.length) palette.push('blue', 'cyan')
  if (fx & 64 && !palette.length) palette.push('indigo', 'magenta')
  const color = (name: string) => (name.startsWith('#') ? parseInt(name.slice(1), 16) : colors[name])
  return {
    fx,
    natural:
      !petals &&
      !layers &&
      !/\b(?:ruffled|fluffy|pointed|spiky|thin|rounded|striped|rainbow|center|heart|stamen|pollen|swirl|twist|frilled|drooping|layers?|layered|double|veins?|crystal|transparent|translucent|star shaped|flat|cupped|curled|open wide|wide|narrow|spiral|pinwheel|glass)\b/.test(
        text,
      ),
    neural: !!shape && !literal,
    botanical: !!shape,
    seed,
    species: growth?.name ?? (free ? 'imagined bloom' : species),
    floral: species,
    growth,
    dyed: palette.length > 0,
    spiral: /spiral|swirl|pinwheel|twist|vortex/.test(text) ? 1 : (shape?.[11] ?? 0),
    pendulous: /droop|weeping|wilt|downturned/.test(text),
    petals: Math.min(60, Math.max(3, petals || count)),
    layers: Math.min(
      6,
      Math.max(
        1,
        layers ||
          (/single layer/.test(text)
            ? 1
            : /double/.test(text)
              ? 2
              : /layered|many layers|fluffy/.test(text)
                ? 4
                : petals
                  ? 1
                  : rings),
      ),
    ),
    depth: /flat|open wide/.test(text) ? 0.06 : /cupped|cup shaped|bell shaped/.test(text) ? 0.85 : depth,
    point: /point|spik|star|sharp/.test(text) ? 0.97 : /round|soft tips/.test(text) ? 0.32 : point,
    width: /thin|slender|narrow|needle/.test(text) ? 0.6 : /wide|broad/.test(text) ? 1.3 : (shape?.[6] ?? 1),
    wave: /ruffl|frill|wavy|rippl/.test(text)
      ? 0.078
      : (shape?.[7] ?? (['peony', 'poppy', 'iris'].includes(species) ? 0.078 : 0.013)),
    curl: /curl|recurv/.test(text) ? 0.52 : (shape?.[8] ?? (['lily', 'iris'].includes(species) ? 0.52 : 0)),
    disc,
    center: color(center),
    base: color(palette[0] ?? base),
    tip: color(palette[1] ?? palette[0] ?? base),
    edge: edge ? color(edge) : null,
    leaf: leaf ? color(leaf) : null,
    vein: vein ? color(vein) : null,
    translucent: /translucent|transparent|glassy|see.through|crystal(?:line)? petals/.test(text),
    light: /pale|light |pastel|soft /.test(text) ? 0.37 : /dark|deep|midnight/.test(text) ? -0.31 : 0,
    spots: /spot|freck|speck/.test(text) || (!!shape && /foxglove|tiger lily/.test(text)),
    stripes: /stripe|streak/.test(text),
    glow: !!fx || /glow|luminous|neon|biolumin/.test(text),
    rainbow: /rainbow/.test(text),
    bare: /no leaves|without leaves|leafless/.test(text),
    single: /\bsingle\b|\bone stem\b/.test(text),
    cluster: /bouquet|cluster|trio|three flowers|three blooms/.test(text) || quantity(species + 's?') === 3,
  }
}
export type Design = ReturnType<typeof design>
