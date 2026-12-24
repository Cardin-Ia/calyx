// A line about each flower, and the colors it can be found under. Keys are the
// numbers of the collection in garden.ts.
export const facts: Record<number, string> = {
  0: 'Bred in California in the 1970s and named for blooms that face the sky.',
  1: 'Rose fossils go back about 35 million years.',
  2: 'It blooms on bare stems, before its leaves appear.',
  3: 'Each head is made of hundreds of tiny flowers.',
  4: 'Its name may come from the Latin lavare, to wash.',
  5: 'Acidic soil can turn the same plant’s blooms from pink to blue.',
  7: 'A water lily, sacred in ancient Egypt.',
  8: 'Despite its name, it does not come from Iceland.',
  9: 'In 1637, one rare bulb could cost more than a craftsman earned in a year.',
  10: 'In the world of Zelda, it is rare and thrives only in the wild.',
  16: 'The state flower of Utah since 1911.',
  17: 'A well-kept peony can bloom for a hundred years.',
  18: 'The word daisy comes from the Old English for “day’s eye”.',
  19: 'Named after the Greek goddess of the rainbow.',
  20: 'Most trees stay in full bloom for only about a week.',
  21: 'The national flower of Mexico.',
  22: 'Not a true lily. The white part is a leaf around tiny flowers.',
}
export const shades = { pink: '#ff8fb8', red: '#dc2f4c', orange: '#f2853a', yellow: '#f4c63d', purple: '#9b74ee', blue: '#6fb4ee', white: '#f6f0f4' }
export type Shade = keyof typeof shades
export const shadesOf: Record<number, Shade[]> = {
  0: ['pink'],
  1: ['red', 'pink'],
  2: ['red', 'orange'],
  3: ['yellow'],
  4: ['purple'],
  5: ['blue', 'purple'],
  6: ['pink', 'red', 'orange', 'yellow', 'purple', 'blue', 'white'],
  7: ['blue'],
  8: ['orange'],
  9: ['purple', 'pink'],
  10: ['blue', 'white'],
  16: ['white'],
  17: ['pink'],
  18: ['white', 'yellow'],
  19: ['purple', 'blue'],
  20: ['pink'],
  21: ['orange'],
  22: ['white', 'yellow'],
}
