import * as T from 'three'
import { leaves, mixed, type Bloom, type Patch, type Skin } from './blooms'
import { rgb, sat, smooth, tau, PI, v, type V } from './particles'
import { dyedBloom, type Dyes } from './dye'
import { hueOf, wrapLines, type Act, type Mix, type Paper } from './keepsake'
import { letterAtlas, ribbon, typeface } from './words'
import type { Stage } from './light'
import { findSeal, seals, waxAt, waxBody } from './seals'
import { posy, solid } from './wrapped'
import { daylight } from './solid'
import { finer, glowDot, glowing, small, sprinkle, petalDot, petalGLSL } from './sprinkle'

// Envelope and paper, in scene units.
const W = 5.5,
  H = 3.55,
  sheetW = 4.75
const step = 0.065
const golden = 2.39996
const chance = (n: number) => {
  const x = Math.sin(n * 78.233 + 5.17) * 43758.5453
  return x - Math.floor(x)
}
const opened = 3.05
const tallest = 6.4
const speed = (n: number) => sat(n / 9 / 19) * 9 || 0.4

type Draft = { lines: string[]; size: number; step: number; seen: number; ends: { x: number[]; y: number }[]; count: number }
const px = 340
// Ink goes in the red channel, the closing line in green and the ruled border in
// blue. The shader colors them and reveals one letter at a time.
function typeset(canvas: HTMLCanvasElement, text: string): Draft {
  const ctx = canvas.getContext('2d')!
  const inner = sheetW - 0.62
  const message = text.trim()
  let size = 0.235,
    lines: string[] = [],
    gap = 0
  const font = (s: number) => '500 ' + s * px + 'px ' + typeface
  // The writer's own line breaks are kept whole when the type can shrink a
  // little to fit them.
  const own = message.split('\n').length
  for (; ; size -= 0.006) {
    ctx.font = font(size)
    lines = message ? wrapLines(message, (line) => ctx.measureText(line.trimEnd()).width <= inner * px) : ['']
    gap = size * (lines.length <= 5 ? 2.1 : lines.length <= 9 ? 1.8 : 1.55)
    // Long letters get a taller sheet before the type becomes hard to read.
    const room = size > 0.185 ? 4.55 : tallest
    if (size < 0.08 || (lines.length * gap + 0.86 <= room && (lines.length <= own || size < 0.172 || lines.length > 12))) break
  }
  const seen = Math.min(tallest, Math.max(1.7, lines.length * gap + 0.86))
  canvas.width = Math.round(sheetW * px)
  canvas.height = Math.round((seen + 1) * px)
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = '#00f'
  ctx.lineWidth = 3
  for (const inset of [0.1, 0.15]) ctx.strokeRect(inset * px, inset * px, canvas.width - 2 * inset * px, canvas.height)
  ctx.font = font(size)
  ctx.textBaseline = 'middle'
  const top = (seen - lines.length * gap) / 2 + 0.06
  let count = 0
  let last = lines.length - 1
  while (last > 0 && !lines[last].trim()) last--
  const ends = lines.map((line, i) => {
    const y = top + (i + 0.5) * gap
    const chars = [...line]
    const start = (canvas.width - ctx.measureText(line).width) / 2
    ctx.fillStyle = i === last && last > 0 ? '#0f0' : '#f00'
    ctx.fillText(line, start, y * px)
    count += chars.length
    const x = [start / canvas.width]
    let part = ''
    for (const ch of chars) x.push((start + ctx.measureText((part += ch)).width) / canvas.width)
    return { x, y: y / (seen + 1) }
  })
  ctx.globalCompositeOperation = 'source-over'
  return { lines, size, step: gap, seen, ends, count }
}

type Drop = { at: V; bud: V; tint: V; normal: V; order: number; kind: number; nth: number }
// Set rows of type along a surface: each row runs across the petal, evenly
// spaced, so words bend with it.
function compose(patches: Patch[], kind: number, gap: number, out: Drop[], start: number) {
  let nth = start
  for (const patch of patches) {
    let length = 0
    let before = patch.at(0.5, 0, 1)
    for (let i = 1; i <= 8; i++) {
      const p = patch.at(0.5, i / 8, 1)
      length += p.distanceTo(before)
      before = p
    }
    const rows = Math.max(1, Math.round(length / (gap * 1.16)))
    for (let r = 0; r < rows; r++) {
      const t = (r + 0.5) / rows
      const marks = [0]
      let edge = patch.at(0, t, 1)
      const parts = 10
      for (let i = 1; i <= parts; i++) {
        const p = patch.at(i / parts, t, 1)
        marks.push(marks[i - 1] + p.distanceTo(edge))
        edge = p
      }
      const width = marks[parts]
      const n = Math.max(1, Math.floor(width / gap))
      for (let i = 0; i < n; i++) {
        const target = ((i + 0.5) / n) * width
        let k = 1
        while (k < parts && marks[k] < target) k++
        const u = (k - 1 + (target - marks[k - 1]) / Math.max(1e-6, marks[k] - marks[k - 1])) / parts
        const at = patch.at(u, t, 1)
        const across = patch.at(Math.min(1, u + 0.04), t, 1).sub(patch.at(Math.max(0, u - 0.04), t, 1))
        const along = patch.at(u, Math.min(1, t + 0.04), 1).sub(patch.at(u, Math.max(0, t - 0.04), 1))
        out.push({ at, bud: patch.at(u, t, 0), tint: patch.tone(u, t), normal: across.cross(along).normalize(), order: patch.order, kind, nth: nth++ })
      }
    }
  }
  return nth
}
// A flower from the visitor's gallery, and where it stands. Its green parts grow
// with the stem. Everything else opens like petals from a bud.
type Body = { skin: Skin; at: T.Matrix4; shade: number; grows: boolean }
const pinch = (skin: Skin, i: number) => v(skin.position[i] * 0.22, 0.12 + skin.position[i + 1] * 0.62, skin.position[i + 2] * 0.22)
function leafy(b: Body, i: number) {
  const [r, g, l] = [b.skin.tint[i], b.skin.tint[i + 1], b.skin.tint[i + 2]]
  return b.grows && b.skin.position[i + 1] < 0.55 && g > r * 1.04 && g > l * 1.04
}
// Type set evenly over a surface that has no rows of its own.
function cover(b: Body, gap: number, out: Drop[], start: number) {
  const { position, normal, tint, index } = b.skin
  const size = b.at.getMaxScaleOnAxis()
  const at = (i: number) => v(position[i], position[i + 1], position[i + 2])
  const sums = new Float64Array(index.length / 3)
  let area = 0
  for (let i = 0; i < sums.length; i++) {
    const [p, q, r] = [0, 1, 2].map((k) => at(index[i * 3 + k] * 3))
    sums[i] = area += (q.sub(p).cross(r.sub(p)).length() / 2) * size * size
  }
  const near = gap * 0.86
  const taken = new Map<string, V[]>()
  const tries = Math.min(260000, Math.round((area / (gap * gap)) * 4))
  const found: Drop[] = []
  for (let n = 0; n < tries; n++) {
    const goal = ((n + chance(n * 0.71)) / tries) * area
    let low = 0,
      high = sums.length - 1
    while (low < high) {
      const mid = (low + high) >> 1
      if (sums[mid] < goal) low = mid + 1
      else high = mid
    }
    let s = chance(n * 1.13 + 0.3),
      t = chance(n * 2.17 + 0.9)
    if (s + t > 1) [s, t] = [1 - s, 1 - t]
    const c = [0, 1, 2].map((k) => index[low * 3 + k] * 3)
    const blend = (list: ArrayLike<number>) => v(...([0, 1, 2].map((k) => list[c[0] + k] * (1 - s - t) + list[c[1] + k] * s + list[c[2] + k] * t) as [number, number, number]))
    const here = blend(position)
    const p = here.clone().applyMatrix4(b.at)
    const cell = [p.x, p.y, p.z].map((x) => Math.floor(x / near))
    let free = true
    for (let i = -1; i <= 1 && free; i++) for (let j = -1; j <= 1 && free; j++) for (let k = -1; k <= 1 && free; k++) free = !taken.get(cell[0] + i + ',' + (cell[1] + j) + ',' + (cell[2] + k))?.some((q) => q.distanceTo(p) < near)
    if (!free) continue
    const key = cell.join()
    taken.set(key, [...(taken.get(key) ?? []), p])
    const green = leafy(b, c[0])
    const bud = green ? p.clone() : v(here.x * 0.22, 0.12 + here.y * 0.62, here.z * 0.22).applyMatrix4(b.at)
    found.push({ at: p, bud, tint: blend(tint).multiplyScalar(b.shade), normal: blend(normal).transformDirection(b.at), order: green ? here.y : here.y * 0.6, kind: +green, nth: 0 })
  }
  // Words read from left to right and top to bottom.
  found.sort((p, q) => Math.round((q.at.y - p.at.y) / gap) || p.at.x - q.at.x)
  for (const d of found) out.push({ ...d, nth: start++ })
  return start
}
function flesh(bodies: Body[]) {
  const points = bodies.reduce((n, b) => n + b.skin.position.length / 3, 0)
  const fill = (n: number) => new Float32Array(points * n)
  const [position, normal, bud, budN, tint, info, st] = [fill(3), fill(3), fill(3), fill(3), fill(3), fill(2), fill(2)]
  const index = new Uint32Array(bodies.reduce((n, b) => n + b.skin.index.length, 0))
  let n = 0,
    k = 0
  for (const b of bodies) {
    for (const i of b.skin.index) index[k++] = i + n
    for (let i = 0; i < b.skin.position.length; i += 3, n++) {
      const green = leafy(b, i)
      const y = b.skin.position[i + 1]
      const p = v().fromArray(b.skin.position, i).applyMatrix4(b.at)
      p.toArray(position, n * 3)
      ;(green ? p : pinch(b.skin, i).applyMatrix4(b.at)).toArray(bud, n * 3)
      const facing = v().fromArray(b.skin.normal, i).transformDirection(b.at)
      facing.toArray(normal, n * 3)
      facing.toArray(budN, n * 3)
      for (let j = 0; j < 3; j++) tint[n * 3 + j] = b.skin.tint[i + j] * b.shade
      info.set([green ? y : y * 0.6, +green], n * 2)
    }
  }
  const g = new T.BufferGeometry()
  for (const [name, list, size] of [['position', position, 3], ['normal', normal, 3], ['bud', bud, 3], ['budN', budN, 3], ['tint', tint, 3], ['info', info, 2], ['st', st, 2], ['hem', new Float32Array(points), 1]] as const) g.setAttribute(name, new T.BufferAttribute(list, size))
  g.setIndex(new T.BufferAttribute(index, 1))
  return g
}
const moved = (patches: Patch[], bud: T.Matrix4, bloom: T.Matrix4): Patch[] =>
  patches.map((p) => ({ ...p, at: (u, t, open) => p.at(u, t, open).applyMatrix4(open ? bloom : bud) }))

