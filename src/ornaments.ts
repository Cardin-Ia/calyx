import * as T from 'three'
import { rgb, v, tau, type V } from './particles'
import { fonts, type Layer } from './arrangement'

const { sin, cos, pow, abs, PI } = Math
const tint = (hex: string) => rgb(parseInt(hex.slice(1), 16))
const gilt = rgb(0xffce7e)

type Finish = 'glaze' | 'metal' | 'satin' | 'velvet' | 'paper' | 'film' | 'glass' | 'pearl'
// Calyx's bloom pass works in display space. Use view-space normals for two
// softbox reflections and a cool edge light that travel as the object turns.
function finish(c: V, kind: Finish) {
  const transparent = kind === 'film' || kind === 'glass'
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent,
    depthWrite: !transparent,
    uniforms: { dye: { value: c } },
    defines: { [kind.toUpperCase()]: 1 },
    vertexShader: `
 varying vec3 n,p;
 varying vec2 st;
 void main(){
  n=normalMatrix*normal;
  st=uv;
  p=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
    fragmentShader: `
 varying vec3 n,p;
 varying vec2 st;
 uniform vec3 dye;
 float sq(float t){return t*t;}
 void main(){
  vec3 N=normalize(n);
  if(N.z<0.)N=-N;
  float dust=fract(52.982*fract(dot(floor(p.xy*467.+p.z*177.),vec2(.06711,.005837))));
  float edge=pow(1.-abs(N.z),2.);
  float key=max(0.,dot(N,normalize(vec3(-.75,.82,.63))));
  float strip=exp(-sq((N.x+.42)*8.)-sq((N.y-.18)*2.2));
  float rim=exp(-sq((N.x-.79)*21.)-sq(N.y*1.6));
  float shine=pow(max(0.,dot(N,normalize(vec3(-.38,.35,1.)))),54.);
  float tone=.29+.55*key+.17*N.y+.065*dust;
  vec3 color=dye*tone;
  float alpha=1.;
  vec3 cool=vec3(.78,.94,1.);
  #if defined(PAPER)
   color=dye*(tone+.1+.11*dust+.04*sin(dot(p.xy,vec2(210.,184.))));
   color+=.05*edge;
  #elif defined(FILM) || defined(GLASS)
   float reflection=strip*.48+rim+.7*shine+.6*edge;
   color=dye*(.54+.38*key)+reflection;
   #ifdef FILM
    alpha=.056+.45*reflection+.05*dust;
   #else
    alpha=.21+.48*reflection;
   #endif
  #elif defined(METAL)
   float shineBand=.5+.5*sin(12.*N.y-5.*N.x);
   color=dye*(.32+.5*key+.51*shineBand+.17*dust)+vec3(.6*strip+.51*edge+shine+.5*rim);
  #elif defined(SATIN) || defined(VELVET)
   float stripe=exp(-sq((N.x+.28)*4.4));
   float hem=abs(st.y-.5)*2.;
   float weave=.032*sin(st.y*485.)+.024*sin(st.x*1530.);
   color=dye*(tone+weave+.12+.26*stripe);
   #ifdef SATIN
    color+=mix(dye,vec3(1.),.49)*(.32*stripe+.23*shine+.35*edge+.16*rim);
   #else
    color=color*.82+dye*(.24*dust+.65*edge);
   #endif
   color=mix(color,vec3(1.,.78,.51)*(.55+tone*.6),smoothstep(.977,.997,hem)*.72);
   color+=.17*exp(-sq((hem-.928)*65.));
   color*=.64+.36*smoothstep(0.,.44,length(p.xy));
  #elif defined(PEARL)
   color=dye*(.44+.48*key+.34*edge)+.72*shine+cool*(.16*rim+.17*strip);
   color+=vec3(.11,.04,.09)*cos(N.y*7.);
  #else
   color+=cool*(.19*strip+.2*edge+.16*rim+.34*shine);
   color*=.82+.18*smoothstep(-1.45,-.64,p.y);
  #endif
  gl_FragColor=vec4(color,alpha);
 }`,
  })
}
type Surface = (u: number, t: number) => V
function surface(cols: number, rows: number, point: Surface, m: T.Material) {
  const g = new T.PlaneGeometry(1, 1, cols, rows)
  const pos = g.attributes.position,
    uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const p = point(uv.getX(i), uv.getY(i))
    pos.setXYZ(i, p.x, p.y, p.z)
  }
  g.computeVertexNormals()
  return new T.Mesh(g, m)
}
function thread(group: T.Group, material: T.Material, path: (u: number) => V, r: number, steps = 80) {
  const points = Array.from({ length: steps + 1 }, (_, i) => path(i / steps))
  group.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), steps, r, 8), material))
}
// Gold inlay is drawn as tapered strokes on the lathe surface. Each sprig
// follows the curvature and fluting, even at the shoulder of a vase.
function inlay(group: T.Group, profile: Surface, metal: T.Material, lace: boolean) {
  const positions: number[] = [],
    indices: number[] = []
  function stroke(fn: (t: number) => number[], width: number, steps = 32) {
    for (let j = 0; j <= steps; j++) {
      const f = j / steps,
        [u, t] = fn(f),
        a = profile(u, t)
      const [u1, t1] = fn(f + 0.001)
      const side = profile(u1, t1)
        .sub(a)
        .cross(v(a.x, 0, a.z))
        .normalize()
        .multiplyScalar(width * (0.035 + 0.965 * sin(PI * f)))
      a.x *= 1.008
      a.z *= 1.008
      const i = positions.length / 3
      positions.push(...a.clone().sub(side).toArray(), ...a.add(side).toArray())
      if (j) indices.push(i - 2, i - 1, i, i, i - 1, i + 1)
    }
  }
  for (let i = 0; i < 12; i++) {
    const u = i / 12
    const vine = (t: number) => [u + 0.019 * sin(t * 5.7), 0.137 + t * 0.554]
    if (lace) {
      for (const sign of [-1, 1])
        for (let k = 0; k < 3; k++)
          stroke((t) => [u + (sign * t) / 12, 0.59 + k * 0.09 + 0.139 * sin(t * PI)], 0.016)
    } else {
      stroke(vine, 0.009, 62)
      for (let j = 0; j < 9; j++) {
        const [x, y] = vine(0.06 + j * 0.086),
          s = j % 2 ? 1 : -1
        stroke((t) => [x + s * 0.021 * t, y + t * 0.071 + 0.016 * sin(t * PI)], 0.024)
      }
      const [x, y] = vine(1)
      for (let k = 0; k < 6; k++) {
        const a = (k * tau) / 6
        stroke((t) => [x + cos(a) * 0.017 * t, y + sin(a) * 0.032 * t], 0.017)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  group.add(new T.Mesh(g, metal))
}
function vessel(l: Layer) {
  const group = new T.Group(),
    holder = l.kind === 'holder',
    k = l.style
  const wrap = holder && k >= 2,
    film = holder && k === 4,
    kraft = holder && k === 3
  const trim = finish(holder && k === 1 ? rgb(0xdfedff) : gilt, 'metal')
  const dye = tint(l.color)
  const mat = finish(dye, wrap ? (film ? 'film' : 'paper') : holder ? 'glaze' : k === 1 ? 'glass' : 'glaze')
  const radii = holder
    ? [
        [0.17, 0.087, 0.13, 0.16, 0.21, 0.31, 0.53, 0.86, 1.25, 1.54],
        [0.27, 0.13, 0.17, 0.21, 0.26, 0.38, 0.67, 0.94, 1.15, 1.46],
      ][k]
    : [
        [0.69, 0.9, 1.055, 1.129, 1.12, 1.03, 0.86, 0.671, 0.569, 0.54, 0.62, 0.68],
        [0.87, 0.91, 0.96, 0.96, 0.93, 0.87, 0.8, 0.74, 0.77, 0.9, 1.04],
        [0.56, 0.475, 0.615, 0.931, 1.094, 1.1, 0.99, 0.78, 0.52, 0.455, 0.49, 0.73],
      ][k]
  const lathe = new T.CatmullRomCurve3((radii ?? [0, 1]).map((r, i) => v(r, i, 0)))
  const profile: Surface = (u, t) => {
    const a = tau * u
    if (wrap) {
      const fold = 16 * a + t * 1.9
      const pleat =
        k === 2
          ? 0.066 * cos(32 * a)
          : 0.031 * sin(fold) + 0.016 * sin(23 * a - t * 5) + 0.023 * abs(sin(7 * a + 3 * t))
      const overlap = 1.16 * a + 0.66 * t + 1.14
      const r = (0.26 + 1.49 * t ** 1.68 + 0.044 * cos(t * tau) + 0.125 * u) * (1 + pleat)
      const lip =
        k === 2 ? 0.15 * cos(a * 8) : 0.39 * cos(overlap * 3 - 0.6) + 0.24 * sin(a * 2) - 0.28 * sin(overlap)
      return v(r * cos(overlap), 3.42 * (t - 0.5) + t ** 3 * lip, r * sin(overlap))
    }
    const r = lathe.getPoint(t).x
    const ribs = holder ? 0.028 : k === 1 ? 0.043 : 0.006
    const rad = r * (1 + ribs * cos((holder ? 18 : 32) * a))
    return v(
      rad * cos(a),
      (t - 0.5) * (holder ? 3.3 : 2.98) + (holder ? 0.111 * cos(12 * a) * t ** 8 : 0),
      rad * sin(a),
    )
  }
  group.add(surface(256, 112, profile, mat))
  if (wrap) {
    const hem = finish(film ? rgb(0xeffaff) : kraft ? rgb(0xebba7c) : dye, 'paper')
    thread(group, hem, (u) => profile(u, 1), film ? 0.006 : 0.011, 240)
    thread(group, hem, (t) => profile(1, t), 0.009)
    // Natural jute strands bind the folded cone above the cut stems.
    const twine = finish(kraft ? rgb(0xd3aa71) : gilt, 'paper')
    for (let j = 0; j < 3; j++)
      thread(
        group,
        twine,
        (u) => {
          const a = tau * u,
            r = 0.595 + 0.007 * sin(a * 65) + j * 0.011
          return v(r * cos(a), -0.64 + j * 0.041 + 0.026 * sin(a * 3 + j), r * sin(a))
        },
        0.022,
        256,
      )
    return group
  }
  if (holder || k !== 1) inlay(group, profile, trim, holder)
  for (const t of holder
    ? [0, 0.053, 0.32, 0.349, 0.58, 0.93, 1]
    : [0, 0.045, 0.088, 0.799, 0.831, 0.962, 1]) {
    thread(group, trim, (u) => profile(u, t), t === 0 || t === 1 ? 0.031 : 0.011, 224)
  }
  if (!holder && k === 2)
    for (const s of [-1, 1]) {
      const path = new T.CubicBezierCurve3(
        v(s * 0.49, 1.23),
        v(s * 1.76, 1.84),
        v(s * 1.5, 0.37),
        v(s * 0.99, 0.32),
      )
      group.add(new T.Mesh(new T.TubeGeometry(path, 96, 0.073, 16), trim))
    }
  return group
}

function ribbon(l: Layer) {
  const group = new T.Group()
  const satin = finish(tint(l.color), l.style === 1 ? 'velvet' : 'satin')
  for (const s of [-1, 1]) {
    for (let j = 0; j < (l.style === 2 ? 2 : 1); j++) {
      group.add(
        surface(
          144,
          48,
          (u, t) => {
            const a = u * tau,
              b = sin(PI * u),
              w = t * 2 - 1
            const scale = 1 - 0.32 * j
            const gathering = 0.057 * sin(8 * w + a * 0.45) * (0.9 - 0.76 * b)
            const spread = w * (0.128 + 0.299 * b ** 1.5)
            return v(
              s * scale * (0.065 + 1.379 * b ** 1.52 - spread * 0.23 + gathering),
              scale * (b * (0.46 + 0.062 * s) + 0.18 * sin(a)) + 0.32 * j * b + spread,
              0.18 +
                0.39 * sin(a) * (1 - 0.2 * w) +
                spread * 0.54 * cos(a) +
                gathering +
                0.064 * cos(w * 4) +
                j * 0.255,
            )
          },
          satin,
        ),
      )
    }
    group.add(
      surface(
        144,
        52,
        (u, t) => {
          const w = 2 * t - 1,
            a = 8.42 * u + s * 0.27
          const span = (0.12 + 0.15 * sin(PI * u * 0.7)) * w
          const length = (l.style === 1 ? 2.37 : 1.66) + s * 0.12
          return v(
            s * (0.1 + 0.96 * u + 0.192 * sin(u * 5) + span * (0.76 + 0.24 * cos(a))),
            -length * u + 0.18 * (1 - abs(w)) * pow(u, 13) - 0.085 * w,
            0.145 + 0.166 * sin(a) + span * sin(a * 0.54) + 0.057 * cos(w * 5 + u * 4),
          )
        },
        satin,
      ),
    )
  }
  group.add(
    surface(
      88,
      52,
      (u, t) => {
        const a = tau * u,
          w = t * 2 - 1
        const r = 0.235 + 0.034 * cos(w * 4) - 0.012 * sin(a * 4 + w * 5)
        return v(cos(a) * r + 0.039 * w, 0.222 * w, 0.37 + sin(a) * r)
      },
      satin,
    ),
  )
  return group
}
function charm(l: Layer) {
  const group = new T.Group()
  const c = tint(l.color),
    metal = finish(gilt, 'metal')
  if (l.style === 2) {
    const nacre = finish(c.clone().lerp(rgb(0xfff5f4), 0.66), 'pearl')
    const curve = (u: number) => v((u - 0.5) * 4, 0.82 * (u * 2 - 1) ** 2, 0.25 * sin(PI * u))
    thread(group, metal, curve, 0.014)
    const arc = new T.CatmullRomCurve3(Array.from({ length: 50 }, (_, i) => curve(i / 49)))
    for (let i = 0; i <= 26; i++) {
      const radius = 0.061 + 0.029 * sin((PI * i) / 26)
      const pearl = new T.Mesh(new T.SphereGeometry(radius, 28, 18), nacre)
      pearl.position.copy(arc.getPointAt(i / 26))
      group.add(pearl)
    }
  } else {
    const star = l.style === 1
    const gem = finish(c, 'pearl')
    const shape = (a: number) => {
      if (star) {
        const j = Math.floor(a * 10),
          f = a * 10 - j
        const at = (i: number) =>
          v(sin((i * PI) / 5), cos((i * PI) / 5), 0).multiplyScalar(i % 2 ? 0.254 : 0.548)
        return at(j).lerp(at(j + 1), f)
      }
      const t = a * tau
      return v(0.48 * sin(t) ** 3, 0.029 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)))
    }
    group.add(
      surface(
        160,
        60,
        (u, t) => {
          const p = shape(u).multiplyScalar(sin(t * PI))
          p.z = 0.21 * cos(t * PI)
          return p
        },
        gem,
      ),
    )
    thread(group, metal, shape, 0.033, 160)
    for (let i = 0; i < 44; i++) {
      const bead = new T.Mesh(new T.SphereGeometry(0.021, 12, 9), metal)
      bead.position.copy(shape(i / 44))
      bead.position.z += 0.036
      group.add(bead)
    }
    for (let j = 0; j < 5; j++) {
      const ring = new T.Mesh(new T.TorusGeometry(0.075, 0.017, 12, 32), metal)
      ring.position.y = (star ? 0.58 : 0.191) + 0.13 * j
      ring.rotation.y = j % 2 ? 1.1 : 0.08
      group.add(ring)
    }
  }
  return group
}

// Cards are painted at twice the layout resolution so text and trim stay
// sharp at 4K and 8K exports. Layout coordinates remain 1200 × 780.
export const cardScale = 2
function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c: number) => Math.round(Math.max(0, Math.min(255, amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)))
  return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'
}
function paper(ctx: CanvasRenderingContext2D, l: Layer) {
  // Soft cotton paper: a warm radial falloff, long fibres and fine tooth.
  const fill = ctx.createRadialGradient(470, 300, 80, 600, 390, 820)
  fill.addColorStop(0, shade(l.color, 0.16))
  fill.addColorStop(0.55, l.color)
  fill.addColorStop(1, shade(l.color, -0.13))
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, 1200, 780)
  let seed = 977
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  ctx.save()
  ctx.lineCap = 'round'
  for (let i = 0; i < 1500; i++) {
    const x = rand() * 1200,
      y = rand() * 780,
      a = rand() * tau,
      len = 3 + rand() * 15
    ctx.strokeStyle = rand() < 0.5 ? 'rgba(255,255,255,.11)' : 'rgba(90,60,40,.07)'
    ctx.lineWidth = 0.35 + rand() * 0.5
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + cos(a) * len * 0.5 + rand() * 3, y + sin(a) * len * 0.5, x + cos(a) * len, y + sin(a) * len)
    ctx.stroke()
  }
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(60,40,30,.05)'
    ctx.fillRect(rand() * 1200, rand() * 780, 0.8, 0.8)
  }
  // Deckled edge shadow and a faint pressed bevel.
  const edge = ctx.createLinearGradient(0, 0, 0, 780)
  edge.addColorStop(0, 'rgba(255,255,255,.35)')
  edge.addColorStop(0.02, 'rgba(255,255,255,0)')
  edge.addColorStop(0.98, 'rgba(0,0,0,0)')
  edge.addColorStop(1, 'rgba(0,0,0,.2)')
  ctx.fillStyle = edge
  ctx.fillRect(0, 0, 1200, 780)
  ctx.restore()
}
function gilded(ctx: CanvasRenderingContext2D, accent: string) {
  const g = ctx.createLinearGradient(0, 0, 1200, 780)
  for (const [t, a] of [
    [0, -0.25],
    [0.22, 0.38],
    [0.4, -0.08],
    [0.62, 0.45],
    [0.8, -0.18],
    [1, 0.25],
  ] as const)
    g.addColorStop(t, shade(accent, a))
  return g
}
export function paintCard(canvas: HTMLCanvasElement, l: Layer) {
  canvas.width = 1200 * cardScale
  canvas.height = 780 * cardScale
  const ctx = canvas.getContext('2d')!
  ctx.scale(cardScale, cardScale)
  ctx.imageSmoothingQuality = 'high'
  paper(ctx, l)
  const trim = gilded(ctx, l.accent!)
  ctx.strokeStyle = ctx.fillStyle = trim
  ctx.lineWidth = 4
  if (l.style !== 4) {
    ctx.save()
    ctx.shadowColor = 'rgba(40,20,10,.28)'
    ctx.shadowBlur = 3
    ctx.shadowOffsetY = 1.2
    ctx.strokeRect(34, 34, 1132, 712)
    ctx.lineWidth = 1.7
    ctx.strokeRect(48, 48, 1104, 684)
    if (l.style === 3)
      for (let i = 0; i < 60; i++) {
        const x = 70 + ((i * 397) % 1060),
          y = 66 + ((i * 211) % 650),
          r = i % 7 === 0 ? 2.6 : 1.1
        ctx.beginPath()
        ctx.arc(x, y, r, 0, tau)
        ctx.fill()
      }
    for (let j = 0; j < 4; j++) {
      ctx.save()
      ctx.translate(j % 2 ? 1150 : 50, j > 1 ? 730 : 50)
      ctx.scale(j % 2 ? -1 : 1, j > 1 ? -1 : 1)
      if (l.style === 0) {
        for (let k = 0; k < 2; k++) {
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.quadraticCurveTo(70, 65, 212, 5)
          ctx.stroke()
          for (let i = 0; i < 7; i++) {
            ctx.beginPath()
            ctx.ellipse(
              36 + i * 23,
              25 + 10 * sin(i * 0.7) + (i % 2 ? 11 : -8),
              17,
              5,
              (i % 2 ? 0.5 : -0.76) - 0.12 * i,
              0,
              tau,
            )
            ctx.fill()
            // A fine midrib keeps each leaf crisp when viewed up close.
            ctx.save()
            ctx.strokeStyle = 'rgba(255,255,255,.35)'
            ctx.lineWidth = 0.6
            ctx.beginPath()
            ctx.moveTo(36 + i * 23 - 12, 25 + 10 * sin(i * 0.7) + (i % 2 ? 11 : -8))
            ctx.lineTo(36 + i * 23 + 12, 25 + 10 * sin(i * 0.7) + (i % 2 ? 11 : -8))
            ctx.stroke()
            ctx.restore()
          }
          ctx.transform(0, 1, 1, 0, 0, 0)
        }
      } else if (l.style === 1) {
        for (const r of [54, 62, 84]) {
          ctx.beginPath()
          ctx.arc(0, 0, r, 0, PI / 2)
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.arc(30, 30, 7, 0, tau)
        ctx.fill()
      } else {
        ctx.font = '66px serif'
        ctx.fillText(l.style === 2 ? '♥' : '✧', 20, 74)
        ctx.font = '30px serif'
        ctx.fillText(l.style === 2 ? '♥' : '✦', 105, 50)
      }
      ctx.restore()
    }
    ctx.restore()
  }
  const font = fonts[l.font!]
  // The text block uses most of the card so large sizes stay large.
  const maxWidth = l.style === 4 ? 1110 : 1040,
    maxHeight = l.style === 4 ? 720 : 640
  let size = l.fontSize!,
    lines: string[] = []
  do {
    ctx.font = size + 'px "' + font + '"'
    lines = []
    for (const paragraph of (l.text ?? '').replace(/\n{3,}/g, '\n\n').split('\n')) {
      let line = ''
      for (const token of paragraph.split(/(\s+)/)) {
        if (line && ctx.measureText(line + token).width > maxWidth) {
          lines.push(line)
          line = ''
        }
        for (const ch of token) {
          if (ctx.measureText(line + ch).width > maxWidth) {
            lines.push(line)
            line = ''
          }
          if (line || ch.trim()) line += ch
        }
      }
      lines.push(line)
    }
    if (lines.length * size * 1.2 < maxHeight || size <= 10) break
    size -= 2
  } while (size > 0)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lead = size * 1.2
  lines.forEach((line, i) => {
    const y = 392 + (i - (lines.length - 1) / 2) * lead
    // A soft letterpress impression under the ink.
    ctx.fillStyle = 'rgba(255,255,255,.45)'
    ctx.fillText(line, 600, y + Math.max(0.6, size / 90))
    ctx.fillStyle = l.ink!
    ctx.fillText(line, 600, y)
  })
  return size
}
export function ornament(l: Layer) {
  if (l.kind === 'vase' || l.kind === 'holder') return vessel(l)
  if (l.kind === 'ribbon') return ribbon(l)
  if (l.kind === 'charm') return charm(l)
  return card(l)
}
function card(l: Layer) {
  const canvas = document.createElement('canvas')
  paintCard(canvas, l)
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 16
  map.colorSpace = T.NoColorSpace
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  // A lit paper surface: the key light and a broad sheen move with the card,
  // while the display level stays below the bloom threshold for legibility.
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { map: { value: map } },
    vertexShader: `varying vec2 st;varying vec3 n;
 void main(){st=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D map;varying vec2 st;varying vec3 n;
 void main(){
  vec3 N=normalize(n);
  bool back=!gl_FrontFacing;
  vec3 c=texture2D(map,back?vec2(1.-st.x,st.y):st).rgb;
  if(back)c=mix(c,vec3(dot(c,vec3(.33))),.6)*.8;
  float key=max(0.,dot(N*(back?-1.:1.),normalize(vec3(-.45,.5,1.))));
  float sheen=exp(-pow((st.x-.28-st.y*.35)*3.2,2.))*.05;
  float vignette=1.-.16*pow(length(st-.5)*1.25,2.);
  gl_FragColor=vec4(c*(.56+.16*key)*vignette+sheen,1.);
 }`,
  })
  const group = new T.Group()
  const face = new T.Mesh(new T.PlaneGeometry(2.85, 1.8525), material)
  face.userData.skin = false
  group.add(face)
  // A gilded deckle: a fine metal edge whose particles glint like the flowers.
  const w = 1.425,
    h = 0.92625
  const corners = [v(-w, -h), v(w, -h), v(w, h), v(-w, h), v(-w, -h)]
  thread(
    group,
    finish(tint(l.accent ?? '#c9a46a'), 'metal'),
    (u) => {
      const f = u * 4,
        i = Math.min(3, Math.floor(f))
      return corners[i].clone().lerp(corners[i + 1], f - i).setZ(0.004)
    },
    0.011,
    320,
  )
  return group
}
