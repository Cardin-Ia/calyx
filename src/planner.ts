import { colors, effects } from './design.ts'
import { forms, labels } from './plan.ts'
import { validateRecipe, compileRecipe, recipeVersion, type Recipe, type RecipeNode } from './recipe.ts'
import { limit, type Layer } from './arrangement.ts'
import { isWildlife, type PartSpec } from './part.ts'

// Deterministic, offline scene planning. It recognizes a vocabulary of
// flowers, growth habits, vessels, decorations and objects, splits a
// description into clauses and lays parts out with named attachments. When
// it meets a noun it cannot build, it says so rather than substituting a
// flower. Online planners produce the same recipe format.

const numbers = [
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
const toHex = (n: number) => '#' + n.toString(16).padStart(6, '0')
const flowerWords = /\b(?:flowers?|blooms?|blossoms?|petals?|florets?|buds?)\b/
const sizeWords = /\b(?:tiny|miniature|mini|small|little|dwarf|petite)\b/
const bigWords = /\b(?:large|big|giant|huge|tall|grand)\b/
// Words that describe effects or materials but are not objects themselves.
const filler = new Set(
  (
    'a an the of with and in into on onto inside within beside next to by near containing contains holding ' +
    'filled full some few several many lots lot its it their them that which who is are be wrap wrapped tie tied add ' +
    'put place set make create grow show me please little tiny miniature mini small large big giant huge tall soft ' +
    'bright glowing luminous pale dark deep light shiny glossy matte translucent transparent clear handwritten written ' +
    'hand fiery fire glow glowing gentle sparse moving shooting orbiting stars star falling drifting embers ember sparks ' +
    'fireflies firefly snow frost icy ice galaxy cosmic hearts sparkles sparkle sparkling molten veins vein veined ' +
    'twinkling floating flying by around above over under below behind front back side left right center middle top ' +
    'bottom crystal glass brass gold golden silver velvet satin paper kraft brown porcelain ceramic copper bronze wooden ' +
    'stone rippling water waters lights light single double pair bunch bouquet arrangement scene'
  ).split(' '),
)
// A dandelion gone to seed is a seed head; a plain dandelion is a flower.
const dandelionPuff =
  /\bdandelions?\b.*\b(?:puffs?|puffy|clocks?|seeds?|fluff|fluffy|wish(?:es)?|blow(?:n|ing)?|seed ?heads?)\b|\b(?:puffs?|puffy|clocks?|seeds?|fluff|fluffy|wish(?:es)?|blow(?:n|ing)?)\b.*\bdandelions?\b|\bseed ?heads?\b|\bpuff ?balls?\b/
// Words the planner understands, used to correct small typos before planning.
const vocabulary = new Set(
  (
    'flower flowers bloom blooms blossom blossoms petal petals floret plant plants stem stems leaf leaves dandelion dandelions ' +
    'terrarium mushroom mushrooms toadstool lantern lamp vase vases vessel jar pond pool lake ribbon ribbons bow bows card cards ' +
    'note candle candles stones stone pebbles pebble moss berries bouquet posy wrap wrapped paper cellophane charm pearls bowl ' +
    'planter cattail cattails reed reeds fern ferns grass bamboo vine vines ivy succulent cactus wheat sprig sprigs branch tulips roses ' +
    'lilies daisies orbiting shooting fireflies embers glowing crystal glass golden kraft velvet satin handwritten translucent ' +
    'obsidian crescent galaxy sparkles sparkling frost snow falling molten veins brass silver porcelain miniature tiny puff clock seeds ' +
    'containing beside with inside'
  ).split(' '),
)
for (const l of labels) for (const w of l.split(' ')) vocabulary.add(w)
for (const c of Object.keys(colors)) vocabulary.add(c)
function distance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 9
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  return d[a.length][b.length]
}
// Words that may describe a plant without naming another subject. Used only
// to decide whether Calyx fully understands a description.
const descriptive = new Set(
  (
    'tip tips tipped edge edges edged rim rims center centre centers core heart point points pointed round rounded sharp thin slender narrow ' +
    'wide broad thick long short curved curly curled wavy ruffled frilly frilled layered layers layer pointy open closed half fully blooming ' +
    'delicate elegant bright vivid vibrant cheerful fresh dewy dew wet dry dried wilting wilted withered fragile fluffy fuzzy smooth ' +
    'velvety silky wild exotic tropical alpine rare beautiful pretty lovely dreamy magical mystical enchanted ethereal fantasy imaginary ' +
    'alien neon pastel rich warm cool colorful colourful multicolored multicoloured rainbow iridescent opalescent pearlescent metallic ' +
    'spotted striped speckled freckled dotted star shaped bell cup cupped trumpet cascade cascading cluster clusters clustered spiral ' +
    'spiraling swirl swirling twist twisted twisting climbing hanging upright drooping arching stamen stamens pollen pistil calyx sepals ' +
    'buds bud thorn thorns leafy leafless bare foliage botanical floral natural realistic detailed large spring summer autumn winter ' +
    'night midnight dawn dusk sunset sunrise moonlit moonlight sunlit sun moon sky dust mist fog smoke rain aura halo comet comets ' +
    'meteor meteors planet planets constellation nebula milky way fairy pixie glitter magic flame flames motes streaks trail trails ' +
    'very really extra more many single double each every all other its your like as from at for or no not without but also just ' +
    'elegantly softly gently brightly slowly head heads seed seeds spike spikes velvet lace gilded victorian silk clay terracotta marble ' +
    'pot pots calla sprouting growing rising tied brown green message saying says reading card'
  ).split(' '),
)
// Rings, wings and buildings end like verbs but name things of their own.
const thing = /^(?:.*(?:ring|king|wing|wings|building|painting|drawing|string|clothing|wedding|lightning|ceiling|railing|earring|carving|bed|shed|sled|weed))$/
export function unfamiliar(raw: string) {
  const text = correct(raw).text.toLowerCase().replace(/["“”][^"“”]*["“”]/g, ' ')
  return text.split(/[^a-z#0-9]+/).filter((w) => {
    if (w.length < 2 || /^#?[0-9a-f]*\d[0-9a-f]*$/.test(w) || numbers.includes(w)) return false
    const known = (x: string) => vocabulary.has(x) || filler.has(x) || descriptive.has(x) || Object.hasOwn(colors, x)
    if (known(w) || known(singular(w))) return false
    return !(w.length >= 6 && /(?:ing|ed)$/.test(w) && !thing.test(w))
  })
}
// Calyx draws a description itself only if it understands every word and the
// subject is a plant. One familiar word is not enough: a rose gold ring is
// not a rose. Animated wildlife is available when asked for as such.
export function growsHere(raw: string, plan = planScene(raw)) {
  if (!(plan.simple || plan.recipe) || plan.skipped.some((s) => unfamiliar(s).length)) return false
  const animated = /\banimated\b|\bfollow(?:s|ing)? my (?:cursor|mouse|pointer)\b/i.test(raw)
  if (animated && plan.recipe?.nodes.some((n) => isWildlife(n.part?.shape) || n.part?.shape === 'jellyfish')) return true
  if (unfamiliar(raw).length) return false
  return plan.simple || plan.recipe!.nodes.some((n) => n.kind === 'flower' || n.part?.shape === 'seedhead')
}
// Correct a word only when exactly one known word is close enough and starts
// alike, so a lamb never becomes a lamp.
export function correct(text: string) {
  const fixes: [string, string][] = []
  const out = text.replace(/[a-z]{6,}/gi, (word) => {
    const w = word.toLowerCase()
    if (vocabulary.has(w) || filler.has(w) || vocabulary.has(singular(w))) return word
    const limit = w.length >= 8 ? 2 : 1
    let best = '',
      score = 9,
      tie = false
    for (const v of vocabulary) {
      if (v[0] !== w[0]) continue
      const d = distance(w, v)
      if (d < score) [best, score, tie] = [v, d, false]
      else if (d === score) tie = true
    }
    if (score > limit || tie) return word
    fixes.push([w, best])
    return best
  })
  return { text: out, fixes }
}
type Catalog = { pattern: RegExp; build: (c: Clause) => RecipeNode | undefined; role: string }
type Clause = {
  text: string
  count: number
  color?: string
  colorName?: string
  small: boolean
  big: boolean
  quoted?: string
}

function quantity(text: string) {
  const m = text.match(
    /\b(\d{1,2}|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|a pair of|a few|several)\b/,
  )
  if (!m) return 0
  if (m[1] === 'a pair of') return 2
  if (m[1] === 'a few' || m[1] === 'several') return 3
  return Number(m[1]) || Math.max(0, numbers.indexOf(m[1]))
}
function firstColor(text: string) {
  for (const m of text.matchAll(/#[0-9a-f]{6}\b|[a-z]+/g)) {
    const w = m[0]
    if (w.startsWith('#')) return { hex: w, name: w }
    if (Object.hasOwn(colors, w) && !/^ (?:\w+ )?veins?/.test(text.slice(m.index! + w.length)))
      return { hex: toHex(colors[w]), name: w }
  }
}
function singular(word: string) {
  return word
    .replace(/(?:ies)$/, 'y')
    .replace(/(?:es)$/, (s) => (/(ch|sh|x|ss)es$/.test(word) ? '' : 'e'))
    .replace(/s$/, '')
}
let counter = 0
const id = (base: string) =>
  base
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 16) +
  '-' +
  ++counter

function part(
  shape: PartSpec['shape'],
  c: Clause,
  extra: Partial<PartSpec> = {},
  name: string = shape,
): RecipeNode {
  return {
    id: id(name),
    kind: 'part',
    name,
    part: { shape, material: 'matte', ...extra },
    ...(c.color ? { color: c.color } : {}),
  }
}
const catalog: Catalog[] = [
  {
    role: 'terrarium',
    pattern: /\b(?:terrarium|terrariums|cloche|bell jar|glass dome|glass globe)\b/,
    build: (c) => ({
      ...part('terrarium', c, { material: 'glass', accent: '#c99a4a' }),
      color: c.color ?? '#cfefff',
    }),
  },
  {
    role: 'pond',
    pattern: /\b(?:pond|pool|lake|water garden|puddle)\b/,
    build: (c) => ({
      ...part('pond', c, { material: 'water', accent: '#8f8a80', fx: 128 }),
      color: c.color ?? '#1d5f7a',
    }),
  },
  {
    role: 'vase',
    pattern: /\b(?:vases?|vessels?|urns?|jars?|amphora|pitcher)\b/,
    build: (c) => {
      if (/crescent|moon/.test(c.text))
        return {
          ...part(
            'crescent',
            c,
            { material: /glass|crystal|clear/.test(c.text) ? 'crystal' : 'glaze', accent: '#e8c27a' },
            'crescent vase',
          ),
          color: c.color ?? (/crystal|glass/.test(c.text) ? '#bfe6ff' : '#9fb8d8'),
        }
      const style = /amphora|urn/.test(c.text) ? 2 : /glass|crystal|fluted|clear/.test(c.text) ? 1 : 0
      return { id: id('vase'), kind: 'vase', name: 'vase', style, ...(c.color ? { color: c.color } : {}) }
    },
  },
  {
    role: 'wrap',
    pattern: /\b(?:kraft|brown paper|paper wrap|wrapping|wrapped|cellophane|tussy.?mussy|posy holder|cone)\b/,
    build: (c) => {
      const style = /cellophane|clear/.test(c.text)
        ? 4
        : /kraft|brown/.test(c.text)
          ? 3
          : /silver/.test(c.text)
            ? 1
            : /lace|gild/.test(c.text)
              ? 0
              : 2
      const color = c.colorName && c.colorName !== 'brown' ? c.color : undefined
      return {
        id: id('wrap'),
        kind: 'holder',
        name: style === 3 ? 'kraft wrap' : 'wrap',
        style,
        ...(color ? { color } : {}),
      }
    },
  },
  {
    role: 'ribbon',
    pattern: /\b(?:bows?|ribbons?)\b/,
    build: (c) => ({
      id: id('bow'),
      kind: 'ribbon',
      name: 'bow',
      style: /velvet/.test(c.text) ? 1 : /double/.test(c.text) ? 2 : 0,
      ...(c.color ? { color: c.color } : {}),
    }),
  },
  {
    role: 'card',
    pattern: /\b(?:cards?|notes?|tags?|letter)\b/,
    build: (c) => ({
      id: id('card'),
      kind: 'card',
      name: 'card',
      text: c.quoted ?? 'With love',
      fontSize: 170,
      font: /handwritten|script|cursive/.test(c.text)
        ? 1
        : /calligraph|elegant/.test(c.text)
          ? 2
          : /typed|modern/.test(c.text)
            ? 3
            : 1,
      style: /plain/.test(c.text)
        ? 4
        : /gilt|gold/.test(c.text)
          ? 1
          : /heart/.test(c.text)
            ? 2
            : /star|constellation/.test(c.text)
              ? 3
              : 0,
      ...(c.color ? { color: c.color } : {}),
    }),
  },
  {
    role: 'charm',
    pattern: /\b(?:charms?|pendants?|pearl strand|pearls|locket)\b/,
    build: (c) => ({
      id: id('charm'),
      kind: 'charm',
      name: 'charm',
      style: /pearl/.test(c.text) ? 2 : /star/.test(c.text) ? 1 : 0,
      ...(c.color ? { color: c.color } : {}),
    }),
  },
  {
    role: 'mushroom',
    pattern: /\b(?:mushrooms?|toadstools?|fungi|fungus)\b/,
    build: (c) => ({
      ...part('mushroom', c, { count: Math.min(7, c.count || 3), accent: '#f4e7cf' }, 'mushrooms'),
      color: c.color ?? (/toadstool|fairy/.test(c.text) ? '#d8352b' : '#c46d3c'),
    }),
  },
  {
    role: 'lantern',
    pattern: /\b(?:lanterns?|lamps?)\b/,
    build: (c) => ({
      ...part('lantern', c, { material: 'metal', fx: 1024 }, 'lantern'),
      color: c.color ?? '#d2a149',
    }),
  },
  {
    role: 'candle',
    pattern: /\b(?:candles?|tealights?)\b/,
    build: (c) => ({
      ...part('candle', c, { fx: 1024, radius: 0.5 }, 'candle'),
      color: c.color ?? '#fff1d6',
    }),
  },
  {
    role: 'stones',
    pattern: /\b(?:stones?|pebbles?|rocks?|boulders?)\b/,
    build: (c) => ({
      ...part('cluster', c, { count: Math.min(24, c.count || 7), radius: 0.6, accent: '#d8d2c4' }, 'stones'),
      color: c.color ?? '#9c968c',
    }),
  },
  {
    role: 'moss',
    pattern: /\b(?:moss|lichen)\b/,
    build: (c) => ({
      ...part('moss', c, { radius: 0.8, accent: '#c7e07a' }, 'moss'),
      color: c.color ?? '#4f8a35',
    }),
  },
  {
    role: 'berries',
    pattern: /\b(?:berries|beads|baubles|orbs?)\b(?! branch)/,
    build: (c) => ({
      ...part('cluster', c, { count: Math.min(24, c.count || 9), radius: 0.5, accent: '#ffffff' }, 'berries'),
      color: c.color ?? '#d8304e',
    }),
  },
  {
    role: 'dandelion',
    pattern: dandelionPuff,
    build: (c) => ({
      ...part('seedhead', c, { radius: 0.55, accent: '#9cc27a' }, 'seed head'),
      color: c.color ?? '#f4f2ea',
    }),
  },
  {
    role: 'bowl',
    pattern: /\b(?:bowls?|dish|planter|pots?)\b/,
    build: (c) => ({
      ...part(
        'shell',
        c,
        {
          material: /glass/.test(c.text) ? 'glass' : /metal|brass|copper/.test(c.text) ? 'metal' : 'glaze',
          radius: 0.9,
          height: 0.9,
          profile: [0.55, 0.85, 1, 1.05, 1.08],
        },
        'bowl',
      ),
      color: c.color ?? '#b5674a',
    }),
  },
]
const plantForms = forms
function flowerName(text: string) {
  const name = labels.find((n) => new RegExp('\\b' + n + '(?:s|es)?\\b').test(text))
  if (name) return name
  for (const key of ['bloom', 'blossom', 'flower', 'petal', 'floret'])
    if (new RegExp('\\b' + key + 's?\\b').test(text)) return 'flower'
}
export type Plan = {
  recipe?: Recipe
  // The description after typo fixes and synonyms, for the classic designer.
  prompt?: string
  corrected: [string, string][]
  // A single flower or plant: use the classic designer with the full text.
  simple: boolean
  skipped: string[]
  summary: string
}

function splitClauses(text: string) {
  const quotes: string[] = []
  const masked = text.replace(/["“”']([^"“”']{1,120})["“”']/g, (_, q) => {
    quotes.push(q)
    return ' __q' + (quotes.length - 1) + '__ '
  })
  const parts = masked
    .split(
      /\s*(?:,|;|\.(?=\s|$)|\band\b|\bwith\b|\bbeside\b|\bnext to\b|\bcontaining\b|\bholding\b|\binside\b|\bwithin\b|\binto\b|\bin\b|\bplus\b|\bthen\b|\bunder\b|\bnear\b|\bby\b)\s*/,
    )
    .map((s) => s.trim())
    .filter(Boolean)
  return parts.map((p) => {
    const q = p.match(/__q(\d+)__/)
    return { text: p.replace(/__q\d+__/g, '').trim(), quoted: q ? quotes[Number(q[1])] : undefined }
  })
}
function describe(raw: { text: string; quoted?: string }): Clause {
  const t = raw.text
  const color = firstColor(t)
  return {
    text: t,
    count: quantity(t),
    color: color?.hex,
    colorName: color?.name,
    small: sizeWords.test(t),
    big: bigWords.test(t),
    quoted: raw.quoted,
  }
}
// Leftover content words that no catalog understood: report, never invent.
function unknownWords(text: string) {
  return text
    .replace(/__q\d+__/g, '')
    .split(/[^a-z#0-9-]+/)
    .filter(
      (w) =>
        w.length > 2 &&
        !filler.has(w) &&
        !Object.hasOwn(colors, w) &&
        !/^\d+$/.test(w) &&
        !numbers.includes(w) &&
        !/^#/.test(w),
    )
}

export function planScene(raw: string, seed = 179): Plan {
  counter = 0
  const text = raw.toLowerCase()
  const animal = text.match(
    /\b(hummingbirds?|songbirds?|sparrows?|robins?|kingfishers?|bluebirds?|cardinals?|birds?|butterfl(?:y|ies)|moths?|koi|goldfish|bettas?|fish(?:es)?)\b/,
  )
  if (
    animal &&
    !/\b(bird of paradise|butterfly (?:pea|bush|orchid)|moth orchid|birds? of paradise|starfish|jelly\s*fish)\b/.test(
      text,
    )
  ) {
    const word = animal[0]
    const shape = word.startsWith('humming')
      ? 'hummingbird'
      : word.startsWith('butter')
        ? 'butterfly'
        : word.startsWith('moth')
          ? 'moth'
          : word === 'koi'
            ? 'koi'
            : /fish|betta/.test(word)
              ? 'fish'
              : 'bird'
    const names = {
      hummingbird: 'Hummingbird',
      bird: 'Songbird',
      butterfly: 'Butterfly',
      moth: 'Moth',
      koi: 'Koi',
      fish: 'Fish',
    }
    const palette = {
      hummingbird: ['#12bd91', '#4f90da'],
      bird: ['#439cf0', '#24508a'],
      butterfly: ['#1678ff', '#73edff'],
      moth: ['#a8eda5', '#edc8ff'],
      fish: ['#ff9e36', '#da3619'],
      koi: ['#fcf3dc', '#f05029'],
    }
    const before = text.slice(0, animal.index)
    const after = text.slice(animal.index! + word.length)
    const companion = before.match(
      /\b(lotus|rose|tulip|lily|daisy|sunflower|poppy|orchid|hibiscus|peony|lavender|blossom|flower)s?\b/,
    )
    const lead = companion ? before.slice(0, companion.index! + companion[0].length) : ''
    const trail = companion
      ? before
          .slice(lead.length)
          .split(/\band\b|\bwith\b|,/)
          .pop()!
      : before
    const throat = text.match(/(\w+)[- ]throat/)
    const pigment =
      firstColor(trail.replace(/\w+[- ]throat\w*/g, '')) ??
      firstColor(after.match(/\w+ (?:feathers|scales|body)/)?.[0] ?? '')
    const accent = firstColor(after.match(/\w+ (?:wings?|fins?|tips?|edges?|tail)/)?.[0] ?? '')
    const n = Math.min(5, quantity(trail) || (companion && /ies$|s$/.test(word) ? 3 : 1))
    const nodes: RecipeNode[] = Array.from({ length: n }, (_, i) => {
      const t = n === 1 ? 0 : i / (n - 1) - 0.5
      return {
        kind: 'part',
        id: shape + i,
        name: names[shape],
        at: [t * 4, Math.sin(i * 4) * 1.37, t * 1.5],
        scale: n === 1 ? 1 : Math.min(0.53, 1.41 / n),
        rot: [-9, -12 + 24 * t, shape === 'butterfly' ? -11 : 4],
        color:
          pigment?.hex ??
          (/monarch|robin/.test(text) ? '#fc8b14' : /cardinal/.test(word) ? '#df2e44' : palette[shape][0]),
        part: {
          shape,
          material: 'satin',
          accent: accent?.hex ?? (/monarch/.test(text) ? '#ffce60' : palette[shape][1]),
          tip: throat ? firstColor(throat[1])?.hex : undefined,
          width: /(?:long|large|wide|big)\w* (?:wings|fins|tail)/.test(text) ? 1.19 : 1,
          fx: effects(companion ? trail + after : text),
          ...(/follow|cursor|mouse|pointer/.test(text)
            ? { motion: 'follow' as const, tempo: 1.35 + 0.21 * i, travel: 0.78 }
            : {}),
        },
      }
    })
    const flower = text.match(
      /(?:above|near|beside|with|around|on|and|from) (?:a |an |the )?((?:\w+ ){0,3}(?:flower|rose|tulip|lily|lotus|daisy|sunflower|poppy|orchid|hibiscus|peony|lavender|blossom))s?\b/,
    )
    if (companion) {
      const plant = companion[1]
      const plantText = before
        .slice(0, before.length - trail.length)
        .replace(/(?:,? and|,? with|,)\s*$/, '')
        .trim()
      for (const [i, node] of nodes.entries()) {
        const a = (i * 2 * Math.PI) / n + 0.54
        node.at = [2.78 * Math.cos(a), 0.48 + 2.43 * Math.sin(a), 1.55 + 0.32 * Math.sin(2 * a)]
        node.scale = n === 1 ? 0.34 : 0.19 + 0.036 * (i % 3)
        node.rot = [-12, 14 * Math.cos(a), -24 * Math.cos(a)]
        if (node.part) node.part.material = /glow|luminous/.test(trail) ? 'glow' : 'satin'
      }
      nodes.unshift({
        kind: 'flower',
        prompt: plantText.slice(0, 200),
        name: plant,
        id: 'plant',
        scale: 0.86,
        at: [0, -0.46, 0],
      })
      const title = plant[0].toUpperCase() + plant.slice(1) + ' & ' + names[shape].toLowerCase()
      return {
        recipe: {
          v: recipeVersion,
          units: 'calyx',
          title: n > 1 ? title.replace(/butterfly$/, 'butterflies') : title,
          seed,
          nodes,
        },
        corrected: [],
        skipped: [],
        summary: title,
        simple: false,
      }
    }
    if (flower) {
      for (const node of nodes) {
        node.scale! *= 0.56
        node.at![0] -= 1.18
        node.at![1] += 1.6
      }
      nodes.push({
        kind: 'flower',
        prompt: flower[1],
        name: 'Flower',
        id: 'plant',
        scale: 0.76,
        at: [1.04, -0.83, -0.42],
      })
    }
    const title = names[shape] + (flower ? ' & bloom' : '')
    return {
      recipe: { v: recipeVersion, units: 'calyx', title, seed, nodes },
      corrected: [],
      skipped: [],
      summary: title,
      simple: false,
    }
  }
  const jelly = text.match(/\bjelly\s*fish(?:es)?\b/)
  if (jelly) {
    const before = text.slice(0, jelly.index)
    const after = text.slice(jelly.index! + jelly[0].length)
    const color = firstColor(before) ?? firstColor(after.split(/with|and/)[0])
    const accent = firstColor(after)
    const n = Math.min(6, quantity(before) || 1)
    const spec: PartSpec = {
      shape: 'jellyfish',
      material: 'glass',
      radius: /wide/.test(text) ? 2.45 : 2.04,
      height: /flat/.test(text) ? 1.12 : /tall/.test(text) ? 2.35 : 1.76,
      width: /long/.test(text) ? 1.32 : /short/.test(text) ? 0.61 : 1,
      count: Math.min(48, quantity(after.match(/(?:\d+|\w+)(?:\s+\w+)?\s+tentacles?/)?.[0] ?? '') || 34),
      fx: effects(text),
    }
    if (accent && accent.hex !== color?.hex) spec.accent = accent.hex
    const nodes: RecipeNode[] = Array.from({ length: n }, (_, i) => {
      const t = n === 1 ? 0 : i / (n - 1) - 0.5
      return {
        id: 'jellyfish' + i,
        kind: 'part',
        name: 'Jellyfish',
        part: { ...spec },
        color: color?.hex ?? '#3699ff',
        scale: n === 1 ? 1 : Math.min(0.63, 1.65 / n),
        at: [t * 4.4, Math.sin(i * 3.9) * 1.1, t * 2],
        rot: [-9, 0, -10 + 24 * t],
      }
    })
    if (/\bcoral (?:reef|branch)/.test(text)) {
      for (let j = 0; j < 7; j++) {
        const x = j * 0.32 - 1
        nodes.push({
          id: 'coral' + j,
          kind: 'part',
          name: 'Coral',
          color: '#ea547d',
          at: [-1.58, -3.38, -0.7],
          part: {
            shape: 'sweep',
            material: 'matte',
            radius: 0.068,
            profile: [1, 0.77, 0.56, 0.14],
            path: [
              [0, 0, 0],
              [x * 0.34, 0.48, 0],
              [x, 0.83, 0.23 * Math.sin(j)],
              [x * 1.2, 1.14 + 0.4 * Math.cos(j * 3), 0],
            ],
          },
        })
      }
    }
    const recipe: Recipe = { v: recipeVersion, units: 'calyx', title: 'Jellyfish', seed, nodes }
    return { recipe, corrected: [], skipped: [], summary: 'Jellyfish', simple: false }
  }
  const fixed = correct(raw)
  // A plain dandelion grows as a sunny, many-rayed composite flower.
  const input = dandelionPuff.test(fixed.text.toLowerCase())
    ? fixed.text
    : fixed.text.replace(/\bdandelions?\b/gi, 'many layered thin rayed yellow daisy')
  const objects: { role: string; node: RecipeNode; clause: Clause }[] = []
  const flowers: { node: RecipeNode; clause: Clause; species: string; habit: boolean }[] = []
  const modifiers: string[] = []
  const skipped: string[] = []
  for (const raw of splitClauses(input)) {
    const lower = raw.text
      .toLowerCase()
      .replaceAll('-', ' ')
      .replace(/\bgolden\b/g, 'gold')
      .replace(/\bwater lily\b/g, 'lotus')
      .replace(/\blilies\b/g, 'lily')
      .replace(/\bdaisies\b/g, 'daisy')
    const c = describe({ text: lower, quoted: raw.quoted })
    const species = flowerName(lower)
    const object = catalog.find((k) => k.pattern.test(lower))
    // Prefer a flower name over a container word inside the same clause only
    // when the container is a plant habit ("lavender sprigs").
    if (
      object &&
      !(
        species &&
        species !== 'flower' &&
        !/vase|wrap|bow|card|terrarium|pond|lantern|mushroom|candle/.test(object.role)
      )
    ) {
      const node = object.build(c)
      if (node) {
        if (c.small) node.scale = 0.7
        if (c.big) node.scale = 1.2
        objects.push({ role: object.role, node, clause: c })
      }
      continue
    }
    const habit = plantForms.findIndex((f) => f.test(lower))
    if (species && (species !== 'flower' || habit < 0 || habit === 8)) {
      const n = Math.max(1, Math.min(limit, c.count || 1))
      const noun = species === 'flower' ? 'flower' : species
      const words = lower
        .replace(/^(?:wrap|tie|add|put|place|make|grow|create|show)\s+/, '')
        .replace(
          /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|a|an|the|some|several|few)\b/g,
          '',
        )
        .replace(/\bsprigs?\b|\bstems?\b|\bbunch(?:es)?\b|\bof\b/g, (w) =>
          /^(?:sprig|stem)/.test(w) ? '__single__' : '',
        )
        .replace(new RegExp('\\b' + noun + '(?:s|es)?\\b'), noun)
        .replace(/\s+/g, ' ')
        .trim()
      const single = words.includes('__single__')
      const cleanWords = words.replace(/\s*__single__\s*/g, ' ').trim()
      flowers.push({
        node: {
          id: id(noun),
          kind: 'flower',
          name: noun,
          prompt: (single ? 'single ' : '') + (cleanWords || noun) + (single ? ' stem' : ''),
          count: n,
        },
        clause: c,
        species: noun,
        habit: false,
      })
      continue
    }
    if (habit >= 0) {
      const noun = lower.match(plantForms[habit])![0]
      const n = c.count || 1
      flowers.push({
        node: {
          id: id(singular(noun)),
          kind: 'flower',
          name: singular(noun),
          prompt:
            (n === 1 ? 'one ' : numbers[Math.min(8, n)] + ' ') +
            lower.replace(/^(?:a|an|the|one|two|three)\s+/, ''),
        },
        clause: c,
        species: 'habit:' + habit,
        habit: true,
      })
      continue
    }
    // Clauses with no object are modifiers: veins, effects or colors.
    const leftover = unknownWords(lower)
    const effectful = effects(lower) !== 0 || /\bveins?\b|\bglow|light|shimmer|sparkl/.test(lower)
    // An effect phrase is a modifier only if it names nothing else: "glowing
    // embers" modifies, "a glowing jellyfish" names a subject we cannot build.
    const effectWords =
      /^(?:glow\w*|light\w*|shimmer\w*|sparkl\w*|twinkl\w*|veins?|veined|orbit\w*|comets?|meteors?|stars?|flames?|fiery|blaz\w*|embers?|snow\w*|frost\w*|ice|icy|hearts?|galax\w*|nebula|cosmic|fairy|glitter|pixie|ripples?|halo|planets?|constellations?|streaks?|trails?|smoke|mist|dust|motes?|ash|cinders?|sparks?)$/
    if (!leftover.length || (effectful && leftover.every((w) => effectWords.test(w)))) modifiers.push(lower)
    else skipped.push(raw.text.trim())
  }
  const species = new Set(flowers.filter((f) => !f.habit).map((f) => f.species))
  const simple =
    !objects.length &&
    (species.size <= 1 || flowers.every((f) => f.habit || f.species === 'flower')) &&
    flowers.length > 0
  if (simple || (!flowers.length && !objects.length))
    return {
      prompt: input,
      corrected: fixed.fixes,
      simple: flowers.length > 0,
      skipped: flowers.length ? skipped : skipped.length ? skipped : [input.trim()],
      summary: flowers.length ? 'Single design' : 'Nothing recognized',
    }
  // Attach modifiers: vein and color phrases to the preceding flower, scene
  // effects (fireflies, embers, comets) to the first flower.
  for (const m of modifiers) {
    const target = flowers[0]
    if (!target) continue
    target.node.prompt = (target.node.prompt + ' with ' + m).slice(0, 200)
  }
  const nodes: RecipeNode[] = []
  const container = objects.find((o) => ['vase', 'wrap', 'terrarium', 'pond', 'bowl'].includes(o.role))
  const role = container?.role
  if (container) {
    const n = container.node
    if (role === 'terrarium') n.at = [0, -0.55, 0]
    else if (role === 'pond') n.at = [0.35, -2.85, 0.55]
    else if (role === 'wrap') n.at = [0, -2.05, 0]
    else if (role === 'bowl') n.at = [0, -2.6, 0]
    else n.at = n.kind === 'part' ? [0, -2.1, 0] : [0, -2.38, 0]
    nodes.push(n)
  }
  const inside = role === 'terrarium'
  // Flowers: inside a vessel they rise from its floor; beside a pond they
  // stand on the bank; otherwise they form a loose fan.
  const totalStems = flowers.reduce((s, f) => s + (f.node.count ?? 1), 0)
  let slot = 0
  flowers.forEach((f, i) => {
    const n = f.node
    const count = n.count ?? 1
    const center = slot + (count - 1) / 2 - (totalStems - 1) / 2
    slot += count
    if (container && role !== 'pond') {
      n.parent = container.node.id
      n.anchor = role === 'terrarium' ? 'floor' : 'mouth'
      n.attach = 'base'
      const crowd = totalStems >= 3 ? 0.72 : 1
      const h = role === 'terrarium' ? 0.3 : (role === 'wrap' ? 0.6 : 0.64) * crowd
      n.scale = (f.clause.small ? 0.8 : 1) * h
      const lift = role === 'terrarium' ? 0 : role === 'wrap' ? -1.2 : -1.05
      n.at = [
        center * (inside ? 0.35 : 0.62),
        lift + 0.35 * (1 - crowd) - Math.abs(center) * 0.22,
        inside ? -0.25 : -0.1 - 0.12 * i,
      ]
      n.spread = inside ? 0.3 : count > 1 ? 1.45 : 0.62
    } else if (role === 'pond') {
      n.scale = 0.66
      n.at = [-1.55 + i * 0.95, -0.35 + 0.08 * i, -0.95 + 0.25 * i]
    } else {
      n.scale = totalStems > 4 ? 0.6 : 0.7
      n.at = [center * 0.85, 0.5 - Math.abs(center) * 0.12, -0.2 * i]
      n.spread = 0.6
    }
    nodes.push(n)
  })
  // Accessories attach to the container's front, or float near the front.
  const placements: Record<string, [number, number, number]> = {
    ribbon: [0, 0.15, 0.15],
    card: [1.15, -0.15, 0.45],
    charm: [-0.55, -0.2, 0.3],
    mushroom: [0.62, 0, 0.32],
    lantern: [-0.7, 0, 0.25],
    candle: [-0.6, 0, 0.4],
    stones: [0.25, 0, 0.55],
    moss: [0, 0, 0.3],
    berries: [0.6, 0, 0.5],
    dandelion: [0.9, 0, -0.2],
    bowl: [0, 0, 0],
    vase: [1.3, 0, 0],
  }
  for (const o of objects) {
    if (o === container) continue
    const n = o.node
    const at = placements[o.role] ?? [0, 0, 0.3]
    if (container) {
      n.parent = container.node.id
      if (inside || role === 'pond') {
        n.anchor = inside ? 'floor' : 'base'
        n.attach = 'base'
        n.scale = (n.scale ?? 1) * (inside ? (o.role === 'lantern' ? 0.62 : 0.85) : 0.9)
        n.at = role === 'pond' ? [at[0] + 1.4, 0, at[2] + 0.5] : at
      } else {
        n.anchor = 'front'
        n.attach = 'center'
        n.at = at
        if (o.role === 'card') {
          n.rot = [0, 0, -9]
          n.scale = 0.72
        }
        if (o.role === 'ribbon') n.at = [0, role === 'wrap' ? 0.5 : 0.15, 0.1]
      }
    } else if (objects.length === 1 && !flowers.length) {
      n.at = [0, o.role === 'dandelion' ? 1.2 : -0.6, 0]
      n.scale = (n.scale ?? 1) * (o.role === 'dandelion' ? 1.5 : 1.6)
    } else n.at = [at[0], -2.2 + at[1], 0.8 + at[2]]
    if (o.role === 'card') n.layer = 1
    nodes.push(n)
  }
  const lead = container?.node.name ?? flowers[0]?.node.name ?? objects[0]?.node.name ?? 'scene'
  const title =
    container && flowers[0]
      ? role === 'wrap' || role === 'vase'
        ? flowers[0].node.name + ' ' + (role === 'wrap' ? 'posy' : 'vase')
        : lead
      : lead
  const { recipe, errors } = validateRecipe({ v: recipeVersion, units: 'calyx', seed, title, nodes })
  return {
    recipe,
    prompt: input,
    corrected: fixed.fixes,
    simple: false,
    skipped: recipe ? skipped : [...skipped, ...errors],
    summary: nodes
      .map((n) => (n.count && n.count > 1 ? n.count + ' × ' : '') + (n.name ?? n.kind))
      .join(' · '),
  }
}

// ---------------------------------------------------------------------------
// Conversational edits become validated patches against stable layer IDs.
// Everything not named keeps its seed, transform, stacking and text.
export type Edit = { layers: Layer[]; changed: string[]; summary: string[]; unmatched: string[] }
const editVerb =
  /^(?:please |now |then |also )*(?:make|turn|change|colou?r|paint|dye|move|put|place|bring|send|shift|push|pull|add|remove|delete|drop|take|rotate|tilt|turn|enlarge|shrink|scale|resize|grow|swap|replace|set|write|switch|give|raise|lower)\b/
export function looksLikeEdit(text: string) {
  return editVerb.test(text.trim().toLowerCase()) || /\bonly the\b/.test(text.toLowerCase())
}
const targets: [RegExp, (l: Layer) => boolean][] = [
  [/\b(?:bows?|ribbons?)\b/, (l) => l.kind === 'ribbon'],
  [/\b(?:cards?|notes?|tags?)\b/, (l) => l.kind === 'card'],
  [/\b(?:wraps?|wrapping|paper|kraft|cellophane|tussy.?mussy|holder)\b/, (l) => l.kind === 'holder'],
  [/\b(?:vases?|vessels?|jars?|urns?)\b/, (l) => l.kind === 'vase' || l.part?.shape === 'crescent'],
  [/\bcharms?\b/, (l) => l.kind === 'charm'],
  [/\b(?:everything|all|whole scene)\b/, () => true],
  [/\b(?:flowers?|blooms?|stems?)\b/, (l) => l.kind === 'flower'],
]
function matchTargets(command: string, layers: Layer[]) {
  command = command.replace(/butterflies/g, 'butterfly')
  for (const [pattern, test] of targets)
    if (pattern.test(command)) return layers.flatMap((l, i) => (test(l) ? [i] : []))
  // Names of parts and flowers: "the tulips", "the lantern", "mushrooms".
  const hits = layers.flatMap((l, i) => {
    const name = (l.name ?? l.part?.shape ?? (l.kind === 'flower' ? (l.prompt ?? '') : '')).toLowerCase()
    if (!name) return []
    const words = name.match(/[a-z]{3,}/g) ?? []
    return words.some((w) => new RegExp('\\b' + singular(w) + '(?:s|es)?\\b').test(command)) ? [i] : []
  })
  return hits
}
export function applyEdit(text: string, current: Layer[], lastTarget: number[] = []): Edit {
  const layers = structuredClone(current)
  const changed = new Set<string>()
  const summary: string[] = []
  const unmatched: string[] = []
  const commands = text
    .toLowerCase()
    .replace(/["“”]([^"“”]*)["“”]/g, (_, q) => '⟦' + encodeURIComponent(q) + '⟧')
    .split(
      /\s*(?:[,;.]\s*|\band then\b|\bthen\b|\band\b(?=\s+(?:make|turn|change|move|put|bring|send|add|remove|delete|rotate|tilt|enlarge|shrink|swap|set|write|give|colou?r|paint)\b))\s*/,
    )
    .map((s) => s.trim())
    .filter(Boolean)
  let previous = lastTarget
  for (const command of commands) {
    const quoted = command.match(/⟦([^⟧]*)⟧/)
    const words = command.replace(/⟦[^⟧]*⟧/g, '')
    let hit = matchTargets(words, layers)
    if (!hit.length && /\b(?:it|them|that|those)\b/.test(words)) hit = previous
    const wildlife = layers.filter((l) => isWildlife(l.part?.shape))
    if (wildlife.length && !hit.length && wildlife.length === layers.length) hit = layers.map((_, i) => i)
    if (
      wildlife.length &&
      /\b(?:wings?|fins?|tail|throat|beak|feathers?|scales?)\b/.test(words) &&
      !/^add /.test(words)
    ) {
      for (const l of wildlife) {
        const part = l.part!,
          color = firstColor(words)
        if (color) {
          if (/throat/.test(words)) part.tip = color.hex
          else if (/feather|scale/.test(words)) l.color = color.hex
          else part.accent = color.hex
        }
        if (/long|big|larg|wid|small|short/.test(words)) {
          const attr = /beak/.test(words) ? 'point' : 'width'
          part[attr] = Math.max(
            0.52,
            Math.min(1.2, (part[attr] ?? 1) * (/small|short/.test(words) ? 0.79 : 1.2)),
          )
        }
        changed.add(l.id!)
      }
      summary.push('updated details')
      continue
    }
    const jelly = layers.filter((l) => l.part?.shape === 'jellyfish')
    if (!hit.length && jelly.length === layers.length) hit = layers.map((_, i) => i)
    if (jelly.length && /tentacle|bell|dome/.test(words)) {
      for (const l of jelly) {
        const s = l.part!
        const color = firstColor(words)
        if (/tentacle/.test(words)) {
          if (color) s.tip = color.hex
          if (/long|short/.test(words)) {
            const old = s.width ?? 1
            s.width = Math.max(0.35, Math.min(2, old * (/long/.test(words) ? 1.24 : 0.76)))
            // Keep the crown in frame while the trailing edge grows.
            const scale = (l.scale * (3.1 + 5.13 * old)) / (3.1 + 5.13 * s.width)
            l.y = Math.max(-4, Math.min(4, l.y + 3.1 * (l.scale - scale)))
            l.scale = Math.max(0.12, Math.min(2, scale))
          }
          if (quantity(words)) s.count = Math.min(48, quantity(words))
          else if (/more|fewer/.test(words))
            s.count = Math.max(3, Math.min(48, (s.count ?? 34) + (/more/.test(words) ? 10 : -10)))
        } else {
          if (color) l.color = color.hex
          if (/wider|larger|bigger|smaller/.test(words))
            s.radius = Math.min(3, (s.radius ?? 2) * (/smaller/.test(words) ? 0.8 : 1.2))
        }
        changed.add(l.id!)
      }
      summary.push('updated jellyfish')
      continue
    }
    const key = (i: number) => layers[i].id ?? 'item-' + i
    if (/^(?:please )?add\b/.test(words)) {
      const plan = planScene(words.replace(/^(?:please )?add\s+/, ''))
      const added = plan.recipe ? compileRecipe(plan.recipe) : []
      const anchor = layers.find(
        (l) =>
          l.kind === 'vase' ||
          l.kind === 'holder' ||
          l.part?.shape === 'terrarium' ||
          l.part?.shape === 'crescent',
      )
      for (const l of added) {
        if (layers.length >= limit) break
        l.id = (l.id ?? 'item') + '-' + (layers.length + 1)
        if (anchor && l.kind !== 'flower') {
          l.x = Math.min(4, anchor.x + 1.1)
          l.y = anchor.y + 0.2
          l.z = Math.min(3, anchor.z + 0.9)
        }
        layers.push(l)
        changed.add(l.id)
        summary.push('added ' + (l.name ?? l.kind))
      }
      if (!added.length) unmatched.push(command)
      continue
    }
    if (!hit.length) {
      unmatched.push(command)
      continue
    }
    previous = hit
    let did = false
    const motion = /follow|cursor|mouse|pointer/.test(words)
      ? 'follow'
      : /spin|rotat/.test(words)
        ? 'spin'
        : /orbit/.test(words)
          ? 'orbit'
          : /float|hover/.test(words)
            ? 'float'
            : /pulse|pulsat|breath/.test(words)
              ? 'pulse'
              : /undulat|wave/.test(words)
                ? 'wave'
                : undefined
    if (motion || /faster|slower|stop moving/.test(words)) {
      for (const i of hit) {
        const part = layers[i].part
        if (!part) continue
        if (/stop|disable/.test(words)) {
          delete part.motion
          delete part.tempo
          delete part.travel
        } else {
          if (motion) part.motion = motion
          if (!part.motion) continue
          if (/faster|slower/.test(words))
            part.tempo = Math.max(-6, Math.min(6, (part.tempo ?? 1) * (/faster/.test(words) ? 1.5 : 0.62)))
        }
        did = true
        changed.add(key(i))
      }
      if (did) summary.push('updated movement')
    }
    if (/\b(?:remove|delete|drop|take away|take out)\b/.test(words)) {
      for (const i of [...hit].sort((a, b) => b - a)) {
        summary.push('removed ' + (layers[i].name ?? layers[i].kind))
        changed.add(key(i))
        layers.splice(i, 1)
      }
      previous = []
      continue
    }
    const color = firstColor(words.replace(/\b(?:front|back)\b/g, ''))
    if (color && /\b(?:make|turn|change|colou?r|paint|dye|switch|set|give)\b/.test(words)) {
      for (const i of hit) {
        const l = layers[i]
        if (l.kind === 'flower' && l.prompt) {
          // Recolor a flower by rewriting the color words in its own prompt.
          const stripped = l.prompt
            .replace(new RegExp('\\b(?:' + Object.keys(colors).join('|') + ')\\b', 'g'), '')
            .replace(/\s+/g, ' ')
            .trim()
          l.prompt = (color.name + ' ' + stripped).slice(0, 200)
        } else if (l.kind === 'card' && /\b(?:ink|text|writing|letters?)\b/.test(words)) l.ink = color.hex
        else l.color = color.hex
        changed.add(key(i))
      }
      summary.push('colored ' + describeTargets(hit, layers) + ' ' + color.name)
      did = true
    }
    const direction = words.match(
      /\b(?:to|toward|towards|in|at)?\s*(?:the\s+)?(front|back|forward|backward|left|right|up|down|top|bottom|center|middle)\b/,
    )
    if (direction && /\b(?:move|put|place|bring|send|shift|push|pull|raise|lower)\b/.test(words)) {
      const d = direction[1]
      const others = layers.filter((_, i) => !hit.includes(i))
      for (const i of hit) {
        const l = layers[i]
        if (d === 'front' || d === 'forward') {
          l.z = Math.min(3, Math.max(l.z, ...others.map((o) => o.z)) + 0.45)
          l.order = Math.max(0, ...others.map((o) => o.order ?? 0)) + 1
          if (l.kind === 'card') l.x = Math.max(-1.2, Math.min(1.2, l.x))
        } else if (d === 'back' || d === 'backward') {
          l.z = Math.max(-3, Math.min(l.z, ...others.map((o) => o.z)) - 0.45)
          l.order = Math.min(0, ...others.map((o) => o.order ?? 0)) - 1
        } else if (d === 'left') l.x = Math.max(-4, l.x - 0.8)
        else if (d === 'right') l.x = Math.min(4, l.x + 0.8)
        else if (d === 'up' || d === 'top') l.y = Math.min(4, l.y + 0.6)
        else if (d === 'down' || d === 'bottom') l.y = Math.max(-4, l.y - 0.6)
        else l.x = 0
        changed.add(key(i))
      }
      summary.push(
        'moved ' + describeTargets(hit, layers) + ' ' + (d === 'front' || d === 'back' ? 'to the ' + d : d),
      )
      did = true
    }
    const factor = /\b(?:twice|double)\b/.test(words)
      ? 2
      : /\bhalf\b/.test(words)
        ? 0.5
        : /\b(?:bigger|larger|enlarge|grow)\b/.test(words)
          ? 1.25
          : /\b(?:smaller|shrink|tinier)\b/.test(words)
            ? 0.8
            : 0
    if (factor) {
      for (const i of hit) {
        layers[i].scale = Number(Math.min(2, Math.max(0.12, layers[i].scale * factor)).toFixed(3))
        changed.add(key(i))
      }
      summary.push((factor > 1 ? 'enlarged ' : 'shrank ') + describeTargets(hit, layers))
      did = true
    }
    const turn = words.match(
      /\b(?:rotate|tilt|turn)\b.*?(-?\d+)?\s*(?:degrees?)?\s*(left|right|clockwise|counterclockwise|anticlockwise)?/,
    )
    if (turn && /\b(?:rotate|tilt)\b/.test(words)) {
      const amount = Number(turn[1]) || 15
      const sign = /right|clockwise/.test(turn[2] ?? '') && !/counter|anti/.test(turn[2] ?? '') ? -1 : 1
      for (const i of hit) {
        layers[i].angle = Math.max(-180, Math.min(180, layers[i].angle + sign * amount))
        changed.add(key(i))
      }
      summary.push('rotated ' + describeTargets(hit, layers))
      did = true
    }
    if (quoted && /\b(?:write|say|says|read|reads|text|message)\b/.test(words)) {
      for (const i of hit)
        if (layers[i].kind === 'card') {
          layers[i].text = decodeURIComponent(quoted[1]).slice(0, 300)
          changed.add(key(i))
        }
      summary.push('rewrote the card')
      did = true
    }
    if (!did) unmatched.push(command)
  }
  return { layers, changed: [...changed], summary, unmatched }
}
function describeTargets(hit: number[], layers: Layer[]) {
  const names = [...new Set(hit.map((i) => layers[i]?.name ?? layers[i]?.kind ?? 'item'))]
  return 'the ' + names.join(' and ')
}