// A saved flower with a stem of its own fills the picture. A flower head alone,
// or anything else as wide as it is tall, is given one.
function potted(bloom: Bloom) {
  const skin = bloom.skin!(60000)
  let wide = 0,
    tall = 0
  for (let i = 0; i < skin.position.length; i += 3) {
    wide = Math.max(wide, Math.abs(skin.position[i]) * 2)
    tall = Math.max(tall, skin.position[i + 1])
  }
  const top = 3.72,
    foot = -3.78
  const own = tall / wide > 1.12
  const size = own ? Math.min((top - foot) / tall, 5.4 / wide) : 4.1
  const base = own ? (top + foot - size * tall) / 2 : top - size * tall
  const at = new T.Matrix4().compose(v(0, base, 0), new T.Quaternion().setFromEuler(new T.Euler(0, 0.12, 0)), v(size, size, size))
  const bodies: Body[] = [{ skin, at, shade: 1, grows: own }]
  if (own) return { head: [], green: [], bodies }
  const curve = (t: number) => v(0.13 * Math.sin(t * PI), foot + (base + 0.5 - foot) * t, 0.06 * Math.sin(t * PI))
  const color = rgb(bloom.stem)
  const green: Patch[] = [
    {
      grid: [8, 40],
      order: 0,
      tone: (_, t) => color.clone().multiplyScalar(0.8 + 0.25 * t),
      at: (u, t) => {
        const r = 0.1 * (1.1 - 0.25 * t)
        return curve(t).add(v(Math.cos(u * tau) * r, 0, Math.sin(u * tau) * r))
      },
    },
    ...leaves('oval', curve, bloom.stem),
  ]
  return { head: [], green, bodies }
}
// The whole plant: one stem, or a small spray for flowers that grow in spikes.
function plant(bloom: Bloom): { head: Patch[]; green: Patch[]; bodies?: Body[] } {
  if (bloom.skin) return potted(bloom)
  const spray = bloom.id === 'lavender' ? [0, -1, 1, -2, 2] : bloom.id === 'cherry-blossom' ? [0, -1, 1] : [0]
  const head: Patch[] = [],
    green: Patch[] = []
  const top = 3.72,
    foot = -3.78
  for (const side of spray) {
    const source = bloom.head()
    const size = bloom.size * (spray.length > 1 ? (bloom.id === 'lavender' ? 0.92 - 0.09 * Math.abs(side) : 0.84 - 0.12 * Math.abs(side)) : 1)
    const lean = new T.Euler(bloom.tilt * 0.86 + 0.04, 0, -side * (bloom.id === 'lavender' ? 0.2 : 0.62))
    const turn = new T.Quaternion().setFromEuler(lean)
    if (bloom.id === 'sunflower' || bloom.id === 'daisy' || bloom.id === 'lily' || bloom.id === 'princess') turn.multiply(new T.Quaternion().setFromAxisAngle(v(0, 1, 0), 0.2))
    const upright = new T.Quaternion().setFromEuler(new T.Euler(bloom.tilt * 0.3, 0, -side * 0.12))
    // Measure the open flower, then hang it from the top of the picture.
    const box = new T.Box3()
    const m = new T.Matrix4().compose(v(), turn, v(size, size, size))
    for (const p of source) for (const u of [0, 0.5, 1]) for (const t of [0, 0.5, 0.8, 1]) box.expandByPoint(p.at(u, t, 1).applyMatrix4(m))
    const base = v(side * (bloom.id === 'lavender' ? 0.62 : 1.02 + 0.14 * side), top - box.max.y - Math.abs(side) * (bloom.id === 'lavender' ? 0.42 : 1.3 + 0.45 * side), side ? -0.12 * Math.abs(side) : 0)
    const one = v(size, size, size)
    head.push(...moved(source, new T.Matrix4().compose(base, upright, one.clone().multiplyScalar(0.94)), m.clone().setPosition(base)))
    // Side twigs of a branch leave the main one partway up.
    const from = side && bloom.id === 'cherry-blossom' ? 0.34 - 0.08 * side : 0
    const curve = (t: number) => {
      if (from) {
        const q = sat((t - from) / (1 - from))
        return v(0.13 * Math.sin(t * PI) * (1 - q) + base.x * q ** 1.15, foot + (base.y - foot) * t, base.z * q)
      }
      const s = t ** 1.25
      return v(side * 0.1 + (base.x - side * 0.1) * s + 0.13 * Math.sin(t * PI) * (side || 1), foot + (base.y - foot) * t, base.z * t + 0.06 * Math.sin(t * PI))
    }
    const color = rgb(bloom.stem)
    const thick = bloom.heads > 40 || spray.length > 1 ? 0.055 : 0.1
    green.push({
      grid: [8, 40],
      order: 0,
      tone: (u, t) => color.clone().multiplyScalar(0.8 + 0.25 * t),
      at: (u, t) => {
        const c = curve(from + (1 - from) * t)
        const r = thick * (1.1 - 0.25 * t)
        return v(c.x + Math.cos(u * tau) * r, c.y, c.z + Math.sin(u * tau) * r)
      },
    })
    if (bloom.id === 'rose')
      for (let i = 0; i < 7; i++) {
        const t = 0.12 + i * 0.12,
          a = i * golden
        const at = curve(t).add(v(Math.cos(a) * thick, 0, Math.sin(a) * thick))
        green.push({ grid: [3, 3], order: t, tone: () => color.clone().multiplyScalar(0.8), at: (u, q) => at.clone().add(v(Math.cos(a) * 0.15 * q, 0.02 * q + (u - 0.5) * 0.1 * (1 - q), Math.sin(a) * 0.15 * q)) })
      }
    if (!side || bloom.id === 'lavender') green.push(...leaves(side ? 'none' : bloom.leaf, curve, bloom.stem))
  }
  return { head, green }
}

// The whole bouquet, tied and wrapped, for a letter that becomes more than one
// flower.
function bunch(choice: string, paper?: Paper, mix?: Mix, dyes?: Dyes) {
  const { heads, green } = posy(choice, paper, mix, dyes)
  const bodies: Body[] = []
  const crowd = heads.filter((h) => h.bloom.skin).length
  const head = heads.flatMap((h) => {
    const turn = new T.Quaternion().setFromUnitVectors(v(0, 1, 0), h.axis).multiply(new T.Quaternion().setFromAxisAngle(v(0, 1, 0), h.spin))
    const at = (s: number) => new T.Matrix4().compose(h.base, turn, v(s, s, s))
    if (h.bloom.skin) bodies.push({ skin: h.bloom.skin(Math.max(5000, Math.round(130000 / crowd / 1000) * 1000)), at: at(h.size), shade: h.shade, grows: false })
    return moved(h.bloom.head(), at(h.size * 0.7), at(h.size)).map((p) => ({ ...p, tone: (u: number, t: number) => p.tone(u, t).multiplyScalar(h.shade) }))
  })
  // Paper and ribbon open with the leaves.
  return { head, bodies, green: green.map((p) => ({ ...p, order: Math.min(1, p.order / 4) })) }
}

