import * as T from 'three'
import { blooms, findBloom, leaves, mixed, type Bloom, type Patch, type Skin } from './blooms'
import { rgb, sat, smooth, tau, PI, v, type V } from './particles'
import { tinted, type Dyes } from './dye'
import { hueOf, wrapLines, type Act, type Mix, type Paper } from './keepsake'
import { ribbon, typeface } from './words'
import type { Stage } from './light'
import { daylight } from './solid'
import { inkGLSL, typeFragment, typeset } from './lettering'
import { finer, glowDot, glowing, petalDot, petalGLSL, small, sprinkle } from './sprinkle'

const tie = -1.95,
  foot = -4.05
const golden = 2.39996
const chance = (n: number) => {
  const x = Math.sin(n * 91.7 + 3.1) * 24634.6345
  return x - Math.floor(x)
}
const mix = (a: V, b: V, t: number) => a.clone().lerp(b, sat(t))

// One hue runs through paper, ribbon, stems and tag, as in a tinted photograph.
function palette(hue: number) {
  const h = rgb(hue)
  const grey = h.x * 0.3 + h.y * 0.59 + h.z * 0.11
  const strong = h.clone().sub(v(grey, grey, grey)).multiplyScalar(1.05).addScalar(grey)
  const pale = mix(strong, v(0.95, 0.94, 1), 0.46)
  return {
    pale,
    paper: mix(strong, v(0.7, 0.7, 0.92), 0.2),
    deep: strong.clone().multiplyScalar(0.34),
    ribbon: strong.clone().multiplyScalar(0.92),
    tag: mix(strong, v(0.86, 0.85, 0.98), 0.52),
    ink: strong.clone().multiplyScalar(0.2),
    strong,
  }
}
const hex = (c: V) => '#' + [c.x, c.y, c.z].map((n) => Math.round(sat(n) * 255).toString(16).padStart(2, '0')).join('')

const lightGLSL = `
vec3 shade(vec3 tint,vec3 n,vec3 eye){
  vec3 V=normalize(-eye);
  vec3 N=normalize(n);if(dot(N,V)<0.)N=-N;
  vec3 L=normalize(vec3(-.5,.74,.6));
  float key=max(0.,dot(N,L));
  float wrap=.5+.5*dot(N,normalize(vec3(.65,.1,.5)));
  float edge=pow(1.-max(0.,dot(N,V)),2.6);
  float gloss=pow(max(0.,dot(N,normalize(L+V))),24.);
  return tint*(.27+.86*key+.2*wrap)+tint*edge*.22+vec3(.10)*gloss;
}`
// Merge surface patches into one mesh. Each vertex remembers the middle of its
// own petal, so petals can fly in whole.
export function solid(from: Patch[], open: 0 | 1 = 1, fine = 1) {
  const patches = from.map((p) => ({ ...p, grid: p.grid.map((n) => Math.round(n * fine)) as [number, number] }))
  let points = 0,
    cells = 0
  for (const { grid } of patches) {
    points += (grid[0] + 1) * (grid[1] + 1)
    cells += grid[0] * grid[1]
  }
  const position = new Float32Array(points * 3),
    normal = new Float32Array(points * 3),
    tint = new Float32Array(points * 3),
    piece = new Float32Array(points * 4),
    st = new Float32Array(points * 2),
    turn = new Float32Array(points),
    hem = new Float32Array(points)
  const index = new Uint32Array(cells * 6)
  let n = 0,
    k = 0
  patches.forEach((patch, id) => {
    const [nu, nv] = patch.grid
    const start = n
    const middle = v()
    const grid: V[] = []
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) grid.push(patch.at(i / nu, j / nv, open))
    for (const p of grid) middle.addScaledVector(p, 1 / grid.length)
    // Tubes close on themselves. Only an open petal has edges at its sides.
    const mid = Math.floor(nv / 2) * (nu + 1)
    const closed = grid[mid].distanceTo(grid[mid + nu]) < 0.02 * grid[mid].distanceTo(grid[mid + (nu >> 1)]) + 1e-6
    const get = (i: number, j: number) => grid[Math.min(nv, Math.max(0, j)) * (nu + 1) + Math.min(nu, Math.max(0, i))]
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const p = get(i, j)
        const across = get(i + 1, j).clone().sub(get(i - 1, j)),
          along = get(i, j + 1).clone().sub(get(i, j - 1))
        // Petals pinch to a point at both ends. Borrow the row beside it there.
        if (across.lengthSq() < 1e-9) {
          const jj = j === 0 ? 1 : j - 1
          across.copy(get(i + 1, jj)).sub(get(i - 1, jj))
        }
        const facing = across.cross(along).normalize()
        const color = patch.tone(i / nu, j / nv)
        position.set([p.x, p.y, p.z], n * 3)
        normal.set([facing.x, facing.y, facing.z], n * 3)
        tint.set([color.x, color.y, color.z], n * 3)
        piece.set([middle.x, middle.y, middle.z, chance(id * 1.37)], n * 4)
        turn[n] = patch.order
        hem[n] = closed ? 0 : Math.max(Math.abs((2 * i) / nu - 1), j / nv)
        // Along and across, the way veins run.
        st.set([j / nv, i / nu], n * 2)
        n++
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = start + j * (nu + 1) + i,
          b = a + nu + 1
        index.set([a, a + 1, b, a + 1, b + 1, b], k)
        k += 6
      }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(position, 3))
  g.setAttribute('normal', new T.BufferAttribute(normal, 3))
  g.setAttribute('tint', new T.BufferAttribute(tint, 3))
  g.setAttribute('piece', new T.BufferAttribute(piece, 4))
  g.setAttribute('turn', new T.BufferAttribute(turn, 1))
  g.setAttribute('st', new T.BufferAttribute(st, 2))
  g.setAttribute('hem', new T.BufferAttribute(hem, 1))
  g.setIndex(new T.BufferAttribute(index, 1))
  return g
}

