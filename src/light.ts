import { dispose } from './assembly'
import { letterAtlas, ribbon, strokes, wordAtlas } from './words'
import * as T from 'three'
import { colorOf, dyeGLSL, keptIn } from './dye'
import { Cloud, rgb, v } from './particles'
import { Sun, daylight, firm, lettered } from './solid'
import { backdropShader, colorsOf, type Place } from './backdrops'

// The three ways to see everything.
export const looks = ['particles', 'ascii', 'solid'] as const
export type Look = (typeof looks)[number]
export const lookOf = (v: { look?: unknown; ascii?: boolean }): Look =>
  v.look === 'solid' ? 'solid' : v.ascii ? 'ascii' : 'particles'
// Each look shows its own layer. Layer 0 belongs to all of them.
export const layer = { grain: 1, solid: 2, stars: 3, type: 4 }

// Shared by a mesh's particles and the solid body beneath them.
const lighting = `
vec3 solidLight(vec3 base, vec3 N, vec3 V){
  vec3 L = normalize(vec3(-.48,.66,.58));
  float key = max(0.,dot(N,L));
  float fill = .5+.5*dot(N,normalize(vec3(.72,.12,.4)));
  float edge = pow(1.-max(0.,dot(N,V)),3.);
  float gloss = pow(max(0.,dot(N,normalize(L+V))),36.);
  // Lift near-black materials just enough to separate from the backdrop.
  return base*(.4+.62*key+.2*fill)+edge*(.055+.2*base)+gloss*.07+.012;
}`
const vertexShader = lighting + dyeGLSL + `
attribute vec3 tint;
attribute vec2 info;
attribute float pigment;
attribute vec3 facing;
uniform float ascii;
varying vec3 col;
varying float spark;
uniform float time, pixels, scatter, touch, breeze, drift, density, grainSize, force;
uniform vec2 pointer;
uniform float aspect;
void main(){
  if(info.y>density){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
  vec3 p = position;
  float seed = info.y*135.68;
  // Meshes carry a surface normal. They stay rigid and take
  // real light. Petals and photographs have no normal and are unchanged.
  bool solid = dot(facing,facing)>.2;
  vec3 N = solid ? normalize(normalMatrix*facing) : vec3(0.);
  float still = solid ? 0. : 1.;
  float sway = sin(1.25*time+p.y*.83+p.z*.5);
  p.x += .044*sway*breeze*still;
  p.y += .029*sin(time+p.x*1.9)*breeze*still;
  p.z += .054*sin(time*.97+p.y*2.+p.x)*breeze*still;
  vec3 noise = vec3(sin(seed),cos(seed*9.),cos(seed*5.+time));
  float dust = smoothstep(.962,1.,info.y);
  p += noise*(scatter*4.+dust*.43*(.65+.35*sway)*breeze);
  if(drift>0.){
    float a=.85*time+seed;
    float trail=drift*drift*(.16+1.7*pow(info.y,4.));
    p+=trail*vec3(sin(a+p.y),cos(a*.86+p.z),sin(a*.64+p.x));
  }
  vec4 eye = modelViewMatrix*vec4(p,1.);
  vec4 clip = projectionMatrix*eye;
  vec2 delta = (clip.xy/clip.w-pointer)*vec2(aspect,1.);
  float glow = exp(-dot(delta,delta)*27.)*touch;
  eye.xy += (delta*1.22+noise.xy*.17*(.2+dust))*glow*force;
  eye.z += glow*.23;
  gl_Position = projectionMatrix*eye;
  spark = step(info.x,0.);
  float light = .95+.05*sin(seed+time*2.6)+glow*.43;
  // Enrich petals and stems before lighting. Preserve the original ASCII
  // input so brightness-based character selection remains identical.
  vec3 petalTint = dyed(tint);
  vec3 base = petalTint;
  if(pigment > .5 && pigment < 1.5 && ascii < .5) {
    float luma = dot(petalTint, vec3(.2126,.7152,.0722));
    base = max(vec3(0.), petalTint + .095*(petalTint - vec3(luma)));
  }
  // Open shells and inside-out files are lit from the side you see.
  if(dot(N,eye.xyz)>0.) N=-N;
  if(solid) base = solidLight(base,N,normalize(-eye.xyz));
  // Uneven grains with dark between them, so a model reads as light too.
  bool loose = solid && ascii<.5;
  if(loose) base *= .72+.78*fract(seed*7.31);
  col = base*light+vec3(.24,.103,.051)*glow;
  float size = grainSize*pixels*abs(info.x)*20./(-eye.z)*(loose?.74:1.);
  float shine = pow(max(0.,sin(time*2.+seed)),6.);
  col += spark*(.32+shine)*vec3(1.,.85,.75);
  gl_PointSize = max(1., size*(1.+spark*(3.+shine*7.)));
}`
const fragmentShader = `
varying vec3 col;
varying float spark;
void main(){
  vec2 q = abs(gl_PointCoord*2.-1.);
  float r = length(q);
  if(r>1.)discard;
  float intensity = 1.-smoothstep(.66,1.,r);
  if(spark>.5)intensity = exp(-r*5.)+pow(1.-min(q.x,q.y),19.)*(1.-r);
  if(intensity<.065)discard;
  gl_FragColor = vec4(col,intensity);
}`
const plane = `varying vec2 coord;
void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`
const blur = `
uniform sampler2D source;
uniform vec2 stepSize;
varying vec2 coord;
void main(){
  vec3 c=texture2D(source,coord).rgb*.227;
  c += (texture2D(source,coord+stepSize*1.385).rgb+texture2D(source,coord-stepSize*1.385).rgb)*.316;
  c += (texture2D(source,coord+stepSize*3.231).rgb+texture2D(source,coord-stepSize*3.231).rgb)*.0705;
  gl_FragColor=vec4(c,1.);
}`
const composite = `
uniform sampler2D sceneTex,halo,mist;
uniform float bloom,hue,ascii,grain,cutout,moon,solid;
uniform vec2 res, cell, tileOrigin, frameSize;
// ASCII weaves words over solid color everywhere. A weave of 1 is a wrapped
// bouquet with smoke behind it, 2 leaves the letter scene's own type alone.
uniform float weave,wordCount,time;
// typed is 1 when the scene has set its own letters along its surfaces.
uniform float typed;
// firm is 1 in the solid look. placed is 1 when a backdrop replaces the night.
uniform float firm,placed,near,far;
uniform sampler2D depth,place;
uniform sampler2D words;
uniform vec3 smoke;
varying vec2 coord;
float light(vec3 c){return dot(c,vec3(.3,.5,.2));}
// Slow colored smoke behind a keepsake.
vec3 haze(vec2 q){
  vec2 w=q*1.7+vec2(.05*time,-.03*time);
  w+=.55*vec2(sin(w.y*1.9+time*.11),cos(w.x*1.6-time*.09));
  w+=.35*vec2(sin(w.y*3.3-1.7),cos(w.x*2.9+.6));
  float a=.5+.5*sin(w.x*1.4+sin(w.y*1.2));
  float b=pow(1.-abs(sin(w.x*1.15+w.y*.7+.6*sin(w.y*2.1))),3.);
  return smoke*(.085*a*a+.11*b*(.4+a))*smoothstep(1.2,.15,length(q*vec2(.9,.75)));
}
vec3 hueShift(vec3 c){
  vec3 k=normalize(vec3(1.));
  return max(vec3(0.),c*cos(hue)+cross(k,c)*sin(hue)+k*dot(k,c)*(1.-cos(hue)));
}
// Type set over type. Each layer is shifted by half a letter, so the gaps in
// one row are filled by the letters behind it, never by flat color.
float set(vec2 pixel,vec2 shift,out vec2 center,out vec2 block,float skip){
  vec2 k=typed>.5?floor(cell*1.6):cell;
  vec2 st=(pixel+shift)/k;
  block=floor(st);
  center=((block+.5)*k-shift-tileOrigin)/res;
  float index=${strokes.length}.+mod(block.x+block.y*7.+skip,wordCount);
  return texture2D(words,vec2((index+fract(st.x))/(${strokes.length}.+wordCount),fract(st.y))).a;
}
vec3 around(vec2 at){
  vec2 t=.3*cell/res;
  return .5*texture2D(sceneTex,at).rgb+.25*(texture2D(sceneTex,at+t).rgb+texture2D(sceneTex,at-t).rgb);
}
float away(vec2 q){float z=texture2D(depth,q).r;return near*far/(far-z*(far-near));}
// Soft darkness where surfaces meet.
float corners(vec2 p){
  float z=away(p);if(z>far*.6)return 1.;
  float reach=.034*20./z;
  float a=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*6.2832,sum=0.;
  for(int i=0;i<9;i++){
    float r=reach*sqrt((float(i)+.6)/9.);
    vec2 o=r*vec2(cos(a),sin(a))*vec2(frameSize.y/res.x,frameSize.y/res.y);a+=2.39996;
    // A pair on both sides cancels the slope of the surface itself.
    float d=z-.5*(away(p+o)+away(p-o));
    sum+=smoothstep(.012,.16,d)*(1.-smoothstep(.35,1.1,d));
  }
  return 1.-.62*sum/9.;
}
void main(){
  vec2 p=coord;
  vec4 raw=texture2D(sceneTex,p);
  vec3 c=raw.rgb;
  vec2 pixel=p*res+tileOrigin;
  vec4 yonder=placed>.5?texture2D(place,p):vec4(0.);
  float woven_=0.;
  if(firm>.5)c*=corners(p);
  float covered=0.;
  if(weave>.5||ascii>.5){
    vec2 middle=(p*res+tileOrigin-.5*frameSize)/frameSize.y;
    // Alpha one half marks print, such as the message on a tag. It stays sharp.
    bool print=weave>.5&&raw.a>.36&&raw.a<.64;
    covered=print?1.:smoothstep(.0,.5,raw.a);
    if(typed<.5&&weave<1.5&&ascii>.5&&!print){
      vec2 st=(p*res+tileOrigin)/cell;
      vec2 block=floor(st);
      vec2 q=cell/res;
      vec2 center=((block+.5)*cell-tileOrigin)/res;
      middle=((block+.5)*cell-.5*frameSize)/frameSize.y;
      vec4 s=.4*texture2D(sceneTex,center);
      vec2 t=q*.28;
      s+=.15*(texture2D(sceneTex,center+t)+texture2D(sceneTex,center-t)
        +texture2D(sceneTex,center+vec2(t.x,-t.y))+texture2D(sceneTex,center+vec2(-t.x,t.y)));
      vec3 east=texture2D(sceneTex,center+vec2(q.x,0.)).rgb,west=texture2D(sceneTex,center-vec2(q.x,0.)).rgb;
      vec3 north=texture2D(sceneTex,center+vec2(0.,q.y)).rgb,south=texture2D(sceneTex,center-vec2(0.,q.y)).rgb;
      vec2 slope=vec2(light(east)-light(west),light(north)-light(south));
      vec3 tone=s.rgb+haze(middle)*(1.-covered);
      // Loose particles leave gaps. Their own glow fills the cells between.
      if(weave<.5)tone=tone*1.05+.3*texture2D(halo,center).rgb;
      float lum=light(tone);
      // Outlines take the stroke that runs along them. Everything else spells
      // the words, one row after another.
      float index;
      if(length(slope)>.13+.16*lum){
        float a=mod(atan(slope.y,slope.x)+3.14159,3.14159);
        index=a<.39||a>2.75?2.:a<1.18?1.:a<1.96?(slope.y>0.?3.:4.):0.;
      }else index=${strokes.length}.+mod(block.x+floor(block.y)*7.,wordCount);
      float ink=texture2D(words,vec2((index+fract(st.x))/(${strokes.length}.+wordCount),fract(st.y))).a;
      vec2 half_=floor(cell*.5),c1,c2,b1,b2;
      float i1=set(pixel,half_,c1,b1,3.),i2=set(pixel,vec2(half_.x,0.),c2,b2,5.);
      vec3 t1=around(c1),t2=around(c2);
      if(weave<.5){t1=t1*1.05+.3*texture2D(halo,c1).rgb;t2=t2*1.05+.3*texture2D(halo,c2).rgb;}
      else{t1+=haze(middle)*(1.-covered);t2+=haze(middle)*(1.-covered);}
      vec3 deep=mix(mix(tone*.22,t2*.66,i2),t1*.98,i1);
      vec3 bright=tone*(weave>.5?2.05:1.75)+.13*pow(max(lum,0.),.6)*mix(vec3(1.),tone/max(lum,.05),.62);
      vec3 woven=mix(deep,bright,ink*smoothstep(.004,.05,lum));
      // Drifting stars are too small to weave. They stay points of light.
      float body=weave>.5?1.:max(covered,smoothstep(.012,.04,light(texture2D(halo,center).rgb)));
      // A place is typed as well, more quietly than the flower in front of it.
      if(placed>.5){
        vec3 b0=texture2D(place,center).rgb,b3=texture2D(place,c1).rgb;
        float il=light(b0);
        yonder.rgb=mix(mix(yonder.rgb*.34,b3*.66,i1),b0*1.22,ink*smoothstep(.01,.06,il));
      }
      c=mix(c,woven,body);
    }else{
      // Surfaces set in type ask for smaller letters between their own with an
      // alpha of about three quarters.
      if(typed>.5&&ascii>.5){
        vec2 half_=floor(cell*.8),c1,c2,b1,b2;
        float i1=set(pixel,half_,c1,b1,3.),i2=set(pixel,vec2(0.),c2,b2,5.);
        if(raw.a>.68&&raw.a<.99)c*=mix(mix(mix(.14,.7,i2),1.35,i1),1.,smoothstep(.78,.96,raw.a));
        // A place is typed as well, more quietly than what stands before it.
        if(placed>.5&&weave<1.5)yonder.rgb=mix(mix(yonder.rgb*.34,texture2D(place,c2).rgb*.66,i2),texture2D(place,c1).rgb*1.15,i1);
      }
      if(placed<.5)c+=haze(middle)*(1.-covered);
    }
  }else if(placed>.5)covered=raw.a;
  vec3 aura = texture2D(halo,p).rgb*.34+texture2D(mist,p).rgb*.39;
  vec3 color = c+aura*bloom*(1.-.49*ascii)*(firm>.5?.34:typed>.5?.5:weave>1.5?.85:weave>.5&&ascii>.5||ascii>.5?.62:1.);
  if(moon>0.){
    vec3 fog=texture2D(mist,p).rgb;
    float charge=dot(fog,vec3(.2,.4,.4));
    vec3 emission=vec3(.18,.81,1.)*(.29*charge+.56*charge/(.12+charge)*exp(-charge*2.));
    color=color*vec3(.86,.99,1.13)+moon*bloom*(emission+.45*aura)*mix(1.,.55,ascii);
  }
  color=hueShift(color);
  float alpha = cutout>.5?smoothstep(.012,.25,max(color.r,max(color.g,color.b))):1.;
  float n=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  vec2 uv=(p*res+tileOrigin-.5*frameSize)/frameSize.y;
  vec3 warmth=weave>.5?smoke*.05+vec3(.004):vec3(.083,.021,.055);
  vec3 bg=vec3(.018,.014,.031)*(weave>.5?.55:1.)+grain*(n-.5)*.014+warmth*exp(-dot(uv,uv)*6.);
  // A solid model hides the glow behind it. Added on top, it would tint it pink.
  float hidden=max(solid*(1.-ascii)*raw.a,firm>.5?raw.a:covered);
  if(placed>.5){
    bg=yonder.rgb+.012*(n-.5);
    bg*=1.-.2*smoothstep(.5,1.1,length(uv));
    color=mix(color,vec3(.93,.96,1.),yonder.a*.8*(1.-cutout));
  }
  gl_FragColor=vec4(color+bg*(1.-cutout)*(1.-hidden),alpha);
}`
function stars() {
  const c = new Cloud(1, 179, 2900)
  for (let i = 0; i < 2900; i++) {
    const p = v(c.jitter() * 11, c.jitter() * 6, c.jitter() * 5 - 2)
    const color = rgb(0xff7396).lerp(rgb(0xffeba7), c.rand())
    c.put(
      p,
      color,
      c.rand() < 0.03 ? -c.rand() * 0.73 : 0.21 + 0.8 * c.rand(),
      0.08 + Math.pow(c.rand(), 5) * 0.86,
    )
  }
  return c.geometry()
}
// The mesh itself, drawn just under its particles. It hides the far side and
// fills the gaps between points, and steps aside when points are scattered.
export function solidBody(geometry: T.BufferGeometry, map: T.Texture | null, tint: T.Color, stage: Stage, cut = 0) {
  const u = stage.uniforms
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      map: { value: map },
      textured: { value: map ? 1 : 0 },
      dye: { value: tint },
      cut: { value: cut },
      scatter: u.scatter,
      drift: u.drift,
      density: u.density,
      touch: u.touch,
      pointer: u.pointer,
      aspect: u.aspect,
      firm: stage.composite.firm,
      ascii: stage.composite.ascii,
      ...stage.sun,
    },
    vertexShader: `attribute vec3 color;
varying vec2 st;varying vec3 n,e,tone;varying vec4 at;
void main(){
  st=uv;tone=color;n=normalMatrix*normal;
  vec4 eye=modelViewMatrix*vec4(position,1.);
  e=eye.xyz;
  // Sit slightly behind the particles.
  eye.z-=.022;
  gl_Position=at=projectionMatrix*eye;
}`,
    fragmentShader: lighting + daylight + `
uniform sampler2D map;uniform float cut,textured,scatter,drift,density,touch,aspect,firm,ascii;uniform vec3 dye;uniform vec2 pointer;
varying vec2 st;varying vec3 n,e,tone;varying vec4 at;
void main(){
  if(firm>.5){
    if(scatter>.004&&grainAt(gl_FragCoord.xy)<scatter*1.7)discard;
    vec4 ink=texture2D(map,st);if(textured>.5&&ink.a<cut)discard;
    gl_FragColor=vec4(daylit((textured>.5?ink.rgb:dye)*tone,n,e,st,0.),1.);
    return;
  }
  if(scatter>.02||drift>0.)discard;
  // Open up beneath the cursor so displaced particles read as depth.
  vec2 delta=(at.xy/at.w-pointer)*vec2(aspect,1.);
  float open=exp(-dot(delta,delta)*27.)*touch;
  vec3 N=normalize(n);if(dot(N,e)>0.)N=-N;
  vec4 ink=texture2D(map,st);if(textured>.5&&ink.a<cut)discard;
  vec3 base=(textured>.5?ink.rgb:dye)*tone;
  gl_FragColor=vec4(solidLight(base,N,normalize(-e))*mix(.05,.9,density)*mix(.34,1.,ascii)*(1.-.7*open),1.);
}`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.renderOrder = -0.5
  return mesh
}
export class Stage {
  renderer: T.WebGLRenderer
  camera = new T.PerspectiveCamera(25, 1, 0.1, 75)
  scene = new T.Scene()
  cloud: T.Points
  pollen: T.Points
  target = new T.WebGLRenderTarget(1, 1)
  buffers = Array.from({ length: 4 }, () => new T.WebGLRenderTarget(1, 1, { depthBuffer: false }))
  uniforms = {
    time: { value: 0 },
    pixels: { value: 1 },
    // Device pixels per scene unit, for points with a fixed real size.
    unit: { value: 1 },
    touch: { value: 0 },
    breeze: { value: 1 },
    density: { value: 1 },
    drift: { value: 0 },
    grainSize: { value: 1 },
    force: { value: 1 },
    aspect: { value: 1 },
    scatter: { value: 0 },
    pointer: { value: new T.Vector2(-3, -3) },
    // A color chosen for the flower. w is 1 while there is one.
    dye: { value: new T.Vector4(0, 0, 0, 0) },
    dyeKeep: { value: new T.Vector4(0, 0, 0, 0) },
  }
  composite = {
    sceneTex: { value: this.target.texture },
    halo: { value: this.buffers[1].texture },
    mist: { value: this.buffers[3].texture },
    res: { value: new T.Vector2() },
    cell: { value: new T.Vector2(4, 6) },
    tileOrigin: { value: new T.Vector2() },
    frameSize: { value: new T.Vector2() },
    bloom: { value: 0.69 },
    hue: { value: 0 },
    ascii: { value: 0 },
    grain: { value: 1 },
    moon: { value: 0 },
    cutout: { value: 0 },
    solid: { value: 0 },
    weave: { value: 0 },
    typed: { value: 0 },
    words: { value: null as T.Texture | null },
    wordCount: { value: 1 },
    smoke: { value: new T.Color(0, 0, 0) },
    time: this.uniforms.time,
    firm: { value: 0 },
    placed: { value: 0 },
    near: { value: 0.1 },
    far: { value: 75 },
    depth: { value: null as T.Texture | null },
    place: { value: null as T.Texture | null },
  }
  // The words, as tiles for letters that lie on a surface.
  type = { letters: { value: null as T.Texture | null }, letterCount: { value: 1 } }
  // How large those letters are, 1 as designed.
  typeScale = 1
  private sunlight = new Sun()
  sun = this.sunlight.uniforms
  look: Look = 'particles'
  // Smooth edges and a readable depth, only while the solid look needs them.
  private fine?: T.WebGLRenderTarget
  private place = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  private placePass = new T.ShaderMaterial({
    vertexShader: plane,
    fragmentShader: backdropShader,
    uniforms: {
      res: { value: new T.Vector2() },
      tileOrigin: { value: new T.Vector2() },
      frameSize: { value: new T.Vector2() },
      time: this.uniforms.time,
      kind: { value: 0 },
      top: { value: new T.Vector3() },
      glow: { value: new T.Vector3() },
      low: { value: new T.Vector3() },
    },
  })
  bloomPass = new T.ShaderMaterial({
    vertexShader: plane,
    fragmentShader: blur,
    uniforms: {
      stepSize: { value: new T.Vector2() },
      source: { value: this.target.texture },
    },
  })
  finalPass = new T.ShaderMaterial({
    vertexShader: plane,
    fragmentShader: composite,
    uniforms: this.composite,
    transparent: true,
  })
  quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.bloomPass)
  height = 9
  width = 9
  offsetY = 0
  offsetX = 0
  moonlight = false
  zoom = 1
  constructor(canvas: HTMLCanvasElement, geometry: T.BufferGeometry) {
    this.renderer = new T.WebGLRenderer({ canvas, alpha: true, powerPreference: 'high-performance' })
    this.camera.position.z = 20
    this.quad.frustumCulled = false
    const material = new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { ...this.uniforms, ascii: this.composite.ascii },
      transparent: true,
    })
    this.cloud = new T.Points(geometry, material)
    // Spin about the model's own upright axis, then tilt toward the viewer, so a
    // tilted view never turns into a sideways lean.
    this.cloud.rotation.order = 'XYZ'
    const backdrop = material.clone()
    backdrop.uniforms = {
      ...material.uniforms,
      density: { value: 1 },
      drift: { value: 0 },
      grainSize: { value: 1 },
      touch: { value: 0 },
      scatter: { value: 0 },
      dye: { value: new T.Vector4(0, 0, 0, 0) },
    }
    backdrop.depthWrite = false
    this.pollen = new T.Points(stars(), backdrop)
    this.pollen.renderOrder = -1
    this.pollen.layers.set(layer.stars)
    this.cloud.layers.set(layer.grain)
    this.scene.add(this.cloud, this.pollen)
  }
  replace(geometry: T.BufferGeometry) {
    for (const child of [...this.cloud.children]) dispose(child, this.cloud.material)
    this.cloud.geometry.dispose()
    this.cloud.geometry = geometry
  }
  resize(w: number, h: number, dpr: number, viewHeight: number, offsetX = 0, offsetY = 0) {
    this.lastFrame = ''
    this.height = viewHeight
    this.width = (viewHeight * w) / h
    this.offsetX = offsetX
    this.offsetY = offsetY
    this.camera.aspect = w / h
    this.camera.fov = (2 * Math.atan(viewHeight / 40) * 180) / Math.PI
    this.renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false)
    const { width, height } = this.renderer.domElement
    this.target.setSize(width, height)
    this.buffers.forEach((b, i) => {
      const div = i < 2 ? 3 : 10
      b.setSize(Math.ceil(width / div), Math.ceil(height / div))
    })
    this.composite.res.value.set(width, height)
    this.composite.frameSize.value.set(width, height)
    this.composite.tileOrigin.value.set(0, 0)
    this.camera.clearViewOffset()
    this.uniforms.aspect.value = w / h
  }
  setDye(id: string, color?: string) {
    const c = color ? colorOf(color) : undefined
    this.uniforms.dye.value.set(c?.x ?? 0, c?.y ?? 0, c?.z ?? 0, c ? 1 : 0)
    this.uniforms.dyeKeep.value.set(...keptIn(id))
    this.lastFrame = ''
  }
  setLook(look: Look) {
    this.look = look
    this.composite.ascii.value = +(look === 'ascii')
    this.lastFrame = ''
  }
  // Where the flowers stand: one of the backdrops, or the original night.
  placed: Place = {}
  setPlace(place: Place) {
    this.placed = place
    const { kind, colors } = colorsOf(place)
    this.composite.placed.value = +(kind > 0)
    const u = this.placePass.uniforms
    u.kind.value = kind
    ;[u.top, u.glow, u.low].forEach((c, i) => c.value.set(colors[i] >> 16, (colors[i] >> 8) & 255, colors[i] & 255).divideScalar(255))
    this.lastFrame = ''
  }
  // Particles know how to be drawn as surfaces. Make those the first time a
  // look asks for them.
  private embody(make: boolean) {
    const todo: T.Points[] = []
    this.cloud.traverse((o) => {
      if (!(o instanceof T.Points)) return
      if (o.geometry.getAttribute('info') && o.geometry.getAttribute('tint')) o.layers.set(layer.grain)
      const cast = o.geometry.userData.cast
      if (make && cast && o.userData.firm !== o.geometry.id) todo.push(o)
    })
    for (const o of todo) {
      const old = o.children.find((x) => x.userData.firmBody) as T.Mesh | undefined
      if (old) dispose(old, this.cloud.material)
      o.userData.firm = o.geometry.id
      const geometry: T.BufferGeometry = o.geometry.userData.cast(innerWidth <= 760 ? 0.62 : 1)
      const body = firm(geometry, this, o.userData.motion)
      body.userData.firmBody = true
      body.layers.set(layer.solid)
      body.renderOrder = o.renderOrder
      if (o.onBeforeRender !== T.Object3D.prototype.onBeforeRender) {
        body.onBeforeRender = o.onBeforeRender
        body.onAfterRender = o.onAfterRender
      }
      o.add(body)
    }
  }
  // The same surfaces set in type. Models keep their woven picture, because
  // their detail is in their texture, so one in the scene decides for all.
  private inscribe() {
    const list: T.Points[] = []
    let able = true
    this.cloud.traverseVisible((o) => {
      if (o instanceof T.Mesh && !o.userData.firmBody && !o.parent?.userData.lettered) able = false
      if (!(o instanceof T.Points) || o.userData.lettered) return
      if (o.geometry.userData.cast) list.push(o)
      // Sparks and dust have no surface. They stay points of light.
      else if (o.geometry.getAttribute('info')) o.layers.enable(layer.type)
    })
    if (!able || !list.length) return false
    const narrow = innerWidth <= 760
    const limit = Math.round((narrow ? 55000 : 110000) / Math.sqrt(list.length) / (list.length > 6 ? 1.6 : 1))
    for (const o of list) {
      const key = o.geometry.id + '×' + this.typeScale
      if (o.userData.typed === key) continue
      const old = o.children.find((x) => x.userData.lettered)
      if (old) dispose(old, this.cloud.material)
      o.userData.typed = key
      const made = lettered(o.geometry.userData.cast(narrow ? 0.62 : 1), this, o.userData.motion, 0.058 * this.typeScale, limit / this.typeScale)
      made.userData.lettered = true
      made.traverse((x) => {
        x.layers.set(layer.type)
        x.renderOrder = o.renderOrder
        if (o.onBeforeRender !== T.Object3D.prototype.onBeforeRender) {
          x.onBeforeRender = o.onBeforeRender
          x.onAfterRender = o.onAfterRender
        }
      })
      o.add(made)
    }
    return true
  }
  private letters = ''
  setCharacters(text: string) {
    const clean = text.replace(/[^!-~]/g, '').slice(0, 48)
    if (clean === this.letters) return
    this.letters = clean
    this.lastFrame = ''
  }
  // What an ordinary scene spells in ASCII: the name of its subject.
  private subject = 'calyx'
  setSubject(name: string) {
    const words = ribbon(name, 'calyx')
    if (words === this.subject) return
    this.subject = words
    this.lastFrame = ''
  }
  // Call when the typeface arrives, so letters drawn with a stand-in are redone.
  refreshType() {
    this.woven = this.spelled = ''
    this.lastFrame = ''
  }
  private phrase = ''
  private woven = ''
  private spelled = ''
  // Dress the frame as a keepsake: 1 weaves the phrase through the picture, 2
  // keeps the scene's own letters, 0 returns to the garden.
  dress(style: 0 | 1 | 2, phrase = '', smoke = 0) {
    this.phrase = phrase
    const c = this.composite
    c.weave.value = style
    c.smoke.value.setRGB(((smoke >> 16) & 255) / 255, ((smoke >> 8) & 255) / 255, (smoke & 255) / 255, T.LinearSRGBColorSpace)
    this.woven = ''
    this.lastFrame = ''
  }
  // Redraw the small type whenever its size in device pixels changes, also
  // for exports, so letters are never stretched.
  private setType() {
    const c = this.composite
    if (!c.ascii.value) return
    const text = this.letters || (c.weave.value && this.phrase) || this.subject
    // The letter is typed larger than the garden.
    const s = c.typed.value ? 1.6 : 1
    const [w, h] = [Math.floor(c.cell.value.x * s), Math.floor(c.cell.value.y * s)]
    const spelled = text.slice(0, 64)
    if (this.spelled !== spelled) {
      this.spelled = spelled
      this.type.letters.value?.dispose()
      this.type.letters.value = letterAtlas(spelled, true).map
      this.type.letterCount.value = spelled.length
    }
    const key = text + '\n' + w + '×' + h
    if (key === this.woven) return
    this.woven = key
    c.words.value?.dispose()
    c.words.value = wordAtlas(text, w, h)
    c.wordCount.value = text.length
  }
  private lastFrame = ''
  invalidate() {
    this.lastFrame = ''
  }
  render(paused = false) {
    // Skip all GPU passes while still. Rotation, input and transitions can
    // continue settling after pause, so compare the visible state first.
    if (paused) {
      const { uniforms: u, composite: c, cloud } = this
      const state = [
        cloud.geometry.id,
        Number(this.moonlight),
        cloud.rotation.x,
        cloud.rotation.y,
        cloud.scale.z,
        this.zoom,
        u.pointer.value.x,
        u.pointer.value.y,
        u.touch.value,
        u.scatter.value,
        u.density.value,
        u.drift.value,
        u.grainSize.value,
        u.force.value,
        c.bloom.value,
        c.hue.value,
        c.ascii.value,
        c.cell.value.x,
        this.typeScale,
        ...u.dye.value.toArray(),
        this.look.length,
        this.placed.backdrop?.length ?? 0,
      ]
        .map((value) => value.toFixed(5))
        .join(',')
      if (this.lastFrame === state) return
      this.lastFrame = state
    } else this.lastFrame = ''
    const { renderer: r, camera, uniforms: u, composite: c } = this
    c.solid.value = Number(this.cloud.children.some((child) => child instanceof T.Mesh))
    camera.zoom = this.zoom
    camera.updateProjectionMatrix()
    if (!camera.view?.enabled) {
      camera.projectionMatrix.elements[8] = -this.offsetX * 2
      camera.projectionMatrix.elements[9] = this.offsetY * 2
    }
    const inscribed = this.look === 'ascii' && !c.weave.value && this.inscribe()
    c.typed.value = +(this.look === 'ascii' && (c.weave.value > 0 || inscribed))
    this.setType()
    const size = c.frameSize.value.y / this.height
    u.unit.value = size * this.zoom
    u.pixels.value = Math.max(1.25, Math.min(14, size * 0.0186 * Math.pow(this.zoom, 0.69)))
    this.pollen.rotation.z = u.time.value * 0.006
    this.pollen.position.y = 0.34 * Math.sin(u.time.value * 0.33)
    const firm = this.look === 'solid'
    // A bouquet is woven from its surfaces, a garden flower from its light.
    const woven = this.look === 'ascii' && c.weave.value > 0
    this.embody(firm)
    // Keep the drifting stars behind paper, tags and solid petals.
    this.pollen.position.z = firm || c.weave.value ? -4 : 0
    c.firm.value = +firm
    const show = [0, inscribed ? layer.type : firm || woven ? layer.solid : layer.grain, ...(woven ? [layer.type] : [])]
    let target = this.target
    if (firm) {
      const { width, height } = this.target
      if (!this.fine || this.fine.width !== width || this.fine.height !== height) {
        this.fine?.depthTexture?.dispose()
        this.fine?.dispose()
        this.fine = new T.WebGLRenderTarget(width, height, { samples: width * height > 1.1e7 ? 2 : 4 })
        this.fine.depthTexture = new T.DepthTexture(width, height, T.UnsignedIntType)
      }
      target = this.fine
      c.depth.value = target.depthTexture
    } else if (this.fine) {
      this.fine.depthTexture?.dispose()
      this.fine.dispose()
      this.fine = undefined
      c.depth.value = null
    }
    c.sceneTex.value = target.texture
    const restore: (() => void)[] = []
    try {
      camera.updateMatrixWorld()
      this.scene.traverse((obj) => {
        if (typeof obj.userData.animate === 'function') {
          obj.parent?.updateWorldMatrix(true, false)
          restore.push(obj.userData.animate())
        }
      })
      if (firm) this.sunlight.cast(r, this.scene, camera, show)
      else this.sunlight.off()
      camera.layers.disableAll()
      // A place brings its own sky, so the drifting stars stay at home.
      for (const l of c.placed.value ? show : [...show, layer.stars]) camera.layers.enable(l)
      r.setRenderTarget(target)
      r.render(this.scene, camera)
    } finally {
      camera.layers.enableAll()
      for (const reset of restore) reset()
    }
    if (c.placed.value) {
      const { width, height } = this.target
      const s = width > 1500 ? 0.62 : 1
      const [w, h] = [Math.ceil(width * s), Math.ceil(height * s)]
      if (this.place.width !== w || this.place.height !== h) this.place.setSize(w, h)
      const b = this.placePass.uniforms
      b.res.value.copy(c.res.value)
      b.tileOrigin.value.copy(c.tileOrigin.value)
      b.frameSize.value.copy(c.frameSize.value)
      c.place.value = this.place.texture
      this.quad.material = this.placePass
      r.setRenderTarget(this.place)
      r.render(this.quad, camera)
    }
    this.quad.material = this.bloomPass
    for (let i = 0; i < 4; i++) {
      const out = this.buffers[i],
        horiz = i % 2 === 0
      const scale = i >= 2 ? (this.moonlight ? 2.16 : 1.84) : 1.21
      this.bloomPass.uniforms.source.value = i === 0 ? target.texture : this.buffers[i - 1].texture
      this.bloomPass.uniforms.stepSize.value.set(
        horiz ? scale / out.width : 0,
        horiz ? 0 : scale / out.height,
      )
      r.setRenderTarget(out)
      r.render(this.quad, camera)
    }
    c.moon.value = this.moonlight ? 1.15 + 0.24 * Math.sin(u.time.value * 1.3) : 0
    c.cutout.value = Number(!this.pollen.visible)
    this.quad.material = this.finalPass
    r.setRenderTarget(null)
    r.render(this.quad, camera)
  }
}
