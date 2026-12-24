import { blooms, mixed } from './blooms.ts'
import { starters, validKeepsake, type Keepsake } from './keepsake.ts'
import { findSeal, seals } from './seals.ts'

// Message apps build a preview from a page's address alone and never see what
// follows the #. So every kind of gift has an address of its own, with its own
// picture and words. The visitor's text always stays behind the #.
export const home = 'https://cardin-ia.github.io/calyx/'
export type Preview = { path: string; title: string; text: string; alt: string }
const flowers = ['lily', 'rose', 'spider-lily', 'sunflower', 'lavender', 'hydrangea', 'bouquet', 'lotus', 'poppy', 'tulip', 'silent-princess']
const names = ['lily', 'rose', 'spider lily', 'sunflower', 'sprig of lavender', 'hydrangea', 'bouquet', 'blue lotus', 'poppy', 'tulip', 'Silent Princess']
// The same numbers as the collection in garden.ts.
Object.assign(flowers, { 16: 'sego-lily', 17: 'peony', 18: 'daisy', 19: 'iris', 20: 'cherry-blossom', 21: 'dahlia', 22: 'calla-lily' })
Object.assign(names, { 16: 'sego lily', 17: 'peony', 18: 'daisy', 19: 'iris', 20: 'branch of cherry blossom', 21: 'dahlia', 22: 'calla lily' })
const a = (noun: string) => (/^[aeiou]/i.test(noun) ? 'An ' : 'A ') + noun

const letter = (id: string): Preview => {
  const s = findSeal(id)!
  const what = a(s.shows ?? s.name.toLowerCase()).replace(/^A/, 'a')
  return {
    path: 'letter/' + id,
    title: 'A letter for you',
    text: 'Sealed with ' + what + '. Tap to open it.',
    alt: 'A sealed envelope with ' + what + ' in wax',
  }
}
const wrapped = (id: string): Preview => {
  const name = id === mixed ? 'mixed' : blooms.find((b) => b.id === id)!.name.replace(/^(?!Silent)./, (c) => c.toLowerCase()).replace('Lily', 'lily').replace('Blossom', 'blossom')
  return {
    path: 'bouquet/' + id,
    title: id === mixed ? 'A bouquet for you' : a(name) + ' bouquet for you',
    text: 'There is a message on the tag. Tap to unwrap it.',
    alt: a(name) + ' bouquet wrapped in paper with a tag',
  }
}
const flower = (i: number): Preview => ({
  path: 'flower/' + flowers[i],
  title: a(names[i]) + ' for you',
  text: 'Turn it in your hands. Tap to see it bloom in 3D.',
  alt: a(names[i]) + ' made of light',
})
const made: Preview = { path: 'made', title: 'Something made for you', text: 'Grown from a few words. Tap to see it in 3D.', alt: 'The Calyx flower, glowing' }
const arranged: Preview = { path: 'arranged', title: 'A bouquet arranged for you', text: 'Picked and placed by hand. Tap to see it in 3D.', alt: 'Flowers arranged in a vase' }
export const front: Preview = {
  path: '',
  title: 'Calyx',
  text: 'A garden of glowing 3D flowers. Send a bouquet or a letter in your own words.',
  alt: 'A pink lily made of light beside the word Calyx',
}
export const previews: Preview[] = [
  ...seals.map((s) => letter(s.id)),
  ...[...blooms.map((b) => b.id), mixed].map(wrapped),
  ...Object.keys(flowers).map((i) => flower(Number(i))),
  made,
  arranged,
]
export function previewOf(gift: { keepsake?: Keepsake; layers?: unknown; specimen: number }): Preview {
  const k = gift.keepsake
  if (k) return k.kind === 'letter' ? letter(findSeal(k.seal)?.id ?? 'heart') : wrapped(blooms.some((b) => b.id === k.flower) ? k.flower : mixed)
  if (gift.layers) return arranged
  return flowers[gift.specimen] ? flower(gift.specimen) : made
}
// What an address of our own opens when it carries no words.
export function kindAt(path: string): Keepsake | undefined {
  const [, kind, id] = /(?:^|\/)(letter|bouquet)\/([a-z-]+)\/?(?:index\.html)?$/.exec(path) ?? []
  if (kind === 'letter' && findSeal(id)) return validKeepsake({ ...starters.letter, seal: id })
  if (kind === 'bouquet' && (id === mixed || blooms.some((b) => b.id === id))) return { ...starters.wrapped, flower: id }
}
export const pictureOf = (p: Preview) => 'previews/' + (p.path || 'calyx').replaceAll('/', '-') + '.jpg'

const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
// No og:url on purpose. Apps may swap it in for the link and lose the gift.
export function previewTags(p: Preview) {
  const image = home + pictureOf(p)
  const tag = (kind: string, key: string, value: string) => '<meta ' + kind + '="' + key + '" content="' + escape(value) + '" />'
  return [
    tag('property', 'og:type', 'website'),
    tag('property', 'og:site_name', 'Calyx'),
    tag('property', 'og:title', p.title),
    tag('property', 'og:description', p.text),
    tag('property', 'og:image', image),
    tag('property', 'og:image:type', 'image/jpeg'),
    tag('property', 'og:image:width', '1200'),
    tag('property', 'og:image:height', '630'),
    tag('property', 'og:image:alt', p.alt),
    tag('name', 'twitter:card', 'summary_large_image'),
  ].join('\n    ')
}
// The same app at another address, one or two folders down.
export function sharePage(html: string, p: Preview) {
  const page = html
    .replace(/<!-- preview -->[\s\S]*?<!-- \/preview -->/, () => previewTags(p))
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + escape(p.title) + '</title>')
    .replace(/(name="description"\s+content=")[^"]*/, (_, start) => start + escape(p.text))
  return p.path ? page.replace('<meta charset="UTF-8" />', () => '<meta charset="UTF-8" />\n    <base href="' + '../'.repeat(p.path.split('/').length) + '" />') : page
}
