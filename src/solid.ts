import * as T from 'three'
import { dyeGLSL } from './dye'
import type { Stage } from './light'
import { inkGLSL, typeFragment, typeset } from './lettering'

// The solid look: porcelain-smooth surfaces under one soft key light, with real
// shadows, light that shines through thin petals, and fine veins up close.
export const daylight = /* glsl */ `
uniform sampler2D sunMap;uniform mat4 sunView;uniform float sunOn;
float grainAt(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
// How much of the key light arrives, from 0 to 1.
float sunlight(vec3 eye,vec3 N){
  if(sunOn<.5)return 1.;
  vec3 q=(sunView*vec4(eye+N*.035,1.)).xyz*.5+.5;
  if(q.x<.01||q.x>.99||q.y<.01||q.y>.99)return 1.;
  float a=grainAt(gl_FragCoord.xy)*6.2832,lit=0.;
  for(int i=0;i<14;i++){
    float r=.0052*sqrt((float(i)+.5)/14.);
    vec2 o=r*vec2(cos(a),sin(a));a+=2.39996;
    lit+=step(q.z-.0011,texture2D(sunMap,q.xy+o).r);
  }
  return lit/14.;
}
// silk: 0 for wax and paper, 1 for petals, which glow when lit from behind.
vec3 daylit(vec3 tint,vec3 n,vec3 eye,vec2 st,float silk){
  vec3 V=normalize(-eye);
  vec3 N=normalize(n);if(dot(N,V)<0.)N=-N;
  if(silk>.01){
    // Veins run from base to tip and fade out before they could shimmer.
    float phase=st.y*118.+1.6*sin(st.x*5.+st.y*9.)+.8*sin(st.x*13.);
    float seen=silk*(1.-smoothstep(.35,1.3,fwidth(phase)));
    vec3 across=dFdx(eye)*dFdx(st.y)+dFdy(eye)*dFdy(st.y);
    float l=length(across);
    if(l>1e-9)N=normalize(N+.13*seen*cos(phase)*across/l);
    tint*=1.+.075*seen*sin(phase)+.03*silk*(grainAt(floor(st*vec2(260.,190.)))-.5);
  }
  // Deeper pigment, so highlights have somewhere to go.
  tint=pow(max(tint,0.),vec3(1.+.18*silk))*(1.+.1*silk);
  vec3 L=normalize(vec3(-.5,.74,.6));
  float face=dot(N,L);
  float lit=sunlight(eye,face>0.?N:-N);
  // Paper throws light around, so its shadows stay soft.
  if(silk<.01)lit=mix(.42,1.,lit);
  float key=smoothstep(-.06,1.,face)*lit;
  float through=max(0.,-face)*mix(.25,1.,lit)*silk;
  float fill=.5+.5*dot(N,normalize(vec3(.75,.05,.5)));
  float sky=.5+.5*N.y;
  float edge=pow(1.-max(0.,dot(N,V)),3.2);
  vec3 H=normalize(L+V);
  float gloss=.11*pow(max(0.,dot(N,H)),22.)+.12*pow(max(0.,dot(N,H)),90.);
  vec3 warm=tint*tint/(.25+max(tint.r,max(tint.g,tint.b)))*1.35;
  vec3 c=tint*(.13+.17*sky+.2*fill)*vec3(.95,.97,1.06)+tint*vec3(1.05,1.,.94)*.98*key
    +warm*.5*through+tint*edge*.3+vec3(.035,.04,.055)*edge+gloss*lit*vec3(1.,.97,.92);
  // Bright petals roll off softly and keep their hue.
  float m=max(c.r,max(c.g,c.b));
  return m>.72?c*(.72+.27*(1.-exp(-(m-.72)/.3)))/m:c;
}`

