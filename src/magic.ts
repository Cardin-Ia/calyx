import * as T from 'three'
import { effects } from './design'
import { Cloud, rgb, tau } from './particles'
import type { Stage } from './light'

// Each particle has its own orbit/velocity. All passes use scene time so
// pausing, the speed slider and tiled exports produce consistent trails.
export type MagicOptions = {
  // Pond ripples: horizontal radius in local units.
  radius?: number
  compactGalaxy?: boolean
  // Lantern or candle flame position in local units.
  flame?: [number, number, number]
  // Particles to pulse along luminous veins, taken from the flower itself.
  veins?: Float32Array
}
export function magic(parent: T.Object3D, stage: Stage, prompt: string, shape?: number[]) {
  const fx = effects(prompt, shape)
  // Ripples belong to water parts, not to rippled petals.
  return enchant(parent, stage, fx & ~128, {
    compactGalaxy: /miniature|inside|tiny galaxy|containing|in (?:its|the) (?:center|centre|heart)/i.test(
      prompt,
    ),
  })
}
export function enchant(parent: T.Object3D, stage: Stage, fx: number, options: MagicOptions = {}) {
  if (!fx) return
  const rng = new Cloud(1, 83, 1).rand
  const pos: number[] = [],
    meta: number[] = [],
    pigment: number[] = []
  const hot = !!(fx & 4),
    cool = !!(fx & 8)
  const gold = hot ? 0xffad26 : cool ? 0x92eeff : 0xffd98a
  function emit(
    type: number,
    x: number,
    y: number,
    z: number,
    speed: number,
    life: number,
    size: number,
    color: number,
  ) {
    pos.push(x, y, z)
    meta.push(type, speed, life, size)
    pigment.push(...rgb(color).toArray())
  }
  if (fx & 1)
    for (let j = 0; j < 3; j++) {
      const tilt = [0.34, -0.53, 1.1][j]
      for (let i = 0; i < 3700; i++) {
        const a = tau * rng()
        emit(
          0,
          a,
          3.08 + j * 0.22 + 0.037 * rng() ** 4,
          tilt,
          (j % 2 ? -0.38 : 0.46) + 0.03 * j,
          rng(),
          i < 5 ? 14 + rng() * 14 : 1.2 + rng(),
          i < 5 ? 0xfff1bd : gold,
        )
      }
    }
  if (fx & 2)
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 480; i++) {
        const t = i / 480
        emit(
          1,
          j * 0.157,
          3.78 - j * 0.85 + (rng() - 0.5) * 0.13 * t,
          j % 2 === 0 ? 2.6 : -1.8,
          0.16 + (j % 3) * 0.05,
          t,
          i === 0 ? 34 : 2.8 - t * 2,
          i < 85 ? 0xfffab8 : gold,
        )
      }
  const falling = !!(fx & 256)
  if (hot || cool || fx & 16 || fx & 32)
    for (let i = 0; i < (hot ? 5300 : fx & 16 && !cool && !(fx & 32) ? 420 : 1150); i++) {
      const a = rng() * tau,
        r = (hot ? 1.55 : 1) + rng() * 1.85
      const type = fx & 32 && i % 18 === 0 ? 4 : hot ? (falling ? 8 : 2) : cool ? 3 : 5
      emit(
        type,
        r * Math.cos(a),
        0.65 + r * Math.sin(a) * 0.83,
        rng() * 3.6 - 1.8,
        0.13 + rng() * 0.34,
        rng(),
        type === 4 ? 18 + rng() * 14 : rng() < 0.025 ? 9 : 1 + rng() * 3,
        type === 4 ? 0xff6699 : hot && i % 3 ? 0xff4904 : cool ? 0xb3f7ff : gold,
      )
    }
  if (fx & 64)
    for (let j = 0; j < 12500; j++) {
      const r = options.compactGalaxy ? 0.025 + 1.04 * rng() ** 0.82 : 1.4 + rng() * 2.46
      emit(
        6,
        r * (options.compactGalaxy ? 6.9 : 1.85) + (j % 3) * 2.094 + (rng() - 0.5) * rng(),
        r,
        (rng() - 0.5) * (options.compactGalaxy ? 0.22 : 0.56),
        options.compactGalaxy ? 0.36 : 0.16,
        rng(),
        j % 233 === 0 ? 10 : 1 + rng() * 2,
        [0xff5599, 0x794aff, 0x82e0ff][j % 3],
      )
    }
  if (fx & 128) {
    // Expanding rings on a pond surface, each with its own phase and speed.
    const w = options.radius ?? 2.3
    for (let ring = 0; ring < 9; ring++) {
      const cx = (rng() - 0.5) * w * 1.1,
        cz = (rng() - 0.5) * w * 0.55
      for (let i = 0; i < 520; i++)
        emit(
          7,
          (i / 520) * tau,
          ring / 9 + rng() * 0.02,
          Math.round((cx + 5) * 100) * 1000 + Math.round((cz + 5) * 100),
          0.07 + 0.03 * (ring % 3),
          rng(),
          1 + rng() * 0.8,
          0xbdf4ff,
        )
    }
  }
  if (fx & 512 && options.veins)
    for (let i = 0; i + 2 < options.veins.length; i += 3)
      emit(
        9,
        options.veins[i],
        options.veins[i + 1],
        options.veins[i + 2],
        1,
        rng(),
        1.4 + rng() * 1.4,
        0xffc24a,
      )
  if (fx & 1024 && options.flame) {
    const [x, y, z] = options.flame
    for (let i = 0; i < 260; i++)
      emit(
        10,
        x + (rng() - 0.5) * 0.12,
        y + rng() * 0.2,
        z + (rng() - 0.5) * 0.12,
        1,
        rng(),
        i < 6 ? 16 + rng() * 10 : 1.5 + rng() * 2.5,
        i < 6 ? 0xfff1c4 : 0xffa44a,
      )
  }
  if (!pos.length) return
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('motion', new T.Float32BufferAttribute(meta, 4))
  geometry.setAttribute('pigment', new T.Float32BufferAttribute(pigment, 3))
  const material = new T.ShaderMaterial({
    uniforms: stage.uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute vec4 motion;
 attribute vec3 pigment;
 varying vec3 col;
 varying float star,heart;
 uniform float time,pixels;
 void main(){
 vec3 p=position;
 float kind=motion.x,t=time*motion.y,s=motion.z;
 float alpha=1.;
 star=step(8.,motion.w);
 heart=0.;
 if(kind>6.5&&kind<7.5){
 float q=floor(p.z/1000.+.0001);
 float cx=q/100.-5.,cz=(p.z-q*1000.)/100.-5.;
 float f=fract(p.y+t);
 float r=.05+f*1.1;
 p=vec3(cx+cos(p.x)*r,.03+.012*sin(p.x*9.+time),cz+sin(p.x)*r*.56);
 alpha=sin(3.14159*f)*(1.-f)*.75;
 }else if(kind>7.5&&kind<8.5){
 float f=fract(t+s);
 p.x+=.32*sin(5.*f+p.z*3.+time*.7)*f;
 p.y+=(.5-f)*4.2;
 alpha=sin(3.14159*f)*(.6+.4*sin(time*4.+s*29.));
 }else if(kind>8.5&&kind<9.5){
 alpha=.06+.94*pow(.5+.5*sin(p.y*2.2-time*1.7+s*.8),7.);
 }else if(kind>9.5){
 p+=.018*vec3(sin(time*13.+s*40.),abs(sin(time*7.+s*21.)),cos(time*11.+s*33.));
 alpha=.55+.45*sin(time*9.+s*30.)*sin(time*5.3+s*11.);
 }else if(kind<.5||(kind>5.5&&kind<6.5)){
 float a=p.x+t,r=p.y,h=p.z;
 p=vec3(cos(a)*r,sin(a)*r*.34,sin(a)*r*.94);
 if(kind<.5){p.xy=mat2(cos(h),sin(h),-sin(h),cos(h))*p.xy;alpha=mix(.13+.21*s,1.,star);}
 else if(r<1.2){p=vec3(cos(a)*r,1.2+sin(a)*r*.54+h,1.86+sin(a)*r*.74);alpha=.22+.45*s;}
 else{p.y+=h;p.xy=mat2(.87,-.5,.5,.87)*p.xy;alpha=.25+.6*s;}
 if(kind<.5||r>=1.2)p.y+=.55;
 }else if(kind<1.5){
 p.x=fract(t+p.x)*13.-6.5-s*1.83;p.y+=p.x*.31;
 alpha=smoothstep(0.,1.4,5.6-abs(p.x))*(1.-s)*(1.-s);
 }else{
 float f=fract(t+s);
 p.x+=.24*sin(6.*f+p.z*4.+time)*f;
 p.y+=(kind==3.?-1.:1.)*(f-.4)*(kind==2.?2.1:4.);
 alpha=sin(3.14159*f)*(.66+.3*sin(time*3.+s*39.));
 if(kind==4.)heart=1.;
 }
 vec4 eye=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*eye;
 gl_PointSize=max(1.,motion.w*pixels*.41*20./(-eye.z)*length(modelMatrix[0].xyz));
 col=pigment*alpha;
 }`,
    fragmentShader: `varying vec3 col;varying float star,heart;
 void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float d=length(p),v=1.-smoothstep(.1,1.,d);
 if(heart>.5){p.y-=.13-.56*sqrt(abs(p.x));v=1.-smoothstep(.59,.72,length(p));}
 else if(star>.5){v=exp(-6.*d)+pow(max(0.,1.-min(abs(p.x),abs(p.y))),18.)*(1.-min(1.,d))*1.5;}
 gl_FragColor=vec4(col,v);
 }`,
  })
  const points = new T.Points(geometry, material)
  points.frustumCulled = false
  points.renderOrder = 3
  parent.add(points)
}
