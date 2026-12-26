import * as T from 'three'

// Light scattered evenly over a finished surface. Every value the surface
// carries is carried by its points too, so both can share one animation.
export function sprinkle(from: T.BufferGeometry, count: number, dust = 0.1) {
  const at = from.getAttribute('position').array as Float32Array
  const index = from.getIndex()!.array
  const tris = index.length / 3
  const sum = new Float32Array(tris)
  let total = 0
  for (let i = 0; i < tris; i++) {
    const [a, b, c] = [index[i * 3] * 3, index[i * 3 + 1] * 3, index[i * 3 + 2] * 3]
    const x1 = at[b] - at[a], y1 = at[b + 1] - at[a + 1], z1 = at[b + 2] - at[a + 2]
    const x2 = at[c] - at[a], y2 = at[c + 1] - at[a + 1], z2 = at[c + 2] - at[a + 2]
    total += Math.hypot(y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2)
    sum[i] = total
  }
  let seed = 179
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const lists = Object.entries(from.attributes)
    .filter(([, a]) => !(a instanceof T.InstancedBufferAttribute))
    .map(([name, a]) => ({ name, size: a.itemSize, from: a.array as Float32Array, to: new Float32Array(count * a.itemSize) }))
  const hem = from.getAttribute('hem')?.array as Float32Array | undefined
  // Size, brightness and an even random number for the density slider.
  const mote = new Float32Array(count * 3)
  let t = 0
  for (let i = 0; i < count; i++) {
    const want = ((i + rand()) / count) * total
    while (t < tris - 1 && sum[t] < want) t++
    let u = rand(),
      v = rand()
    if (u + v > 1) {
      u = 1 - u
      v = 1 - v
    }
    const w = 1 - u - v
    const [a, b, c] = [index[t * 3], index[t * 3 + 1], index[t * 3 + 2]]
    for (const l of lists) {
      const n = l.size
      for (let j = 0; j < n; j++) l.to[i * n + j] = l.from[a * n + j] * w + l.from[b * n + j] * u + l.from[c * n + j] * v
    }
    const kind = rand()
    // Petals come apart toward their edges, where most of the glitter is.
    const rim = hem ? Math.max(0, (hem[a] * w + hem[b] * u + hem[c] * v - 0.72) / 0.28) : 0
    // A few points float off the edges, and fewer still glitter.
    const loose = kind < 0.05 + 0.2 * rim * rim ? dust * (1 + 0.5 * rim) * rand() ** 1.8 : 0
    if (loose) {
      const push = [(rand() - 0.5) * 2 * loose, (rand() - 0.5) * 2 * loose, (rand() - 0.5) * 2 * loose]
      for (const l of lists) if (l.name === 'position' || l.name === 'bud') for (let j = 0; j < 3; j++) l.to[i * 3 + j] += push[j]
    }
    mote[i * 3] = kind > 0.998 - 0.0035 * rim ? -1.15 : loose ? 0.3 + 0.5 * rand() : 0.66 + 0.7 * rand()
    mote[i * 3 + 1] = 0.72 + 0.5 * rand()
    mote[i * 3 + 2] = rand()
  }
  const g = new T.BufferGeometry()
  for (const l of lists) g.setAttribute(l.name, new T.BufferAttribute(l.to, l.size))
  g.setAttribute('mote', new T.BufferAttribute(mote, 3))
  return g
}
export const small = () => innerWidth <= 760 || innerHeight <= 550
// How much finer a surface can be made within a budget of triangles.
export const finer = (patches: { grid: [number, number] }[], budget: number, copies = 1) => {
  const now = patches.reduce((n, p) => n + p.grid[0] * p.grid[1] * 2, 0) * copies
  return Math.max(1, Math.min(4, Math.sqrt((budget * (small() ? 0.45 : 1)) / now)))
}
// Points as they glow in the garden.
export const glowing = `
void glowPoint(vec3 mote,float pixels,float grainSize,float time,float z,out float spark,out float size){
  spark=step(mote.x,0.);
  float shine=pow(max(0.,sin(time*2.+mote.z*135.)),6.);
  // Soft and never tiny: hard specks a pixel wide flicker whenever they move.
  size=max(3.4,1.5*grainSize*pixels*abs(mote.x)*20./z)*(1.+spark*(1.6+shine*4.));
  spark*=.32+shine;
}
`
// Petals and leaves are drawn as the garden draws them: small crisp grains, dark
// hollows, and pale edges that dissolve into the night.
export const petalGLSL = `
void petalPoint(vec3 mote,float pixels,float grainSize,float time,float z,out float spark,out float size){
  spark=step(mote.x,0.);
  float shine=pow(max(0.,sin(time*2.+mote.z*135.)),6.);
  size=max(2.,1.12*grainSize*pixels*abs(mote.x)*20./z)*(1.+spark*(2.2+shine*5.));
  spark*=.32+shine;
}
vec3 petalTone(vec3 c,float hem,float along,float seed){
  float r=smoothstep(.76,1.02,hem+.1*(fract(seed*57.3)-.5));
  c*=mix(.7,1.,smoothstep(0.,.45,along));
  return mix(c,mix(c,vec3(1.),.55)*1.06,r*(.22+.66*fract(seed*91.7)));
}
`
export const petalDot = `
float petalDot(float spark){
  vec2 q=abs(gl_PointCoord*2.-1.);float r=length(q);
  if(r>1.)discard;
  float a=spark>.01?exp(-r*5.)+pow(1.-min(q.x,q.y),19.)*(1.-r):1.-smoothstep(.66,1.,r);
  if(a<.065)discard;
  return a;
}
`
export const glowDot = `
float glowDot(float spark){
  vec2 q=abs(gl_PointCoord*2.-1.);float r=length(q);
  if(r>1.)discard;
  float a=spark>.01?exp(-r*5.)+pow(1.-min(q.x,q.y),19.)*(1.-r):exp(-r*r*2.4)*(1.-smoothstep(.75,1.,r));
  if(a<.01)discard;
  return a;
}
`
