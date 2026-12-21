import * as T from 'three'
import { effects } from './design'
import { Cloud, rgb, tau } from './particles'
import type { Stage } from './light'

// Each particle has its own orbit/velocity. All passes use scene time so
// pausing, the speed slider and tiled exports produce consistent trails.
export function magic(parent: T.Object3D, stage: Stage, prompt: string, shape?: number[]) {
  const fx = effects(prompt, shape)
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
  if (hot || cool || fx & 16 || fx & 32)
    for (let i = 0; i < (hot ? 5300 : 1150); i++) {
      const a = rng() * tau,
        r = (hot ? 1.55 : 1) + rng() * 1.85
      const type = fx & 32 && i % 18 === 0 ? 4 : hot ? 2 : cool ? 3 : 5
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
      const r = 1.4 + rng() * 2.46
      emit(
        6,
        r * 1.85 + (j % 3) * 2.094 + (rng() - 0.5) * rng(),
        r,
        (rng() - 0.5) * 0.56,
        0.16,
        rng(),
        j % 233 === 0 ? 10 : 1 + rng() * 2,
        [0xff5599, 0x794aff, 0x82e0ff][j % 3],
      )
    }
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
 if(kind<.5||kind>5.5){
 float a=p.x+t,r=p.y,h=p.z;
 p=vec3(cos(a)*r,sin(a)*r*.34,sin(a)*r*.94);
 if(kind<.5){p.xy=mat2(cos(h),sin(h),-sin(h),cos(h))*p.xy;alpha=mix(.13+.21*s,1.,star);}
 else{p.y+=h;p.xy=mat2(.87,-.5,.5,.87)*p.xy;alpha=.25+.6*s;}
 p.y+=.55;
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