const noise = `
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float mist(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
`
// Where the envelope, its flap and the split seal are at any moment.
const stationery = noise + `
uniform float clock,part,seen,scale,time;
attribute float kind;
float ease(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec3 settle(vec3 p){
  float out_=ease(2.45,3.55,clock);
  p.y-=.5*seen*out_;
  p*=mix(1.,scale,out_);
  p.y+=.05*sin(time*.9)*(1.-out_);
  return p;
}
vec3 fold(vec3 p,out float turned){
  turned=0.;
  if(kind>1.5&&kind<2.5){
    float o=ease(1.85,2.7,clock);
    float rel=${(H / 2).toFixed(3)}-p.y;
    float a=3.14159*o;
    p.y=${(H / 2).toFixed(3)}-rel*cos(a);
    p.z=mix(p.z,-.085,smoothstep(.45,.6,o))+rel*sin(a);
    turned=smoothstep(.45,.55,o);
  }else if(kind>2.5&&kind<4.5){
    float side=kind<3.5?-1.:1.;
    float s=ease(1.05,1.95,clock);
    float r=side*-.34*s;
    p.xy=mat2(cos(r),-sin(r),sin(r),cos(r))*p.xy;
    p.x+=side*(1.5*s+.06*ease(.85,1.1,clock));
    p.y-=.34*s*s;
    p.z+=.25*sin(s*3.14159);
  }else if(kind>4.5){
    p.y+=(seen+.12)*ease(2.45,3.55,clock);
  }
  return p;
}`

const typeFragment = `
uniform sampler2D map;uniform float ascii;
varying vec3 ink;varying float glyph,soft;
void main(){
  float a;
  if(soft>.5||ascii<.5){
    float r=length(gl_PointCoord*2.-1.);
    a=1.-smoothstep(soft>.5?.1:.42,soft>.5?1.:.62,r);
    a*=soft>.5?1.1*(soft-.5):1.;
  }else{
    vec2 cell=vec2(mod(glyph,8.),floor(glyph/8.));
    a=smoothstep(.22,.62,texture2D(map,(cell+gl_PointCoord)/8.,-.6).a);
  }
  if(a<(soft>.5?.01:.12))discard;
  gl_FragColor=vec4(ink,a);
}`

