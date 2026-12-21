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
const colors: Record<string, number> = {
  blue: 0x307afa,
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
}
export function design(prompt: string) {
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
  const species = Object.keys(profiles).find((key) => new RegExp('\\b' + key + 's?\\b').test(text)) ?? 'bloom'
  const [count, rings, depth, point, disc, base, pollen] = profiles[species]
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
  const palette: string[] = []
  let center = pollen,
    edge = '',
    leaf = ''
  for (const match of text.matchAll(/#[0-9a-f]{6}\b|[a-z]+/g)) {
    const name = match[0]
    if (!(Object.hasOwn(colors, name) || name.startsWith('#')) || name === species) continue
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
    else palette.push(name)
  }
  const color = (name: string) => (name.startsWith('#') ? parseInt(name.slice(1), 16) : colors[name])
  return {
    seed,
    species,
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
    width: /thin|slender|narrow|needle/.test(text) ? 0.6 : /wide|broad/.test(text) ? 1.3 : 1,
    wave: /ruffl|frill|wavy|rippl/.test(text) || ['peony', 'poppy', 'iris'].includes(species) ? 0.078 : 0.013,
    curl: /curl|recurv/.test(text) || ['lily', 'iris'].includes(species) ? 0.52 : 0,
    disc,
    center: color(center),
    base: color(palette[0] ?? base),
    tip: color(palette[1] ?? palette[0] ?? base),
    edge: edge ? color(edge) : null,
    leaf: leaf ? color(leaf) : null,
    light: /pale|light |pastel|soft /.test(text) ? 0.37 : /dark|deep|midnight/.test(text) ? -0.31 : 0,
    spots: /spot|freck|speck/.test(text),
    stripes: /stripe|streak/.test(text),
    glow: /glow|luminous|neon|biolumin/.test(text),
    rainbow: /rainbow/.test(text),
    bare: /no leaves|without leaves|leafless/.test(text),
    cluster: /bouquet|cluster|trio|three flowers|three blooms/.test(text) || quantity(species + 's?') === 3,
  }
}
export type Design = ReturnType<typeof design>