// The flower, creature or part as one surface. It moves exactly like its
// particles, so the shared motion code is passed in.
type Motion = { code: string; uniforms?: Record<string, T.IUniform>; clear?: boolean }
const moving = (motion?: Motion) => `
uniform float time,breeze${motion?.uniforms ? ',tempo,travel' : ''};
attribute float pigment;
vec3 move(vec3 from){
  vec3 position=from;
  vec3 p = position;
  ${motion?.code ?? ''}
  float sway=sin(1.25*time+p.y*.83+p.z*.5);
  p.x+=.044*sway*breeze;
  p.y+=.029*sin(time+p.x*1.9)*breeze;
  p.z+=.054*sin(time*.97+p.y*2.+p.x)*breeze;
  return p;
}
// Moving wings carry their normals with them.
vec3 turned(vec3 p,vec3 at,vec3 n){
  vec3 a=normalize(abs(n.y)>.9?cross(n,vec3(1.,0.,0.)):cross(n,vec3(0.,1.,0.)));
  vec3 b=cross(n,a);
  vec3 c=cross(move(at+a*.002)-p,move(at+b*.002)-p);
  return dot(c,c)>1e-14?normalize(c):n;
}`
export function firm(geometry: T.BufferGeometry, stage: Stage, motion?: Motion) {
  const u = stage.uniforms
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: !!motion?.clear,
    uniforms: {
      ...stage.sun,
      time: u.time,
      breeze: u.breeze,
      scatter: u.scatter,
      touch: u.touch,
      pointer: u.pointer,
      aspect: u.aspect,
      dye: u.dye,
      dyeKeep: u.dyeKeep,
      ...motion?.uniforms,
    },
    vertexShader: dyeGLSL + moving(motion) + `
attribute vec3 tint;attribute vec2 st;
varying vec3 tone,facingN,eyeAt,home;varying vec2 along;varying float kind;varying vec4 at;
void main(){
  tone=dyed(tint);along=st;kind=pigment;home=position;
  vec3 p=move(position);
  facingN=normalMatrix*turned(p,position,normal);
  vec4 e=modelViewMatrix*vec4(p,1.);
  eyeAt=e.xyz;
  gl_Position=at=projectionMatrix*e;
}`,
    fragmentShader:
      daylight +
      `
uniform float scatter,touch,aspect;uniform vec2 pointer;
varying vec3 tone,facingN,eyeAt,home;varying vec2 along;varying float kind;varying vec4 at;
void main(){
  // A new flower gathers itself out of the dark.
  if(scatter>.004&&grainAt(gl_FragCoord.xy)<scatter*1.7)discard;
  vec3 c=daylit(tone,facingN,eyeAt,along,kind>.5?1.:.25);
  vec2 delta=(at.xy/at.w-pointer)*vec2(aspect,1.);
  c+=tone*.22*exp(-dot(delta,delta)*20.)*touch;
  gl_FragColor=vec4(c,${motion?.clear ? '.62' : '1.'});
}`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.userData.skin = false
  return mesh
}
// The same surface set in type: letters along every petal, over a dark shape of
// the petal itself.
export function lettered(geometry: T.BufferGeometry, stage: Stage, motion?: Motion, gap = 0.06, limit = 60000) {
  const u = stage.uniforms
  const type = typeset(geometry, gap, limit)
  const uniforms = {
    ...stage.type,
    time: u.time, breeze: u.breeze, scatter: u.scatter, density: u.density, drift: u.drift, touch: u.touch, pointer: u.pointer, aspect: u.aspect, force: u.force, unit: u.unit, grainSize: u.grainSize, dye: u.dye, dyeKeep: u.dyeKeep,
    ...motion?.uniforms,
  }
  const start = dyeGLSL + moving(motion) + `
attribute vec3 tint;uniform float scatter,density,touch,aspect;uniform vec2 pointer;`
  const body = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms,
      vertexShader: start + `
varying vec3 c;varying vec4 at;
void main(){
  c=dyed(tint);
  vec4 e=modelViewMatrix*vec4(move(position),1.);
  e.z-=.05;
  gl_Position=at=projectionMatrix*e;
}`,
      fragmentShader: `
uniform float scatter,density,touch,aspect,drift;uniform vec2 pointer;varying vec3 c;varying vec4 at;
float grainAt(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
void main(){
  if(grainAt(gl_FragCoord.xy)<scatter*3.+drift*1.4)discard;
  vec2 delta=(at.xy/at.w-pointer)*vec2(aspect,1.);
  float open=exp(-dot(delta,delta)*34.)*touch;
  // About three quarters asks the final pass for faint letters here.
  gl_FragColor=vec4(c*.52*mix(.35,1.,density)*(1.-.5*open),.76);
}`,
    }),
  )
  const letters = new T.Points(
    type,
    new T.ShaderMaterial({
      transparent: true,
      uniforms,
      vertexShader: start + inkGLSL + `
attribute vec2 sort;uniform float unit,grainSize,force,drift;
varying vec3 ink;varying float nth;
void main(){
  nth=sort.x;
  if(sort.y>density){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
  float seed=sort.y*135.68;
  vec3 p=move(position);
  vec3 n=normalMatrix*turned(p,position,normal);
  p+=vec3(sin(seed),cos(seed*9.),cos(seed*5.+time))*scatter*4.;
  if(drift>0.){
    float a=.85*time+seed;
    p+=drift*drift*(.16+1.7*pow(sort.y,4.))*vec3(sin(a+p.y),cos(a*.86+p.z),sin(a*.64+p.x));
  }
  vec4 e=modelViewMatrix*vec4(p,1.);
  vec4 clip=projectionMatrix*e;
  vec2 delta=(clip.xy/clip.w-pointer)*vec2(aspect,1.);
  float near=exp(-dot(delta,delta)*34.)*touch;
  vec3 c=dyed(tint);
  ink=inked(c,n,e.xyz)+c*near*.25;
  e.xy+=delta*1.1*near*force;e.z+=near*.25;
  gl_Position=projectionMatrix*e;
  // Letters shrink with a flower that stands small in a group.
  gl_PointSize=max(1.,unit*${(type.userData.gap * 1.52).toFixed(4)}*length(modelViewMatrix[1].xyz)*grainSize*20./(-e.z));
}`,
      fragmentShader: typeFragment,
    }),
  )
  if (!motion?.clear) letters.add(body)
  letters.frustumCulled = body.frustumCulled = false
  return letters
}
// The key light looks at the garden from the upper left of the viewer.
export class Sun {
  uniforms = {
    sunMap: { value: null as T.Texture | null },
    sunView: { value: new T.Matrix4() },
    sunOn: { value: 0 },
  }
  private target?: T.WebGLRenderTarget
  private camera = new T.OrthographicCamera(-6.4, 6.4, 6.4, -6.4, 1, 40)
  private blank = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
  constructor() {
    this.blank.needsUpdate = true
    this.uniforms.sunMap.value = this.blank
  }
  off() {
    this.uniforms.sunOn.value = 0
    this.uniforms.sunMap.value = this.blank
  }
  cast(renderer: T.WebGLRenderer, scene: T.Scene, viewer: T.Camera, layers: number[]) {
    const size = Math.min(2048, renderer.capabilities.maxTextureSize)
    if (!this.target) {
      this.target = new T.WebGLRenderTarget(size, size)
      this.target.depthTexture = new T.DepthTexture(size, size, T.UnsignedIntType)
    }
    this.off()
    const camera = this.camera
    camera.position.set(-0.5, 0.74, 0.6).normalize().multiplyScalar(18)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    camera.layers.disableAll()
    for (const l of layers) camera.layers.enable(l)
    renderer.setRenderTarget(this.target)
    renderer.render(scene, camera)
    this.uniforms.sunView.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(viewer.matrixWorld)
    this.uniforms.sunMap.value = this.target.depthTexture
    this.uniforms.sunOn.value = 1
  }
}