// A saved flower flies in as pieces too. Each face belongs to the nearest of a
// few points spread over the flower.
export function pieces(skin: Skin, many = 26) {
  const { position: p, index } = skin
  const total = p.length / 3
  const seeds = Array.from({ length: many }, (_, i) => Math.floor(chance(i * 3.1 + 2) * total) * 3)
  const place = new Map<number, number>()
  const from: number[] = [],
    group: number[] = []
  const cells = new Uint32Array(index.length)
  for (let i = 0; i < index.length; i += 3) {
    const [x, y, z] = [0, 1, 2].map((k) => (p[index[i] * 3 + k] + p[index[i + 1] * 3 + k] + p[index[i + 2] * 3 + k]) / 3)
    let near = 0,
      least = Infinity
    seeds.forEach((s, k) => {
      const d = (p[s] - x) ** 2 + (p[s + 1] - y) ** 2 + (p[s + 2] - z) ** 2
      if (d < least) [least, near] = [d, k]
    })
    for (let k = 0; k < 3; k++) {
      const key = index[i + k] * many + near
      let at = place.get(key)
      if (at === undefined) {
        place.set(key, (at = from.length))
        from.push(index[i + k])
        group.push(near)
      }
      cells[i + k] = at
    }
  }
  const pick = (list: Float32Array) => new T.BufferAttribute(Float32Array.from({ length: from.length * 3 }, (_, i) => list[from[Math.floor(i / 3)] * 3 + (i % 3)]), 3)
  const piece = new Float32Array(from.length * 4),
    turn = new Float32Array(from.length)
  group.forEach((k, i) => {
    piece.set([p[seeds[k]], p[seeds[k] + 1], p[seeds[k] + 2], chance(k * 1.37)], i * 4)
    turn[i] = p[seeds[k] + 1]
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', pick(p))
  g.setAttribute('normal', pick(skin.normal))
  g.setAttribute('tint', pick(skin.tint))
  g.setAttribute('piece', new T.BufferAttribute(piece, 4))
  g.setAttribute('turn', new T.BufferAttribute(turn, 1))
  g.setAttribute('st', new T.BufferAttribute(new Float32Array(from.length * 2), 2))
  g.setAttribute('hem', new T.BufferAttribute(new Float32Array(from.length), 1))
  g.setIndex(new T.BufferAttribute(cells, 1))
  return g
}

type Head = { bloom: Bloom; base: V; axis: V; size: number; spin: number; shade: number; birth: number; stem: V[] }
function arrange(choice: string, chosen?: Mix, dyes?: Dyes): Head[] {
  const single = findBloom(choice)
  const list = single
    ? Array.from({ length: single.heads }, () => single)
    : // One of everything, tall spikes toward the back.
      [
        'peony', 'iris', 'lily', 'rose', 'sunflower', 'princess', 'hydrangea', 'dahlia', 'tulip', 'daisy', 'lotus', 'poppy', 'calla', 'spider-lily', 'cherry-blossom', 'lavender',
        'rose', 'daisy', 'princess', 'iris', 'lavender', 'peony', 'lily', 'cherry-blossom', 'daisy', 'dahlia', 'lavender', 'tulip', 'poppy', 'daisy', 'lavender', 'rose', 'sego-lily', 'daisy',
      ].map((id) => findBloom(id)!)
  const own = !single && !!chosen
  if (own) {
    // Every kind is spread evenly through the bouquet.
    const spread = Object.entries(chosen!).flatMap(([id, count], k) => Array.from({ length: count }, (_, i) => ({ id, at: (i + 0.5) / count + k * 0.011 })))
    list.splice(0, list.length, ...spread.sort((a, b) => a.at - b.at).map((s) => findBloom(s.id)!))
  }
  const colored = new Map([...new Set(list)].map((b) => [b, tinted(b, dyes, !single)]))
  list.forEach((b, i) => (list[i] = colored.get(b)!))
  const n = list.length
  // A few flowers stand close together and larger. Many fill the whole dome.
  const crowd = own ? list.reduce((s, b) => s + 1 / b.heads, 0) : 1
  const open = Math.min(1, 0.16 + crowd)
  const grow = own ? Math.max(0.86, Math.min(1.4, crowd ** -0.3)) : 1
  const spiky = (b: Bloom) => (b.skin ? b.scale : b.id === 'lavender' || b.id === 'cherry-blossom' ? 1.8 * b.scale : 0)
  return list.map((bloom, i) => {
    const spot = single || own ? i : (i * 13) % n
    const rho = Math.sqrt((spot + 0.5) / n) * (0.45 + 0.55 * open),
      a = spot * golden + 0.6
    const tall = spiky(bloom)
    const j = chance(i + 5) - 0.5
    let base: V, axis: V, depth: number
    if (tall) {
      // Spikes fan out like a sheaf, lower toward the sides.
      const x = Math.cos(a) * rho * 3.3,
        z = Math.sin(a) * rho * 1.25
      const top = 3.75 - 1.5 * Math.abs(Math.cos(a) * rho) ** 1.7 - 0.35 * rho * rho - 0.28 * Math.max(0, z) + j * 0.62
      axis = v(x * 0.27, 1, z * 0.3).normalize()
      base = v(x, top, z).addScaledVector(axis, -tall)
      depth = z
    } else {
      // Round flowers sit on a dome, each looking out from it, so the posy is
      // full from every side.
      const y = 1 - 1.42 * open * ((spot + 0.5) / n)
      const r = Math.sqrt(1 - y * y)
      const out = v(Math.cos(a) * r, y, Math.sin(a) * r)
      const reach = 2.5 - 0.42 * bloom.scale
      base = v(out.x * reach, 1.32 + out.y * 1.42 + j * 0.16, out.z * 1.5)
      const look = v(out.x * 0.75, out.y * 0.8 + 0.25, out.z).normalize()
      const lean = v(base.x * 0.3, 1, base.z * 0.34).normalize()
      axis = lean.lerp(look, sat(0.18 + bloom.tilt / 1.15)).normalize()
      depth = out.z * 0.9 + out.y * 0.7
    }
    const size = bloom.scale * (single ? 1 : 0.9 * grow) * (0.92 + 0.16 * chance(i * 3))
    const knot = v(Math.cos(a) * rho * 0.2, tie, Math.sin(a) * rho * 0.16)
    const end = v(Math.cos(a) * rho * 0.5, foot - 0.16 * chance(i * 7), Math.sin(a) * rho * 0.36)
    const stem: V[] = []
    for (let k = 0; k <= 6; k++) stem.push(end.clone().lerp(knot, 1 - (1 - k / 7) ** 1.5))
    for (let k = 0; k <= 20; k++) {
      const s = k / 20
      stem.push(v(knot.x + (base.x - knot.x) * s ** 1.55, knot.y + (base.y - knot.y) * s, knot.z + (base.z - knot.z) * s ** 1.4))
    }
    const shade = (0.6 + 0.45 * smooth(-1, 0.9, depth)) * (tall ? 0.74 + 0.36 * chance(i * 23) : 0.92 + 0.1 * chance(i * 23))
    return { bloom, base, axis, size, spin: bloom.skin ? (chance(i * 13) - 0.5) * 0.7 : chance(i * 13) * tau, shade, birth: chance(i * 17), stem }
  })
}
function tube(path: V[], radius: number, tone: (t: number) => V, sides = 5) {
  const curve = new T.CatmullRomCurve3(path)
  const steps = Math.max(8, path.length * 3)
  const frames = curve.computeFrenetFrames(steps, false)
  const at = Array.from({ length: steps + 1 }, (_, i) => curve.getPointAt(i / steps))
  const patch: Patch = {
    grid: [sides, steps],
    order: 0,
    tone: (_, t) => tone(t),
    at(u, t) {
      const i = Math.min(steps - 1, Math.floor(t * steps)),
        f = t * steps - i
      const mid = (list: V[]) => list[i].clone().lerp(list[i + 1], f)
      return mid(at)
        .addScaledVector(mid(frames.normals), Math.cos(u * tau) * radius)
        .addScaledVector(mid(frames.binormals), Math.sin(u * tau) * radius)
    },
  }
  return patch
}

type Sheet = { middle: number; span: number; low: number; high: number; peak: number; flare: number; folds: number; seed: number; tone: [V, V]; clear: number; layer: number }
// A square of paper wrapped into a cone. Its corners stand up at the sides and
// the edge between them dips, and pleats deepen toward the rim.
const crease = (x: number, t: number, s: Sheet) => x * s.folds + s.seed * 5 + 0.9 * Math.sin(t * 2.6 + x * 2 + s.seed) + 0.35 * Math.sin(t * 7 + s.seed * 2)
function sheet(s: Sheet): Patch {
  return {
    grid: [110, 34],
    order: s.layer,
    tone: (u, t) => {
      const x = u * 2 - 1
      // Creased paper: flat panels that catch the light or lose it, with a
      // bright line along every fold and hem.
      const k = crease(x, t, s)
      const panel = smooth(-0.5, 0.5, Math.cos(k)) * (0.72 + 0.28 * Math.sin(k * 0.37 + s.seed * 9))
      const ridge = Math.exp(-((Math.sin(k) - 1) ** 2) * 260) + 0.6 * Math.exp(-((Math.sin(k) + 1) ** 2) * 420)
      const hem = smooth(0.955, 0.985, t) + smooth(0.955, 0.985, Math.abs(x))
      return mix(s.tone[1], s.tone[0], 0.04 + 0.6 * panel * smooth(0, 0.35, t) + 0.75 * ridge * smooth(0.02, 0.2, t) + 0.7 * hem)
    },
    at(u, t) {
      const x = u * 2 - 1
      const a = s.middle + x * s.span
      const corner = Math.max(0, 1 - Math.abs(Math.abs(x) - s.peak) / 0.62)
      const rim = s.low + (s.high - s.low) * corner ** 1.1 + 0.07 * Math.sin(x * 9 + s.seed) + 0.045 * Math.sin(x * 23 + s.seed * 3)
      const h = t * rim
      const pleat = Math.sin(crease(x, t, s)) * 0.075 * t ** 1.1
      const roll = (0.14 + 0.42 * corner ** 3) * smooth(0.6, 1, t) ** 2
      const r = 0.2 + s.layer * 0.028 + s.flare * (h / 2.9) ** 0.92 + pleat + roll
      return v(Math.cos(a) * r * 1.06, tie + h, Math.sin(a) * r * 0.74)
    },
  }
}
function wrapping(p: ReturnType<typeof palette>) {
  const front = PI / 2
  const light: [V, V] = [p.pale, p.paper],
    veil: [V, V] = [mix(p.paper, p.pale, 0.6), p.deep.clone().multiplyScalar(1.1)]
  return [
    // Behind the flowers, tall and bright.
    sheet({ middle: -PI / 2, span: 1.75, low: 2.55, high: 3.05, peak: 0.55, flare: 2.5, folds: 17, seed: 1.3, tone: light, clear: 1, layer: 0 }),
    // Two wings that cross low in front.
    sheet({ middle: front + 1.32, span: 1.42, low: 1.35, high: 2.62, peak: 0.34, flare: 2.62, folds: 15, seed: 2.2, tone: veil, clear: 0.86, layer: 1 }),
    sheet({ middle: front - 1.3, span: 1.42, low: 1.32, high: 2.74, peak: 0.3, flare: 2.66, folds: 14, seed: 3.9, tone: veil, clear: 0.86, layer: 2 }),
    // A short collar over the stems.
    sheet({ middle: front, span: 1.02, low: 1.3, high: 1.42, peak: 0.6, flare: 2.15, folds: 9, seed: 0.4, tone: [mix(p.paper, p.pale, 0.2), mix(p.deep, p.paper, 0.42)], clear: 0.8, layer: 3 }),
  ]
}
// Brown paper keeps its folds and shade but not the color of the flowers.
const kraft = (patch: Patch): Patch => ({
  ...patch,
  tone(u, t) {
    const c = patch.tone(u, t)
    return v(0.84, 0.67, 0.5).multiplyScalar(0.44 + 0.56 * Math.max(c.x, c.y, c.z))
  },
})
const papers = (p: ReturnType<typeof palette>, paper?: Paper) => {
  const all = [...wrapping(p), skirt(p)]
  return paper === 'kraft' ? all.map(kraft) : all
}
// The paper gathers under the ribbon and fans out in uneven points.
function skirt(p: ReturnType<typeof palette>): Patch {
  return {
    grid: [72, 8],
    order: 4,
    tone: (u, t) => mix(p.deep, p.pale, 0.28 + 0.5 * (0.5 + 0.5 * Math.sin(u * tau * 9)) + 0.25 * smooth(0.9, 1, t)),
    at(u, t) {
      const a = u * tau
      const point = Math.abs(((u * 9 + 0.25) % 1) * 2 - 1)
      const length = 0.55 + 0.42 * point + 0.16 * Math.sin(a * 2 + 1)
      const r = 0.2 + 0.42 * t ** 0.9 * (0.9 + 0.2 * Math.sin(a * 9))
      return v(Math.cos(a) * r, tie - 0.03 - t * length, Math.sin(a) * r * 0.86)
    },
  }
}
function knot(p: ReturnType<typeof palette>): Patch[] {
  const band = (y: number, r: number, thick: number): Patch => ({
    grid: [36, 6],
    order: 0,
    tone: (_, t) => mix(p.ribbon.clone().multiplyScalar(0.6), p.pale, 0.5 + 0.5 * Math.cos(t * tau - 1)),
    at(u, t) {
      const a = u * tau,
        b = t * tau
      const q = r + Math.cos(b) * thick
      return v(Math.cos(a) * q, tie + y + Math.sin(b) * thick * 1.2 + 0.03 * Math.sin(a + y * 30), Math.sin(a) * q * 0.88)
    },
  })
  const tail = (points: V[], r: number) => tube(points, r, (t) => mix(p.ribbon, p.pale, 0.2 + 0.3 * t), 4)
  return [
    band(0.09, 0.25, 0.05),
    band(0, 0.27, 0.055),
    band(-0.09, 0.25, 0.05),
    tail([v(0.05, tie, 0.27), v(-0.24, tie + 0.22, 0.42), v(-0.42, tie + 0.06, 0.4), v(-0.05, tie, 0.3)], 0.034),
    tail([v(0.05, tie, 0.27), v(0.32, tie + 0.24, 0.42), v(0.5, tie + 0.05, 0.4), v(0.1, tie, 0.3)], 0.034),
    tail([v(0.05, tie, 0.3), v(-0.1, tie - 0.22, 0.5), v(-0.2, tie - 0.55, 0.56)], 0.03),
  ]
}

const common = /* glsl */ `
uniform float clock,time,breeze,firm,loose,typed;
varying vec3 tone,facingN,eyeAt;
varying vec2 along;varying float edge;uniform float petal;attribute float hem;
#ifdef TYPE
const vec2 st=vec2(0.);
attribute vec2 sort;varying float nth;varying vec3 ink;
uniform float unit,grainSize,density,touch,aspect,force,typeSize;uniform vec2 pointer;
#else
attribute vec2 st;
#endif
varying float glint;
#ifdef GRAIN
uniform float pixels,grainSize,density,touch,aspect,force;uniform vec2 pointer;
attribute vec3 mote;varying float spark;
${glowing}${petalGLSL}
#endif
${inkGLSL}
vec3 swing(vec3 p){
  float high=smoothstep(-1.9,3.6,p.y);
  p.x+=.05*breeze*high*sin(time*1.1+p.y*.7+p.z*.4);
  p.z+=.04*breeze*high*sin(time*.9+p.x*1.1);
  return p;
}
// A band of light crosses the bouquet once it is tied.
float sweep(vec3 p){
  float at=(clock-4.75)*7.-4.5;
  float d=p.x*.8+p.y*.6-at;
  return exp(-d*d*1.1)*step(4.7,clock);
}
void finish(vec3 p,vec3 n,vec3 color){
  vec4 e=modelViewMatrix*vec4(p,1.);
  eyeAt=e.xyz;facingN=normalMatrix*n;tone=color;glint=sweep(p);along=st;edge=hem;
#ifndef GRAIN
  // Seen as light, a surface is only the shade behind its grains.
  e.z-=.03*loose;
#endif
#ifndef TYPE
  e.z-=.05*typed;
#endif
  gl_Position=projectionMatrix*e;
#ifdef TYPE
  nth=sort.x;
  if(sort.y>density){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
  vec2 delta=(gl_Position.xy/gl_Position.w-pointer)*vec2(aspect,1.);
  float near=exp(-dot(delta,delta)*34.)*touch;
  ink=inked(tone,facingN,eyeAt)+glint*(.5*tone+.16)+tone*near*.25;
  e.xy+=delta*1.1*near*force;e.z+=near*.25;
  gl_Position=projectionMatrix*e;
  gl_PointSize=max(1.,unit*typeSize*grainSize*20./(-e.z));
#endif
#ifdef GRAIN
  if(mote.z>density){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
  // Points step aside for the pointer, as they do in the garden.
  vec2 delta=(gl_Position.xy/gl_Position.w-pointer)*vec2(aspect,1.);
  float near=exp(-dot(delta,delta)*27.)*touch;
  e.xy+=(delta*1.22+.1*vec2(sin(mote.z*135.),cos(mote.z*910.)))*near*force;e.z+=near*.23;
  gl_Position=projectionMatrix*e;
  tone*=mote.y;
  float size;
  if(petal>.5){tone=petalTone(tone,hem,st.x,mote.z);petalPoint(mote,pixels,grainSize,time,-e.z,spark,size);}
  else glowPoint(mote,pixels,grainSize,time,-e.z,spark,size);
  gl_PointSize=size;
#endif
}`
const surface = lightGLSL + daylight + glowDot + petalDot + `
varying vec3 tone,facingN,eyeAt;
varying vec2 along;
varying float glint;
uniform float clear,firm,silk,loose,typed,petal;
varying float edge;
#ifdef GRAIN
varying float spark;
#endif
void main(){
#ifdef GRAIN
  vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.5,.74,.6))));
  float rim=pow(1.-max(0.,dot(N,normalize(-eyeAt))),2.5);
  vec3 g=tone*(.5+.8*key+.3*rim)*(1.06-.4*pow(dot(tone,vec3(.333)),2.))+glint*(.5*tone+.16)+spark*vec3(1.,.85,.75);
  if(petal>.5)g=tone*(.62+.66*key+.35*rim)+glint*(.5*tone+.16)+spark*vec3(1.,.85,.75);
  gl_FragColor=vec4(g,petal>.5?petalDot(spark):glowDot(spark));
  return;
#endif
  if(loose>.5){
    vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
    // Petals thin out toward their edges, so only loose grains are left there.
    if(petal>.5&&grainAt(gl_FragCoord.xy)<smoothstep(.74,.98,edge))discard;
    gl_FragColor=vec4(tone*(petal>.5?.13:.2)+tone*(petal>.5?.27:.34)*max(0.,dot(N,normalize(vec3(-.5,.74,.6)))),clear);
    return;
  }
  if(typed>.5){
    // Nearly dark behind its letters. The alpha asks for faint type between them.
    gl_FragColor=vec4(tone*(.52+.4*glint),.76);
    return;
  }
  vec3 c=firm>.5?daylit(tone,facingN,eyeAt,along,silk):shade(tone,facingN,eyeAt);
  c+=glint*(.34*tone+.14);
  gl_FragColor=vec4(c,clear);
}`
// Smaller than on a single flower, for heads that are smaller too.
const typeGap = 0.05
const headVertex = common + `
attribute vec3 tint;attribute vec4 piece;attribute float turn;
attribute vec4 spot;attribute vec4 pose;attribute vec3 fate;
vec3 spun(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
void main(){
  // spot: place and size. pose: direction. fate: birth, shade and seed.
  vec3 c=spun(pose,piece.xyz)*spot.w+spot.xyz;
  vec3 out_=spun(pose,position-piece.xyz)*spot.w;
  float r1=fract(piece.w*7.13+fate.z*3.7),r2=fract(piece.w*13.7+fate.z*9.1),r3=fract(piece.w*29.3+fate.z*5.3);
  // Every petal drifts in a wide ring before it finds its flower.
  float leave=1.15+.62*fate.x+.5*turn+.45*r1;
  float t=clamp((clock-leave)/1.25,0.,1.);
  float e=1.-pow(1.-t,3.);
  float a=6.2832*r1+clock*(.55+.3*r2);
  float ring=2.5+1.5*r3;
  vec3 orbit=vec3(cos(a)*ring,1.3+sin(a)*ring*.78+.4*sin(clock+r2*6.),(r2-.5)*2.6);
  // Curve in rather than fly straight.
  vec3 at=mix(orbit,c,e);
  float swirl=(1.-e)*e*2.2;
  at.xz+=swirl*vec2(-(c.z-orbit.z),c.x-orbit.x)*.35;
  float born=smoothstep(.35+.7*r2,.95+.7*r2,clock);
  float grown=born*mix(.42,1.,smoothstep(.45,1.,e));
  float tumble=(1.-e)*(3.+5.*r3);
  float s=sin(tumble),k=cos(tumble);
  out_.xy=mat2(k,-s,s,k)*out_.xy;
  vec3 n=spun(pose,normal);
  n.xy=mat2(k,-s,s,k)*n.xy;
  finish(swing(at+out_*grown),n,tint*fate.y*mix(1.15,1.,e));
}`
const stemVertex = common + `
attribute vec3 tint;attribute vec4 piece;attribute float turn;
varying float up;
void main(){
  up=turn-(1.35*smoothstep(0.,1.25,clock));
  finish(swing(position),normal,tint+vec3(.5,.48,.62)*exp(-up*up*900.)*(1.-smoothstep(1.2,1.7,clock)));
}`
const stemFragment = surface.replace(/void main\(\)\{(?![\s\S]*void main)/, 'varying float up;\nvoid main(){\n  if(up>0.)discard;')
const paperVertex = common + `
attribute vec3 tint;attribute vec4 piece;attribute float turn;
uniform float begin,run;
void main(){
  // The sheet climbs out of the knot, its edge still curled over.
  float g=smoothstep(0.,1.,(clock-begin)/1.05);
  float v=turn;
  vec3 p=position;
  float rise=p.y-(${tie.toFixed(2)});
  p.y=${tie.toFixed(2)}+rise*g;
  p.xz*=mix(.3,1.,g*g);
  float curl=(1.-g)*v*v;
  p.xz*=1.+curl*.7;
  p.y-=curl*.5*sign(rise);
  finish(swing(p),normal,tint*(1.+.7*(1.-g)*v));
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`
const plainVertex = common + `
attribute vec3 tint;
uniform float begin;
void main(){
  float g=smoothstep(0.,1.,(clock-begin)/.55);
  vec3 knot=vec3(0.,${tie.toFixed(2)},.2);
  finish(swing(mix(knot,position,g)),normal,tint);
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`
const sparkVertex = `
attribute vec4 fate;
uniform float clock,time,unit;
varying float shine;varying float dust;
void main(){
  // A few glints at a time, each a small four-pointed star.
  dust=step(.5,fate.y);
  float beat=fract(time*(.10+.12*fate.x)+fate.z);
  float on=smoothstep(3.6,4.6,clock);
  shine=dust>.5?.42*(.5+.5*sin(time*1.7+fate.z*30.))*on:pow(max(0.,sin(beat*3.14159)),18.)*on;
  vec3 p=position;
  if(dust>.5)p.y+=.12*sin(time*.4+fate.z*20.);
  vec4 e=modelViewMatrix*vec4(p,1.);
  if(dust<.5)e.z+=1.1;
  gl_Position=projectionMatrix*e;
  gl_PointSize=unit*20./(-e.z)*(dust>.5?.055:.52*(.6+.5*fate.x));
}`
const sparkFragment = `
varying float shine;varying float dust;
uniform vec3 pale;
void main(){
  if(shine<.02)discard;
  vec2 q=abs(gl_PointCoord*2.-1.);
  float r=length(q);
  float i=dust>.5?1.-smoothstep(.4,1.,r):exp(-r*7.)*1.1+exp(-min(q.x,q.y)*34.)*pow(max(0.,1.-r),1.6);
  gl_FragColor=vec4(mix(pale,vec3(1.),.6)*1.25,clamp(i*shine,0.,1.));
}`

// The message, large enough to read, over rows of the same words set small.
export function paintTag(canvas: HTMLCanvasElement, text: string, p: ReturnType<typeof palette>) {
  const w = (canvas.width = 640),
    h = (canvas.height = 960)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = hex(p.tag)
  ctx.fillRect(0, 0, w, h)
  const fold = ctx.createLinearGradient(0, 0, w, h)
  fold.addColorStop(0, '#ffffff3a')
  fold.addColorStop(0.5, '#ffffff00')
  fold.addColorStop(1, hex(p.ink) + '40')
  ctx.fillStyle = fold
  ctx.fillRect(0, 0, w, h)
  const row = ribbon(text, 'bloomwithgrace')
  ctx.font = '500 25px ' + typeface
  ctx.textBaseline = 'middle'
  ctx.fillStyle = hex(mix(p.tag, v(1, 1, 1), 0.62))
  const letter = ctx.measureText('m').width
  for (let y = 0, k = 0; y < h / 25; y++) {
    let line = ''
    while (line.length * letter < w + 40) line += row[k++ % row.length]
    ctx.fillText(line, -6, y * 25 + 12)
  }
  ctx.strokeStyle = hex(p.ink) + '70'
  ctx.lineWidth = 3
  ctx.strokeRect(26, 26, w - 52, h - 52)
  // The eyelet.
  ctx.fillStyle = hex(p.ink)
  ctx.beginPath()
  ctx.arc(w / 2, 82, 25, 0, tau)
  ctx.fill()
  ctx.lineWidth = 9
  ctx.strokeStyle = hex(mix(p.tag, v(1, 1, 1), 0.5))
  ctx.stroke()
  const message = text.trim()
  if (!message) return
  // The largest size at which every line fits.
  let size = 112,
    lines: string[] = []
  const room = [w - 92, h - 230]
  for (; size > 26; size -= 3) {
    ctx.font = '700 ' + size + 'px ' + typeface
    const whole = message.split(/\s+/).every((word) => size <= 44 || ctx.measureText(word).width <= room[0])
    lines = wrapLines(message, (line) => ctx.measureText(line.trimEnd()).width <= room[0])
    if (whole && lines.length * size * 1.28 <= room[1]) break
  }
  ctx.textAlign = 'center'
  const step = size * 1.28
  let y = 150 + (h - 150 - 46) / 2 - ((lines.length - 1) * step) / 2
  for (const line of lines) {
    // Quiet the small type behind each word.
    ctx.strokeStyle = hex(p.tag)
    ctx.lineJoin = 'round'
    ctx.lineWidth = size * 0.34
    ctx.strokeText(line, w / 2, y)
    ctx.fillStyle = hex(p.ink)
    ctx.fillText(line, w / 2, y)
    y += step
  }
}

export const finale = 6.4
export function wrappedBouquet(choice: string, text: string, stage: Stage, _seal?: string, _wrap?: boolean, paper?: Paper, chosen?: Mix, dyes?: Dyes): Act & { hit(x: number, y: number): boolean } {
  const bloom = findBloom(choice)
  const hue = hueOf(choice, chosen, dyes)
  const p = palette(hue)
  const group = new T.Group()
  const clock = { value: 0 }
  const u = stage.uniforms
  const loose = { value: 0 }
  const typed = stage.composite.typed
  const shared = { loose, typed, clock, time: u.time, breeze: u.breeze, firm: stage.composite.firm, ...stage.sun }
  const light = { ...shared, pixels: u.pixels, grainSize: u.grainSize, density: u.density, touch: u.touch, aspect: u.aspect, force: u.force, pointer: u.pointer }
  const material = (vertexShader: string, extra: Record<string, T.IUniform> = {}, fragmentShader = surface) =>
    new T.ShaderMaterial({ vertexShader, fragmentShader, side: T.DoubleSide, uniforms: { ...shared, clear: { value: 1 }, silk: { value: 0.12 }, petal: { value: 0 }, ...extra } })
  // Each surface also has a version made of light, made when first seen.
  const surfaces: { mesh: T.Mesh; count: number; points?: T.Points; type?: T.Points; scale: number }[] = []
  const keep = (mesh: T.Mesh, count: number, scale = 1) => {
    surfaces.push({ mesh, scale, count: Math.round(count * (small() ? 0.6 : 1)) })
    return mesh
  }
  const many = (from: T.BufferGeometry, g: T.BufferGeometry) => {
    if (!(from instanceof T.InstancedBufferGeometry)) return g
    const all = new T.InstancedBufferGeometry()
    for (const [name, a] of Object.entries(g.attributes)) all.setAttribute(name, a)
    for (const name of ['spot', 'pose', 'fate']) all.setAttribute(name, from.getAttribute(name))
    all.instanceCount = from.instanceCount
    return all
  }
  // And one made of letters, set along its petals and folds.
  let size = 0
  function inscribe() {
    if (size === stage.typeScale) return
    size = stage.typeScale
    for (const s of surfaces) {
      if (s.type) {
        s.type.geometry.dispose()
        ;(s.type.material as T.Material).dispose()
        s.type.removeFromParent()
      }
      const from = s.mesh.geometry
      const g = typeset(from, (typeGap * size) / s.scale, 60000)
      const m = s.mesh.material as T.ShaderMaterial
      // Thorn, fold or petal, a stem's shader drops what has not grown yet.
      const front = m.vertexShader === stemVertex ? typeFragment.replace('void main(){', 'varying float up;\nvoid main(){\n  if(up>0.)discard;') : typeFragment
      s.type = new T.Points(many(from, g), new T.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: front, transparent: true, defines: { TYPE: 1 }, uniforms: { ...m.uniforms, ...light, ...stage.type, unit: u.unit, typeSize: { value: g.userData.gap * s.scale * 1.52 } } }))
      s.type.frustumCulled = false
      s.type.renderOrder = s.mesh.renderOrder + 0.05
      group.add(s.type)
    }
  }
  function scatter() {
    for (const s of surfaces) {
      if (s.points) continue
      const from = s.mesh.geometry
      const g = sprinkle(from, s.count)
      const m = s.mesh.material as T.ShaderMaterial
      s.points = new T.Points(many(from, g), new T.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, transparent: true, depthWrite: !!m.uniforms.petal.value, defines: { GRAIN: 1 }, uniforms: { ...m.uniforms, ...light } }))
      s.points.frustumCulled = false
      s.points.renderOrder = s.mesh.renderOrder + 0.05
      group.add(s.points)
    }
  }
  group.userData.animate = () => {
    loose.value = +(stage.look === 'particles')
    if (loose.value) scatter()
    if (stage.look === 'ascii') inscribe()
    for (const s of surfaces) {
      if (s.points) s.points.visible = !!loose.value
      if (s.type) s.type.visible = stage.look === 'ascii'
      // Paper set in type is dense enough to hide what it wraps.
      const m = s.mesh.material as T.ShaderMaterial
      m.transparent = stage.look !== 'ascii' && m.uniforms.clear.value < 1
    }
    return () => {}
  }

  const heads = arrange(bloom ? choice : mixed, chosen, dyes)
  for (const kind of new Set(heads.map((h) => h.bloom))) {
    const mine = heads.filter((h) => h.bloom === kind)
    const g = new T.InstancedBufferGeometry()
    const patches = kind.head()
    const base = kind.skin ? pieces(kind.skin(26000)) : solid(patches, 1, finer(patches, (900000 * mine.length) / heads.length, mine.length))
    for (const [name, a] of Object.entries(base.attributes)) g.setAttribute(name, a)
    g.setIndex(base.index)
    const spot = new Float32Array(mine.length * 4),
      pose = new Float32Array(mine.length * 4),
      fate = new Float32Array(mine.length * 3)
    mine.forEach((h, i) => {
      const q = new T.Quaternion().setFromUnitVectors(v(0, 1, 0), h.axis)
      q.multiply(new T.Quaternion().setFromAxisAngle(v(0, 1, 0), kind.id === 'calla' ? (chance(i) - 0.5) * 1.4 : h.spin))
      spot.set([h.base.x, h.base.y, h.base.z, h.size], i * 4)
      pose.set([q.x, q.y, q.z, q.w], i * 4)
      fate.set([h.birth, h.shade, chance(i * 31 + kind.name.length)], i * 3)
    })
    g.setAttribute('spot', new T.InstancedBufferAttribute(spot, 4))
    g.setAttribute('pose', new T.InstancedBufferAttribute(pose, 4))
    g.setAttribute('fate', new T.InstancedBufferAttribute(fate, 3))
    g.instanceCount = mine.length
    const mesh = new T.Mesh(g, material(headVertex, { silk: { value: kind.skin ? 0 : 1 }, petal: { value: 1 } }))
    mesh.frustumCulled = false
    group.add(keep(mesh, Math.min(80000, 700000 / heads.length), mine.reduce((n, h) => n + h.size, 0) / mine.length))
  }

  // Stems, with a few leaves tucked under large flowers.
  const greens: Patch[] = []
  heads.forEach((h, i) => {
    // Cool hues tint the greenery. Warm ones would turn it brown.
    const cool = smooth(-0.1, 0.45, p.strong.z - p.strong.x)
    const green = mix(rgb(h.bloom.stem), p.strong, 0.1 + 0.34 * cool).multiplyScalar(0.72 + 0.3 * chance(i))
    const lit = mix(green, v(0.8, 0.85, 1), 0.12)
    greens.push(tube(h.stem, h.bloom.heads > 40 ? 0.026 : 0.04, (t) => mix(lit, green.clone().multiplyScalar(0.62), smooth(0.35, 0.8, t))))
    if (h.bloom.heads > 40) return
    const kind = h.bloom.leaf === 'none' || h.bloom.leaf === 'rose' ? 'oval' : h.bloom.leaf
    const [leaf] = leaves(kind === 'strap' ? 'oval' : kind, () => v(), 0xffffff)
    for (const k of [0, 1]) {
      const at = h.stem[Math.round(h.stem.length * (0.74 + 0.12 * k + 0.05 * chance(i + k)))]
      const out = v(at.x, 0.4, at.z + 0.2).normalize()
      const turn = Math.atan2(out.z, out.x) + (k ? 1 : -1) * (0.7 + chance(i * 3 + k))
      const s = 0.62 + 0.2 * chance(i * 5 + k)
      greens.push({
        ...leaf,
        order: 0.5,
        tone: (u, t) => leaf.tone(u, t).multiply(lit).multiplyScalar(0.85),
        at: (u, t) => leaf.at(u, t, 1).multiplyScalar(s).applyAxisAngle(v(0, 1, 0), -turn).add(at),
      })
    }
  })
  const stems = solid(greens, 1, finer(greens, 160000))
  // Height along the bouquet drives the growth.
  const height = stems.getAttribute('position'),
    turns = stems.getAttribute('turn')
  for (let i = 0; i < turns.count; i++) turns.setX(i, (height.getY(i) - foot + 0.2) / (3.4 - foot))
  const stalks = new T.Mesh(stems, material(stemVertex, { petal: { value: 1 } }, stemFragment))
  stalks.frustumCulled = false
  group.add(keep(stalks, 90000))

  // Paper. Vertices keep their place along the sheet for the unrolling.
  const wraps = papers(p, paper)
  wraps.forEach((patch, i) => {
    const g = solid([patch], 1, small() ? 1.6 : 2.6)
    const t = g.getAttribute('turn'),
      st = g.getAttribute('st')
    for (let k = 0; k < t.count; k++) t.setX(k, st.getX(k))
    const clear = [1, 0.8, 0.8, 0.6, 1][i]
    const m = material(paperVertex, { begin: { value: 2.75 + [0.1, 0.2, 0.3, 0.42, 0][i] }, clear: { value: clear }, petal: { value: 1 } })
    if (clear < 1) m.transparent = true
    const mesh = new T.Mesh(g, m)
    mesh.frustumCulled = false
    mesh.renderOrder = 1 + i * 0.1
    // Front sheets are thinner, so the flowers glow through them.
    group.add(keep(mesh, [130000, 100000, 100000, 40000, 24000][i]))
  })
  const bow = new T.Mesh(solid(knot(p), 1, 2.4), material(plainVertex, { begin: { value: 3.75 } }))
  bow.renderOrder = 2
  bow.frustumCulled = false
  // One long loose end trails away from the knot.
  const trail = new T.Mesh(
    solid([tube([v(0.12, tie - 0.05, 0.3), v(0.7, tie - 0.75, 0.62), v(1.5, tie - 1.55, 0.6), v(2.5, tie - 2.02, 0.3), v(3.5, tie - 2.2, 0)], 0.026, (t) => mix(p.pale, p.ribbon, 0.35 + 0.65 * t), 4)], 1, 2.4),
    material(plainVertex, { begin: { value: 4 } }),
  )
  trail.renderOrder = 2
  trail.frustumCulled = false
  group.add(keep(bow, 14000), keep(trail, 6000))

  // The tag hangs from its own short thread and can be lifted to be read.
  const face = document.createElement('canvas')
  paintTag(face, text, p)
  const map = new T.CanvasTexture(face)
  map.colorSpace = T.NoColorSpace
  map.anisotropy = 8
  const tagWidth = 1.06,
    tagHeight = tagWidth * 1.5
  const tagShape = new T.PlaneGeometry(tagWidth, tagHeight, 1, 1)
  tagShape.translate(0, -tagHeight / 2 + 0.13, 0)
  const tag = new T.Mesh(
    tagShape,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      blending: T.NoBlending,
      uniforms: { map: { value: map }, clock, back: { value: p.tag.clone().multiplyScalar(0.8) } },
      vertexShader: `varying vec2 st;varying float glint;uniform float clock;void main(){st=uv;vec4 w=modelMatrix*vec4(position,1.);float d=w.x*.8+w.y*.6-((clock-4.75)*7.-4.5);glint=exp(-d*d*1.1)*step(4.7,clock);gl_Position=projectionMatrix*viewMatrix*w;}`,
      // Half alpha tells the final pass to print this without weaving it.
      fragmentShader: `uniform sampler2D map;uniform vec3 back;varying vec2 st;varying float glint;void main(){vec2 q=min(st,1.-st)*vec2(1.,1.5);if(q.x+q.y<.09)discard;vec3 c=gl_FrontFacing?texture2D(map,st).rgb:back;gl_FragColor=vec4(c+glint*.18,.5);}`,
    }),
  )
  tag.renderOrder = 3
  tag.frustumCulled = false
  const line = new T.Mesh(solid([tube([v(0.08, tie, 0.34), v(0.3, tie - 0.12, 0.62), v(0.46, tie - 0.32, 0.72)], 0.02, () => p.pale, 4)]), material(plainVertex, { begin: { value: 4 } }))
  line.frustumCulled = false
  group.add(keep(line, 1500), tag)
  let near = 0,
    reading = false
  const home = v(0.46, tie - 0.3, 0.74),
    rest = new T.Quaternion(),
    out = new T.Quaternion(),
    spin = new T.Quaternion()
  tag.userData.animate = () => {
    const time = stage.uniforms.time.value
    const drop = smooth(4.05, 4.75, clock.value)
    tag.visible = drop > 0
    const settleSwing = Math.exp(-Math.max(0, clock.value - 4.4) * 1.3) * Math.sin((clock.value - 4.4) * 6) * 0.5
    rest.setFromEuler(new T.Euler(-0.08, 0.12, 0.3 + settleSwing + 0.035 * Math.sin(time * 1.3)))
    // Lifted toward the viewer, the tag faces them however the bouquet is turned.
    const e = near * near * (3 - 2 * near)
    group.getWorldQuaternion(spin).invert()
    const portrait = stage.width < stage.height * 0.75
    const large = Math.min(3.3, (stage.width * 0.72) / tagWidth / 1.25, (stage.height * 0.52) / tagHeight / 1.25) / stage.zoom
    const facing = v(0, (tagHeight / 2 - 0.13) * large + (portrait ? 0.35 : 0), 5).applyQuaternion(spin)
    tag.position.copy(home).lerp(facing, e)
    tag.quaternion.copy(rest).slerp(out.copy(spin), e)
    tag.scale.setScalar((0.2 + 0.8 * drop) * (1 + (large - 1) * e))
    tag.updateMatrixWorld(true)
    return () => {}
  }

  const n = 110
  const sparkAt = new Float32Array(n * 3),
    sparkFate = new Float32Array(n * 4)
  for (let i = 0; i < n; i++) {
    const dust = i >= 46
    const a = chance(i) * tau,
      r = Math.sqrt(chance(i + 300))
    sparkAt.set(dust ? [(chance(i + 7) - 0.5) * 7.4, 2.5 + 1.9 * chance(i + 90), -1.6 - chance(i)] : [Math.cos(a) * r * 2.9, -2.2 + 5.6 * chance(i + 40), 0.7 + 0.6 * chance(i + 9)], i * 3)
    sparkFate.set([chance(i + 60), dust ? 1 : 0, chance(i + 200), 0], i * 4)
  }
  const sparks = new T.BufferGeometry()
  sparks.setAttribute('position', new T.BufferAttribute(sparkAt, 3))
  sparks.setAttribute('fate', new T.BufferAttribute(sparkFate, 4))
  const stars = new T.Points(
    sparks,
    new T.ShaderMaterial({ vertexShader: sparkVertex, fragmentShader: sparkFragment, transparent: true, depthWrite: false, uniforms: { ...shared, unit: stage.uniforms.unit, pale: { value: p.pale } } }),
  )
  stars.renderOrder = 4
  stars.frustumCulled = false
  group.add(stars)
  group.position.y = 0.14

  let words = text
  const dress = () => stage.dress(1, ribbon(words, 'bloomwithgrace'), new T.Color(p.strong.x, p.strong.y, p.strong.z).getHex(T.LinearSRGBColorSpace))
  dress()
  return {
    group,
    tick(seconds) {
      clock.value += seconds
      near = sat(near + (reading ? 1 : -1) * Math.max(seconds, 1 / 240) * 2.6)
    },
    replay() {
      clock.value = 0
      reading = false
      near = 0
    },
    settle() {
      clock.value = Math.max(clock.value, finale)
    },
    write(next) {
      words = next
      paintTag(face, next, p)
      map.needsUpdate = true
      dress()
    },
    finished: () => clock.value >= finale,
    time: () => clock.value,
    read(on, instantly) {
      reading = on
      if (on) clock.value = Math.max(clock.value, finale)
      if (instantly) near = Number(on)
    },
    reading: () => reading,
    sway: () => 0.75 * (1 - near),
    // Is this point of the view, from -1 to 1, on the tag?
    hit(x, y) {
      if (!tag.visible) return false
      const corners = [
        [-1, 0.13],
        [1, 0.13],
        [1, 0.13 - tagHeight],
        [-1, 0.13 - tagHeight],
      ].map(([side, top]) => tag.localToWorld(v((side * tagWidth) / 2, top, 0)).project(stage.camera))
      const slack = 0.03
      const xs = corners.map((q) => q.x),
        ys = corners.map((q) => q.y)
      return x > Math.min(...xs) - slack && x < Math.max(...xs) + slack && y > Math.min(...ys) - slack && y < Math.max(...ys) + slack
    },
  }
}
// A wrapped bouquet for the letter, as surfaces that type can be set along.
export function posy(choice: string, paper?: Paper, chosen?: Mix, dyes?: Dyes) {
  const hue = hueOf(choice, chosen, dyes)
  const p = palette(hue)
  const heads = arrange(choice, chosen, dyes)
  const green: Patch[] = heads.map((h, i) => {
    const color = mix(rgb(h.bloom.stem), p.strong, 0.1).multiplyScalar(0.8 + 0.25 * chance(i))
    return tube(h.stem, 0.04, () => color)
  })
  return { hue, heads, green: [...green, ...papers(p, paper), ...knot(p)] }
}
export const wrappedChoices = [...blooms.map((b) => b.id), mixed]
