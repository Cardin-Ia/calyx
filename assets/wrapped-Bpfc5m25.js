import{At as e,C as t,En as n,F as r,Kt as i,L as a,M as o,N as s,S as c,St as l,Wt as u,X as d,Yt as f,_ as p,at as m,b as h,et as g,g as _,h as v,it as y,j as b,l as ee,s as x,t as te,u as ne,v as re,w as S,x as C,y as w}from"./index-CpVviHBc.js";function ie(e,t,n=.1){let r=e.getAttribute(`position`).array,i=e.getIndex().array,a=i.length/3,s=new Float32Array(a),c=0;for(let e=0;e<a;e++){let[t,n,a]=[i[e*3]*3,i[e*3+1]*3,i[e*3+2]*3],o=r[n]-r[t],l=r[n+1]-r[t+1],u=r[n+2]-r[t+2],d=r[a]-r[t],f=r[a+1]-r[t+1],p=r[a+2]-r[t+2];c+=Math.hypot(l*p-u*f,u*d-o*p,o*f-l*d),s[e]=c}let l=179,u=()=>(l=Math.imul(l,1664525)+0x3c6ef35f>>>0)/4294967296,d=Object.entries(e.attributes).filter(([,e])=>!(e instanceof y)).map(([e,n])=>({name:e,size:n.itemSize,from:n.array,to:new Float32Array(t*n.itemSize)})),f=new Float32Array(t*3),p=0;for(let e=0;e<t;e++){let r=(e+u())/t*c;for(;p<a-1&&s[p]<r;)p++;let o=u(),l=u();o+l>1&&(o=1-o,l=1-l);let m=1-o-l,[h,g,_]=[i[p*3],i[p*3+1],i[p*3+2]];for(let t of d){let n=t.size;for(let r=0;r<n;r++)t.to[e*n+r]=t.from[h*n+r]*m+t.from[g*n+r]*o+t.from[_*n+r]*l}let v=u(),y=v<.05?n*u()**1.8:0;if(y){let t=[(u()-.5)*2*y,(u()-.5)*2*y,(u()-.5)*2*y];for(let n of d)if(n.name===`position`||n.name===`bud`)for(let r=0;r<3;r++)n.to[e*3+r]+=t[r]}f[e*3]=v>.998?-1.15:y?.3+.5*u():.66+.7*u(),f[e*3+1]=.72+.5*u(),f[e*3+2]=u()}let m=new o;for(let e of d)m.setAttribute(e.name,new b(e.to,e.size));return m.setAttribute(`mote`,new b(f,3)),m}var T=()=>innerWidth<=760||innerHeight<=550,E=(e,t,n=1)=>{let r=e.reduce((e,t)=>e+t.grid[0]*t.grid[1]*2,0)*n;return Math.max(1,Math.min(4,Math.sqrt(t*(T()?.45:1)/r)))},D=`
void glowPoint(vec3 mote,float pixels,float grainSize,float time,float z,out float spark,out float size){
  spark=step(mote.x,0.);
  float shine=pow(max(0.,sin(time*2.+mote.z*135.)),6.);
  // Soft and never tiny: hard specks a pixel wide flicker whenever they move.
  size=max(3.4,1.5*grainSize*pixels*abs(mote.x)*20./z)*(1.+spark*(1.6+shine*4.));
  spark*=.32+shine;
}
`,O=`
float glowDot(float spark){
  vec2 q=abs(gl_PointCoord*2.-1.);float r=length(q);
  if(r>1.)discard;
  float a=spark>.01?exp(-r*5.)+pow(1.-min(q.x,q.y),19.)*(1.-r):exp(-r*r*2.4)*(1.-smoothstep(.75,1.,r));
  if(a<.01)discard;
  return a;
}
`,k=-1.95,ae=-4.05,A=2.39996,j=e=>{let t=Math.sin(e*91.7+3.1)*24634.6345;return t-Math.floor(t)},M=(e,t,n)=>e.clone().lerp(t,C(n));function oe(e){let t=h(e),n=t.x*.3+t.y*.59+t.z*.11,r=t.clone().sub(S(n,n,n)).multiplyScalar(1.05).addScalar(n);return{pale:M(r,S(.95,.94,1),.46),paper:M(r,S(.7,.7,.92),.2),deep:r.clone().multiplyScalar(.34),ribbon:r.clone().multiplyScalar(.92),tag:M(r,S(.86,.85,.98),.52),ink:r.clone().multiplyScalar(.2),strong:r}}var N=e=>`#`+[e.x,e.y,e.z].map(e=>Math.round(C(e)*255).toString(16).padStart(2,`0`)).join(``);function P(e,t=1,n=1){let r=e.map(e=>({...e,grid:e.grid.map(e=>Math.round(e*n))})),i=0,a=0;for(let{grid:e}of r)i+=(e[0]+1)*(e[1]+1),a+=e[0]*e[1];let s=new Float32Array(i*3),c=new Float32Array(i*3),l=new Float32Array(i*3),u=new Float32Array(i*4),d=new Float32Array(i*2),f=new Float32Array(i),p=new Uint32Array(a*6),m=0,h=0;r.forEach((e,n)=>{let[r,i]=e.grid,a=m,o=S(),g=[];for(let n=0;n<=i;n++)for(let a=0;a<=r;a++)g.push(e.at(a/r,n/i,t));for(let e of g)o.addScaledVector(e,1/g.length);let _=(e,t)=>g[Math.min(i,Math.max(0,t))*(r+1)+Math.min(r,Math.max(0,e))];for(let t=0;t<=i;t++)for(let a=0;a<=r;a++){let p=_(a,t),h=_(a+1,t).clone().sub(_(a-1,t)),g=_(a,t+1).clone().sub(_(a,t-1));if(h.lengthSq()<1e-9){let e=t===0?1:t-1;h.copy(_(a+1,e)).sub(_(a-1,e))}let v=h.cross(g).normalize(),y=e.tone(a/r,t/i);s.set([p.x,p.y,p.z],m*3),c.set([v.x,v.y,v.z],m*3),l.set([y.x,y.y,y.z],m*3),u.set([o.x,o.y,o.z,j(n*1.37)],m*4),f[m]=e.order,d.set([t/i,a/r],m*2),m++}for(let e=0;e<i;e++)for(let t=0;t<r;t++){let n=a+e*(r+1)+t,i=n+r+1;p.set([n,n+1,i,n+1,i+1,i],h),h+=6}});let g=new o;return g.setAttribute(`position`,new b(s,3)),g.setAttribute(`normal`,new b(c,3)),g.setAttribute(`tint`,new b(l,3)),g.setAttribute(`piece`,new b(u,4)),g.setAttribute(`turn`,new b(f,1)),g.setAttribute(`st`,new b(d,2)),g.setIndex(new b(p,1)),g}function se(e){let n=_(e),r=n?Array.from({length:n.heads},()=>n):`peony.iris.lily.rose.sunflower.princess.hydrangea.dahlia.tulip.daisy.lotus.poppy.calla.spider-lily.cherry-blossom.lavender.rose.daisy.princess.iris.lavender.peony.lily.cherry-blossom.daisy.dahlia.lavender.tulip.poppy.daisy.lavender.rose.sego-lily.daisy`.split(`.`).map(e=>_(e)),i=r.length,a=e=>e.id===`lavender`||e.id===`cherry-blossom`?1.8*e.scale:0;return r.map((e,r)=>{let o=n?r:r*13%i,s=Math.sqrt((o+.5)/i),l=o*A+.6,u=a(e),d=j(r+5)-.5,f,p,m;if(u){let e=Math.cos(l)*s*3.3,t=Math.sin(l)*s*1.25,n=3.75-1.5*Math.abs(Math.cos(l)*s)**1.7-.35*s*s-.28*Math.max(0,t)+d*.62;p=S(e*.27,1,t*.3).normalize(),f=S(e,n,t).addScaledVector(p,-u),m=t}else{let t=1-1.42*((o+.5)/i),n=Math.sqrt(1-t*t),r=S(Math.cos(l)*n,t,Math.sin(l)*n),a=2.5-.42*e.scale;f=S(r.x*a,1.32+r.y*1.42+d*.16,r.z*1.5);let s=S(r.x*.75,r.y*.8+.25,r.z).normalize();p=S(f.x*.3,1,f.z*.34).normalize().lerp(s,C(.18+e.tilt/1.15)).normalize(),m=r.z*.9+r.y*.7}let h=e.scale*(n?1:.9)*(.92+.16*j(r*3)),g=S(Math.cos(l)*s*.2,k,Math.sin(l)*s*.16),_=S(Math.cos(l)*s*.5,ae-.16*j(r*7),Math.sin(l)*s*.36),v=[];for(let e=0;e<=6;e++)v.push(_.clone().lerp(g,1-(1-e/7)**1.5));for(let e=0;e<=20;e++){let t=e/20;v.push(S(g.x+(f.x-g.x)*t**1.55,g.y+(f.y-g.y)*t,g.z+(f.z-g.z)*t**1.4))}let y=(.6+.45*c(-1,.9,m))*(u?.74+.36*j(r*23):.92+.1*j(r*23));return{bloom:e,base:f,axis:p,size:h,spin:j(r*13)*t,shade:y,birth:j(r*17),stem:v}})}function F(e,n,i,a=5){let o=new r(e),s=Math.max(8,e.length*3),c=o.computeFrenetFrames(s,!1),l=Array.from({length:s+1},(e,t)=>o.getPointAt(t/s));return{grid:[a,s],order:0,tone:(e,t)=>i(t),at(e,r){let i=Math.min(s-1,Math.floor(r*s)),a=r*s-i,o=e=>e[i].clone().lerp(e[i+1],a);return o(l).addScaledVector(o(c.normals),Math.cos(e*t)*n).addScaledVector(o(c.binormals),Math.sin(e*t)*n)}}}var I=(e,t,n)=>e*n.folds+n.seed*5+.9*Math.sin(t*2.6+e*2+n.seed)+.35*Math.sin(t*7+n.seed*2);function L(e){return{grid:[110,34],order:e.layer,tone:(t,n)=>{let r=t*2-1,i=I(r,n,e),a=c(-.5,.5,Math.cos(i))*(.72+.28*Math.sin(i*.37+e.seed*9)),o=Math.exp(-((Math.sin(i)-1)**2)*260)+.6*Math.exp(-((Math.sin(i)+1)**2)*420),s=c(.955,.985,n)+c(.955,.985,Math.abs(r));return M(e.tone[1],e.tone[0],.04+.6*a*c(0,.35,n)+.75*o*c(.02,.2,n)+.7*s)},at(t,n){let r=t*2-1,i=e.middle+r*e.span,a=Math.max(0,1-Math.abs(Math.abs(r)-e.peak)/.62),o=n*(e.low+(e.high-e.low)*a**1.1+.07*Math.sin(r*9+e.seed)+.045*Math.sin(r*23+e.seed*3)),s=Math.sin(I(r,n,e))*.075*n**1.1,l=(.14+.42*a**3)*c(.6,1,n)**2,u=.2+e.layer*.028+e.flare*(o/2.9)**.92+s+l;return S(Math.cos(i)*u*1.06,k+o,Math.sin(i)*u*.74)}}}function R(e){let t=w/2,n=[e.pale,e.paper],r=[M(e.paper,e.pale,.6),e.deep.clone().multiplyScalar(1.1)];return[L({middle:-w/2,span:1.75,low:2.55,high:3.05,peak:.55,flare:2.5,folds:17,seed:1.3,tone:n,clear:1,layer:0}),L({middle:t+1.32,span:1.42,low:1.35,high:2.62,peak:.34,flare:2.62,folds:15,seed:2.2,tone:r,clear:.86,layer:1}),L({middle:t-1.3,span:1.42,low:1.32,high:2.74,peak:.3,flare:2.66,folds:14,seed:3.9,tone:r,clear:.86,layer:2}),L({middle:t,span:1.02,low:1.3,high:1.42,peak:.6,flare:2.15,folds:9,seed:.4,tone:[M(e.paper,e.pale,.2),M(e.deep,e.paper,.42)],clear:.8,layer:3})]}var ce=e=>({...e,tone(t,n){let r=e.tone(t,n);return S(.84,.67,.5).multiplyScalar(.44+.56*Math.max(r.x,r.y,r.z))}}),le=(e,t)=>{let n=[...R(e),z(e)];return t===`kraft`?n.map(ce):n};function z(e){return{grid:[72,8],order:4,tone:(n,r)=>M(e.deep,e.pale,.28+.5*(.5+.5*Math.sin(n*t*9))+.25*c(.9,1,r)),at(e,n){let r=e*t,i=.55+.42*Math.abs((e*9+.25)%1*2-1)+.16*Math.sin(r*2+1),a=.2+.42*n**.9*(.9+.2*Math.sin(r*9));return S(Math.cos(r)*a,-1.98-n*i,Math.sin(r)*a*.86)}}}function ue(e){let n=(n,r,i)=>({grid:[36,6],order:0,tone:(n,r)=>M(e.ribbon.clone().multiplyScalar(.6),e.pale,.5+.5*Math.cos(r*t-1)),at(e,a){let o=e*t,s=a*t,c=r+Math.cos(s)*i;return S(Math.cos(o)*c,k+n+Math.sin(s)*i*1.2+.03*Math.sin(o+n*30),Math.sin(o)*c*.88)}}),r=(t,n)=>F(t,n,t=>M(e.ribbon,e.pale,.2+.3*t),4);return[n(.09,.25,.05),n(0,.27,.055),n(-.09,.25,.05),r([S(.05,k,.27),S(-.24,-1.73,.42),S(-.42,-1.89,.4),S(-.05,k,.3)],.034),r([S(.05,k,.27),S(.32,-1.71,.42),S(.5,-1.9,.4),S(.1,k,.3)],.034),r([S(.05,k,.3),S(-.1,-2.17,.5),S(-.2,-2.5,.56)],.03)]}var B=`
uniform float clock,time,breeze,firm,loose;
varying vec3 tone,facingN,eyeAt;
varying vec2 along;attribute vec2 st;
varying float glint;
#ifdef GRAIN
uniform float pixels,grainSize,density,touch,aspect,force;uniform vec2 pointer;
attribute vec3 mote;varying float spark;
${D}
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
}`+x+O+`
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
}`,et=B+`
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
}`,tt=B+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
varying float up;
void main(){
  up=turn-(1.35*smoothstep(0.,1.25,clock));
  finish(swing(position),normal,tint+vec3(.5,.48,.62)*exp(-up*up*900.)*(1.-smoothstep(1.2,1.7,clock)));
}`,nt=de.replace(/void main\(\)\{(?![\s\S]*void main)/,`varying float up;
void main(){
  if(up>0.)discard;`),rt=B+`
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
}`;function ot(e,n,r){let i=e.width=640,a=e.height=960,o=e.getContext(`2d`);o.fillStyle=N(r.tag),o.fillRect(0,0,i,a);let s=o.createLinearGradient(0,0,i,a);s.addColorStop(0,`#ffffff3a`),s.addColorStop(.5,`#ffffff00`),s.addColorStop(1,N(r.ink)+`40`),o.fillStyle=s,o.fillRect(0,0,i,a);let c=ee(n,`bloomwithgrace`);o.font=`500 25px `+ne,o.textBaseline=`middle`,o.fillStyle=N(M(r.tag,S(1,1,1),.62));let l=o.measureText(`m`).width;for(let e=0,t=0;e<a/25;e++){let n=``;for(;n.length*l<i+40;)n+=c[t++%c.length];o.fillText(n,-6,e*25+12)}o.strokeStyle=N(r.ink)+`70`,o.lineWidth=3,o.strokeRect(26,26,i-52,a-52),o.fillStyle=N(r.ink),o.beginPath(),o.arc(i/2,82,25,0,t),o.fill(),o.lineWidth=9,o.strokeStyle=N(M(r.tag,S(1,1,1),.5)),o.stroke();let u=n.trim();if(!u)return;let d=112,f=[],p=[i-92,a-230];for(;d>26;d-=3){o.font=`700 `+d+`px `+ne;let e=u.split(/\s+/).every(e=>d<=44||o.measureText(e).width<=p[0]);if(f=te(u,e=>o.measureText(e.trimEnd()).width<=p[0]),e&&f.length*d*1.28<=p[1])break}o.textAlign=`center`;let m=d*1.28,h=150+(a-150-46)/2-(f.length-1)*m/2;for(let e of f)o.strokeStyle=N(r.tag),o.lineJoin=`round`,o.lineWidth=d*.34,o.strokeText(e,i/2,h),o.fillStyle=N(r.ink),o.fillText(e,i/2,h),h+=m}var H=6.4;function U(r,v,x,te,ne,w){let D=_(r),O=oe(D?.hue??0x9a7cf0),A=new g,N={value:0},I=x.uniforms,L={value:0},R={loose:L,clock:N,time:I.time,breeze:I.breeze,firm:x.composite.firm,...x.sun},ce={...R,pixels:I.pixels,grainSize:I.grainSize,density:I.density,touch:I.touch,aspect:I.aspect,force:I.force,pointer:I.pointer},z=(e,t={},r=de)=>new n({vertexShader:e,fragmentShader:r,side:2,uniforms:{...R,clear:{value:1},silk:{value:.12},...t}}),B=[],U=(e,t)=>(B.push({mesh:e,count:Math.round(t*(T()?.6:1))}),e);function st(){for(let e of B){if(e.points)continue;let t=e.mesh.geometry,r=ie(t,e.count);if(t instanceof m){let e=new m;for(let[t,n]of Object.entries(r.attributes))e.setAttribute(t,n);for(let n of[`spot`,`pose`,`fate`])e.setAttribute(n,t.getAttribute(n));e.instanceCount=t.instanceCount,r=e}let a=e.mesh.material;e.points=new i(r,new n({vertexShader:a.vertexShader,fragmentShader:a.fragmentShader,transparent:!0,depthWrite:!1,defines:{GRAIN:1},uniforms:{...a.uniforms,...ce}})),e.points.frustumCulled=!1,e.points.renderOrder=e.mesh.renderOrder+.05,A.add(e.points)}}A.userData.animate=()=>{L.value=+(x.look===`particles`),L.value&&st();for(let e of B)e.points&&(e.points.visible=!!L.value);return()=>{}};let W=se(D?r:re);for(let t of new Set(W.map(e=>e.bloom))){let n=W.filter(e=>e.bloom===t),r=new m,i=t.head(),a=P(i,1,E(i,9e5*n.length/W.length,n.length));for(let[e,t]of Object.entries(a.attributes))r.setAttribute(e,t);r.setIndex(a.index);let o=new Float32Array(n.length*4),s=new Float32Array(n.length*4),c=new Float32Array(n.length*3);n.forEach((e,n)=>{let r=new f().setFromUnitVectors(S(0,1,0),e.axis);r.multiply(new f().setFromAxisAngle(S(0,1,0),t.id===`calla`?(j(n)-.5)*1.4:e.spin)),o.set([e.base.x,e.base.y,e.base.z,e.size],n*4),s.set([r.x,r.y,r.z,r.w],n*4),c.set([e.birth,e.shade,j(n*31+t.name.length)],n*3)}),r.setAttribute(`spot`,new y(o,4)),r.setAttribute(`pose`,new y(s,4)),r.setAttribute(`fate`,new y(c,3)),r.instanceCount=n.length;let l=new e(r,z(et,{silk:{value:1}}));l.frustumCulled=!1,A.add(U(l,Math.min(7e4,62e4/W.length)))}let G=[];W.forEach((e,t)=>{let n=c(-.1,.45,O.strong.z-O.strong.x),r=M(h(e.bloom.stem),O.strong,.1+.34*n).multiplyScalar(.72+.3*j(t)),i=M(r,S(.8,.85,1),.12);if(G.push(F(e.stem,e.bloom.heads>40?.026:.04,e=>M(i,r.clone().multiplyScalar(.62),c(.35,.8,e)))),e.bloom.heads>40)return;let a=e.bloom.leaf===`none`||e.bloom.leaf===`rose`?`oval`:e.bloom.leaf,[o]=p(a===`strap`?`oval`:a,()=>S(),0xffffff);for(let n of[0,1]){let r=e.stem[Math.round(e.stem.length*(.74+.12*n+.05*j(t+n)))],a=S(r.x,.4,r.z+.2).normalize(),s=Math.atan2(a.z,a.x)+(n?1:-1)*(.7+j(t*3+n)),c=.62+.2*j(t*5+n);G.push({...o,order:.5,tone:(e,t)=>o.tone(e,t).multiply(i).multiplyScalar(.85),at:(e,t)=>o.at(e,t,1).multiplyScalar(c).applyAxisAngle(S(0,1,0),-s).add(r)})}});let K=P(G,1,E(G,16e4)),ct=K.getAttribute(`position`),lt=K.getAttribute(`turn`);for(let e=0;e<lt.count;e++)lt.setX(e,(ct.getY(e)-ae+.2)/7.449999999999999);let ut=new e(K,z(tt,{},nt));ut.frustumCulled=!1,A.add(U(ut,9e4)),le(O,w).forEach((t,n)=>{let r=P([t],1,T()?1.6:2.6),i=r.getAttribute(`turn`),a=r.getAttribute(`st`);for(let e=0;e<i.count;e++)i.setX(e,a.getX(e));let o=[1,.8,.8,.6,1][n],s=z(rt,{begin:{value:2.75+[.1,.2,.3,.42,0][n]},clear:{value:o}});o<1&&(s.transparent=!0);let c=new e(r,s);c.frustumCulled=!1,c.renderOrder=1+n*.1,A.add(U(c,[12e4,6e4,6e4,26e3,16e3][n]))});let q=new e(P(ue(O),1,2.4),z(V,{begin:{value:3.75}}));q.renderOrder=2,q.frustumCulled=!1;let dt=new e(P([F([S(.12,-2,.3),S(.7,-2.7,.62),S(1.5,-3.5,.6),S(2.5,-3.9699999999999998,.3),S(3.5,-4.15,0)],.026,e=>M(O.pale,O.ribbon,.35+.65*e),4)],1,2.4),z(V,{begin:{value:4}}));dt.renderOrder=2,dt.frustumCulled=!1,A.add(U(q,14e3),U(dt,6e3));let en=document.createElement(`canvas`);ot(en,v,O);let J=new s(en);J.colorSpace=``,J.anisotropy=8;let Y=1.06,tn=Y*1.5,nn=new u(Y,tn,1,1);nn.translate(0,-.665,0);let X=new e(nn,new n({side:2,blending:0,uniforms:{map:{value:J},clock:N,back:{value:O.tag.clone().multiplyScalar(.8)}},vertexShader:`varying vec2 st;varying float glint;uniform float clock;void main(){st=uv;vec4 w=modelMatrix*vec4(position,1.);float d=w.x*.8+w.y*.6-((clock-4.75)*7.-4.5);glint=exp(-d*d*1.1)*step(4.7,clock);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D map;uniform vec3 back;varying vec2 st;varying float glint;void main(){vec2 q=min(st,1.-st)*vec2(1.,1.5);if(q.x+q.y<.09)discard;vec3 c=gl_FrontFacing?texture2D(map,st).rgb:back;gl_FragColor=vec4(c+glint*.18,.5);}`}));X.renderOrder=3,X.frustumCulled=!1;let rn=new e(P([F([S(.08,k,.34),S(.3,-2.07,.62),S(.46,-2.27,.72)],.02,()=>O.pale,4)]),z(V,{begin:{value:4}}));rn.frustumCulled=!1,A.add(U(rn,1500),X);let Z=0,Q=!1,an=S(.46,-2.25,.74),on=new f,sn=new f,cn=new f;X.userData.animate=()=>{let e=x.uniforms.time.value,t=c(4.05,4.75,N.value);X.visible=t>0;let n=Math.exp(-Math.max(0,N.value-4.4)*1.3)*Math.sin((N.value-4.4)*6)*.5;on.setFromEuler(new d(-.08,.12,.3+n+.035*Math.sin(e*1.3)));let r=Z*Z*(3-2*Z);A.getWorldQuaternion(cn).invert();let i=x.width<x.height*.75,a=Math.min(3.3,x.width*.72/Y/1.25,x.height*.52/tn/1.25)/x.zoom,o=S(0,(tn/2-.13)*a+(i?.35:0),5).applyQuaternion(cn);return X.position.copy(an).lerp(o,r),X.quaternion.copy(on).slerp(sn.copy(cn),r),X.scale.setScalar((.2+.8*t)*(1+(a-1)*r)),X.updateMatrixWorld(!0),()=>{}};let ln=new Float32Array(330),un=new Float32Array(440);for(let e=0;e<110;e++){let n=e>=46,r=j(e)*t,i=Math.sqrt(j(e+300));ln.set(n?[(j(e+7)-.5)*7.4,2.5+1.9*j(e+90),-1.6-j(e)]:[Math.cos(r)*i*2.9,-2.2+5.6*j(e+40),.7+.6*j(e+9)],e*3),un.set([j(e+60),+!!n,j(e+200),0],e*4)}let dn=new o;dn.setAttribute(`position`,new b(ln,3)),dn.setAttribute(`fate`,new b(un,4));let $=new i(dn,new n({vertexShader:it,fragmentShader:at,transparent:!0,depthWrite:!1,uniforms:{...R,unit:x.uniforms.unit,pale:{value:O.pale}}}));$.renderOrder=4,$.frustumCulled=!1,A.add($),A.position.y=.14;let er=v,tr=()=>x.dress(1,ee(er,`bloomwithgrace`),new a(O.strong.x,O.strong.y,O.strong.z).getHex(l));return tr(),{group:A,tick(e){N.value+=e,Z=C(Z+(Q?1:-1)*Math.max(e,1/240)*2.6)},replay(){N.value=0,Q=!1,Z=0},settle(){N.value=Math.max(N.value,H)},write(e){er=e,ot(en,e,O),J.needsUpdate=!0,tr()},finished:()=>N.value>=H,time:()=>N.value,read(e,t){Q=e,e&&(N.value=Math.max(N.value,H)),t&&(Z=Number(e))},reading:()=>Q,sway:()=>.75*(1-Z),hit(e,t){if(!X.visible)return!1;let n=[[-1,.13],[1,.13],[1,-1.46],[-1,-1.46]].map(([e,t])=>X.localToWorld(S(e*Y/2,t,0)).project(x.camera)),r=.03,i=n.map(e=>e.x),a=n.map(e=>e.y);return e>Math.min(...i)-r&&e<Math.max(...i)+r&&t>Math.min(...a)-r&&t<Math.max(...a)+r}}}function st(e,t){let n=_(e)?.hue??0x9a7cf0,r=oe(n),i=se(e);return{hue:n,heads:i,green:[...i.map((e,t)=>{let n=M(h(e.bloom.stem),r.strong,.1).multiplyScalar(.8+.25*j(t));return F(e.stem,.04,()=>n)}),...le(r,t),...ue(r)]}}[...v.map(e=>e.id)];export{ie as a,T as i,O as n,st as posy,D as r,P as solid,E as t,U as wrappedBouquet};