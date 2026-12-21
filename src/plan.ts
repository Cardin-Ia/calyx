import structures from './structures.json' with { type: 'json' }
import flowers from './botany.json' with { type: 'json' }

// These are growth habits rather than whole specimens. Each can contribute
// stems to a mixed design, independent of the classifier's best flower match.
// The indexes here also identify the geometry builders in plant.ts and the rows in structures.json.
export const forms = [
  /\b(?:cat ?tails?|typha|bulrush(?:es)?|reed mace)\b/,
  /\b(?:reeds?|rushes|pampas|plumes?|fountain grass|foxtails?)\b/,
  /\b(?:wheat|rye|oats?|barley|millet|grains?|wheatgrass)\b/,
  /\b(?:grass(?:es)?|sedge|blades? of grass|lemongrass)\b/,
  /\b(?:ferns?|fiddleheads?|fronds?|bracken)\b/,
  /\b(?:bamboos?|canes?)\b/,
  /\b(?:vines?|ivy|creepers?|tendrils?)\b/,
  /\b(?:berr(?:y|ies)|holly|blueberr(?:y|ies)|mistletoe)\b/,
  /\b(?:trees?|leafy branch|branch(?:es)?|twigs?|eucalyptus|willow|saplings?|sprigs?|shrubs?)\b/,
  /\b(?:succulents?|agave|aloe|echeveria|rosette plant)\b/,
  /\b(?:cactus|cacti|saguaro)\b/,
]
export function plan(text: string, inferred = 0) {
  const found = forms
    .map((p, i) => ({ i, match: p.exec(text) }))
    .filter(({ match }) => match)
    .filter(
      ({ i }) => !(i === 3 && /(pampas|fountain) grass/.test(text)) && !(i === 8 && forms[7].test(text)),
    )
    .sort((a, b) => a.match!.index - b.match!.index)
  const habits = found.length ? found.map((x) => x.i) : inferred ? [inferred - 1] : []
  if (!habits.length) return
  const flower = namedFlower(text, forms[habits[0]])
  const mix =
    !!flower ||
    (/\b(?:flowers?|blossoms?|blooms?|flowering|petals?)\b/.test(text) &&
      !/\b(?:no|without) flowers?/.test(text))
  const parts = habits.slice(0, 5)
  const names = parts.map((i) => structures[i][0].toLowerCase())
  if (mix) names.push(flower ?? 'bloom')
  const qty = text.match(
    /\b(one|two|three|four|five|six|seven|eight|[1-9]|single)\b(?! (?:layers?|petals?))/,
  )?.[0]
  const count =
    Number(qty) ||
    ['single', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'].indexOf(qty ?? '')
  const defaultCount = parts.length > 1 ? parts.length : parts[0] >= 9 ? 1 : 3
  return {
    parts,
    mix,
    name: names.join(' & '),
    count: Math.max(parts.length, Math.min(8, count < 0 ? defaultCount : count || 1)),
    bend: /cascad|droop|weeping|arching|curved/.test(text) ? 1 : /straight|vertical/.test(text) ? 0 : 0.35,
    twist: /twist|spiral|coil|helix/.test(text),
    short: /short|dwarf|small|miniature/.test(text),
  }
}

// Preserve multi-word names, including in the offline path. Treat plant
// names used as color adjectives separately from the following species.
export const labels = flowers.map((row) => String(row[0]).toLowerCase()).sort((a, b) => b.length - a.length)
export function namedFlower(text: string, habit?: RegExp) {
  const nouns = text.replace(
    /\b(lavender|rose|violet) (?=(?:daisy|tulip|lily|lotus|peony|orchid|poppy|rose|dahlia|iris)\b)/g,
    '',
  )
  return labels.find(
    (n) =>
      new RegExp('\\b' + n + 's?\\b').test(nouns) &&
      (!habit || !new RegExp('\\b' + n + ' ' + habit.source).test(nouns)),
  )
}
