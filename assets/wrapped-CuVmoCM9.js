import{$ as e,B as t,C as n,D as r,E as i,F as a,I as o,Nt as s,P as c,Qt as l,R as u,S as d,T as f,Tt as p,Yt as m,_ as h,b as g,c as _,ct as v,d as y,kn as b,n as ee,qt as x,rt as te,st as S,t as ne,u as re,v as C,w,x as ie,y as T}from"./index-BO_uJD9I.js";function ae(e,t,n=.1){let r=e.getAttribute(`position`).array,i=e.getIndex().array,o=i.length/3,s=new Float32Array(o),l=0;for(let e=0;e<o;e++){let[t,n,a]=[i[e*3]*3,i[e*3+1]*3,i[e*3+2]*3],o=r[n]-r[t],c=r[n+1]-r[t+1],u=r[n+2]-r[t+2],d=r[a]-r[t],f=r[a+1]-r[t+1],p=r[a+2]-r[t+2];l+=Math.hypot(c*p-u*f,u*d-o*p,o*f-c*d),s[e]=l}let u=179,d=()=>(u=Math.imul(u,1664525)+0x3c6ef35f>>>0)/4294967296,f=Object.entries(e.attributes).filter(([,e])=>!(e instanceof S)).map(([e,n])=>({name:e,size:n.itemSize,from:n.array,to:new Float32Array(t*n.itemSize)})),p=new Float32Array(t*3),m=0;for(let e=0;e<t;e++){let r=(e+d())/t*l;for(;m<o-1&&s[m]<r;)m++;let a=d(),c=d();a+c>1&&(a=1-a,c=1-c);let u=1-a-c,[h,g,_]=[i[m*3],i[m*3+1],i[m*3+2]];for(let t of f){let n=t.size;for(let r=0;r<n;r++)t.to[e*n+r]=t.from[h*n+r]*u+t.from[g*n+r]*a+t.from[_*n+r]*c}let v=d(),y=v<.05?n*d()**1.8:0;if(y){let t=[(d()-.5)*2*y,(d()-.5)*2*y,(d()-.5)*2*y];for(let n of f)if(n.name===`position`||n.name===`bud`)for(let r=0;r<3;r++)n.to[e*3+r]+=t[r]}p[e*3]=v>.998?-1.15:y?.3+.5*d():.66+.7*d(),p[e*3+1]=.72+.5*d(),p[e*3+2]=d()}let h=new a;for(let e of f)h.setAttribute(e.name,new c(e.to,e.size));return h.setAttribute(`mote`,new c(p,3)),h}var E=()=>innerWidth<=760||innerHeight<=550,D=(e,t,n=1)=>{let r=e.reduce((e,t)=>e+t.grid[0]*t.grid[1]*2,0)*n;return Math.max(1,Math.min(4,Math.sqrt(t*(E()?.45:1)/r)))},O=`
void glowPoint(vec3 mote,float pixels,float grainSize,float time,float z,out float spark,out float size){
  spark=step(mote.x,0.);
  float shine=pow(max(0.,sin(time*2.+mote.z*135.)),6.);
  // Soft and never tiny: hard specks a pixel wide flicker whenever they move.
  size=max(3.4,1.5*grainSize*pixels*abs(mote.x)*20./z)*(1.+spark*(1.6+shine*4.));
  spark*=.32+shine;
}
`,oe=`
float glowDot(float spark){
  vec2 q=abs(gl_PointCoord*2.-1.);float r=length(q);
  if(r>1.)discard;
  float a=spark>.01?exp(-r*5.)+pow(1.-min(q.x,q.y),19.)*(1.-r):exp(-r*r*2.4)*(1.-smoothstep(.75,1.,r));
  if(a<.01)discard;
  return a;
}
`,k=-1.95,se=-4.05,A=2.39996,j=e=>{let t=Math.sin(e*91.7+3.1)*24634.6345;return t-Math.floor(t)},M=(e,t,n)=>e.clone().lerp(t,w(n));function ce(e){let t=n(e),i=t.x*.3+t.y*.59+t.z*.11,a=t.clone().sub(r(i,i,i)).multiplyScalar(1.05).addScalar(i);return{pale:M(a,r(.95,.94,1),.46),paper:M(a,r(.7,.7,.92),.2),deep:a.clone().multiplyScalar(.34),ribbon:a.clone().multiplyScalar(.92),tag:M(a,r(.86,.85,.98),.52),ink:a.clone().multiplyScalar(.2),strong:a}}var N=e=>`#`+[e.x,e.y,e.z].map(e=>Math.round(w(e)*255).toString(16).padStart(2,`0`)).join(``);function P(e,t=1,n=1){let i=e.map(e=>({...e,grid:e.grid.map(e=>Math.round(e*n))})),o=0,s=0;for(let{grid:e}of i)o+=(e[0]+1)*(e[1]+1),s+=e[0]*e[1];let l=new Float32Array(o*3),u=new Float32Array(o*3),d=new Float32Array(o*3),f=new Float32Array(o*4),p=new Float32Array(o*2),m=new Float32Array(o),h=new Uint32Array(s*6),g=0,_=0;i.forEach((e,n)=>{let[i,a]=e.grid,o=g,s=r(),c=[];for(let n=0;n<=a;n++)for(let r=0;r<=i;r++)c.push(e.at(r/i,n/a,t));for(let e of c)s.addScaledVector(e,1/c.length);let v=(e,t)=>c[Math.min(a,Math.max(0,t))*(i+1)+Math.min(i,Math.max(0,e))];for(let t=0;t<=a;t++)for(let r=0;r<=i;r++){let o=v(r,t),c=v(r+1,t).clone().sub(v(r-1,t)),h=v(r,t+1).clone().sub(v(r,t-1));if(c.lengthSq()<1e-9){let e=t===0?1:t-1;c.copy(v(r+1,e)).sub(v(r-1,e))}let _=c.cross(h).normalize(),y=e.tone(r/i,t/a);l.set([o.x,o.y,o.z],g*3),u.set([_.x,_.y,_.z],g*3),d.set([y.x,y.y,y.z],g*3),f.set([s.x,s.y,s.z,j(n*1.37)],g*4),m[g]=e.order,p.set([t/a,r/i],g*2),g++}for(let e=0;e<a;e++)for(let t=0;t<i;t++){let n=o+e*(i+1)+t,r=n+i+1;h.set([n,n+1,r,n+1,r+1,r],_),_+=6}});let v=new a;return v.setAttribute(`position`,new c(l,3)),v.setAttribute(`normal`,new c(u,3)),v.setAttribute(`tint`,new c(d,3)),v.setAttribute(`piece`,new c(f,4)),v.setAttribute(`turn`,new c(m,1)),v.setAttribute(`st`,new c(p,2)),v.setIndex(new c(h,1)),v}function le(e,t=26){let{position:n,index:r}=e,i=n.length/3,o=Array.from({length:t},(e,t)=>Math.floor(j(t*3.1+2)*i)*3),s=new Map,l=[],u=[],d=new Uint32Array(r.length);for(let e=0;e<r.length;e+=3){let[i,a,c]=[0,1,2].map(t=>(n[r[e]*3+t]+n[r[e+1]*3+t]+n[r[e+2]*3+t])/3),f=0,p=1/0;o.forEach((e,t)=>{let r=(n[e]-i)**2+(n[e+1]-a)**2+(n[e+2]-c)**2;r<p&&([p,f]=[r,t])});for(let n=0;n<3;n++){let i=r[e+n]*t+f,a=s.get(i);a===void 0&&(s.set(i,a=l.length),l.push(r[e+n]),u.push(f)),d[e+n]=a}}let f=e=>new c(Float32Array.from({length:l.length*3},(t,n)=>e[l[Math.floor(n/3)]*3+n%3]),3),p=new Float32Array(l.length*4),m=new Float32Array(l.length);u.forEach((e,t)=>{p.set([n[o[e]],n[o[e]+1],n[o[e]+2],j(e*1.37)],t*4),m[t]=n[o[e]+1]});let h=new a;return h.setAttribute(`position`,f(n)),h.setAttribute(`normal`,f(e.normal)),h.setAttribute(`tint`,f(e.tint)),h.setAttribute(`piece`,new c(p,4)),h.setAttribute(`turn`,new c(m,1)),h.setAttribute(`st`,new c(new Float32Array(l.length*2),2)),h.setIndex(new c(d,1)),h}function ue(e,t,n){let a=T(e),o=a?Array.from({length:a.heads},()=>a):`peony.iris.lily.rose.sunflower.princess.hydrangea.dahlia.tulip.daisy.lotus.poppy.calla.spider-lily.cherry-blossom.lavender.rose.daisy.princess.iris.lavender.peony.lily.cherry-blossom.daisy.dahlia.lavender.tulip.poppy.daisy.lavender.rose.sego-lily.daisy`.split(`.`).map(e=>T(e)),s=!a&&!!t;if(s){let e=Object.entries(t).flatMap(([e,t],n)=>Array.from({length:t},(r,i)=>({id:e,at:(i+.5)/t+n*.011})));o.splice(0,o.length,...e.sort((e,t)=>e.at-t.at).map(e=>T(e.id)))}let c=new Map([...new Set(o)].map(e=>[e,h(e,n,!a)]));o.forEach((e,t)=>o[t]=c.get(e));let l=o.length,u=s?o.reduce((e,t)=>e+1/t.heads,0):1,d=Math.min(1,.16+u),p=s?Math.max(.86,Math.min(1.4,u**-.3)):1,m=e=>e.skin?e.scale:e.id===`lavender`||e.id===`cherry-blossom`?1.8*e.scale:0;return o.map((e,t)=>{let n=a||s?t:t*13%l,o=Math.sqrt((n+.5)/l)*(.45+.55*d),c=n*A+.6,u=m(e),h=j(t+5)-.5,g,_,v;if(u){let e=Math.cos(c)*o*3.3,t=Math.sin(c)*o*1.25,n=3.75-1.5*Math.abs(Math.cos(c)*o)**1.7-.35*o*o-.28*Math.max(0,t)+h*.62;_=r(e*.27,1,t*.3).normalize(),g=r(e,n,t).addScaledVector(_,-u),v=t}else{let t=1-1.42*d*((n+.5)/l),i=Math.sqrt(1-t*t),a=r(Math.cos(c)*i,t,Math.sin(c)*i),o=2.5-.42*e.scale;g=r(a.x*o,1.32+a.y*1.42+h*.16,a.z*1.5);let s=r(a.x*.75,a.y*.8+.25,a.z).normalize();_=r(g.x*.3,1,g.z*.34).normalize().lerp(s,w(.18+e.tilt/1.15)).normalize(),v=a.z*.9+a.y*.7}let y=e.scale*(a?1:.9*p)*(.92+.16*j(t*3)),b=r(Math.cos(c)*o*.2,k,Math.sin(c)*o*.16),ee=r(Math.cos(c)*o*.5,se-.16*j(t*7),Math.sin(c)*o*.36),x=[];for(let e=0;e<=6;e++)x.push(ee.clone().lerp(b,1-(1-e/7)**1.5));for(let e=0;e<=20;e++){let t=e/20;x.push(r(b.x+(g.x-b.x)*t**1.55,b.y+(g.y-b.y)*t,b.z+(g.z-b.z)*t**1.4))}let te=(.6+.45*f(-1,.9,v))*(u?.74+.36*j(t*23):.92+.1*j(t*23));return{bloom:e,base:g,axis:_,size:y,spin:e.skin?(j(t*13)-.5)*.7:j(t*13)*i,shade:te,birth:j(t*17),stem:x}})}function F(e,t,n,r=5){let a=new u(e),o=Math.max(8,e.length*3),s=a.computeFrenetFrames(o,!1),c=Array.from({length:o+1},(e,t)=>a.getPointAt(t/o));return{grid:[r,o],order:0,tone:(e,t)=>n(t),at(e,n){let r=Math.min(o-1,Math.floor(n*o)),a=n*o-r,l=e=>e[r].clone().lerp(e[r+1],a);return l(c).addScaledVector(l(s.normals),Math.cos(e*i)*t).addScaledVector(l(s.binormals),Math.sin(e*i)*t)}}}var I=(e,t,n)=>e*n.folds+n.seed*5+.9*Math.sin(t*2.6+e*2+n.seed)+.35*Math.sin(t*7+n.seed*2);function L(e){return{grid:[110,34],order:e.layer,tone:(t,n)=>{let r=t*2-1,i=I(r,n,e),a=f(-.5,.5,Math.cos(i))*(.72+.28*Math.sin(i*.37+e.seed*9)),o=Math.exp(-((Math.sin(i)-1)**2)*260)+.6*Math.exp(-((Math.sin(i)+1)**2)*420),s=f(.955,.985,n)+f(.955,.985,Math.abs(r));return M(e.tone[1],e.tone[0],.04+.6*a*f(0,.35,n)+.75*o*f(.02,.2,n)+.7*s)},at(t,n){let i=t*2-1,a=e.middle+i*e.span,o=Math.max(0,1-Math.abs(Math.abs(i)-e.peak)/.62),s=n*(e.low+(e.high-e.low)*o**1.1+.07*Math.sin(i*9+e.seed)+.045*Math.sin(i*23+e.seed*3)),c=Math.sin(I(i,n,e))*.075*n**1.1,l=(.14+.42*o**3)*f(.6,1,n)**2,u=.2+e.layer*.028+e.flare*(s/2.9)**.92+c+l;return r(Math.cos(a)*u*1.06,k+s,Math.sin(a)*u*.74)}}}function R(e){let t=d/2,n=[e.pale,e.paper],r=[M(e.paper,e.pale,.6),e.deep.clone().multiplyScalar(1.1)];return[L({middle:-d/2,span:1.75,low:2.55,high:3.05,peak:.55,flare:2.5,folds:17,seed:1.3,tone:n,clear:1,layer:0}),L({middle:t+1.32,span:1.42,low:1.35,high:2.62,peak:.34,flare:2.62,folds:15,seed:2.2,tone:r,clear:.86,layer:1}),L({middle:t-1.3,span:1.42,low:1.32,high:2.74,peak:.3,flare:2.66,folds:14,seed:3.9,tone:r,clear:.86,layer:2}),L({middle:t,span:1.02,low:1.3,high:1.42,peak:.6,flare:2.15,folds:9,seed:.4,tone:[M(e.paper,e.pale,.2),M(e.deep,e.paper,.42)],clear:.8,layer:3})]}var z=e=>({...e,tone(t,n){let i=e.tone(t,n);return r(.84,.67,.5).multiplyScalar(.44+.56*Math.max(i.x,i.y,i.z))}}),de=(e,t)=>{let n=[...R(e),et(e)];return t===`kraft`?n.map(z):n};function et(e){return{grid:[72,8],order:4,tone:(t,n)=>M(e.deep,e.pale,.28+.5*(.5+.5*Math.sin(t*i*9))+.25*f(.9,1,n)),at(e,t){let n=e*i,a=.55+.42*Math.abs((e*9+.25)%1*2-1)+.16*Math.sin(n*2+1),o=.2+.42*t**.9*(.9+.2*Math.sin(n*9));return r(Math.cos(n)*o,-1.98-t*a,Math.sin(n)*o*.86)}}}function tt(e){let t=(t,n,a)=>({grid:[36,6],order:0,tone:(t,n)=>M(e.ribbon.clone().multiplyScalar(.6),e.pale,.5+.5*Math.cos(n*i-1)),at(e,o){let s=e*i,c=o*i,l=n+Math.cos(c)*a;return r(Math.cos(s)*l,k+t+Math.sin(c)*a*1.2+.03*Math.sin(s+t*30),Math.sin(s)*l*.88)}}),n=(t,n)=>F(t,n,t=>M(e.ribbon,e.pale,.2+.3*t),4);return[t(.09,.25,.05),t(0,.27,.055),t(-.09,.25,.05),n([r(.05,k,.27),r(-.24,-1.73,.42),r(-.42,-1.89,.4),r(-.05,k,.3)],.034),n([r(.05,k,.27),r(.32,-1.71,.42),r(.5,-1.9,.4),r(.1,k,.3)],.034),n([r(.05,k,.3),r(-.1,-2.17,.5),r(-.2,-2.5,.56)],.03)]}var B=`
uniform float clock,time,breeze,firm,loose;
varying vec3 tone,facingN,eyeAt;
varying vec2 along;attribute vec2 st;
varying float glint;
#ifdef GRAIN
uniform float pixels,grainSize,density,touch,aspect,force;uniform vec2 pointer;
attribute vec3 mote;varying float spark;
${O}
#endif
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
  eyeAt=e.xyz;facingN=normalMatrix*n;tone=color;glint=sweep(p);along=st;
#ifndef GRAIN
  // Seen as light, a surface is only the shade behind its grains.
  e.z-=.03*loose;
#endif
  gl_Position=projectionMatrix*e;
#ifdef GRAIN
  if(mote.z>density){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
  // Points step aside for the pointer, as they do in the garden.
  vec2 delta=(gl_Position.xy/gl_Position.w-pointer)*vec2(aspect,1.);
  float near=exp(-dot(delta,delta)*27.)*touch;
  e.xy+=(delta*1.22+.1*vec2(sin(mote.z*135.),cos(mote.z*910.)))*near*force;e.z+=near*.23;
  gl_Position=projectionMatrix*e;
  tone*=mote.y;
  float size;glowPoint(mote,pixels,grainSize,time,-e.z,spark,size);
  gl_PointSize=size;
#endif
}`,nt=`
vec3 shade(vec3 tint,vec3 n,vec3 eye){
  vec3 V=normalize(-eye);
  vec3 N=normalize(n);if(dot(N,V)<0.)N=-N;
  vec3 L=normalize(vec3(-.5,.74,.6));
  float key=max(0.,dot(N,L));
  float wrap=.5+.5*dot(N,normalize(vec3(.65,.1,.5)));
  float edge=pow(1.-max(0.,dot(N,V)),2.6);
  float gloss=pow(max(0.,dot(N,normalize(L+V))),24.);
  return tint*(.27+.86*key+.2*wrap)+tint*edge*.22+vec3(.10)*gloss;
}`+_+oe+`
varying vec3 tone,facingN,eyeAt;
varying vec2 along;
varying float glint;
uniform float clear,firm,silk,loose;
#ifdef GRAIN
varying float spark;
#endif
void main(){
#ifdef GRAIN
  vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.5,.74,.6))));
  float rim=pow(1.-max(0.,dot(N,normalize(-eyeAt))),2.5);
  vec3 g=tone*(.5+.8*key+.3*rim)*(1.06-.4*pow(dot(tone,vec3(.333)),2.))+glint*(.5*tone+.16)+spark*vec3(1.,.85,.75);
  gl_FragColor=vec4(g,glowDot(spark));
  return;
#endif
  if(loose>.5){
    vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
    gl_FragColor=vec4(tone*(.2+.34*max(0.,dot(N,normalize(vec3(-.5,.74,.6))))),clear);
    return;
  }
  vec3 c=firm>.5?daylit(tone,facingN,eyeAt,along,silk):shade(tone,facingN,eyeAt);
  c+=glint*(.34*tone+.14);
  gl_FragColor=vec4(c,clear);
}`,rt=B+`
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
}`,it=B+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
varying float up;
void main(){
  up=turn-(1.35*smoothstep(0.,1.25,clock));
  finish(swing(position),normal,tint+vec3(.5,.48,.62)*exp(-up*up*900.)*(1.-smoothstep(1.2,1.7,clock)));
}`,at=nt.replace(/void main\(\)\{(?![\s\S]*void main)/,`varying float up;
void main(){
  if(up>0.)discard;`),ot=B+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
uniform float begin,run;
void main(){
  // The sheet climbs out of the knot, its edge still curled over.
  float g=smoothstep(0.,1.,(clock-begin)/1.05);
  float v=turn;
  vec3 p=position;
  float rise=p.y-(${k.toFixed(2)});
  p.y=${k.toFixed(2)}+rise*g;
  p.xz*=mix(.3,1.,g*g);
  float curl=(1.-g)*v*v;
  p.xz*=1.+curl*.7;
  p.y-=curl*.5*sign(rise);
  finish(swing(p),normal,tint*(1.+.7*(1.-g)*v));
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`,V=B+`
attribute vec3 tint;
uniform float begin;
void main(){
  float g=smoothstep(0.,1.,(clock-begin)/.55);
  vec3 knot=vec3(0.,${k.toFixed(2)},.2);
  finish(swing(mix(knot,position,g)),normal,tint);
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`,st=`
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
}`,ct=`
varying float shine;varying float dust;
uniform vec3 pale;
void main(){
  if(shine<.02)discard;
  vec2 q=abs(gl_PointCoord*2.-1.);
  float r=length(q);
  float i=dust>.5?1.-smoothstep(.4,1.,r):exp(-r*7.)*1.1+exp(-min(q.x,q.y)*34.)*pow(max(0.,1.-r),1.6);
  gl_FragColor=vec4(mix(pale,vec3(1.),.6)*1.25,clamp(i*shine,0.,1.));
}`;function lt(e,t,n){let a=e.width=640,o=e.height=960,s=e.getContext(`2d`);s.fillStyle=N(n.tag),s.fillRect(0,0,a,o);let c=s.createLinearGradient(0,0,a,o);c.addColorStop(0,`#ffffff3a`),c.addColorStop(.5,`#ffffff00`),c.addColorStop(1,N(n.ink)+`40`),s.fillStyle=c,s.fillRect(0,0,a,o);let l=re(t,`bloomwithgrace`);s.font=`500 25px `+y,s.textBaseline=`middle`,s.fillStyle=N(M(n.tag,r(1,1,1),.62));let u=s.measureText(`m`).width;for(let e=0,t=0;e<o/25;e++){let n=``;for(;n.length*u<a+40;)n+=l[t++%l.length];s.fillText(n,-6,e*25+12)}s.strokeStyle=N(n.ink)+`70`,s.lineWidth=3,s.strokeRect(26,26,a-52,o-52),s.fillStyle=N(n.ink),s.beginPath(),s.arc(a/2,82,25,0,i),s.fill(),s.lineWidth=9,s.strokeStyle=N(M(n.tag,r(1,1,1),.5)),s.stroke();let d=t.trim();if(!d)return;let f=112,p=[],m=[a-92,o-230];for(;f>26;f-=3){s.font=`700 `+f+`px `+y;let e=d.split(/\s+/).every(e=>f<=44||s.measureText(e).width<=m[0]);if(p=ee(d,e=>s.measureText(e.trimEnd()).width<=m[0]),e&&p.length*f*1.28<=m[1])break}s.textAlign=`center`;let h=f*1.28,g=150+(o-150-46)/2-(p.length-1)*h/2;for(let e of p)s.strokeStyle=N(n.tag),s.lineJoin=`round`,s.lineWidth=f*.34,s.strokeText(e,a/2,g),s.fillStyle=N(n.ink),s.fillText(e,a/2,g),g+=h}var H=6.4;function U(u,d,h,_,y,ee,C,O){let oe=T(u),A=ce(ne(u,C,O)),N=new te,I={value:0},L=h.uniforms,R={value:0},z={loose:R,clock:I,time:L.time,breeze:L.breeze,firm:h.composite.firm,...h.sun},et={...z,pixels:L.pixels,grainSize:L.grainSize,density:L.density,touch:L.touch,aspect:L.aspect,force:L.force,pointer:L.pointer},B=(e,t={},n=nt)=>new b({vertexShader:e,fragmentShader:n,side:2,uniforms:{...z,clear:{value:1},silk:{value:.12},...t}}),U=[],W=(e,t)=>(U.push({mesh:e,count:Math.round(t*(E()?.6:1))}),e);function ut(){for(let e of U){if(e.points)continue;let t=e.mesh.geometry,n=ae(t,e.count);if(t instanceof v){let e=new v;for(let[t,r]of Object.entries(n.attributes))e.setAttribute(t,r);for(let n of[`spot`,`pose`,`fate`])e.setAttribute(n,t.getAttribute(n));e.instanceCount=t.instanceCount,n=e}let r=e.mesh.material;e.points=new m(n,new b({vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,transparent:!0,depthWrite:!1,defines:{GRAIN:1},uniforms:{...r.uniforms,...et}})),e.points.frustumCulled=!1,e.points.renderOrder=e.mesh.renderOrder+.05,N.add(e.points)}}N.userData.animate=()=>{R.value=+(h.look===`particles`),R.value&&ut();for(let e of U)e.points&&(e.points.visible=!!R.value);return()=>{}};let G=ue(oe?u:ie,C,O);for(let e of new Set(G.map(e=>e.bloom))){let t=G.filter(t=>t.bloom===e),n=new v,i=e.head(),a=e.skin?le(e.skin(26e3)):P(i,1,D(i,9e5*t.length/G.length,t.length));for(let[e,t]of Object.entries(a.attributes))n.setAttribute(e,t);n.setIndex(a.index);let o=new Float32Array(t.length*4),c=new Float32Array(t.length*4),u=new Float32Array(t.length*3);t.forEach((t,n)=>{let i=new l().setFromUnitVectors(r(0,1,0),t.axis);i.multiply(new l().setFromAxisAngle(r(0,1,0),e.id===`calla`?(j(n)-.5)*1.4:t.spin)),o.set([t.base.x,t.base.y,t.base.z,t.size],n*4),c.set([i.x,i.y,i.z,i.w],n*4),u.set([t.birth,t.shade,j(n*31+e.name.length)],n*3)}),n.setAttribute(`spot`,new S(o,4)),n.setAttribute(`pose`,new S(c,4)),n.setAttribute(`fate`,new S(u,3)),n.instanceCount=t.length;let d=new s(n,B(rt,{silk:{value:+!e.skin}}));d.frustumCulled=!1,N.add(W(d,Math.min(7e4,62e4/G.length)))}let K=[];G.forEach((e,t)=>{let i=f(-.1,.45,A.strong.z-A.strong.x),a=M(n(e.bloom.stem),A.strong,.1+.34*i).multiplyScalar(.72+.3*j(t)),o=M(a,r(.8,.85,1),.12);if(K.push(F(e.stem,e.bloom.heads>40?.026:.04,e=>M(o,a.clone().multiplyScalar(.62),f(.35,.8,e)))),e.bloom.heads>40)return;let s=e.bloom.leaf===`none`||e.bloom.leaf===`rose`?`oval`:e.bloom.leaf,[c]=g(s===`strap`?`oval`:s,()=>r(),0xffffff);for(let n of[0,1]){let i=e.stem[Math.round(e.stem.length*(.74+.12*n+.05*j(t+n)))],a=r(i.x,.4,i.z+.2).normalize(),s=Math.atan2(a.z,a.x)+(n?1:-1)*(.7+j(t*3+n)),l=.62+.2*j(t*5+n);K.push({...c,order:.5,tone:(e,t)=>c.tone(e,t).multiply(o).multiplyScalar(.85),at:(e,t)=>c.at(e,t,1).multiplyScalar(l).applyAxisAngle(r(0,1,0),-s).add(i)})}});let q=P(K,1,D(K,16e4)),dt=q.getAttribute(`position`),en=q.getAttribute(`turn`);for(let e=0;e<en.count;e++)en.setX(e,(dt.getY(e)-se+.2)/7.449999999999999);let tn=new s(q,B(it,{},at));tn.frustumCulled=!1,N.add(W(tn,9e4)),de(A,ee).forEach((e,t)=>{let n=P([e],1,E()?1.6:2.6),r=n.getAttribute(`turn`),i=n.getAttribute(`st`);for(let e=0;e<r.count;e++)r.setX(e,i.getX(e));let a=[1,.8,.8,.6,1][t],o=B(ot,{begin:{value:2.75+[.1,.2,.3,.42,0][t]},clear:{value:a}});a<1&&(o.transparent=!0);let c=new s(n,o);c.frustumCulled=!1,c.renderOrder=1+t*.1,N.add(W(c,[12e4,6e4,6e4,26e3,16e3][t]))});let J=new s(P(tt(A),1,2.4),B(V,{begin:{value:3.75}}));J.renderOrder=2,J.frustumCulled=!1;let nn=new s(P([F([r(.12,-2,.3),r(.7,-2.7,.62),r(1.5,-3.5,.6),r(2.5,-3.9699999999999998,.3),r(3.5,-4.15,0)],.026,e=>M(A.pale,A.ribbon,.35+.65*e),4)],1,2.4),B(V,{begin:{value:4}}));nn.renderOrder=2,nn.frustumCulled=!1,N.add(W(J,14e3),W(nn,6e3));let rn=document.createElement(`canvas`);lt(rn,d,A);let Y=new o(rn);Y.colorSpace=``,Y.anisotropy=8;let X=1.06,an=X*1.5,on=new x(X,an,1,1);on.translate(0,-.665,0);let Z=new s(on,new b({side:2,blending:0,uniforms:{map:{value:Y},clock:I,back:{value:A.tag.clone().multiplyScalar(.8)}},vertexShader:`varying vec2 st;varying float glint;uniform float clock;void main(){st=uv;vec4 w=modelMatrix*vec4(position,1.);float d=w.x*.8+w.y*.6-((clock-4.75)*7.-4.5);glint=exp(-d*d*1.1)*step(4.7,clock);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D map;uniform vec3 back;varying vec2 st;varying float glint;void main(){vec2 q=min(st,1.-st)*vec2(1.,1.5);if(q.x+q.y<.09)discard;vec3 c=gl_FrontFacing?texture2D(map,st).rgb:back;gl_FragColor=vec4(c+glint*.18,.5);}`}));Z.renderOrder=3,Z.frustumCulled=!1;let sn=new s(P([F([r(.08,k,.34),r(.3,-2.07,.62),r(.46,-2.27,.72)],.02,()=>A.pale,4)]),B(V,{begin:{value:4}}));sn.frustumCulled=!1,N.add(W(sn,1500),Z);let Q=0,$=!1,cn=r(.46,-2.25,.74),ln=new l,un=new l,dn=new l;Z.userData.animate=()=>{let t=h.uniforms.time.value,n=f(4.05,4.75,I.value);Z.visible=n>0;let i=Math.exp(-Math.max(0,I.value-4.4)*1.3)*Math.sin((I.value-4.4)*6)*.5;ln.setFromEuler(new e(-.08,.12,.3+i+.035*Math.sin(t*1.3)));let a=Q*Q*(3-2*Q);N.getWorldQuaternion(dn).invert();let o=h.width<h.height*.75,s=Math.min(3.3,h.width*.72/X/1.25,h.height*.52/an/1.25)/h.zoom,c=r(0,(an/2-.13)*s+(o?.35:0),5).applyQuaternion(dn);return Z.position.copy(cn).lerp(c,a),Z.quaternion.copy(ln).slerp(un.copy(dn),a),Z.scale.setScalar((.2+.8*n)*(1+(s-1)*a)),Z.updateMatrixWorld(!0),()=>{}};let er=new Float32Array(330),tr=new Float32Array(440);for(let e=0;e<110;e++){let t=e>=46,n=j(e)*i,r=Math.sqrt(j(e+300));er.set(t?[(j(e+7)-.5)*7.4,2.5+1.9*j(e+90),-1.6-j(e)]:[Math.cos(n)*r*2.9,-2.2+5.6*j(e+40),.7+.6*j(e+9)],e*3),tr.set([j(e+60),+!!t,j(e+200),0],e*4)}let nr=new a;nr.setAttribute(`position`,new c(er,3)),nr.setAttribute(`fate`,new c(tr,4));let rr=new m(nr,new b({vertexShader:st,fragmentShader:ct,transparent:!0,depthWrite:!1,uniforms:{...z,unit:h.uniforms.unit,pale:{value:A.pale}}}));rr.renderOrder=4,rr.frustumCulled=!1,N.add(rr),N.position.y=.14;let ir=d,ar=()=>h.dress(1,re(ir,`bloomwithgrace`),new t(A.strong.x,A.strong.y,A.strong.z).getHex(p));return ar(),{group:N,tick(e){I.value+=e,Q=w(Q+($?1:-1)*Math.max(e,1/240)*2.6)},replay(){I.value=0,$=!1,Q=0},settle(){I.value=Math.max(I.value,H)},write(e){ir=e,lt(rn,e,A),Y.needsUpdate=!0,ar()},finished:()=>I.value>=H,time:()=>I.value,read(e,t){$=e,e&&(I.value=Math.max(I.value,H)),t&&(Q=Number(e))},reading:()=>$,sway:()=>.75*(1-Q),hit(e,t){if(!Z.visible)return!1;let n=[[-1,.13],[1,.13],[1,-1.46],[-1,-1.46]].map(([e,t])=>Z.localToWorld(r(e*X/2,t,0)).project(h.camera)),i=.03,a=n.map(e=>e.x),o=n.map(e=>e.y);return e>Math.min(...a)-i&&e<Math.max(...a)+i&&t>Math.min(...o)-i&&t<Math.max(...o)+i}}}function W(e,t,r,i){let a=ne(e,r,i),o=ce(a),s=ue(e,r,i);return{hue:a,heads:s,green:[...s.map((e,t)=>{let r=M(n(e.bloom.stem),o.strong,.1).multiplyScalar(.8+.25*j(t));return F(e.stem,.04,()=>r)}),...de(o,t),...tt(o)]}}[...C.map(e=>e.id)];export{ae as a,E as i,oe as n,W as posy,O as r,P as solid,D as t,U as wrappedBouquet};