import{C as e,Ct as t,Dn as n,Gt as r,I as i,M as a,N as o,P as s,R as c,S as l,T as u,Xt as d,Z as f,_ as p,at as m,b as h,c as g,d as _,g as v,jt as y,n as b,ot as x,qt as S,t as C,tt as ee,u as te,v as ne,w,x as T,y as re}from"./index-ZO0LnmOr.js";function ie(e,t,n=.1){let r=e.getAttribute(`position`).array,i=e.getIndex().array,s=i.length/3,c=new Float32Array(s),l=0;for(let e=0;e<s;e++){let[t,n,a]=[i[e*3]*3,i[e*3+1]*3,i[e*3+2]*3],o=r[n]-r[t],s=r[n+1]-r[t+1],u=r[n+2]-r[t+2],d=r[a]-r[t],f=r[a+1]-r[t+1],p=r[a+2]-r[t+2];l+=Math.hypot(s*p-u*f,u*d-o*p,o*f-s*d),c[e]=l}let u=179,d=()=>(u=Math.imul(u,1664525)+0x3c6ef35f>>>0)/4294967296,f=Object.entries(e.attributes).filter(([,e])=>!(e instanceof m)).map(([e,n])=>({name:e,size:n.itemSize,from:n.array,to:new Float32Array(t*n.itemSize)})),p=new Float32Array(t*3),h=0;for(let e=0;e<t;e++){let r=(e+d())/t*l;for(;h<s-1&&c[h]<r;)h++;let a=d(),o=d();a+o>1&&(a=1-a,o=1-o);let u=1-a-o,[m,g,_]=[i[h*3],i[h*3+1],i[h*3+2]];for(let t of f){let n=t.size;for(let r=0;r<n;r++)t.to[e*n+r]=t.from[m*n+r]*u+t.from[g*n+r]*a+t.from[_*n+r]*o}let v=d(),y=v<.05?n*d()**1.8:0;if(y){let t=[(d()-.5)*2*y,(d()-.5)*2*y,(d()-.5)*2*y];for(let n of f)if(n.name===`position`||n.name===`bud`)for(let r=0;r<3;r++)n.to[e*3+r]+=t[r]}p[e*3]=v>.998?-1.15:y?.3+.5*d():.66+.7*d(),p[e*3+1]=.72+.5*d(),p[e*3+2]=d()}let g=new o;for(let e of f)g.setAttribute(e.name,new a(e.to,e.size));return g.setAttribute(`mote`,new a(p,3)),g}var E=()=>innerWidth<=760||innerHeight<=550,D=(e,t,n=1)=>{let r=e.reduce((e,t)=>e+t.grid[0]*t.grid[1]*2,0)*n;return Math.max(1,Math.min(4,Math.sqrt(t*(E()?.45:1)/r)))},O=`
void glowPoint(vec3 mote,float pixels,float grainSize,float time,float z,out float spark,out float size){
  spark=step(mote.x,0.);
  float shine=pow(max(0.,sin(time*2.+mote.z*135.)),6.);
  // Soft and never tiny: hard specks a pixel wide flicker whenever they move.
  size=max(3.4,1.5*grainSize*pixels*abs(mote.x)*20./z)*(1.+spark*(1.6+shine*4.));
  spark*=.32+shine;
}
`,k=`
float glowDot(float spark){
  vec2 q=abs(gl_PointCoord*2.-1.);float r=length(q);
  if(r>1.)discard;
  float a=spark>.01?exp(-r*5.)+pow(1.-min(q.x,q.y),19.)*(1.-r):exp(-r*r*2.4)*(1.-smoothstep(.75,1.,r));
  if(a<.01)discard;
  return a;
}
`,A=-1.95,ae=-4.05,j=2.39996,M=e=>{let t=Math.sin(e*91.7+3.1)*24634.6345;return t-Math.floor(t)},N=(e,t,n)=>e.clone().lerp(t,l(n));function oe(e){let t=T(e),n=t.x*.3+t.y*.59+t.z*.11,r=t.clone().sub(u(n,n,n)).multiplyScalar(1.05).addScalar(n);return{pale:N(r,u(.95,.94,1),.46),paper:N(r,u(.7,.7,.92),.2),deep:r.clone().multiplyScalar(.34),ribbon:r.clone().multiplyScalar(.92),tag:N(r,u(.86,.85,.98),.52),ink:r.clone().multiplyScalar(.2),strong:r}}var P=e=>`#`+[e.x,e.y,e.z].map(e=>Math.round(l(e)*255).toString(16).padStart(2,`0`)).join(``);function F(e,t=1,n=1){let r=e.map(e=>({...e,grid:e.grid.map(e=>Math.round(e*n))})),i=0,s=0;for(let{grid:e}of r)i+=(e[0]+1)*(e[1]+1),s+=e[0]*e[1];let c=new Float32Array(i*3),l=new Float32Array(i*3),d=new Float32Array(i*3),f=new Float32Array(i*4),p=new Float32Array(i*2),m=new Float32Array(i),h=new Uint32Array(s*6),g=0,_=0;r.forEach((e,n)=>{let[r,i]=e.grid,a=g,o=u(),s=[];for(let n=0;n<=i;n++)for(let a=0;a<=r;a++)s.push(e.at(a/r,n/i,t));for(let e of s)o.addScaledVector(e,1/s.length);let v=(e,t)=>s[Math.min(i,Math.max(0,t))*(r+1)+Math.min(r,Math.max(0,e))];for(let t=0;t<=i;t++)for(let a=0;a<=r;a++){let s=v(a,t),u=v(a+1,t).clone().sub(v(a-1,t)),h=v(a,t+1).clone().sub(v(a,t-1));if(u.lengthSq()<1e-9){let e=t===0?1:t-1;u.copy(v(a+1,e)).sub(v(a-1,e))}let _=u.cross(h).normalize(),y=e.tone(a/r,t/i);c.set([s.x,s.y,s.z],g*3),l.set([_.x,_.y,_.z],g*3),d.set([y.x,y.y,y.z],g*3),f.set([o.x,o.y,o.z,M(n*1.37)],g*4),m[g]=e.order,p.set([t/i,a/r],g*2),g++}for(let e=0;e<i;e++)for(let t=0;t<r;t++){let n=a+e*(r+1)+t,i=n+r+1;h.set([n,n+1,i,n+1,i+1,i],_),_+=6}});let v=new o;return v.setAttribute(`position`,new a(c,3)),v.setAttribute(`normal`,new a(l,3)),v.setAttribute(`tint`,new a(d,3)),v.setAttribute(`piece`,new a(f,4)),v.setAttribute(`turn`,new a(m,1)),v.setAttribute(`st`,new a(p,2)),v.setIndex(new a(h,1)),v}function se(t,n){let r=p(t),i=r?Array.from({length:r.heads},()=>r):`peony.iris.lily.rose.sunflower.princess.hydrangea.dahlia.tulip.daisy.lotus.poppy.calla.spider-lily.cherry-blossom.lavender.rose.daisy.princess.iris.lavender.peony.lily.cherry-blossom.daisy.dahlia.lavender.tulip.poppy.daisy.lavender.rose.sego-lily.daisy`.split(`.`).map(e=>p(e)),a=!r&&!!n;if(a){let e=Object.entries(n).flatMap(([e,t],n)=>Array.from({length:t},(r,i)=>({id:e,at:(i+.5)/t+n*.011})));i.splice(0,i.length,...e.sort((e,t)=>e.at-t.at).map(e=>p(e.id)))}let o=i.length,s=a?i.reduce((e,t)=>e+1/t.heads,0):1,c=Math.min(1,.16+s),d=a?Math.max(.86,Math.min(1.4,s**-.3)):1,f=e=>e.id===`lavender`||e.id===`cherry-blossom`?1.8*e.scale:0;return i.map((t,n)=>{let i=r||a?n:n*13%o,s=Math.sqrt((i+.5)/o)*(.45+.55*c),p=i*j+.6,m=f(t),h=M(n+5)-.5,g,_,v;if(m){let e=Math.cos(p)*s*3.3,t=Math.sin(p)*s*1.25,n=3.75-1.5*Math.abs(Math.cos(p)*s)**1.7-.35*s*s-.28*Math.max(0,t)+h*.62;_=u(e*.27,1,t*.3).normalize(),g=u(e,n,t).addScaledVector(_,-m),v=t}else{let e=1-1.42*c*((i+.5)/o),n=Math.sqrt(1-e*e),r=u(Math.cos(p)*n,e,Math.sin(p)*n),a=2.5-.42*t.scale;g=u(r.x*a,1.32+r.y*1.42+h*.16,r.z*1.5);let s=u(r.x*.75,r.y*.8+.25,r.z).normalize();_=u(g.x*.3,1,g.z*.34).normalize().lerp(s,l(.18+t.tilt/1.15)).normalize(),v=r.z*.9+r.y*.7}let y=t.scale*(r?1:.9*d)*(.92+.16*M(n*3)),b=u(Math.cos(p)*s*.2,A,Math.sin(p)*s*.16),x=u(Math.cos(p)*s*.5,ae-.16*M(n*7),Math.sin(p)*s*.36),S=[];for(let e=0;e<=6;e++)S.push(x.clone().lerp(b,1-(1-e/7)**1.5));for(let e=0;e<=20;e++){let t=e/20;S.push(u(b.x+(g.x-b.x)*t**1.55,b.y+(g.y-b.y)*t,b.z+(g.z-b.z)*t**1.4))}let C=(.6+.45*e(-1,.9,v))*(m?.74+.36*M(n*23):.92+.1*M(n*23));return{bloom:t,base:g,axis:_,size:y,spin:M(n*13)*w,shade:C,birth:M(n*17),stem:S}})}function I(e,t,n,r=5){let a=new i(e),o=Math.max(8,e.length*3),s=a.computeFrenetFrames(o,!1),c=Array.from({length:o+1},(e,t)=>a.getPointAt(t/o));return{grid:[r,o],order:0,tone:(e,t)=>n(t),at(e,n){let r=Math.min(o-1,Math.floor(n*o)),i=n*o-r,a=e=>e[r].clone().lerp(e[r+1],i);return a(c).addScaledVector(a(s.normals),Math.cos(e*w)*t).addScaledVector(a(s.binormals),Math.sin(e*w)*t)}}}var L=(e,t,n)=>e*n.folds+n.seed*5+.9*Math.sin(t*2.6+e*2+n.seed)+.35*Math.sin(t*7+n.seed*2);function R(t){return{grid:[110,34],order:t.layer,tone:(n,r)=>{let i=n*2-1,a=L(i,r,t),o=e(-.5,.5,Math.cos(a))*(.72+.28*Math.sin(a*.37+t.seed*9)),s=Math.exp(-((Math.sin(a)-1)**2)*260)+.6*Math.exp(-((Math.sin(a)+1)**2)*420),c=e(.955,.985,r)+e(.955,.985,Math.abs(i));return N(t.tone[1],t.tone[0],.04+.6*o*e(0,.35,r)+.75*s*e(.02,.2,r)+.7*c)},at(n,r){let i=n*2-1,a=t.middle+i*t.span,o=Math.max(0,1-Math.abs(Math.abs(i)-t.peak)/.62),s=r*(t.low+(t.high-t.low)*o**1.1+.07*Math.sin(i*9+t.seed)+.045*Math.sin(i*23+t.seed*3)),c=Math.sin(L(i,r,t))*.075*r**1.1,l=(.14+.42*o**3)*e(.6,1,r)**2,d=.2+t.layer*.028+t.flare*(s/2.9)**.92+c+l;return u(Math.cos(a)*d*1.06,A+s,Math.sin(a)*d*.74)}}}function z(e){let t=h/2,n=[e.pale,e.paper],r=[N(e.paper,e.pale,.6),e.deep.clone().multiplyScalar(1.1)];return[R({middle:-h/2,span:1.75,low:2.55,high:3.05,peak:.55,flare:2.5,folds:17,seed:1.3,tone:n,clear:1,layer:0}),R({middle:t+1.32,span:1.42,low:1.35,high:2.62,peak:.34,flare:2.62,folds:15,seed:2.2,tone:r,clear:.86,layer:1}),R({middle:t-1.3,span:1.42,low:1.32,high:2.74,peak:.3,flare:2.66,folds:14,seed:3.9,tone:r,clear:.86,layer:2}),R({middle:t,span:1.02,low:1.3,high:1.42,peak:.6,flare:2.15,folds:9,seed:.4,tone:[N(e.paper,e.pale,.2),N(e.deep,e.paper,.42)],clear:.8,layer:3})]}var B=e=>({...e,tone(t,n){let r=e.tone(t,n);return u(.84,.67,.5).multiplyScalar(.44+.56*Math.max(r.x,r.y,r.z))}}),ce=(e,t)=>{let n=[...z(e),le(e)];return t===`kraft`?n.map(B):n};function le(t){return{grid:[72,8],order:4,tone:(n,r)=>N(t.deep,t.pale,.28+.5*(.5+.5*Math.sin(n*w*9))+.25*e(.9,1,r)),at(e,t){let n=e*w,r=.55+.42*Math.abs((e*9+.25)%1*2-1)+.16*Math.sin(n*2+1),i=.2+.42*t**.9*(.9+.2*Math.sin(n*9));return u(Math.cos(n)*i,-1.98-t*r,Math.sin(n)*i*.86)}}}function ue(e){let t=(t,n,r)=>({grid:[36,6],order:0,tone:(t,n)=>N(e.ribbon.clone().multiplyScalar(.6),e.pale,.5+.5*Math.cos(n*w-1)),at(e,i){let a=e*w,o=i*w,s=n+Math.cos(o)*r;return u(Math.cos(a)*s,A+t+Math.sin(o)*r*1.2+.03*Math.sin(a+t*30),Math.sin(a)*s*.88)}}),n=(t,n)=>I(t,n,t=>N(e.ribbon,e.pale,.2+.3*t),4);return[t(.09,.25,.05),t(0,.27,.055),t(-.09,.25,.05),n([u(.05,A,.27),u(-.24,-1.73,.42),u(-.42,-1.89,.4),u(-.05,A,.3)],.034),n([u(.05,A,.27),u(.32,-1.71,.42),u(.5,-1.9,.4),u(.1,A,.3)],.034),n([u(.05,A,.3),u(-.1,-2.17,.5),u(-.2,-2.5,.56)],.03)]}var V=`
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
}`,de=`
vec3 shade(vec3 tint,vec3 n,vec3 eye){
  vec3 V=normalize(-eye);
  vec3 N=normalize(n);if(dot(N,V)<0.)N=-N;
  vec3 L=normalize(vec3(-.5,.74,.6));
  float key=max(0.,dot(N,L));
  float wrap=.5+.5*dot(N,normalize(vec3(.65,.1,.5)));
  float edge=pow(1.-max(0.,dot(N,V)),2.6);
  float gloss=pow(max(0.,dot(N,normalize(L+V))),24.);
  return tint*(.27+.86*key+.2*wrap)+tint*edge*.22+vec3(.10)*gloss;
}`+g+k+`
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
}`,et=V+`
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
}`,tt=V+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
varying float up;
void main(){
  up=turn-(1.35*smoothstep(0.,1.25,clock));
  finish(swing(position),normal,tint+vec3(.5,.48,.62)*exp(-up*up*900.)*(1.-smoothstep(1.2,1.7,clock)));
}`,nt=de.replace(/void main\(\)\{(?![\s\S]*void main)/,`varying float up;
void main(){
  if(up>0.)discard;`),rt=V+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
uniform float begin,run;
void main(){
  // The sheet climbs out of the knot, its edge still curled over.
  float g=smoothstep(0.,1.,(clock-begin)/1.05);
  float v=turn;
  vec3 p=position;
  float rise=p.y-(${A.toFixed(2)});
  p.y=${A.toFixed(2)}+rise*g;
  p.xz*=mix(.3,1.,g*g);
  float curl=(1.-g)*v*v;
  p.xz*=1.+curl*.7;
  p.y-=curl*.5*sign(rise);
  finish(swing(p),normal,tint*(1.+.7*(1.-g)*v));
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`,H=V+`
attribute vec3 tint;
uniform float begin;
void main(){
  float g=smoothstep(0.,1.,(clock-begin)/.55);
  vec3 knot=vec3(0.,${A.toFixed(2)},.2);
  finish(swing(mix(knot,position,g)),normal,tint);
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`,it=`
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
}`,at=`
varying float shine;varying float dust;
uniform vec3 pale;
void main(){
  if(shine<.02)discard;
  vec2 q=abs(gl_PointCoord*2.-1.);
  float r=length(q);
  float i=dust>.5?1.-smoothstep(.4,1.,r):exp(-r*7.)*1.1+exp(-min(q.x,q.y)*34.)*pow(max(0.,1.-r),1.6);
  gl_FragColor=vec4(mix(pale,vec3(1.),.6)*1.25,clamp(i*shine,0.,1.));
}`;function ot(e,t,n){let r=e.width=640,i=e.height=960,a=e.getContext(`2d`);a.fillStyle=P(n.tag),a.fillRect(0,0,r,i);let o=a.createLinearGradient(0,0,r,i);o.addColorStop(0,`#ffffff3a`),o.addColorStop(.5,`#ffffff00`),o.addColorStop(1,P(n.ink)+`40`),a.fillStyle=o,a.fillRect(0,0,r,i);let s=te(t,`bloomwithgrace`);a.font=`500 25px `+_,a.textBaseline=`middle`,a.fillStyle=P(N(n.tag,u(1,1,1),.62));let c=a.measureText(`m`).width;for(let e=0,t=0;e<i/25;e++){let n=``;for(;n.length*c<r+40;)n+=s[t++%s.length];a.fillText(n,-6,e*25+12)}a.strokeStyle=P(n.ink)+`70`,a.lineWidth=3,a.strokeRect(26,26,r-52,i-52),a.fillStyle=P(n.ink),a.beginPath(),a.arc(r/2,82,25,0,w),a.fill(),a.lineWidth=9,a.strokeStyle=P(N(n.tag,u(1,1,1),.5)),a.stroke();let l=t.trim();if(!l)return;let d=112,f=[],p=[r-92,i-230];for(;d>26;d-=3){a.font=`700 `+d+`px `+_;let e=l.split(/\s+/).every(e=>d<=44||a.measureText(e).width<=p[0]);if(f=b(l,e=>a.measureText(e.trimEnd()).width<=p[0]),e&&f.length*d*1.28<=p[1])break}a.textAlign=`center`;let m=d*1.28,h=150+(i-150-46)/2-(f.length-1)*m/2;for(let e of f)a.strokeStyle=P(n.tag),a.lineJoin=`round`,a.lineWidth=d*.34,a.strokeText(e,r/2,h),a.fillStyle=P(n.ink),a.fillText(e,r/2,h),h+=m}var U=6.4;function W(i,h,g,_,v,b,O){let k=p(i),j=oe(C(i,O)),P=new ee,L={value:0},R=g.uniforms,z={value:0},B={loose:z,clock:L,time:R.time,breeze:R.breeze,firm:g.composite.firm,...g.sun},le={...B,pixels:R.pixels,grainSize:R.grainSize,density:R.density,touch:R.touch,aspect:R.aspect,force:R.force,pointer:R.pointer},V=(e,t={},r=de)=>new n({vertexShader:e,fragmentShader:r,side:2,uniforms:{...B,clear:{value:1},silk:{value:.12},...t}}),W=[],G=(e,t)=>(W.push({mesh:e,count:Math.round(t*(E()?.6:1))}),e);function st(){for(let e of W){if(e.points)continue;let t=e.mesh.geometry,r=ie(t,e.count);if(t instanceof x){let e=new x;for(let[t,n]of Object.entries(r.attributes))e.setAttribute(t,n);for(let n of[`spot`,`pose`,`fate`])e.setAttribute(n,t.getAttribute(n));e.instanceCount=t.instanceCount,r=e}let i=e.mesh.material;e.points=new S(r,new n({vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,transparent:!0,depthWrite:!1,defines:{GRAIN:1},uniforms:{...i.uniforms,...le}})),e.points.frustumCulled=!1,e.points.renderOrder=e.mesh.renderOrder+.05,P.add(e.points)}}P.userData.animate=()=>{z.value=+(g.look===`particles`),z.value&&st();for(let e of W)e.points&&(e.points.visible=!!z.value);return()=>{}};let K=se(k?i:re,O);for(let e of new Set(K.map(e=>e.bloom))){let t=K.filter(t=>t.bloom===e),n=new x,r=e.head(),i=F(r,1,D(r,9e5*t.length/K.length,t.length));for(let[e,t]of Object.entries(i.attributes))n.setAttribute(e,t);n.setIndex(i.index);let a=new Float32Array(t.length*4),o=new Float32Array(t.length*4),s=new Float32Array(t.length*3);t.forEach((t,n)=>{let r=new d().setFromUnitVectors(u(0,1,0),t.axis);r.multiply(new d().setFromAxisAngle(u(0,1,0),e.id===`calla`?(M(n)-.5)*1.4:t.spin)),a.set([t.base.x,t.base.y,t.base.z,t.size],n*4),o.set([r.x,r.y,r.z,r.w],n*4),s.set([t.birth,t.shade,M(n*31+e.name.length)],n*3)}),n.setAttribute(`spot`,new m(a,4)),n.setAttribute(`pose`,new m(o,4)),n.setAttribute(`fate`,new m(s,3)),n.instanceCount=t.length;let c=new y(n,V(et,{silk:{value:1}}));c.frustumCulled=!1,P.add(G(c,Math.min(7e4,62e4/K.length)))}let q=[];K.forEach((t,n)=>{let r=e(-.1,.45,j.strong.z-j.strong.x),i=N(T(t.bloom.stem),j.strong,.1+.34*r).multiplyScalar(.72+.3*M(n)),a=N(i,u(.8,.85,1),.12);if(q.push(I(t.stem,t.bloom.heads>40?.026:.04,t=>N(a,i.clone().multiplyScalar(.62),e(.35,.8,t)))),t.bloom.heads>40)return;let o=t.bloom.leaf===`none`||t.bloom.leaf===`rose`?`oval`:t.bloom.leaf,[s]=ne(o===`strap`?`oval`:o,()=>u(),0xffffff);for(let e of[0,1]){let r=t.stem[Math.round(t.stem.length*(.74+.12*e+.05*M(n+e)))],i=u(r.x,.4,r.z+.2).normalize(),o=Math.atan2(i.z,i.x)+(e?1:-1)*(.7+M(n*3+e)),c=.62+.2*M(n*5+e);q.push({...s,order:.5,tone:(e,t)=>s.tone(e,t).multiply(a).multiplyScalar(.85),at:(e,t)=>s.at(e,t,1).multiplyScalar(c).applyAxisAngle(u(0,1,0),-o).add(r)})}});let ct=F(q,1,D(q,16e4)),lt=ct.getAttribute(`position`),ut=ct.getAttribute(`turn`);for(let e=0;e<ut.count;e++)ut.setX(e,(lt.getY(e)-ae+.2)/7.449999999999999);let dt=new y(ct,V(tt,{},nt));dt.frustumCulled=!1,P.add(G(dt,9e4)),ce(j,b).forEach((e,t)=>{let n=F([e],1,E()?1.6:2.6),r=n.getAttribute(`turn`),i=n.getAttribute(`st`);for(let e=0;e<r.count;e++)r.setX(e,i.getX(e));let a=[1,.8,.8,.6,1][t],o=V(rt,{begin:{value:2.75+[.1,.2,.3,.42,0][t]},clear:{value:a}});a<1&&(o.transparent=!0);let s=new y(n,o);s.frustumCulled=!1,s.renderOrder=1+t*.1,P.add(G(s,[12e4,6e4,6e4,26e3,16e3][t]))});let en=new y(F(ue(j),1,2.4),V(H,{begin:{value:3.75}}));en.renderOrder=2,en.frustumCulled=!1;let tn=new y(F([I([u(.12,-2,.3),u(.7,-2.7,.62),u(1.5,-3.5,.6),u(2.5,-3.9699999999999998,.3),u(3.5,-4.15,0)],.026,e=>N(j.pale,j.ribbon,.35+.65*e),4)],1,2.4),V(H,{begin:{value:4}}));tn.renderOrder=2,tn.frustumCulled=!1,P.add(G(en,14e3),G(tn,6e3));let nn=document.createElement(`canvas`);ot(nn,h,j);let J=new s(nn);J.colorSpace=``,J.anisotropy=8;let Y=1.06,rn=Y*1.5,an=new r(Y,rn,1,1);an.translate(0,-.665,0);let X=new y(an,new n({side:2,blending:0,uniforms:{map:{value:J},clock:L,back:{value:j.tag.clone().multiplyScalar(.8)}},vertexShader:`varying vec2 st;varying float glint;uniform float clock;void main(){st=uv;vec4 w=modelMatrix*vec4(position,1.);float d=w.x*.8+w.y*.6-((clock-4.75)*7.-4.5);glint=exp(-d*d*1.1)*step(4.7,clock);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D map;uniform vec3 back;varying vec2 st;varying float glint;void main(){vec2 q=min(st,1.-st)*vec2(1.,1.5);if(q.x+q.y<.09)discard;vec3 c=gl_FrontFacing?texture2D(map,st).rgb:back;gl_FragColor=vec4(c+glint*.18,.5);}`}));X.renderOrder=3,X.frustumCulled=!1;let on=new y(F([I([u(.08,A,.34),u(.3,-2.07,.62),u(.46,-2.27,.72)],.02,()=>j.pale,4)]),V(H,{begin:{value:4}}));on.frustumCulled=!1,P.add(G(on,1500),X);let Z=0,Q=!1,sn=u(.46,-2.25,.74),cn=new d,ln=new d,un=new d;X.userData.animate=()=>{let t=g.uniforms.time.value,n=e(4.05,4.75,L.value);X.visible=n>0;let r=Math.exp(-Math.max(0,L.value-4.4)*1.3)*Math.sin((L.value-4.4)*6)*.5;cn.setFromEuler(new f(-.08,.12,.3+r+.035*Math.sin(t*1.3)));let i=Z*Z*(3-2*Z);P.getWorldQuaternion(un).invert();let a=g.width<g.height*.75,o=Math.min(3.3,g.width*.72/Y/1.25,g.height*.52/rn/1.25)/g.zoom,s=u(0,(rn/2-.13)*o+(a?.35:0),5).applyQuaternion(un);return X.position.copy(sn).lerp(s,i),X.quaternion.copy(cn).slerp(ln.copy(un),i),X.scale.setScalar((.2+.8*n)*(1+(o-1)*i)),X.updateMatrixWorld(!0),()=>{}};let dn=new Float32Array(330),er=new Float32Array(440);for(let e=0;e<110;e++){let t=e>=46,n=M(e)*w,r=Math.sqrt(M(e+300));dn.set(t?[(M(e+7)-.5)*7.4,2.5+1.9*M(e+90),-1.6-M(e)]:[Math.cos(n)*r*2.9,-2.2+5.6*M(e+40),.7+.6*M(e+9)],e*3),er.set([M(e+60),+!!t,M(e+200),0],e*4)}let tr=new o;tr.setAttribute(`position`,new a(dn,3)),tr.setAttribute(`fate`,new a(er,4));let $=new S(tr,new n({vertexShader:it,fragmentShader:at,transparent:!0,depthWrite:!1,uniforms:{...B,unit:g.uniforms.unit,pale:{value:j.pale}}}));$.renderOrder=4,$.frustumCulled=!1,P.add($),P.position.y=.14;let nr=h,rr=()=>g.dress(1,te(nr,`bloomwithgrace`),new c(j.strong.x,j.strong.y,j.strong.z).getHex(t));return rr(),{group:P,tick(e){L.value+=e,Z=l(Z+(Q?1:-1)*Math.max(e,1/240)*2.6)},replay(){L.value=0,Q=!1,Z=0},settle(){L.value=Math.max(L.value,U)},write(e){nr=e,ot(nn,e,j),J.needsUpdate=!0,rr()},finished:()=>L.value>=U,time:()=>L.value,read(e,t){Q=e,e&&(L.value=Math.max(L.value,U)),t&&(Z=Number(e))},reading:()=>Q,sway:()=>.75*(1-Z),hit(e,t){if(!X.visible)return!1;let n=[[-1,.13],[1,.13],[1,-1.46],[-1,-1.46]].map(([e,t])=>X.localToWorld(u(e*Y/2,t,0)).project(g.camera)),r=.03,i=n.map(e=>e.x),a=n.map(e=>e.y);return e>Math.min(...i)-r&&e<Math.max(...i)+r&&t>Math.min(...a)-r&&t<Math.max(...a)+r}}}function G(e,t,n){let r=C(e,n),i=oe(r),a=se(e,n);return{hue:r,heads:a,green:[...a.map((e,t)=>{let n=N(T(e.bloom.stem),i.strong,.1).multiplyScalar(.8+.25*M(t));return I(e.stem,.04,()=>n)}),...ce(i,t),...ue(i)]}}[...v.map(e=>e.id)];export{ie as a,E as i,k as n,G as posy,O as r,F as solid,D as t,W as wrappedBouquet};