import { DataTexture, NearestFilter } from 'three'

// Three columns of ink plus a one-pixel gutter. Each octal digit encodes one
// scanline, top to bottom. Hard pixel edges keep individual glyphs distinct even
// when thousands of them share a phone screen.
const letters: Record<string, string> = {
  ' ': '00000',
  '.': '00002',
  ':': '02020',
  "'": '22000',
  '-': '00700',
  '/': '11244',
  '+': '02720',
  '!': '22202',
  i: '20222',
  x: '05025',
  '=': '07070',
  l: '42222',
  t: '27223',
  v: '05552',
  c: '03443',
  s: '03421',
  o: '02552',
  '*': '05250',
  z: '07127',
  '%': '51245',
  u: '05557',
  a: '03557',
  n: '06555',
  J: '11152',
  T: '72222',
  L: '44447',
  X: '55255',
  H: '55755',
  A: '25755',
  E: '74747',
  R: '65655',
  '0': '75557',
  B: '65656',
  S: '74717',
  W: '55575',
  M: '57555',
  O: '25552',
  U: '55557',
  Z: '71247',
  P: '75744',
  D: '65556',
  '#': '57575',
  '8': '75757',
  '@': '75747',
}
const count = (str: string) => [...str].reduce((n, d) => n + Number(d).toString(2).split('1').length - 1, 0)
export const glyphs = Object.values(letters).sort((a, b) => count(a) - count(b))
export function atlas() {
  const pixels = new Uint8Array(glyphs.length * 4 * 6 * 4)
  glyphs.forEach((rows, i) => {
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 3; x++) {
        if (Number(rows[y]) & (4 >> x)) pixels[((4 - y) * glyphs.length * 4 + i * 4 + x) * 4 + 3] = 255
      }
  })
  const texture = new DataTexture(pixels, glyphs.length * 4, 6)
  texture.minFilter = texture.magFilter = NearestFilter
  texture.needsUpdate = true
  return texture
}
