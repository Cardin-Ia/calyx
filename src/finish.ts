import * as T from 'three'
import type { V } from './particles.ts'

export type Finish = 'glaze' | 'metal' | 'satin' | 'velvet' | 'paper' | 'film' | 'glass' | 'pearl'
// Calyx's bloom pass works in display space. Use view-space normals for two
// softbox reflections and a cool edge light that travel as the object turns.
export function finish(c: V, kind: Finish) {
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
