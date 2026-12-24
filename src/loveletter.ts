import * as T from 'three'
import { findBloom, leaves, mixed, type Bloom, type Patch } from './blooms'
import { rgb, sat, smooth, tau, PI, v, type V } from './particles'
import { wrapLines, type Act } from './keepsake'
import { letterAtlas, ribbon, typeface } from './words'
import type { Stage } from './light'
import { findSeal, seals, waxAt } from './seals'
import { posy } from './wrapped'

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
const moved = (patches: Patch[], bud: T.Matrix4, bloom: T.Matrix4): Patch[] =>
  patches.map((p) => ({ ...p, at: (u, t, open) => p.at(u, t, open).applyMatrix4(open ? bloom : bud) }))

// The whole plant: one stem, or a small spray for flowers that grow in spikes.
function plant(bloom: Bloom) {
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
function bunch() {
  const { heads, green } = posy()
  const head = heads.flatMap((h) => {
    const turn = new T.Quaternion().setFromUnitVectors(v(0, 1, 0), h.axis).multiply(new T.Quaternion().setFromAxisAngle(v(0, 1, 0), h.spin))
    const at = (s: number) => new T.Matrix4().compose(h.base, turn, v(s, s, s))
    return moved(h.bloom.head(), at(h.size * 0.7), at(h.size)).map((p) => ({ ...p, tone: (u: number, t: number) => p.tone(u, t).multiplyScalar(h.shade) }))
  })
  // Paper and ribbon open with the leaves.
  return { head, green: green.map((p) => ({ ...p, order: Math.min(1, p.order / 4) })) }
}

const noise = `
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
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

export function loveLetter(choice: string, text: string, stage: Stage, sealed?: string): Act & { bloom(): void; present(): void } {
  const bouquet = choice === mixed
  const bloom = findBloom(choice) ?? findBloom('rose')!
  const hue = rgb(bouquet ? 0x9a7cf0 : bloom.hue)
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
        `uniform float clock,part;varying vec3 c;varying float k;varying vec2 at;
void main(){float t=clock-part;
if(t>.2&&hash(floor(at*14.))<(t-.2)*1.5-.12*abs(at.x))discard;
if(k>2.5&&hash(floor(at*30.))<(clock-1.75)*1.6)discard;
gl_FragColor=vec4(c,1.);}`,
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
      uniforms: { ...shared, ...typing, map: { value: map }, accent: { value: accent.multiplyScalar(0.62 / Math.max(0.62, accent.length())) } },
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
        `uniform sampler2D map;uniform vec4 cut;uniform float cursor,clock,part,high,seen;uniform vec3 accent;
varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  if(clip_<-${(H / 2 - 0.06).toFixed(3)})discard;
  float t=clock-part;
  // Crumbles from the pocket upward.
  float up=(seen-st.y*high)/seen;
  float d=hash(floor(at*24.));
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
  const { head, green } = bouquet ? bunch() : plant(bloom)
  let drops: Drop[] = []
  // Intricate flowers get slightly larger type instead of more of it.
  for (let gap = step; ; gap *= 1.12) {
    drops = []
    const reached = compose(head, 0, gap, drops, 0)
    compose(green, 1, Math.max(step, gap * 0.95), drops, reached)
    if (drops.length < 42000 || gap > 0.13) {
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
      fragmentShader: noise + `varying vec3 c;varying float show;varying vec2 at;void main(){if(hash(floor(at*22.))>=show)discard;gl_FragColor=vec4(c,1.);}`,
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
    return () => {}
  }
  const smoke = hue.clone().multiplyScalar(0.34)
  stage.dress(2, '', new T.Color(smoke.x, smoke.y, smoke.z).getHex(T.LinearSRGBColorSpace))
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