export function loveLetter(choice: string, text: string, stage: Stage, sealed?: string, wrap = false, paper?: Paper, mix?: Mix, dyes?: Dyes): Act & { bloom(): void; present(): void } {
  const bouquet = wrap || choice === mixed
  const bloom = dyedBloom(choice, dyes) ?? dyedBloom('rose')!
  const hue = rgb(hueOf(choice === mixed ? mixed : bloom.id, mix, dyes))
  const seal = findSeal(sealed) ?? seals[0]
  const group = new T.Group()
  let words = ribbon(text, 'withallmylove')
  const type = letterAtlas('abcdefghijklmnopqrstuvwxyz0123456789!?&.,\'"-+*#@()/:;=')
  const glyphOf = (nth: number, from = words) => Math.max(0, type.letters.indexOf(from[nth % from.length]))
  // The envelope is typed straight off the keyboard. The letter's own words
  // stay inside it until they become the flower.
  const keys = 'qwertyuiopasdfghjklzxcvbnm'
  const canvas = document.createElement('canvas')
  let draft = typeset(canvas, text)
  const u = stage.uniforms
  const own = {
    clock: { value: 0 },
    part: { value: 0 },
    seen: { value: draft.seen },
    scale: { value: 1 },
    near: { value: 0 },
  }
  const shared = { ...own, time: u.time, unit: u.unit, grainSize: u.grainSize, density: u.density, breeze: u.breeze, pointer: u.pointer, touch: u.touch, aspect: u.aspect, force: u.force, ascii: stage.composite.ascii }
  const timing = () => {
    own.seen.value = draft.seen
    own.scale.value = Math.min(1, 8 / (H + draft.seen))
    // The letter comes apart once it has been typed and read.
    own.part.value = opened + speed(draft.count) + 1.2 + Math.min(7, Math.max(0, draft.count - 90) / 70)
  }
  timing()

  // ─── Envelope ───
  const env: { p: V; c: V; kind: number; nth: number; size: number }[] = []
  const cream = v(0.86, 0.82, 0.74)
  const line = (x: number, y: number) => {
    // Seams of the folded pocket: two diagonals and the rounded join.
    const slope = (H * 0.53) / (W / 2)
    const low = Math.abs(y - (-H / 2 + (W / 2 - Math.abs(x)) * slope))
    const high = H / 2 - (W / 2 - Math.abs(x)) * ((H / 2 + 0.3) / (W / 2)) - y
    const join = Math.abs(Math.hypot(x, (y + 0.52) * 1.25) - 0.62) + (y < -0.3 ? 9 : 0)
    const d = Math.min(Math.abs(x) < 0.5 ? 9 : low, join)
    // The flap throws a soft shadow just below its edge while it is closed.
    const shadow = high > -0.02 ? 0.8 * Math.exp(-((high / 0.17) ** 2)) : 0.35
    const seam = Math.exp(-(((Math.abs(x) < 0.5 ? 9 : high) / 0.055) ** 2))
    return { seam: 1 - 0.72 * Math.max(Math.exp(-((d / 0.055) ** 2)), seam * 0.8), shadow }
  }
  const cols = Math.round(W / 0.082),
    rowsN = Math.round(H / 0.098)
  let nth = 0
  for (const kind of [0, 1])
    for (let j = 0; j < rowsN; j++)
      for (let i = 0; i < cols; i++) {
        const x = ((i + 0.5) / cols - 0.5) * W,
          y = H / 2 - ((j + 0.5) / rowsN) * H
        const weave = 0.62 + 0.2 * chance(i * 3.3) + 0.2 * chance(i * 17 + j * 131)
        const { seam, shadow } = line(x, y)
        // The fraction of a pocket letter's kind is how much shadow it is in.
        env.push({ p: v(x, y, kind ? 0.01 : -0.11), c: cream.clone().multiplyScalar(weave * (kind ? seam : 0.5)), kind: kind && 1 + 0.45 * shadow, nth: nth++, size: 0.128 })
      }
  const apex = -0.3
  for (let y = H / 2 - 0.04; y > apex; y -= 0.086) {
    const f = (H / 2 - y) / (H / 2 - apex)
    // The point of the flap is slightly rounded.
    const half = (W / 2) * (1 - f) + 0.16 * Math.sqrt(Math.max(0, 1 - f)) * f
    const n = Math.floor((half * 2) / 0.078)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * half * 2
      const near = Math.min(1, (half - Math.abs(x)) / 0.16)
      env.push({ p: v(x + (chance(nth) - 0.5) * 0.03, y + (chance(nth + 0.5) - 0.5) * 0.035, 0.06), c: cream.clone().multiplyScalar((0.72 + 0.32 * chance(nth * 1.7)) * (0.5 + 0.5 * near)), kind: 2, nth: nth++, size: 0.122 })
    }
  }
  // ─── Seal: puffed wax set in small type, split down the middle when opened ───
  const sealSize = 0.47,
    sealY = -0.28
  for (let y = 1.3; y > -1.3; y -= 0.105)
    for (let x = -1.32; x < 1.32; x += 0.088) {
      if (seal.height(x, y) <= 0.002) continue
      const { z, color } = waxAt(seal, x, y)
      env.push({ p: v(x * sealSize, y * sealSize + sealY, 0.09 + z), c: v(color[0], color[1], color[2]), kind: x < 0 ? 3 : 4, nth: nth++, size: 0.066 })
    }
  // A fringe of type around the paper.
  const edge = (x: number, y: number) => env.push({ p: v(x, y, -0.035), c: cream.clone().multiplyScalar(0.92), kind: 5, nth: nth++, size: 0.105 })
  const paperTop = H / 2 - 0.12
  for (let i = 0; i < 64; i++) edge(((i + 0.5) / 64 - 0.5) * (sheetW + 0.06), paperTop + 0.045)
  for (let i = 0; i < 70; i++) for (const side of [-1, 1]) edge((side * (sheetW + 0.09)) / 2, paperTop - i * 0.095)

  const points = (n: number) => {
    const g = new T.BufferGeometry()
    const add = (name: string, size: number) => {
      const a = new T.BufferAttribute(new Float32Array(n * size), size)
      g.setAttribute(name, a)
      return a
    }
    return { g, add }
  }
  const envelope = points(env.length)
  {
    const at = envelope.add('position', 3),
      tint = envelope.add('tint', 3),
      kind = envelope.add('kind', 1),
      meta = envelope.add('meta', 3)
    env.forEach((e, i) => {
      at.setXYZ(i, e.p.x, e.p.y, e.p.z)
      tint.setXYZ(i, e.c.x, e.c.y, e.c.z)
      kind.setX(i, e.kind)
      meta.setXYZ(i, glyphOf(e.nth, keys), e.size, chance(i * 1.91))
    })
  }
  const typed = (vertexShader: string, extra = {}) =>
    new T.ShaderMaterial({ vertexShader, fragmentShader: typeFragment, transparent: true, uniforms: { ...shared, map: { value: type.map }, ...extra } })
  const envelopeType = new T.Points(
    envelope.g,
    typed(
      stationery +
        `
attribute vec3 tint,meta;
uniform float unit,grainSize,near;uniform vec3 hue,wax;
varying vec3 ink;varying float glyph,soft;
void main(){
  float turned;
  vec3 p=fold(position,turned);
  bool gone=false;
  if(kind>4.5&&p.y<${(H / 2 - 0.02).toFixed(3)})gone=true;
  if(kind<.5&&clock<2.3)gone=true;
  vec3 c=tint;
  if(kind>.9&&kind<1.5)c*=1.-(kind-1.)/.45*(1.-ease(1.9,2.5,clock));
  c*=mix(1.,.5,turned);c=mix(c,c*vec3(.9,.95,1.08),turned);
  if(kind>2.5&&kind<4.5){
    float s=ease(1.1,1.75,clock);
    c=mix(c,mix(c*1.7+vec3(.24,.03,.09),wax,.35*max(c.r,c.b)),s);
    float fall=ease(1.7+.45*meta.z,2.5+.45*meta.z,clock);
    p.y-=fall*(.5+.7*meta.z);p.x+=fall*.3*sin(meta.z*40.);
    c*=1.-fall;if(fall>.98)gone=true;
    // The seal breathes while it waits.
    c*=1.+.16*sin(time*2.4)*(1.-s);
  }
  p=settle(p);
  float t=clock-part;
  // Loosen from the middle outward once the letter dissolves.
  float l=.35+.12*abs(p.x)+.1*max(0.,-p.y-.4)+.35*meta.z;
  float a=ease(l,l+.6,t);
  p.xy+=a*vec2(sin(meta.z*50.+p.y),cos(meta.z*31.))*.35;
  c*=1.-a;
  // The page has the light to itself while it is read.
  if(kind<4.5)c*=1.-.72*near;
  if(gone||a>.97){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
  ink=c;glyph=meta.x;soft=0.;
  vec4 e=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*e;
  gl_PointSize=unit*meta.y*mix(1.,scale,ease(2.45,3.55,clock))*grainSize*20./(-e.z)*(1.-.5*a);
}`,
      { hue: { value: hue }, wax: { value: v(seal.wax[0], seal.wax[1], seal.wax[2]).multiplyScalar(0.5).addScalar(0.45).multiply(seal.id === 'heart' ? v(1.32, 1.16, 1.27) : v(1, 1, 1)) } },
    ),
  )
  envelopeType.renderOrder = 2
  envelopeType.frustumCulled = false

  // Dark card behind the type, so what is inside stays hidden.
  const card = new T.BufferGeometry()
  {
    const at: number[] = [],
      kind: number[] = [],
      tint: number[] = []
    const tri = (k: number, c: number[], ...p: number[][]) => p.forEach((q) => (at.push(...q), kind.push(k), tint.push(...c)))
    const quad = (k: number, c: number[], z: number) => {
      const [x, y] = [W / 2, H / 2]
      tri(k, c, [-x, -y, z], [x, -y, z], [x, y, z], [-x, -y, z], [x, y, z], [-x, y, z])
    }
    const dark = [0.052, 0.047, 0.042]
    quad(0, [0.03, 0.028, 0.03], -0.12)
    quad(1, dark, 0)
    tri(2, dark, [-W / 2, H / 2, 0.05], [0, apex - 0.02, 0.05], [W / 2, H / 2, 0.05])
    // Dark wax behind the seal's type.
    const cell = 0.04
    for (let y = -1.3; y < 1.3; y += cell)
      for (let x = -1.32; x < 1.32; x += cell) {
        if (seal.height(x + cell / 2, y + cell / 2) <= 0) continue
        const [l, r, b, t] = [x * sealSize, (x + cell) * sealSize, y * sealSize + sealY, (y + cell) * sealSize + sealY]
        const z = 0.075
        tri(x + cell / 2 < 0 ? 3 : 4, seal.wax.map((c) => c * 0.27), [l, b, z], [r, b, z], [r, t, z], [l, b, z], [r, t, z], [l, t, z])
      }
    card.setAttribute('position', new T.Float32BufferAttribute(at, 3))
    card.setAttribute('kind', new T.Float32BufferAttribute(kind, 1))
    card.setAttribute('tint', new T.Float32BufferAttribute(tint, 3))
  }
  const envelopeCard = new T.Mesh(
    card,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: shared,
      vertexShader:
        stationery +
        `attribute vec3 tint;varying vec3 c;varying float k;varying vec2 at;
void main(){float turned;vec3 p=settle(fold(position,turned));c=tint*mix(1.,.6,turned);k=kind;at=p.xy;
if(kind<.5&&clock<2.3)p.z=-40.;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:
        noise +
        `uniform float clock,part,ascii;varying vec3 c;varying float k;varying vec2 at;
void main(){float t=clock-part;
if(t>.2&&hash(floor(at*14.))<(t-.2)*1.5-.12*abs(at.x))discard;
if(k>2.5&&hash(floor(at*30.))<(clock-1.75)*1.6)discard;
gl_FragColor=vec4(c*mix(1.,k>2.5?2.:3.4,ascii),.76);}`,
    }),
  )
  envelopeCard.frustumCulled = false

  // ─── Letter ───
  let map = new T.CanvasTexture(canvas)
  const dressMap = () => {
    map.flipY = false
    map.colorSpace = T.NoColorSpace
    map.anisotropy = 8
  }
  dressMap()
  const typing = { cut: { value: new T.Vector4(0, 0, 0, 0) }, cursor: { value: 1 }, high: { value: draft.seen + 1 } }
  const accent = hue.clone().multiplyScalar(0.55)
  const letter = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { ...shared, ...typing, map: { value: map }, letters: { value: type.map }, look: { value: 0 }, accent: { value: accent.multiplyScalar(0.62 / Math.max(0.62, accent.length())) } },
      vertexShader:
        stationery.replace('attribute float kind;', 'const float kind=5.;') +
        `uniform float high;varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  st=vec2(uv.x,1.-uv.y);
  float turned;
  vec3 p=fold(vec3(position.x*${sheetW.toFixed(3)},${paperTop.toFixed(3)}-st.y*high,-.045),turned);
  clip_=p.y;
  p=settle(p);at=p.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,
      fragmentShader:
        noise +
        `uniform sampler2D map,letters;uniform vec4 cut;uniform float cursor,clock,part,high,seen,look,time;uniform vec3 accent;
varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  if(clip_<-${(H / 2 - 0.06).toFixed(3)})discard;
  float t=clock-part;
  // Crumbles from the pocket upward.
  float up=(seen-st.y*high)/seen;
  float d=hash(floor(at*24.));
  // Grains keep one size on the page and melt together before they are too
  // small to draw, so nothing flickers.
  vec2 q0=at*46.,id0=floor(q0);
  float plain=smoothstep(.18,.5,fwidth(q0.x));
  if(look<.5)d=hash(id0+3.);
  else if(look>1.5)d=mist(at*5.)*.62+mist(at*13.)*.38;
  float gone=t*1.35-.85*up;
  if(d<gone)discard;
  vec3 s=texture2D(map,st).rgb;
  // cut: line center, half height, pen position, width of the pen
  float above=step(st.y,cut.x-cut.y);
  float here=step(abs(st.y-cut.x),cut.y)*step(st.x,cut.z);
  float shown=max(above,here);
  vec2 g=abs(fract(at*17.)-.5);
  vec3 c=vec3(.80,.752,.668)*(1.-.045*step(.44,max(g.x,g.y)))*(.97+.05*hash(floor(at*60.)));
  c*=1.-.16*smoothstep(.12,0.,min(st.x,1.-st.x)*4.);
  if(look<.5){
    // Paper made of grains of light, a few of them glittering.
    vec2 q=q0,id=id0;
    vec2 o=vec2(hash(id),hash(id+17.))*.5+.25;
    float r=hash(id+41.);
    float dot_=1.-smoothstep(.12,.52,length(fract(q)-o));
    c*=mix(mix(.72,.88+.26*r,dot_),.9,plain);
    c+=(1.-plain)*dot_*step(.9965,r)*(.3+.5*pow(max(0.,sin(time*2.+r*9000.)),4.));
  }else if(look<1.5){
    // Paper woven of small faint letters.
    vec2 q=vec2(at.x/.052,-at.y/.074),id=floor(q);
    float g1=floor(hash(id)*26.);
    vec2 f=fract(q);f.x=.2+.6*f.x;
    float a=texture2D(letters,(vec2(mod(g1,8.),floor(g1/8.))+f)/8.).a;
    c*=mix(.84,1.1,a);
  }else c*=1.+.05*(mist(at*34.)-.5)+.04*(mist(at*vec2(9.,60.))-.5);
  c=mix(c,vec3(.42,.37,.31),s.b*.6);
  c=mix(c,vec3(.085,.075,.08),s.r*shown);
  c=mix(c,accent,s.g*shown);
  float pen=step(abs(st.y-cut.x),cut.y*.62)*step(cut.z+cut.w*.35,st.x)*step(st.x,cut.z+cut.w*1.15);
  c=mix(c,vec3(.1,.08,.09),pen*cursor);
  c=mix(c,vec3(1.,.95,.9),smoothstep(.0,.12,gone+.12-d)*step(0.,t)*.5);
  gl_FragColor=vec4(c,1.);
}`,
    }),
  )
  letter.frustumCulled = false

  // ─── Flower ───
  const { head, green, bodies = [] } = bouquet ? bunch(choice, paper, mix, dyes) : plant(bloom)
  let drops: Drop[] = []
  // Intricate flowers get slightly larger type instead of more of it.
  const fill = bouquet && !small() ? 90000 : 42000
  for (let gap = bouquet ? 0.052 : step; ; gap *= 1.12) {
    drops = []
    let reached = compose(head, 0, gap, drops, 0)
    for (const b of bodies) reached = cover(b, gap, drops, reached)
    compose(green, 1, Math.max(step, gap * 0.95), drops, reached)
    if (drops.length < fill || gap > 0.13) {
      own.scale.value = own.scale.value
      group.userData.gap = gap
      break
    }
  }
  const gap = group.userData.gap as number
  const extra = 9000
  const flower = points(drops.length + extra)
  const meta = flower.add('meta', 4)
  {
    const at = flower.add('position', 3),
      bud = flower.add('bud', 3),
      tint = flower.add('tint', 3),
      normal = flower.add('facing', 3),
      from = flower.add('from', 4)
    for (let i = 0; i < drops.length + extra; i++) {
      const ghost = i >= drops.length
      const d = drops[ghost ? Math.floor(chance(i * 1.3) * drops.length) : i]
      at.setXYZ(i, d.at.x, d.at.y, d.at.z)
      bud.setXYZ(i, d.bud.x, d.bud.y, d.bud.z)
      tint.setXYZ(i, d.tint.x, d.tint.y, d.tint.z)
      normal.setXYZ(i, d.normal.x, d.normal.y, d.normal.z)
      from.setXYZW(i, chance(i * 1.1), chance(i * 2.3 + 0.7), chance(i * 3.7 + 0.2), chance(i * 5.3 + 0.9))
      meta.setXYZW(i, glyphOf(d.nth), d.order, chance(i * 7.7), ghost ? 2 : d.kind)
    }
  }
  const life = `
uniform float clock,part,seen,scale,time,breeze;
float ease(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec3 swing(vec3 p){
  float high=smoothstep(-3.8,3.6,p.y);
  p.x+=.07*breeze*high*sin(time*.95+p.y*.35);
  p.z+=.05*breeze*high*sin(time*.8+p.x*.6);
  return p;
}
// Buds open from the outside in, leaves unfold as the stem passes them.
float opening(float kind,float order,float t){
  return kind>.5&&kind<1.5?ease(2.5+order*.7,3.5+order*.7,t):ease(3.75+order*1.25,6.+order*1.25,t);
}`
  const flowerType = new T.Points(
    flower.g,
    typed(
      life +
        `
attribute vec3 bud,tint,facing;attribute vec4 from,meta;
uniform float unit,grainSize,density,touch,aspect,force;uniform vec2 pointer;uniform vec3 hue;
varying vec3 ink;varying float glyph,soft;
void main(){
  float t=clock-part;
  bool green=meta.w>.5&&meta.w<1.5,ghost=meta.w>1.5;
  gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;
  if(t<0.||meta.z>density+.001)return;
  float open=opening(meta.w,meta.y,t);
  vec3 home=mix(bud,position,open);
  vec3 p,c;float size=${(gap * 1.52).toFixed(4)};
  // Light on the finished flower.
  vec3 N=normalize(normalMatrix*facing);
  vec4 eye0=modelViewMatrix*vec4(home,1.);
  if(dot(N,-eye0.xyz)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.45,.72,.62))));
  float rim=pow(1.-max(0.,dot(N,normalize(-eye0.xyz))),2.5);
  vec3 lit=tint*(.42+.78*key+.45*rim)+vec3(.05)*key*key;
  if(green){
    // The stem climbs from the bottom of the picture.
    float front=mix(-4.1,4.2,ease(.55,3.1,t));
    if(home.y>front)return;
    p=home;c=lit+vec3(.5,.6,.55)*exp(-(front-home.y)*7.)*(1.-ease(2.8,3.2,t));
    if(open<.02&&distance(position,bud)>.12)return;
  }else{
    // Letters leave the page, spiral in three strands and close into a bud.
    bool page=from.z<.52;
    vec3 start=page?vec3((from.x-.5)*${sheetW.toFixed(2)},${(H / 2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${W.toFixed(2)},(from.y-.5)*${H.toFixed(2)},.05);
    start.y-=.5*seen;start*=scale;
    float mid=${(H / 2).toFixed(3)}*scale-.5*seen*scale;
    float leave=(page?.75*from.y:.35+.22*abs(start.x)*.5+.4*(1.-from.y))+.3*meta.z;
    if(t<leave)return;
    float a=ease(leave,leave+1.15,t);
    float strand=floor(from.w*3.);
    float stray=step(.93,fract(from.w*37.));
    float R=mix(1.95,.1,ease(1.3,3.,t))*(.62+.6*fract(meta.z*17.))*(1.+stray*1.1);
    float th=strand*2.0944+(fract(from.w*3.)-.5)*1.15+t*1.75+start.y*.16;
    vec3 spin=vec3(cos(th)*R,start.y*1.02+.2*sin(t*1.4+meta.z*30.),sin(th)*R);
    p=mix(start,spin,a);
    p.xy+=(1.-a)*a*vec2(sin(meta.z*90.),cos(meta.z*70.))*.8;
    float b=ease(2.1+.85*meta.z,3.15+.85*meta.z,t);
    p=mix(p,home,b);
    vec3 pale=mix(vec3(.93,.88,.82),mix(vec3(1.),hue,.42),a);
    c=mix(pale,hue*1.05,ease(1.+.9*from.w,2.1+.9*from.w,t));
    c=mix(c,lit*mix(.5,1.,open),b);
    size*=mix(.52+.35*meta.z,1.,b);
    if(ghost){size*=1.-.4*b;c*=1.-ease(2.9,3.7,t);if(t>3.7)return;}
  }
  p=swing(p);
  vec4 e=modelViewMatrix*vec4(p,1.);
  vec4 clip=projectionMatrix*e;
  // Letters step aside for the pointer.
  vec2 delta=(clip.xy/clip.w-pointer)*vec2(aspect,1.);
  float near=exp(-dot(delta,delta)*34.)*touch*ease(5.,6.,t);
  e.xy+=delta*1.1*near*force;e.z+=near*.25;c+=hue*near*.25;
  ink=c;glyph=meta.x;soft=0.;
  gl_Position=projectionMatrix*e;
  gl_PointSize=max(1.,unit*size*grainSize*20./(-e.z));
}`,
      { hue: { value: hue } },
    ),
  )
  flowerType.renderOrder = 2
  flowerType.frustumCulled = false

  // The petals themselves, nearly black, so rows behind do not show through.
  const body = new T.BufferGeometry()
  {
    const at: number[] = [],
      bud: number[] = [],
      tint: number[] = [],
      info: number[] = [],
      index: number[] = []
    const add = (patches: Patch[], kind: number) => {
      for (const p of patches) {
        const [nu, nv] = p.grid
        const start = at.length / 3
        for (let j = 0; j <= nv; j++)
          for (let i = 0; i <= nu; i++) {
            const a = p.at(i / nu, j / nv, 1),
              b = p.at(i / nu, j / nv, 0),
              c = p.tone(i / nu, j / nv)
            at.push(a.x, a.y, a.z)
            bud.push(b.x, b.y, b.z)
            tint.push(c.x, c.y, c.z)
            info.push(p.order, kind)
          }
        for (let j = 0; j < nv; j++)
          for (let i = 0; i < nu; i++) {
            const q = start + j * (nu + 1) + i,
              r = q + nu + 1
            index.push(q, q + 1, r, q + 1, r + 1, r)
          }
      }
    }
    add(head, 0)
    add(green, 1)
    body.setAttribute('position', new T.Float32BufferAttribute(at, 3))
    body.setAttribute('bud', new T.Float32BufferAttribute(bud, 3))
    body.setAttribute('tint', new T.Float32BufferAttribute(tint, 3))
    body.setAttribute('info', new T.Float32BufferAttribute(info, 2))
    body.setIndex(index)
  }
  const flowerBody = new T.Mesh(
    body,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: shared,
      vertexShader:
        life +
        `attribute vec3 bud,tint;attribute vec2 info;varying vec3 c;varying float show;varying vec2 at;
void main(){
  float t=clock-part;
  float open=opening(info.y,info.x,t);
  vec3 p=mix(bud,position,open);
  show=info.y>.5?step(p.y,mix(-4.1,4.2,ease(.55,3.1,t)))*(distance(position,bud)>.12?step(.02,open):1.):ease(3.,3.9,t);
  c=tint*mix(.08,.17,open);at=p.xy;
  vec4 e=modelViewMatrix*vec4(swing(p),1.);
  e.z-=.05;
  gl_Position=projectionMatrix*e;
  if(t<.5)gl_Position=vec4(2.,2.,2.,1.);
}`,
      fragmentShader: noise + `varying vec3 c;varying float show;varying vec2 at;void main(){if(hash(floor(at*22.))>=show)discard;gl_FragColor=vec4(c*3.1,.76);}`,
    }),
  )
  flowerBody.frustumCulled = false

  // Loose petals and dust drift through the dark.
  const drift = points(120)
  {
    const at = drift.add('position', 3),
      fate = drift.add('fate', 3)
    for (let i = 0; i < 120; i++) {
      at.setXYZ(i, (chance(i) - 0.5) * 10.5, (chance(i + 50) - 0.5) * 9.4, -2.6 + 2.2 * chance(i + 99))
      fate.setXYZ(i, chance(i + 150), i < 46 ? 1 : 0, chance(i + 210))
    }
  }
  const petals = new T.Points(
    drift.g,
    typed(
      `
attribute vec3 fate;uniform float clock,time,unit;uniform vec3 hue;
varying vec3 ink;varying float glyph,soft;
void main(){
  vec3 p=position;
  p.y=mod(p.y+4.7-time*(.05+.16*fate.x),9.4)-4.7;
  p.x+=.35*sin(time*(.3+.4*fate.z)+fate.x*20.);
  vec4 e=modelViewMatrix*vec4(p,1.);
  float on=smoothstep(.9,2.6,clock);
  ink=(fate.y>.5?hue*(.2+.32*fate.z):vec3(.5,.52,.56)*(.35+.5*fate.z))*on;
  soft=.5+.5*on;glyph=0.;
  gl_Position=projectionMatrix*e;
  gl_PointSize=unit*20./(-e.z)*(fate.y>.5?.13+.13*fate.z:.05);
  if(on<.01)gl_Position=vec4(2.,2.,2.,1.);
}`,
      { hue: { value: hue } },
    ),
  )
  petals.material.depthWrite = false
  petals.renderOrder = 1
  petals.frustumCulled = false
  group.add(envelopeCard, letter, envelopeType, flowerBody, petals, flowerType)

  // ─── The same scene as light, and as real paper, wax and petals ───
  // Folds and wax are modeled, so light and shadow find them.
  const paperwork = () => {
    const at: number[] = [], tint: number[] = [], kind: number[] = [], st: number[] = [], rim: number[] = [], index: number[] = []
    const grid = (nu: number, nv: number, k: (i: number, j: number) => number, put: (u: number, t: number) => { p: V; c: V; edge?: number }, keepCell?: (i: number, j: number) => boolean) => {
      const start = at.length / 3
      for (let j = 0; j <= nv; j++)
        for (let i = 0; i <= nu; i++) {
          const { p, c, edge = 1 } = put(i / nu, j / nv)
          at.push(p.x, p.y, p.z)
          tint.push(c.x, c.y, c.z)
          kind.push(k(i, j))
          st.push(j / nv, i / nu)
          rim.push(edge)
        }
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          if (keepCell && !keepCell(i, j)) continue
          const q = start + j * (nu + 1) + i,
            r = q + nu + 1
          index.push(q, q + 1, r, q + 1, r + 1, r)
        }
    }
    const paper = v(0.9, 0.855, 0.77)
    const lining = hue.clone().multiplyScalar(0.42).addScalar(0.05)
    grid(8, 8, () => 0, (u, t) => ({ p: v((u - 0.5) * W, (t - 0.5) * H, -0.11), c: lining }))
    const slope = (H * 0.53) / (W / 2)
    grid(260, 170, () => 1, (u, t) => {
      const x = (u - 0.5) * W,
        y = (t - 0.5) * H
      // The lower fold lies over the two side folds, with a rounded point.
      const line = -H / 2 + (W / 2 - Math.abs(x)) * slope
      const round = -0.52 + Math.sqrt(Math.max(0, 0.62 ** 2 - x * x)) / 1.25
      const top = Math.abs(x) < 0.5 ? Math.max(round, Math.min(line, round)) : line
      const over = smooth(-0.012, 0.012, top - y)
      const puff = 0.05 * Math.cos((x / W) * PI) * Math.cos((y / H) * PI)
      const edge = Math.min(W / 2 - Math.abs(x), H / 2 - Math.abs(y))
      return { p: v(x, y, -0.03 + puff + 0.022 * over - 0.03 * Math.exp(-edge * 22)), c: paper.clone().multiplyScalar(over > 0.5 ? 1 : 0.95), edge: 1 + Math.exp(-(((top - y) / 0.05) ** 2)) + Math.exp(-((edge / 0.04) ** 2)) }
    })
    grid(150, 110, () => 2, (u, t) => {
      const f = t * 0.999
      const half = (W / 2) * (1 - f) + 0.16 * Math.sqrt(Math.max(0, 1 - f)) * f
      const s = u * 2 - 1
      const y = H / 2 - f * (H / 2 - apex)
      const near = (1 - Math.abs(s)) * half
      return { p: v(s * half, y, 0.075 + 0.05 * Math.sin(f * PI) * (1 - s * s) - 0.02 * Math.exp(-near * 26)), c: paper.clone().multiplyScalar(1.03), edge: 1.18 + Math.exp(-((near / 0.05) ** 2)) }
    })
    // Two halves of one seal.
    const n = small() ? 110 : 176,
      span = 1.4
    const body = waxBody(seal, n, span)
    for (const side of [0, 1]) {
      const place = (u: number, t: number) => [(side ? u : u - 1) * span, (t * 2 - 1) * span]
      const inside = (i: number, j: number) => {
        const [x, y] = place(i / (n / 2), j / n)
        return seal.height(x, y) > 0
      }
      grid(n / 2, n, () => 3 + side, (u, t) => {
        const [x, y] = place(u, t)
        const h = seal.height(x, y)
        const c = seal.tone?.(x, y) ?? seal.wax
        const z = body((x / span + 1) / 2, t)
        return { p: v(x * sealSize, y * sealSize + sealY, 0.09 + z), c: v(c[0], c[1], c[2]).multiplyScalar(1.12).addScalar(0.03), edge: h }
      }, (i, j) => inside(i, j) || inside(i + 1, j) || inside(i, j + 1) || inside(i + 1, j + 1))
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
    g.setAttribute('tint', new T.Float32BufferAttribute(tint, 3))
    g.setAttribute('kind', new T.Float32BufferAttribute(kind, 1))
    g.setAttribute('st', new T.Float32BufferAttribute(st, 2))
    g.setAttribute('rim', new T.Float32BufferAttribute(rim, 1))
    g.setIndex(index)
    g.computeVertexNormals()
    return g
  }
  const loose = { value: 0 }
  const lit = { ...shared, loose, ...stage.sun, pixels: u.pixels, hue: { value: hue } }
  const stationeryVertex =
    stationery +
    glowing +
    `
attribute vec3 tint;attribute vec2 st;attribute float rim;
uniform float near,loose;
varying vec3 tone,facingN,eyeAt;varying vec2 along,spot;varying float k,edge,l_;
#ifdef GRAIN
uniform float pixels,grainSize,density,touch,aspect,force;uniform vec2 pointer;
attribute vec3 mote;varying float spark;
#endif
void main(){
  float turned;
  vec3 p=fold(position,turned),n=normal;
  if(kind>1.5&&kind<2.5){
    float a=3.14159*ease(1.85,2.7,clock);
    n=vec3(n.x,n.y*cos(a)+n.z*sin(a),n.z*cos(a)-n.y*sin(a));
  }
  bool gone=kind<.5&&clock<2.3;
  if(kind>2.5){
    // The broken halves tumble away.
    float fall=ease(1.75,2.75,clock);
    p.y-=fall*fall*2.6;p.z+=fall*.5;
    if(fall>.98)gone=true;
  }
  p=settle(p);
  float t=clock-part;
  tone=tint*mix(1.,.86,turned);k=kind;edge=rim;along=st;spot=position.xy;
#ifdef GRAIN
  float l=.35+.12*abs(p.x)+.1*max(0.,-p.y-.4)+.35*mote.z;
  float a=ease(l,l+.6,t);
  p.xy+=a*vec2(sin(mote.z*50.+p.y),cos(mote.z*31.))*.35;
  if(kind>2.5){float s=ease(1.6,2.7,clock);p.xy+=s*.5*vec2(sin(mote.z*90.),cos(mote.z*170.));}
  tone*=(1.-a)*mote.y*(1.-.72*near);
  // Folds and edges catch the light, like the rims of petals.
  if(kind<2.5)tone*=kind<.5?.9:.84+.55*(rim-1.);
  // Rounded edges come from leaving out what lies outside them.
  if(gone||a>.97||mote.z>density||rim<=0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
#endif
  l_=.3+.12*abs(p.x)+.1*max(0.,-p.y-.4);
  vec4 e=modelViewMatrix*vec4(p,1.);
  eyeAt=e.xyz;facingN=normalMatrix*n;
#ifndef GRAIN
  e.z-=.012*loose;
#endif
  gl_Position=projectionMatrix*e;
#ifdef GRAIN
  vec2 delta=(gl_Position.xy/gl_Position.w-pointer)*vec2(aspect,1.);
  float by=exp(-dot(delta,delta)*30.)*touch;
  e.xy+=delta*.8*by*force;e.z+=by*.15;
  gl_Position=projectionMatrix*e;
  float size;glowPoint(mote,pixels,grainSize,time,-e.z,spark,size);
  gl_PointSize=size;
#else
  if(gone)gl_Position=vec4(2.,2.,2.,1.);
#endif
}`
  const stationeryFragment =
    noise +
    daylight +
    glowDot +
    `
uniform float clock,part,near,loose;
varying vec3 tone,facingN,eyeAt;varying vec2 along,spot;varying float k,edge,l_;
#ifdef GRAIN
varying float spark;
#endif
void main(){
  bool wax=k>2.5;
#ifdef GRAIN
  vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.5,.74,.6))));
  float shine=wax?pow(max(0.,dot(N,normalize(vec3(-.4,.52,.86)))),16.):0.;
  vec3 g=tone*(wax?.4+1.15*key:.38+.8*key)+shine*vec3(.5,.42,.42)+spark*vec3(1.,.9,.82)*(1.-near);
  gl_FragColor=vec4(g,glowDot(spark));
  return;
#endif
  if(wax&&edge<.004)discard;
  float t=clock-part;
  if(loose>.5){
    // The shade behind the grains, close enough in tone that they never flicker.
    if(hash(floor(spot*40.))<smoothstep(l_,l_+.6,t)||(wax&&hash(floor(spot*60.))<smoothstep(1.7,2.5,clock)))discard;
    vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
    float key=max(0.,dot(N,normalize(vec3(-.5,.74,.6))));
    float fold_=wax?0.:.5*(edge-1.);
    gl_FragColor=vec4(tone*(wax?.2+.6*key:.3+.42*key+.2*fold_)*(1.-.72*near),1.);
    return;
  }
  if(t>.1&&mist(spot*5.)*.62+mist(spot*13.)*.38<(t-l_)*1.5)discard;
  if(wax&&grainAt(gl_FragCoord.xy)<(clock-2.2)*2.4)discard;
  vec3 c=tone;
  // Fibers in the paper.
  if(!wax)c*=1.+.06*(mist(spot*34.)-.5)+.05*(mist(spot*vec2(9.,60.))-.5);
  c=daylit(c,facingN,eyeAt,along,0.);
  if(wax){
    vec3 V=normalize(-eyeAt),N=normalize(facingN);if(dot(N,V)<0.)N=-N;
    vec3 H=normalize(normalize(vec3(-.5,.74,.6))+V);
    c+=vec3(1.,.93,.9)*(.42*pow(max(0.,dot(N,H)),60.)+.1*pow(max(0.,dot(N,H)),12.));
    c+=tone*.25*pow(1.-max(0.,dot(N,V)),2.);
  }
  gl_FragColor=vec4(c*(1.-.62*near),1.);
}`
  const flowerVertex =
    life +
    petalGLSL +
    `
attribute vec3 bud,budN,tint;attribute vec2 info,st;attribute float hem;uniform float loose;varying float edge;
varying vec3 tone,facingN,eyeAt;varying vec2 along;varying float show,pale;
uniform vec3 hue;
#ifdef GRAIN
uniform float pixels,grainSize,density,touch,aspect,force;uniform vec2 pointer;
attribute vec3 mote;attribute vec4 from;varying float spark;
#endif
void main(){
  float t=clock-part;
  gl_Position=vec4(2.,2.,2.,1.);
  float open=opening(info.y,info.x,t);
  vec3 home=mix(bud,position,open);
  vec3 n=normalize(mix(budN,normal,open)+1e-5);
  vec3 p=home;
  tone=tint;pale=0.;along=st;edge=hem;
  float front=mix(-4.1,4.2,ease(.55,3.1,t));
#ifdef GRAIN
  gl_PointSize=1.;
  if(t<0.||mote.z>density)return;
  tone=petalTone(tint*mote.y,hem,st.x,mote.z);
  if(info.y>.5){
    if(home.y>front||(open<.02&&distance(position,bud)>.12))return;
    pale=exp(-(front-home.y)*7.)*(1.-ease(2.8,3.2,t));
  }else{
    // Grains leave the page, spiral in three strands and close into a bud.
    bool page=from.z<.52;
    vec3 start=page?vec3((from.x-.5)*${sheetW.toFixed(2)},${(H / 2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${W.toFixed(2)},(from.y-.5)*${H.toFixed(2)},.05);
    start.y-=.5*seen;start*=scale;
    float leave=(page?.75*from.y:.35+.11*abs(start.x)+.4*(1.-from.y))+.3*mote.z;
    if(t<leave)return;
    float a=ease(leave,leave+1.15,t);
    float strand=floor(from.w*3.),stray=step(.93,fract(from.w*37.));
    float R=mix(1.95,.1,ease(1.3,3.,t))*(.62+.6*fract(mote.z*17.))*(1.+stray*1.1);
    float th=strand*2.0944+(fract(from.w*3.)-.5)*1.15+t*1.75+start.y*.16;
    vec3 spin=vec3(cos(th)*R,start.y*1.02+.2*sin(t*1.4+mote.z*30.),sin(th)*R);
    p=mix(start,spin,a);
    p.xy+=(1.-a)*a*vec2(sin(mote.z*90.),cos(mote.z*70.))*.8;
    float b=ease(2.1+.85*mote.z,3.15+.85*mote.z,t);
    p=mix(p,home,b);
    vec3 far=mix(mix(vec3(.8,.76,.7),hue*.9+.1,a),hue*.8,ease(1.,2.6,t));
    tone=mix(far,tone*mix(.6,1.,open),b);
  }
#else
  show=info.y>.5?step(p.y,front)*(distance(position,bud)>.12?step(.02,open):1.):ease(2.9,3.9,t);
  if(t<.5)return;
#endif
  vec4 e=modelViewMatrix*vec4(swing(p),1.);
  eyeAt=e.xyz;facingN=normalMatrix*n;
#ifndef GRAIN
  e.z-=.03*loose;
#endif
  gl_Position=projectionMatrix*e;
#ifdef GRAIN
  vec2 delta=(gl_Position.xy/gl_Position.w-pointer)*vec2(aspect,1.);
  float by=exp(-dot(delta,delta)*27.)*touch*ease(5.,6.,t);
  e.xy+=(delta*1.22+.1*vec2(sin(mote.z*135.),cos(mote.z*910.)))*by*force;e.z+=by*.23;
  gl_Position=projectionMatrix*e;
  float size;petalPoint(mote,pixels,grainSize,time,-e.z,spark,size);
  gl_PointSize=size;
#endif
}`
  const flowerFragment =
    daylight +
    petalDot +
    `
varying vec3 tone,facingN,eyeAt;varying vec2 along;varying float show,pale,edge;uniform float silk,loose;
#ifdef GRAIN
varying float spark;
#endif
void main(){
#ifdef GRAIN
  vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.5,.74,.6))));
  float rim=pow(1.-max(0.,dot(N,normalize(-eyeAt))),2.5);
  gl_FragColor=vec4(tone*(.62+.66*key+.35*rim)+pale*vec3(.4,.5,.45)+spark*vec3(1.,.85,.75),petalDot(spark));
  return;
#endif
  if(show<.996&&grainAt(gl_FragCoord.xy)>=show)discard;
  if(loose>.5){
    vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
    // Petals thin out toward their edges, so only loose grains are left there.
    if(grainAt(gl_FragCoord.xy)<smoothstep(.74,.98,edge))discard;
    gl_FragColor=vec4(tone*(.13+.27*max(0.,dot(N,normalize(vec3(-.5,.74,.6))))),1.);
    return;
  }
  gl_FragColor=vec4(daylit(tone,facingN,eyeAt,along,silk),1.);
}`
  // Scraps of the letter fly as petals until the flower takes shape.
  const scraps = () => {
    const g = new T.InstancedBufferGeometry()
    const at: number[] = [],
      index: number[] = []
    const n = 5
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const t = j / n,
          s = (i / n) * 2 - 1
        const w = 0.62 * Math.sin(PI * t ** 0.72) ** 0.75
        at.push(s * w, t - 0.5, 0.36 * (t - 0.5) ** 2 + 0.24 * s * s * w)
        if (i < n && j < n) {
          const q = j * (n + 1) + i
          index.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1)
        }
      }
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
    g.setIndex(index)
    g.computeVertexNormals()
    const count = small() ? 900 : 1700
    const from = new Float32Array(count * 4),
      goal = new Float32Array(count * 3)
    const petalsOnly = drops.filter((d) => d.kind === 0)
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 4; j++) from[i * 4 + j] = chance(i * 1.7 + j * 31.3)
      const d = petalsOnly[Math.floor(chance(i * 1.3) * petalsOnly.length)]
      goal.set([d.bud.x, d.bud.y, d.bud.z], i * 3)
    }
    g.setAttribute('from', new T.InstancedBufferAttribute(from, 4))
    g.setAttribute('goal', new T.InstancedBufferAttribute(goal, 3))
    g.instanceCount = count
    return new T.Mesh(
      g,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: lit,
        vertexShader:
          life +
          `
attribute vec4 from;attribute vec3 goal;uniform vec3 hue;
varying vec3 tone,facingN,eyeAt;
void main(){
  float t=clock-part,m=fract(from.w*7.3);
  gl_Position=vec4(2.,2.,2.,1.);
  if(t<0.||t>4.4)return;
  bool page=from.z<.52;
  vec3 start=page?vec3((from.x-.5)*${sheetW.toFixed(2)},${(H / 2).toFixed(3)}+from.y*seen,0.):vec3((from.x-.5)*${W.toFixed(2)},(from.y-.5)*${H.toFixed(2)},.05);
  start.y-=.5*seen;start*=scale;
  float leave=(page?.75*from.y:.35+.11*abs(start.x)+.4*(1.-from.y))+.3*m;
  if(t<leave)return;
  float a=ease(leave,leave+1.15,t);
  float R=mix(1.95,.1,ease(1.3,3.,t))*(.62+.6*fract(m*17.))*(1.+step(.93,m)*1.1);
  float th=floor(from.w*3.)*2.0944+(fract(from.w*3.)-.5)*1.15+t*1.75+start.y*.16;
  vec3 p=mix(start,vec3(cos(th)*R,start.y*1.02+.2*sin(t*1.4+m*30.),sin(th)*R),a);
  float b=ease(2.1+.85*m,3.15+.85*m,t);
  p=mix(p,goal,b);
  float x=a*(from.x*8.+t*(1.+2.*m)),y=a*(from.y*8.+t*(1.5+m));
  mat3 r=mat3(cos(y),0.,-sin(y),0.,1.,0.,sin(y),0.,cos(y))*mat3(1.,0.,0.,0.,cos(x),sin(x),0.,-sin(x),cos(x));
  float size=(.13+.2*m*m)*ease(0.,.3,t-leave)*(1.-ease(.55,1.,b));
  p+=r*position*size;
  tone=1.35*mix(vec3(.88,.82,.72),hue*(.75+.45*m)+.05,ease(.5+.8*from.w,1.6+.9*from.w,t));
  vec4 e=modelViewMatrix*vec4(p,1.);
  eyeAt=e.xyz;facingN=normalMatrix*(r*normal);
  gl_Position=projectionMatrix*e;
}`,
        fragmentShader: daylight + `varying vec3 tone,facingN,eyeAt;void main(){gl_FragColor=vec4(daylit(tone,facingN,eyeAt,vec2(0.),.7),1.);}`,
      }),
    )
  }
  let surfaces: { stationery: T.BufferGeometry; parts: { g: T.BufferGeometry; silk: number; count: number }[] } | undefined
  const model = () => {
    if (surfaces) return surfaces
    const whole = finer([...head, ...green], 1100000)
    const parts = [head, green].flatMap((patches, kind) => {
      if (!patches.length) return []
      const g = solid(patches, 1, whole),
        shut = solid(patches, 0, whole)
      g.setAttribute('bud', shut.getAttribute('position'))
      g.setAttribute('budN', shut.getAttribute('normal'))
      const turn = g.getAttribute('turn')
      const info = new Float32Array(turn.count * 2)
      for (let i = 0; i < turn.count; i++) info.set([turn.getX(i), kind], i * 2)
      g.setAttribute('info', new T.BufferAttribute(info, 2))
      g.deleteAttribute('piece')
      g.deleteAttribute('turn')
      const count = (kind ? (bouquet ? 150000 : 60000) : bouquet ? 420000 : 260000) * (small() ? 0.55 : 1)
      return [{ g, silk: kind ? 0.2 : 1, count: Math.round(count) }]
    })
    if (bodies.length) parts.push({ g: flesh(bodies), silk: 0, count: Math.round((head.length ? Math.min(240000, bodies.length * 40000) : 300000) * (small() ? 0.55 : 1)) })
    return (surfaces = { stationery: paperwork(), parts })
  }
  const made: { grain?: T.Object3D[]; solid?: T.Object3D[]; scraps?: T.Object3D } = {}
  const build = (grain: boolean) => {
    const { stationery: sheet, parts } = model()
    const make = (g: T.BufferGeometry, count: number, vertexShader: string, fragmentShader: string, extra = {}) => {
      const uniforms = { ...lit, ...extra }
      if (!grain) return new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader, fragmentShader, uniforms }))
      const loose = sprinkle(g, count, 0.13)
      if (loose.getAttribute('info')) {
        const from = new Float32Array(count * 4)
        for (let i = 0; i < from.length; i++) from[i] = chance(i * 1.31 + 0.7)
        loose.setAttribute('from', new T.BufferAttribute(from, 4))
      }
      return new T.Points(loose, new T.ShaderMaterial({ defines: { GRAIN: 1 }, transparent: true, depthWrite: g !== sheet, vertexShader, fragmentShader, uniforms }))
    }
    const list: T.Object3D[] = [
      make(sheet, small() ? 190000 : 420000, stationeryVertex, stationeryFragment),
      ...parts.map((p) => make(p.g, p.count, flowerVertex, flowerFragment, { silk: { value: p.silk } })),
    ]
    for (const o of list) o.frustumCulled = false
    group.add(...list)
    return list
  }
  function dressed() {
    const look = stage.look
    loose.value = +(look === 'particles')
    if (look === 'particles') made.grain ??= build(true)
    if (look !== 'ascii') made.solid ??= build(false)
    if (look === 'solid' && !made.scraps) {
      made.scraps = scraps()
      made.scraps.frustumCulled = false
      group.add(made.scraps)
    }
    if (made.scraps) made.scraps.visible = look === 'solid'
    for (const o of made.grain ?? []) o.visible = look === 'particles'
    for (const o of made.solid ?? []) o.visible = look !== 'ascii'
    for (const o of [envelopeCard, envelopeType, flowerBody, flowerType]) o.visible = look === 'ascii'
    // A painted place has its own weather.
    petals.visible = !stage.composite.placed.value
    letter.material.uniforms.look.value = ['particles', 'ascii', 'solid'].indexOf(look)
  }

  // Where the pen is, from the time alone, so any moment can be redrawn.
  letter.userData.animate = () => {
    const at = sat((own.clock.value - opened) / speed(draft.count))
    let left = Math.floor(at * draft.count + 1e-6)
    let row = 0
    while (row < draft.ends.length - 1 && left >= draft.ends[row].x.length - 1) left -= draft.ends[row++].x.length - 1
    const { x, y } = draft.ends[row]
    typing.cut.value.set(y, (draft.step * 0.5) / (draft.seen + 1), x[Math.min(left, x.length - 1)], (draft.size * 0.1) / sheetW)
    const waiting = at <= 0 || at >= 1
    typing.cursor.value = own.clock.value > opened - 0.7 && (!waiting || Math.sin(u.time.value * 7) > -0.2) ? 1 : 0
    return () => {}
  }
  // While it is read, the page comes forward and faces the viewer.
  let near = 0,
    reading = false
  const back = new T.Quaternion()
  group.userData.animate = () => {
    const e = near * near * (3 - 2 * near)
    const s = own.scale.value
    // Fill a phone, but never grow past a comfortable width on a large screen.
    const { clientHeight: screen, clientWidth: across } = stage.renderer.domElement
    const widest = across <= 760 ? 560 : Math.min(560, across * 0.35)
    const unit = ((screen || 800) * stage.zoom) / stage.height
    const grow = Math.max(0.6, Math.min((0.92 * stage.width) / stage.zoom / (sheetW * s), widest / (sheetW * s * unit), 7.7 / (draft.seen * s + 0.2)))
    own.near.value = e
    group.scale.setScalar(1 + (grow - 1) * e)
    group.parent?.getWorldQuaternion(back).invert()
    group.quaternion.identity().slerp(back, e)
    group.position.set(0, (-H / 2) * s * grow * e, 0).applyQuaternion(group.quaternion)
    dressed()
    return () => {}
  }
  const smoke = hue.clone().multiplyScalar(0.34)
  const weave = () => stage.dress(2, words.slice(0, 48), new T.Color(smoke.x, smoke.y, smoke.z).getHex(T.LinearSRGBColorSpace))
  weave()
  const end = () => own.part.value + 7.6
  return {
    group,
    tick(seconds) {
      if (!reading) own.clock.value += seconds
      near = sat(near + (reading ? 1 : -1) * seconds * 2.4)
    },
    replay() {
      own.clock.value = near = 0
      reading = false
    },
    settle() {
      if (!reading) own.clock.value = Math.max(own.clock.value, end())
    },
    finished: () => own.clock.value >= end(),
    time: () => own.clock.value,
    read(on, instantly) {
      if (on) own.clock.value = own.part.value - 0.6
      else if (reading) own.clock.value = instantly ? end() : own.part.value - 0.35
      reading = on
      if (instantly) near = Number(on)
    },
    reading: () => reading,
    sway: () => (own.clock.value < own.part.value ? 0.2 : sat((own.clock.value - own.part.value) / 5) * 0.8 + 0.2),
    // Show the closed envelope a little longer, for a seal just chosen.
    present() {
      own.clock.value = -1.6
      near = 0
      reading = false
    },
    // Begin at the moment the letter comes apart.
    bloom() {
      own.clock.value = own.part.value - 0.25
    },
    write(next) {
      const before = own.clock.value - own.part.value
      draft = typeset(canvas, next)
      words = ribbon(next, 'withallmylove')
      weave()
      map.dispose()
      map = new T.CanvasTexture(canvas)
      dressMap()
      letter.material.uniforms.map.value = map
      typing.high.value = draft.seen + 1
      timing()
      if (before > -1.3) own.clock.value = own.part.value + before
      for (let i = 0; i < drops.length; i++) meta.setX(i, glyphOf(drops[i].nth))
      meta.needsUpdate = true
    },
  }
}
