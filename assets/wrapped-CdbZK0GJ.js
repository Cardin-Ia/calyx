import{A as e,C as t,D as n,E as r,It as i,L as a,Mn as o,O as s,Ot as c,Qt as l,R as u,S as d,T as f,U as p,V as m,Xt as h,b as g,c as _,d as v,dt as y,k as b,l as x,m as S,n as C,nt as ee,ot as te,p as ne,t as re,tn as w,u as ie,ut as T,w as ae,x as E,z as oe}from"./index-CFLXpv_t.js";function se(e,t,n=.1){let r=e.getAttribute(`position`).array,i=e.getIndex().array,o=i.length/3,s=new Float32Array(o),c=0;for(let e=0;e<o;e++){let[t,n,a]=[i[e*3]*3,i[e*3+1]*3,i[e*3+2]*3],o=r[n]-r[t],l=r[n+1]-r[t+1],u=r[n+2]-r[t+2],d=r[a]-r[t],f=r[a+1]-r[t+1],p=r[a+2]-r[t+2];c+=Math.hypot(l*p-u*f,u*d-o*p,o*f-l*d),s[e]=c}let l=179,d=()=>(l=Math.imul(l,1664525)+0x3c6ef35f>>>0)/4294967296,f=Object.entries(e.attributes).filter(([,e])=>!(e instanceof T)).map(([e,n])=>({name:e,size:n.itemSize,from:n.array,to:new Float32Array(t*n.itemSize)})),p=e.getAttribute(`hem`)?.array,m=new Float32Array(t*3),h=0;for(let e=0;e<t;e++){let r=(e+d())/t*c;for(;h<o-1&&s[h]<r;)h++;let a=d(),l=d();a+l>1&&(a=1-a,l=1-l);let u=1-a-l,[g,_,v]=[i[h*3],i[h*3+1],i[h*3+2]];for(let t of f){let n=t.size;for(let r=0;r<n;r++)t.to[e*n+r]=t.from[g*n+r]*u+t.from[_*n+r]*a+t.from[v*n+r]*l}let y=d(),b=p?Math.max(0,(p[g]*u+p[_]*a+p[v]*l-.72)/.28):0,x=y<.05+.2*b*b?n*(1+.5*b)*d()**1.8:0;if(x){let t=[(d()-.5)*2*x,(d()-.5)*2*x,(d()-.5)*2*x];for(let n of f)if(n.name===`position`||n.name===`bud`)for(let r=0;r<3;r++)n.to[e*3+r]+=t[r]}m[e*3]=y>.998-.0035*b?-1.15:x?.3+.5*d():.66+.7*d(),m[e*3+1]=.72+.5*d(),m[e*3+2]=d()}let g=new u;for(let e of f)g.setAttribute(e.name,new a(e.to,e.size));return g.setAttribute(`mote`,new a(m,3)),g}var D=()=>innerWidth<=760||innerHeight<=550,O=(e,t,n=1)=>{let r=e.reduce((e,t)=>e+t.grid[0]*t.grid[1]*2,0)*n;return Math.max(1,Math.min(4,Math.sqrt(t*(D()?.45:1)/r)))},ce=`
void glowPoint(vec3 mote,float pixels,float grainSize,float time,float z,out float spark,out float size){
  spark=step(mote.x,0.);
  float shine=pow(max(0.,sin(time*2.+mote.z*135.)),6.);
  // Soft and never tiny: hard specks a pixel wide flicker whenever they move.
  size=max(3.4,1.5*grainSize*pixels*abs(mote.x)*20./z)*(1.+spark*(1.6+shine*4.));
  spark*=.32+shine;
}
`,k=`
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
`,A=`
float petalDot(float spark){
  vec2 q=abs(gl_PointCoord*2.-1.);float r=length(q);
  if(r>1.)discard;
  float a=spark>.01?exp(-r*5.)+pow(1.-min(q.x,q.y),19.)*(1.-r):1.-smoothstep(.66,1.,r);
  if(a<.065)discard;
  return a;
}
`,j=`
float glowDot(float spark){
  vec2 q=abs(gl_PointCoord*2.-1.);float r=length(q);
  if(r>1.)discard;
  float a=spark>.01?exp(-r*5.)+pow(1.-min(q.x,q.y),19.)*(1.-r):exp(-r*r*2.4)*(1.-smoothstep(.75,1.,r));
  if(a<.01)discard;
  return a;
}
`,M=-1.95,le=-4.05,N=2.39996,P=e=>{let t=Math.sin(e*91.7+3.1)*24634.6345;return t-Math.floor(t)},F=(e,t,r)=>e.clone().lerp(t,n(r));function ue(t){let n=r(t),i=n.x*.3+n.y*.59+n.z*.11,a=n.clone().sub(e(i,i,i)).multiplyScalar(1.05).addScalar(i);return{pale:F(a,e(.95,.94,1),.46),paper:F(a,e(.7,.7,.92),.2),deep:a.clone().multiplyScalar(.34),ribbon:a.clone().multiplyScalar(.92),tag:F(a,e(.86,.85,.98),.52),ink:a.clone().multiplyScalar(.2),strong:a}}var I=e=>`#`+[e.x,e.y,e.z].map(e=>Math.round(n(e)*255).toString(16).padStart(2,`0`)).join(``);function L(t,n=1,r=1){let i=t.map(e=>({...e,grid:e.grid.map(e=>Math.round(e*r))})),o=0,s=0;for(let{grid:e}of i)o+=(e[0]+1)*(e[1]+1),s+=e[0]*e[1];let c=new Float32Array(o*3),l=new Float32Array(o*3),d=new Float32Array(o*3),f=new Float32Array(o*4),p=new Float32Array(o*2),m=new Float32Array(o),h=new Float32Array(o),g=new Uint32Array(s*6),_=0,v=0;i.forEach((t,r)=>{let[i,a]=t.grid,o=_,s=e(),u=[];for(let e=0;e<=a;e++)for(let r=0;r<=i;r++)u.push(t.at(r/i,e/a,n));for(let e of u)s.addScaledVector(e,1/u.length);let y=Math.floor(a/2)*(i+1),b=u[y].distanceTo(u[y+i])<.02*u[y].distanceTo(u[y+(i>>1)])+1e-6,x=(e,t)=>u[Math.min(a,Math.max(0,t))*(i+1)+Math.min(i,Math.max(0,e))];for(let e=0;e<=a;e++)for(let n=0;n<=i;n++){let o=x(n,e),u=x(n+1,e).clone().sub(x(n-1,e)),g=x(n,e+1).clone().sub(x(n,e-1));if(u.lengthSq()<1e-9){let t=e===0?1:e-1;u.copy(x(n+1,t)).sub(x(n-1,t))}let v=u.cross(g).normalize(),y=t.tone(n/i,e/a);c.set([o.x,o.y,o.z],_*3),l.set([v.x,v.y,v.z],_*3),d.set([y.x,y.y,y.z],_*3),f.set([s.x,s.y,s.z,P(r*1.37)],_*4),m[_]=t.order,h[_]=b?0:Math.max(Math.abs(2*n/i-1),e/a),p.set([e/a,n/i],_*2),_++}for(let e=0;e<a;e++)for(let t=0;t<i;t++){let n=o+e*(i+1)+t,r=n+i+1;g.set([n,n+1,r,n+1,r+1,r],v),v+=6}});let y=new u;return y.setAttribute(`position`,new a(c,3)),y.setAttribute(`normal`,new a(l,3)),y.setAttribute(`tint`,new a(d,3)),y.setAttribute(`piece`,new a(f,4)),y.setAttribute(`turn`,new a(m,1)),y.setAttribute(`st`,new a(p,2)),y.setAttribute(`hem`,new a(h,1)),y.setIndex(new a(g,1)),y}function de(e,t=26){let{position:n,index:r}=e,i=n.length/3,o=Array.from({length:t},(e,t)=>Math.floor(P(t*3.1+2)*i)*3),s=new Map,c=[],l=[],d=new Uint32Array(r.length);for(let e=0;e<r.length;e+=3){let[i,a,u]=[0,1,2].map(t=>(n[r[e]*3+t]+n[r[e+1]*3+t]+n[r[e+2]*3+t])/3),f=0,p=1/0;o.forEach((e,t)=>{let r=(n[e]-i)**2+(n[e+1]-a)**2+(n[e+2]-u)**2;r<p&&([p,f]=[r,t])});for(let n=0;n<3;n++){let i=r[e+n]*t+f,a=s.get(i);a===void 0&&(s.set(i,a=c.length),c.push(r[e+n]),l.push(f)),d[e+n]=a}}let f=e=>new a(Float32Array.from({length:c.length*3},(t,n)=>e[c[Math.floor(n/3)]*3+n%3]),3),p=new Float32Array(c.length*4),m=new Float32Array(c.length);l.forEach((e,t)=>{p.set([n[o[e]],n[o[e]+1],n[o[e]+2],P(e*1.37)],t*4),m[t]=n[o[e]+1]});let h=new u;return h.setAttribute(`position`,f(n)),h.setAttribute(`normal`,f(e.normal)),h.setAttribute(`tint`,f(e.tint)),h.setAttribute(`piece`,new a(p,4)),h.setAttribute(`turn`,new a(m,1)),h.setAttribute(`st`,new a(new Float32Array(c.length*2),2)),h.setAttribute(`hem`,new a(new Float32Array(c.length),1)),h.setIndex(new a(d,1)),h}function et(t,r,i){let a=d(t),o=a?Array.from({length:a.heads},()=>a):`peony.iris.lily.rose.sunflower.princess.hydrangea.dahlia.tulip.daisy.lotus.poppy.calla.spider-lily.cherry-blossom.lavender.rose.daisy.princess.iris.lavender.peony.lily.cherry-blossom.daisy.dahlia.lavender.tulip.poppy.daisy.lavender.rose.sego-lily.daisy`.split(`.`).map(e=>d(e)),c=!a&&!!r;if(c){let e=Object.entries(r).flatMap(([e,t],n)=>Array.from({length:t},(r,i)=>({id:e,at:(i+.5)/t+n*.011})));o.splice(0,o.length,...e.sort((e,t)=>e.at-t.at).map(e=>d(e.id)))}let l=new Map([...new Set(o)].map(e=>[e,g(e,i,!a)]));o.forEach((e,t)=>o[t]=l.get(e));let u=o.length,f=c?o.reduce((e,t)=>e+1/t.heads,0):1,p=Math.min(1,.16+f),m=c?Math.max(.86,Math.min(1.4,f**-.3)):1,h=e=>e.skin?e.scale:e.id===`lavender`||e.id===`cherry-blossom`?1.8*e.scale:0;return o.map((t,r)=>{let i=a||c?r:r*13%u,o=Math.sqrt((i+.5)/u)*(.45+.55*p),l=i*N+.6,d=h(t),f=P(r+5)-.5,g,_,v;if(d){let t=Math.cos(l)*o*3.3,n=Math.sin(l)*o*1.25,r=3.75-1.5*Math.abs(Math.cos(l)*o)**1.7-.35*o*o-.28*Math.max(0,n)+f*.62;_=e(t*.27,1,n*.3).normalize(),g=e(t,r,n).addScaledVector(_,-d),v=n}else{let r=1-1.42*p*((i+.5)/u),a=Math.sqrt(1-r*r),o=e(Math.cos(l)*a,r,Math.sin(l)*a),s=2.5-.42*t.scale;g=e(o.x*s,1.32+o.y*1.42+f*.16,o.z*1.5);let c=e(o.x*.75,o.y*.8+.25,o.z).normalize();_=e(g.x*.3,1,g.z*.34).normalize().lerp(c,n(.18+t.tilt/1.15)).normalize(),v=o.z*.9+o.y*.7}let y=t.scale*(a?1:.9*m)*(.92+.16*P(r*3)),x=e(Math.cos(l)*o*.2,M,Math.sin(l)*o*.16),S=e(Math.cos(l)*o*.5,le-.16*P(r*7),Math.sin(l)*o*.36),C=[];for(let e=0;e<=6;e++)C.push(S.clone().lerp(x,1-(1-e/7)**1.5));for(let t=0;t<=20;t++){let n=t/20;C.push(e(x.x+(g.x-x.x)*n**1.55,x.y+(g.y-x.y)*n,x.z+(g.z-x.z)*n**1.4))}let ee=(.6+.45*s(-1,.9,v))*(d?.74+.36*P(r*23):.92+.1*P(r*23));return{bloom:t,base:g,axis:_,size:y,spin:t.skin?(P(r*13)-.5)*.7:P(r*13)*b,shade:ee,birth:P(r*17),stem:C}})}function R(e,t,n,r=5){let i=new m(e),a=Math.max(8,e.length*3),o=i.computeFrenetFrames(a,!1),s=Array.from({length:a+1},(e,t)=>i.getPointAt(t/a));return{grid:[r,a],order:0,tone:(e,t)=>n(t),at(e,n){let r=Math.min(a-1,Math.floor(n*a)),i=n*a-r,c=e=>e[r].clone().lerp(e[r+1],i);return c(s).addScaledVector(c(o.normals),Math.cos(e*b)*t).addScaledVector(c(o.binormals),Math.sin(e*b)*t)}}}var z=(e,t,n)=>e*n.folds+n.seed*5+.9*Math.sin(t*2.6+e*2+n.seed)+.35*Math.sin(t*7+n.seed*2);function B(t){return{grid:[110,34],order:t.layer,tone:(e,n)=>{let r=e*2-1,i=z(r,n,t),a=s(-.5,.5,Math.cos(i))*(.72+.28*Math.sin(i*.37+t.seed*9)),o=Math.exp(-((Math.sin(i)-1)**2)*260)+.6*Math.exp(-((Math.sin(i)+1)**2)*420),c=s(.955,.985,n)+s(.955,.985,Math.abs(r));return F(t.tone[1],t.tone[0],.04+.6*a*s(0,.35,n)+.75*o*s(.02,.2,n)+.7*c)},at(n,r){let i=n*2-1,a=t.middle+i*t.span,o=Math.max(0,1-Math.abs(Math.abs(i)-t.peak)/.62),c=r*(t.low+(t.high-t.low)*o**1.1+.07*Math.sin(i*9+t.seed)+.045*Math.sin(i*23+t.seed*3)),l=Math.sin(z(i,r,t))*.075*r**1.1,u=(.14+.42*o**3)*s(.6,1,r)**2,d=.2+t.layer*.028+t.flare*(c/2.9)**.92+l+u;return e(Math.cos(a)*d*1.06,M+c,Math.sin(a)*d*.74)}}}function V(e){let t=f/2,n=[e.pale,e.paper],r=[F(e.paper,e.pale,.6),e.deep.clone().multiplyScalar(1.1)];return[B({middle:-f/2,span:1.75,low:2.55,high:3.05,peak:.55,flare:2.5,folds:17,seed:1.3,tone:n,clear:1,layer:0}),B({middle:t+1.32,span:1.42,low:1.35,high:2.62,peak:.34,flare:2.62,folds:15,seed:2.2,tone:r,clear:.86,layer:1}),B({middle:t-1.3,span:1.42,low:1.32,high:2.74,peak:.3,flare:2.66,folds:14,seed:3.9,tone:r,clear:.86,layer:2}),B({middle:t,span:1.02,low:1.3,high:1.42,peak:.6,flare:2.15,folds:9,seed:.4,tone:[F(e.paper,e.pale,.2),F(e.deep,e.paper,.42)],clear:.8,layer:3})]}var H=t=>({...t,tone(n,r){let i=t.tone(n,r);return e(.84,.67,.5).multiplyScalar(.44+.56*Math.max(i.x,i.y,i.z))}}),tt=(e,t)=>{let n=[...V(e),U(e)];return t===`kraft`?n.map(H):n};function U(t){return{grid:[72,8],order:4,tone:(e,n)=>F(t.deep,t.pale,.28+.5*(.5+.5*Math.sin(e*b*9))+.25*s(.9,1,n)),at(t,n){let r=t*b,i=.55+.42*Math.abs((t*9+.25)%1*2-1)+.16*Math.sin(r*2+1),a=.2+.42*n**.9*(.9+.2*Math.sin(r*9));return e(Math.cos(r)*a,-1.98-n*i,Math.sin(r)*a*.86)}}}function nt(t){let n=(n,r,i)=>({grid:[36,6],order:0,tone:(e,n)=>F(t.ribbon.clone().multiplyScalar(.6),t.pale,.5+.5*Math.cos(n*b-1)),at(t,a){let o=t*b,s=a*b,c=r+Math.cos(s)*i;return e(Math.cos(o)*c,M+n+Math.sin(s)*i*1.2+.03*Math.sin(o+n*30),Math.sin(o)*c*.88)}}),r=(e,n)=>R(e,n,e=>F(t.ribbon,t.pale,.2+.3*e),4);return[n(.09,.25,.05),n(0,.27,.055),n(-.09,.25,.05),r([e(.05,M,.27),e(-.24,-1.73,.42),e(-.42,-1.89,.4),e(-.05,M,.3)],.034),r([e(.05,M,.27),e(.32,-1.71,.42),e(.5,-1.9,.4),e(.1,M,.3)],.034),r([e(.05,M,.3),e(-.1,-2.17,.5),e(-.2,-2.5,.56)],.03)]}var W=`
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
${ce}${k}
#endif
${x}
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
}`,rt=`
vec3 shade(vec3 tint,vec3 n,vec3 eye){
  vec3 V=normalize(-eye);
  vec3 N=normalize(n);if(dot(N,V)<0.)N=-N;
  vec3 L=normalize(vec3(-.5,.74,.6));
  float key=max(0.,dot(N,L));
  float wrap=.5+.5*dot(N,normalize(vec3(.65,.1,.5)));
  float edge=pow(1.-max(0.,dot(N,V)),2.6);
  float gloss=pow(max(0.,dot(N,normalize(L+V))),24.);
  return tint*(.27+.86*key+.2*wrap)+tint*edge*.22+vec3(.10)*gloss;
}`+_+j+A+`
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
}`,it=.05,at=W+`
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
}`,ot=W+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
varying float up;
void main(){
  up=turn-(1.35*smoothstep(0.,1.25,clock));
  finish(swing(position),normal,tint+vec3(.5,.48,.62)*exp(-up*up*900.)*(1.-smoothstep(1.2,1.7,clock)));
}`,st=rt.replace(/void main\(\)\{(?![\s\S]*void main)/,`varying float up;
void main(){
  if(up>0.)discard;`),ct=W+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
uniform float begin,run;
void main(){
  // The sheet climbs out of the knot, its edge still curled over.
  float g=smoothstep(0.,1.,(clock-begin)/1.05);
  float v=turn;
  vec3 p=position;
  float rise=p.y-(${M.toFixed(2)});
  p.y=${M.toFixed(2)}+rise*g;
  p.xz*=mix(.3,1.,g*g);
  float curl=(1.-g)*v*v;
  p.xz*=1.+curl*.7;
  p.y-=curl*.5*sign(rise);
  finish(swing(p),normal,tint*(1.+.7*(1.-g)*v));
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`,lt=W+`
attribute vec3 tint;
uniform float begin;
void main(){
  float g=smoothstep(0.,1.,(clock-begin)/.55);
  vec3 knot=vec3(0.,${M.toFixed(2)},.2);
  finish(swing(mix(knot,position,g)),normal,tint);
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`,ut=`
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
}`,dt=`
varying float shine;varying float dust;
uniform vec3 pale;
void main(){
  if(shine<.02)discard;
  vec2 q=abs(gl_PointCoord*2.-1.);
  float r=length(q);
  float i=dust>.5?1.-smoothstep(.4,1.,r):exp(-r*7.)*1.1+exp(-min(q.x,q.y)*34.)*pow(max(0.,1.-r),1.6);
  gl_FragColor=vec4(mix(pale,vec3(1.),.6)*1.25,clamp(i*shine,0.,1.));
}`;function en(t,n,r){let i=t.width=640,a=t.height=960,o=t.getContext(`2d`);o.fillStyle=I(r.tag),o.fillRect(0,0,i,a);let s=o.createLinearGradient(0,0,i,a);s.addColorStop(0,`#ffffff3a`),s.addColorStop(.5,`#ffffff00`),s.addColorStop(1,I(r.ink)+`40`),o.fillStyle=s,o.fillRect(0,0,i,a);let c=ne(n,`bloomwithgrace`);o.font=`500 25px `+S,o.textBaseline=`middle`,o.fillStyle=I(F(r.tag,e(1,1,1),.62));let l=o.measureText(`m`).width;for(let e=0,t=0;e<a/25;e++){let n=``;for(;n.length*l<i+40;)n+=c[t++%c.length];o.fillText(n,-6,e*25+12)}o.strokeStyle=I(r.ink)+`70`,o.lineWidth=3,o.strokeRect(26,26,i-52,a-52),o.fillStyle=I(r.ink),o.beginPath(),o.arc(i/2,82,25,0,b),o.fill(),o.lineWidth=9,o.strokeStyle=I(F(r.tag,e(1,1,1),.5)),o.stroke();let u=n.trim();if(!u)return;let d=112,f=[],p=[i-92,a-230];for(;d>26;d-=3){o.font=`700 `+d+`px `+S;let e=u.split(/\s+/).every(e=>d<=44||o.measureText(e).width<=p[0]);if(f=C(u,e=>o.measureText(e.trimEnd()).width<=p[0]),e&&f.length*d*1.28<=p[1])break}o.textAlign=`center`;let m=d*1.28,h=150+(a-150-46)/2-(f.length-1)*m/2;for(let e of f)o.strokeStyle=I(r.tag),o.lineJoin=`round`,o.lineWidth=d*.34,o.strokeText(e,i/2,h),o.fillStyle=I(r.ink),o.fillText(e,i/2,h),h+=m}var tn=6.4;function G(f,m,g,_,x,S,C,E){let ce=d(f),k=ue(re(f,C,E)),A=new te,j={value:0},N=g.uniforms,I={value:0},z={loose:I,typed:g.composite.typed,clock:j,time:N.time,breeze:N.breeze,firm:g.composite.firm,...g.sun},B={...z,pixels:N.pixels,grainSize:N.grainSize,density:N.density,touch:N.touch,aspect:N.aspect,force:N.force,pointer:N.pointer},V=(e,t={},n=rt)=>new o({vertexShader:e,fragmentShader:n,side:2,uniforms:{...z,clear:{value:1},silk:{value:.12},petal:{value:0},...t}}),H=[],U=(e,t,n=1)=>(H.push({mesh:e,scale:n,count:Math.round(t*(D()?.6:1))}),e),W=(e,t)=>{if(!(e instanceof y))return t;let n=new y;for(let[e,r]of Object.entries(t.attributes))n.setAttribute(e,r);for(let t of[`spot`,`pose`,`fate`])n.setAttribute(t,e.getAttribute(t));return n.instanceCount=e.instanceCount,n},G=0;function nn(){if(G!==g.typeScale){G=g.typeScale;for(let e of H){e.type&&(e.type.geometry.dispose(),e.type.material.dispose(),e.type.removeFromParent());let t=e.mesh.geometry,n=v(t,it*G/e.scale,6e4),r=e.mesh.material,i=r.vertexShader===ot?ie.replace(`void main(){`,`varying float up;
void main(){
  if(up>0.)discard;`):ie;e.type=new l(W(t,n),new o({vertexShader:r.vertexShader,fragmentShader:i,transparent:!0,defines:{TYPE:1},uniforms:{...r.uniforms,...B,...g.type,unit:N.unit,typeSize:{value:n.userData.gap*e.scale*1.52}}})),e.type.frustumCulled=!1,e.type.renderOrder=e.mesh.renderOrder+.05,A.add(e.type)}}}function rn(){for(let e of H){if(e.points)continue;let t=e.mesh.geometry,n=se(t,e.count),r=e.mesh.material;e.points=new l(W(t,n),new o({vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,transparent:!0,depthWrite:!!r.uniforms.petal.value,defines:{GRAIN:1},uniforms:{...r.uniforms,...B}})),e.points.frustumCulled=!1,e.points.renderOrder=e.mesh.renderOrder+.05,A.add(e.points)}}A.userData.animate=()=>{I.value=+(g.look===`particles`),I.value&&rn(),g.look===`ascii`&&nn();for(let e of H){e.points&&(e.points.visible=!!I.value),e.type&&(e.type.visible=g.look===`ascii`);let t=e.mesh.material;t.transparent=g.look!==`ascii`&&t.uniforms.clear.value<1}return()=>{}};let K=et(ce?f:ae,C,E);for(let t of new Set(K.map(e=>e.bloom))){let n=K.filter(e=>e.bloom===t),r=new y,a=t.head(),o=t.skin?de(t.skin(26e3)):L(a,1,O(a,9e5*n.length/K.length,n.length));for(let[e,t]of Object.entries(o.attributes))r.setAttribute(e,t);r.setIndex(o.index);let s=new Float32Array(n.length*4),c=new Float32Array(n.length*4),l=new Float32Array(n.length*3);n.forEach((n,r)=>{let i=new w().setFromUnitVectors(e(0,1,0),n.axis);i.multiply(new w().setFromAxisAngle(e(0,1,0),t.id===`calla`?(P(r)-.5)*1.4:n.spin)),s.set([n.base.x,n.base.y,n.base.z,n.size],r*4),c.set([i.x,i.y,i.z,i.w],r*4),l.set([n.birth,n.shade,P(r*31+t.name.length)],r*3)}),r.setAttribute(`spot`,new T(s,4)),r.setAttribute(`pose`,new T(c,4)),r.setAttribute(`fate`,new T(l,3)),r.instanceCount=n.length;let u=new i(r,V(at,{silk:{value:+!t.skin},petal:{value:1}}));u.frustumCulled=!1,A.add(U(u,Math.min(8e4,7e5/K.length),n.reduce((e,t)=>e+t.size,0)/n.length))}let q=[];K.forEach((n,i)=>{let a=s(-.1,.45,k.strong.z-k.strong.x),o=F(r(n.bloom.stem),k.strong,.1+.34*a).multiplyScalar(.72+.3*P(i)),c=F(o,e(.8,.85,1),.12);if(q.push(R(n.stem,n.bloom.heads>40?.026:.04,e=>F(c,o.clone().multiplyScalar(.62),s(.35,.8,e)))),n.bloom.heads>40)return;let l=n.bloom.leaf===`none`||n.bloom.leaf===`rose`?`oval`:n.bloom.leaf,[u]=t(l===`strap`?`oval`:l,()=>e(),0xffffff);for(let t of[0,1]){let r=n.stem[Math.round(n.stem.length*(.74+.12*t+.05*P(i+t)))],a=e(r.x,.4,r.z+.2).normalize(),o=Math.atan2(a.z,a.x)+(t?1:-1)*(.7+P(i*3+t)),s=.62+.2*P(i*5+t);q.push({...u,order:.5,tone:(e,t)=>u.tone(e,t).multiply(c).multiplyScalar(.85),at:(t,n)=>u.at(t,n,1).multiplyScalar(s).applyAxisAngle(e(0,1,0),-o).add(r)})}});let an=L(q,1,O(q,16e4)),on=an.getAttribute(`position`),sn=an.getAttribute(`turn`);for(let e=0;e<sn.count;e++)sn.setX(e,(on.getY(e)-le+.2)/7.449999999999999);let cn=new i(an,V(ot,{petal:{value:1}},st));cn.frustumCulled=!1,A.add(U(cn,9e4)),tt(k,S).forEach((e,t)=>{let n=L([e],1,D()?1.6:2.6),r=n.getAttribute(`turn`),a=n.getAttribute(`st`);for(let e=0;e<r.count;e++)r.setX(e,a.getX(e));let o=[1,.8,.8,.6,1][t],s=V(ct,{begin:{value:2.75+[.1,.2,.3,.42,0][t]},clear:{value:o},petal:{value:1}});o<1&&(s.transparent=!0);let c=new i(n,s);c.frustumCulled=!1,c.renderOrder=1+t*.1,A.add(U(c,[13e4,1e5,1e5,4e4,24e3][t]))});let ln=new i(L(nt(k),1,2.4),V(lt,{begin:{value:3.75}}));ln.renderOrder=2,ln.frustumCulled=!1;let un=new i(L([R([e(.12,-2,.3),e(.7,-2.7,.62),e(1.5,-3.5,.6),e(2.5,-3.9699999999999998,.3),e(3.5,-4.15,0)],.026,e=>F(k.pale,k.ribbon,.35+.65*e),4)],1,2.4),V(lt,{begin:{value:4}}));un.renderOrder=2,un.frustumCulled=!1,A.add(U(ln,14e3),U(un,6e3));let dn=document.createElement(`canvas`);en(dn,m,k);let J=new oe(dn);J.colorSpace=``,J.anisotropy=8;let Y=1.06,er=Y*1.5,tr=new h(Y,er,1,1);tr.translate(0,-.665,0);let X=new i(tr,new o({side:2,blending:0,uniforms:{map:{value:J},clock:j,back:{value:k.tag.clone().multiplyScalar(.8)}},vertexShader:`varying vec2 st;varying float glint;uniform float clock;void main(){st=uv;vec4 w=modelMatrix*vec4(position,1.);float d=w.x*.8+w.y*.6-((clock-4.75)*7.-4.5);glint=exp(-d*d*1.1)*step(4.7,clock);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D map;uniform vec3 back;varying vec2 st;varying float glint;void main(){vec2 q=min(st,1.-st)*vec2(1.,1.5);if(q.x+q.y<.09)discard;vec3 c=gl_FrontFacing?texture2D(map,st).rgb:back;gl_FragColor=vec4(c+glint*.18,.5);}`}));X.renderOrder=3,X.frustumCulled=!1;let nr=new i(L([R([e(.08,M,.34),e(.3,-2.07,.62),e(.46,-2.27,.72)],.02,()=>k.pale,4)]),V(lt,{begin:{value:4}}));nr.frustumCulled=!1,A.add(U(nr,1500),X);let Z=0,Q=!1,rr=e(.46,-2.25,.74),ir=new w,ar=new w,or=new w;X.userData.animate=()=>{let t=g.uniforms.time.value,n=s(4.05,4.75,j.value);X.visible=n>0;let r=Math.exp(-Math.max(0,j.value-4.4)*1.3)*Math.sin((j.value-4.4)*6)*.5;ir.setFromEuler(new ee(-.08,.12,.3+r+.035*Math.sin(t*1.3)));let i=Z*Z*(3-2*Z);A.getWorldQuaternion(or).invert();let a=g.width<g.height*.75,o=Math.min(3.3,g.width*.72/Y/1.25,g.height*.52/er/1.25)/g.zoom,c=e(0,(er/2-.13)*o+(a?.35:0),5).applyQuaternion(or);return X.position.copy(rr).lerp(c,i),X.quaternion.copy(ir).slerp(ar.copy(or),i),X.scale.setScalar((.2+.8*n)*(1+(o-1)*i)),X.updateMatrixWorld(!0),()=>{}};let sr=new Float32Array(330),cr=new Float32Array(440);for(let e=0;e<110;e++){let t=e>=46,n=P(e)*b,r=Math.sqrt(P(e+300));sr.set(t?[(P(e+7)-.5)*7.4,2.5+1.9*P(e+90),-1.6-P(e)]:[Math.cos(n)*r*2.9,-2.2+5.6*P(e+40),.7+.6*P(e+9)],e*3),cr.set([P(e+60),+!!t,P(e+200),0],e*4)}let lr=new u;lr.setAttribute(`position`,new a(sr,3)),lr.setAttribute(`fate`,new a(cr,4));let $=new l(lr,new o({vertexShader:ut,fragmentShader:dt,transparent:!0,depthWrite:!1,uniforms:{...z,unit:g.uniforms.unit,pale:{value:k.pale}}}));$.renderOrder=4,$.frustumCulled=!1,A.add($),A.position.y=.14;let ur=m,dr=()=>g.dress(1,ne(ur,`bloomwithgrace`),new p(k.strong.x,k.strong.y,k.strong.z).getHex(c));return dr(),{group:A,tick(e){j.value+=e,Z=n(Z+(Q?1:-1)*Math.max(e,1/240)*2.6)},replay(){j.value=0,Q=!1,Z=0},settle(){j.value=Math.max(j.value,tn)},write(e){ur=e,en(dn,e,k),J.needsUpdate=!0,dr()},finished:()=>j.value>=tn,time:()=>j.value,read(e,t){Q=e,e&&(j.value=Math.max(j.value,tn)),t&&(Z=Number(e))},reading:()=>Q,sway:()=>.75*(1-Z),hit(t,n){if(!X.visible)return!1;let r=[[-1,.13],[1,.13],[1,-1.46],[-1,-1.46]].map(([t,n])=>X.localToWorld(e(t*Y/2,n,0)).project(g.camera)),i=.03,a=r.map(e=>e.x),o=r.map(e=>e.y);return t>Math.min(...a)-i&&t<Math.max(...a)+i&&n>Math.min(...o)-i&&n<Math.max(...o)+i}}}function nn(e,t,n,i){let a=re(e,n,i),o=ue(a),s=et(e,n,i);return{hue:a,heads:s,green:[...s.map((e,t)=>{let n=F(r(e.bloom.stem),o.strong,.1).multiplyScalar(.8+.25*P(t));return R(e.stem,.04,()=>n)}),...tt(o,t),...nt(o)]}}[...E.map(e=>e.id)];export{k as a,A as i,j as n,D as o,nn as posy,ce as r,se as s,L as solid,O as t,G as wrappedBouquet};