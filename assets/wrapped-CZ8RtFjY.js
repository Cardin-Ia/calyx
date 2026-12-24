import{A as e,F as t,Ht as n,J as r,N as i,Ot as a,Q as o,S as s,Wt as c,_ as l,a as u,b as d,bt as f,c as p,d as m,f as h,j as g,k as _,nt as v,o as y,qt as b,rt as ee,s as te,t as x,v as S,wn as C,x as w,y as T}from"./index-CKK96xIV.js";var E=-1.95,ne=-4.05,D=2.39996,O=e=>{let t=Math.sin(e*91.7+3.1)*24634.6345;return t-Math.floor(t)},k=(e,t,n)=>e.clone().lerp(t,T(n));function re(e){let t=S(e),n=t.x*.3+t.y*.59+t.z*.11,r=t.clone().sub(s(n,n,n)).multiplyScalar(1.05).addScalar(n);return{pale:k(r,s(.95,.94,1),.46),paper:k(r,s(.7,.7,.92),.2),deep:r.clone().multiplyScalar(.34),ribbon:r.clone().multiplyScalar(.92),tag:k(r,s(.86,.85,.98),.52),ink:r.clone().multiplyScalar(.2),strong:r}}var A=e=>`#`+[e.x,e.y,e.z].map(e=>Math.round(T(e)*255).toString(16).padStart(2,`0`)).join(``);function j(t,n=1){let r=0,i=0;for(let{grid:e}of t)r+=(e[0]+1)*(e[1]+1),i+=e[0]*e[1];let a=new Float32Array(r*3),o=new Float32Array(r*3),c=new Float32Array(r*3),l=new Float32Array(r*4),u=new Float32Array(r),d=new Uint32Array(i*6),f=0,p=0;t.forEach((e,t)=>{let[r,i]=e.grid,m=f,h=s(),g=[];for(let t=0;t<=i;t++)for(let a=0;a<=r;a++)g.push(e.at(a/r,t/i,n));for(let e of g)h.addScaledVector(e,1/g.length);let _=(e,t)=>g[Math.min(i,Math.max(0,t))*(r+1)+Math.min(r,Math.max(0,e))];for(let n=0;n<=i;n++)for(let s=0;s<=r;s++){let d=_(s,n),p=_(s+1,n).clone().sub(_(s-1,n)),m=_(s,n+1).clone().sub(_(s,n-1));if(p.lengthSq()<1e-9){let e=n===0?1:n-1;p.copy(_(s+1,e)).sub(_(s-1,e))}let g=p.cross(m).normalize(),v=e.tone(s/r,n/i);a.set([d.x,d.y,d.z],f*3),o.set([g.x,g.y,g.z],f*3),c.set([v.x,v.y,v.z],f*3),l.set([h.x,h.y,h.z,O(t*1.37)],f*4),u[f]=e.order,f++}for(let e=0;e<i;e++)for(let t=0;t<r;t++){let n=m+e*(r+1)+t,i=n+r+1;d.set([n,n+1,i,n+1,i+1,i],p),p+=6}});let m=new e;return m.setAttribute(`position`,new _(a,3)),m.setAttribute(`normal`,new _(o,3)),m.setAttribute(`tint`,new _(c,3)),m.setAttribute(`piece`,new _(l,4)),m.setAttribute(`turn`,new _(u,1)),m.setIndex(new _(d,1)),m}function ie(e){let t=y(e),n=t?Array.from({length:t.heads},()=>t):`peony.iris.lily.rose.sunflower.princess.hydrangea.dahlia.tulip.daisy.lotus.poppy.calla.spider-lily.cherry-blossom.lavender.rose.daisy.princess.iris.lavender.peony.lily.cherry-blossom.daisy.dahlia.lavender.tulip.poppy.daisy.lavender.rose.princess.daisy`.split(`.`).map(e=>y(e)),r=n.length,i=e=>e.id===`lavender`||e.id===`cherry-blossom`?1.8*e.scale:0;return n.map((e,n)=>{let a=t?n:n*13%r,o=Math.sqrt((a+.5)/r),c=a*D+.6,l=i(e),u=O(n+5)-.5,f,p,m;if(l){let e=Math.cos(c)*o*3.3,t=Math.sin(c)*o*1.25,n=3.75-1.5*Math.abs(Math.cos(c)*o)**1.7-.35*o*o-.28*Math.max(0,t)+u*.62;p=s(e*.27,1,t*.3).normalize(),f=s(e,n,t).addScaledVector(p,-l),m=t}else{let t=1-1.42*((a+.5)/r),n=Math.sqrt(1-t*t),i=s(Math.cos(c)*n,t,Math.sin(c)*n),o=2.5-.42*e.scale;f=s(i.x*o,1.32+i.y*1.42+u*.16,i.z*1.5);let l=s(i.x*.75,i.y*.8+.25,i.z).normalize();p=s(f.x*.3,1,f.z*.34).normalize().lerp(l,T(.18+e.tilt/1.15)).normalize(),m=i.z*.9+i.y*.7}let h=e.scale*(t?1:.9)*(.92+.16*O(n*3)),g=s(Math.cos(c)*o*.2,E,Math.sin(c)*o*.16),_=s(Math.cos(c)*o*.5,ne-.16*O(n*7),Math.sin(c)*o*.36),v=[];for(let e=0;e<=6;e++)v.push(_.clone().lerp(g,1-(1-e/7)**1.5));for(let e=0;e<=20;e++){let t=e/20;v.push(s(g.x+(f.x-g.x)*t**1.55,g.y+(f.y-g.y)*t,g.z+(f.z-g.z)*t**1.4))}let y=(.6+.45*d(-1,.9,m))*(l?.74+.36*O(n*23):.92+.1*O(n*23));return{bloom:e,base:f,axis:p,size:h,spin:O(n*13)*w,shade:y,birth:O(n*17),stem:v}})}function M(e,t,n,r=5){let a=new i(e),o=Math.max(8,e.length*2),s=a.computeFrenetFrames(o,!1),c=Array.from({length:o+1},(e,t)=>a.getPointAt(t/o));return{grid:[r,o],order:0,tone:(e,t)=>n(t),at(e,n){let r=Math.round(n*o);return c[r].clone().addScaledVector(s.normals[r],Math.cos(e*w)*t).addScaledVector(s.binormals[r],Math.sin(e*w)*t)}}}var N=(e,t,n)=>e*n.folds+n.seed*5+.9*Math.sin(t*2.6+e*2+n.seed)+.35*Math.sin(t*7+n.seed*2);function P(e){return{grid:[110,34],order:e.layer,tone:(t,n)=>{let r=t*2-1,i=N(r,n,e),a=d(-.5,.5,Math.cos(i))*(.72+.28*Math.sin(i*.37+e.seed*9)),o=Math.exp(-((Math.sin(i)-1)**2)*260)+.6*Math.exp(-((Math.sin(i)+1)**2)*420),s=d(.955,.985,n)+d(.955,.985,Math.abs(r));return k(e.tone[1],e.tone[0],.04+.6*a*d(0,.35,n)+.75*o*d(.02,.2,n)+.7*s)},at(t,n){let r=t*2-1,i=e.middle+r*e.span,a=Math.max(0,1-Math.abs(Math.abs(r)-e.peak)/.62),o=n*(e.low+(e.high-e.low)*a**1.1+.07*Math.sin(r*9+e.seed)+.045*Math.sin(r*23+e.seed*3)),c=Math.sin(N(r,n,e))*.075*n**1.1,l=(.14+.42*a**3)*d(.6,1,n)**2,u=.2+e.layer*.028+e.flare*(o/2.9)**.92+c+l;return s(Math.cos(i)*u*1.06,E+o,Math.sin(i)*u*.74)}}}function ae(e){let t=l/2,n=[e.pale,e.paper],r=[k(e.paper,e.pale,.6),e.deep.clone().multiplyScalar(1.1)];return[P({middle:-l/2,span:1.75,low:2.55,high:3.05,peak:.55,flare:2.5,folds:17,seed:1.3,tone:n,clear:1,layer:0}),P({middle:t+1.32,span:1.42,low:1.35,high:2.62,peak:.34,flare:2.62,folds:15,seed:2.2,tone:r,clear:.86,layer:1}),P({middle:t-1.3,span:1.42,low:1.32,high:2.74,peak:.3,flare:2.66,folds:14,seed:3.9,tone:r,clear:.86,layer:2}),P({middle:t,span:1.02,low:1.3,high:1.42,peak:.6,flare:2.15,folds:9,seed:.4,tone:[k(e.paper,e.pale,.2),k(e.deep,e.paper,.42)],clear:.8,layer:3})]}function oe(e){return{grid:[72,8],order:4,tone:(t,n)=>k(e.deep,e.pale,.28+.5*(.5+.5*Math.sin(t*w*9))+.25*d(.9,1,n)),at(e,t){let n=e*w,r=.55+.42*Math.abs((e*9+.25)%1*2-1)+.16*Math.sin(n*2+1),i=.2+.42*t**.9*(.9+.2*Math.sin(n*9));return s(Math.cos(n)*i,-1.98-t*r,Math.sin(n)*i*.86)}}}function se(e){let t=(t,n,r)=>({grid:[36,6],order:0,tone:(t,n)=>k(e.ribbon.clone().multiplyScalar(.6),e.pale,.5+.5*Math.cos(n*w-1)),at(e,i){let a=e*w,o=i*w,c=n+Math.cos(o)*r;return s(Math.cos(a)*c,E+t+Math.sin(o)*r*1.2+.03*Math.sin(a+t*30),Math.sin(a)*c*.88)}}),n=(t,n)=>M(t,n,t=>k(e.ribbon,e.pale,.2+.3*t),4);return[t(.09,.25,.05),t(0,.27,.055),t(-.09,.25,.05),n([s(.05,E,.27),s(-.24,-1.73,.42),s(-.42,-1.89,.4),s(-.05,E,.3)],.034),n([s(.05,E,.27),s(.32,-1.71,.42),s(.5,-1.9,.4),s(.1,E,.3)],.034),n([s(.05,E,.3),s(-.1,-2.17,.5),s(-.2,-2.5,.56)],.03)]}var F=`
uniform float clock,time,breeze;
varying vec3 tone,facingN,eyeAt;
varying float glint;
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
  eyeAt=e.xyz;facingN=normalMatrix*n;tone=color;glint=sweep(p);
  gl_Position=projectionMatrix*e;
}`,ce=`
vec3 shade(vec3 tint,vec3 n,vec3 eye){
  vec3 V=normalize(-eye);
  vec3 N=normalize(n);if(dot(N,V)<0.)N=-N;
  vec3 L=normalize(vec3(-.5,.74,.6));
  float key=max(0.,dot(N,L));
  float wrap=.5+.5*dot(N,normalize(vec3(.65,.1,.5)));
  float edge=pow(1.-max(0.,dot(N,V)),2.6);
  float gloss=pow(max(0.,dot(N,normalize(L+V))),24.);
  return tint*(.27+.86*key+.2*wrap)+tint*edge*.22+vec3(.10)*gloss;
}
varying vec3 tone,facingN,eyeAt;
varying float glint;
uniform float clear;
void main(){
  vec3 c=shade(tone,facingN,eyeAt);
  c+=glint*(.34*tone+.14);
  gl_FragColor=vec4(c,clear);
}`,le=F+`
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
}`,ue=F+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
varying float up;
void main(){
  up=turn-(1.35*smoothstep(0.,1.25,clock));
  finish(swing(position),normal,tint+vec3(.5,.48,.62)*exp(-up*up*900.)*(1.-smoothstep(1.2,1.7,clock)));
}`,de=ce.replace(`void main(){`,`varying float up;
void main(){
  if(up>0.)discard;`),et=F+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
uniform float begin,along;
void main(){
  // The sheet climbs out of the knot, its edge still curled over.
  float g=smoothstep(0.,1.,(clock-begin)/1.05);
  float v=turn;
  vec3 p=position;
  float rise=p.y-(${E.toFixed(2)});
  p.y=${E.toFixed(2)}+rise*g;
  p.xz*=mix(.3,1.,g*g);
  float curl=(1.-g)*v*v;
  p.xz*=1.+curl*.7;
  p.y-=curl*.5*sign(rise);
  finish(swing(p),normal,tint*(1.+.7*(1.-g)*v));
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`,I=F+`
attribute vec3 tint;
uniform float begin;
void main(){
  float g=smoothstep(0.,1.,(clock-begin)/.55);
  vec3 knot=vec3(0.,${E.toFixed(2)},.2);
  finish(swing(mix(knot,position,g)),normal,tint);
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`,tt=`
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
}`,nt=`
varying float shine;varying float dust;
uniform vec3 pale;
void main(){
  if(shine<.02)discard;
  vec2 q=abs(gl_PointCoord*2.-1.);
  float r=length(q);
  float i=dust>.5?1.-smoothstep(.4,1.,r):exp(-r*7.)*1.1+exp(-min(q.x,q.y)*34.)*pow(max(0.,1.-r),1.6);
  gl_FragColor=vec4(mix(pale,vec3(1.),.6)*1.25,clamp(i*shine,0.,1.));
}`;function rt(e,t,n){let r=e.width=640,i=e.height=960,a=e.getContext(`2d`);a.fillStyle=A(n.tag),a.fillRect(0,0,r,i);let o=a.createLinearGradient(0,0,r,i);o.addColorStop(0,`#ffffff3a`),o.addColorStop(.5,`#ffffff00`),o.addColorStop(1,A(n.ink)+`40`),a.fillStyle=o,a.fillRect(0,0,r,i);let c=m(t,`bloomwithgrace`);a.font=`500 25px `+h,a.textBaseline=`middle`,a.fillStyle=A(k(n.tag,s(1,1,1),.62));let l=a.measureText(`m`).width;for(let e=0,t=0;e<i/25;e++){let n=``;for(;n.length*l<r+40;)n+=c[t++%c.length];a.fillText(n,-6,e*25+12)}a.strokeStyle=A(n.ink)+`70`,a.lineWidth=3,a.strokeRect(26,26,r-52,i-52),a.fillStyle=A(n.ink),a.beginPath(),a.arc(r/2,82,25,0,w),a.fill(),a.lineWidth=9,a.strokeStyle=A(k(n.tag,s(1,1,1),.5)),a.stroke();let u=t.trim();if(!u)return;let d=112,f=[],p=[r-92,i-230];for(;d>26;d-=3){a.font=`700 `+d+`px `+h;let e=u.split(/\s+/).every(e=>d<=44||a.measureText(e).width<=p[0]);if(f=x(u,e=>a.measureText(e.trimEnd()).width<=p[0]),e&&f.length*d*1.28<=p[1])break}a.textAlign=`center`;let g=d*1.28,_=150+(i-150-46)/2-(f.length-1)*g/2;for(let e of f)a.strokeStyle=A(n.tag),a.lineJoin=`round`,a.lineWidth=d*.34,a.strokeText(e,r/2,_),a.fillStyle=A(n.ink),a.fillText(e,r/2,_),_+=g}var L=6.4;function R(i,l,u,h){let x=y(i),D=re(x?.hue??0x9a7cf0),A=new o,N={value:0},P={clock:N,time:u.uniforms.time,breeze:u.uniforms.breeze},F=(e,t={},n=ce)=>new C({vertexShader:e,fragmentShader:n,side:2,uniforms:{...P,clear:{value:1},...t}}),R=ie(x?i:p);for(let e of new Set(R.map(e=>e.bloom))){let t=R.filter(t=>t.bloom===e),n=new ee,r=j(e.head());for(let[e,t]of Object.entries(r.attributes))n.setAttribute(e,t);n.setIndex(r.index);let i=new Float32Array(t.length*4),o=new Float32Array(t.length*4),c=new Float32Array(t.length*3);t.forEach((t,n)=>{let r=new b().setFromUnitVectors(s(0,1,0),t.axis);r.multiply(new b().setFromAxisAngle(s(0,1,0),e.id===`calla`?(O(n)-.5)*1.4:t.spin)),i.set([t.base.x,t.base.y,t.base.z,t.size],n*4),o.set([r.x,r.y,r.z,r.w],n*4),c.set([t.birth,t.shade,O(n*31+e.name.length)],n*3)}),n.setAttribute(`spot`,new v(i,4)),n.setAttribute(`pose`,new v(o,4)),n.setAttribute(`fate`,new v(c,3)),n.instanceCount=t.length;let l=new a(n,F(le));l.frustumCulled=!1,A.add(l)}let z=[];R.forEach((e,t)=>{let n=d(-.1,.45,D.strong.z-D.strong.x),r=k(S(e.bloom.stem),D.strong,.1+.34*n).multiplyScalar(.72+.3*O(t)),i=k(r,s(.8,.85,1),.12);if(z.push(M(e.stem,e.bloom.heads>40?.026:.04,e=>k(i,r.clone().multiplyScalar(.62),d(.35,.8,e)))),e.bloom.heads>40)return;let a=e.bloom.leaf===`none`||e.bloom.leaf===`rose`?`oval`:e.bloom.leaf,[o]=te(a===`strap`?`oval`:a,()=>s(),0xffffff);for(let n of[0,1]){let r=e.stem[Math.round(e.stem.length*(.74+.12*n+.05*O(t+n)))],a=s(r.x,.4,r.z+.2).normalize(),c=Math.atan2(a.z,a.x)+(n?1:-1)*(.7+O(t*3+n)),l=.62+.2*O(t*5+n);z.push({...o,order:.5,tone:(e,t)=>o.tone(e,t).multiply(i).multiplyScalar(.85),at:(e,t)=>o.at(e,t,1).multiplyScalar(l).applyAxisAngle(s(0,1,0),-c).add(r)})}});let B=j(z),it=B.getAttribute(`position`),at=B.getAttribute(`turn`);for(let e=0;e<at.count;e++)at.setX(e,(it.getY(e)-ne+.2)/7.449999999999999);let ot=new a(B,F(ue,{},de));ot.frustumCulled=!1,A.add(ot),[...ae(D),oe(D)].forEach((e,t)=>{let n=j([e]),r=n.getAttribute(`turn`),[i,o]=e.grid;for(let e=0;e<r.count;e++)r.setX(e,Math.floor(e/(i+1))/o);let s=[1,.8,.8,.6,1][t],c=F(et,{begin:{value:2.75+[.1,.2,.3,.42,0][t]},clear:{value:s}});s<1&&(c.transparent=!0);let l=new a(n,c);l.frustumCulled=!1,l.renderOrder=1+t*.1,A.add(l)});let V=new a(j(se(D)),F(I,{begin:{value:3.75}}));V.renderOrder=2,V.frustumCulled=!1;let H=new a(j([M([s(.12,-2,.3),s(.7,-2.7,.62),s(1.5,-3.5,.6),s(2.5,-3.9699999999999998,.3),s(3.5,-4.15,0)],.026,e=>k(D.pale,D.ribbon,.35+.65*e),4)]),F(I,{begin:{value:4}}));H.renderOrder=2,H.frustumCulled=!1,A.add(V,H);let U=document.createElement(`canvas`);rt(U,l,D);let W=new g(U);W.colorSpace=``,W.anisotropy=8;let G=1.06,K=G*1.5,st=new n(G,K,1,1);st.translate(0,-.665,0);let q=new a(st,new C({side:2,blending:0,uniforms:{map:{value:W},clock:N,back:{value:D.tag.clone().multiplyScalar(.8)}},vertexShader:`varying vec2 st;varying float glint;uniform float clock;void main(){st=uv;vec4 w=modelMatrix*vec4(position,1.);float d=w.x*.8+w.y*.6-((clock-4.75)*7.-4.5);glint=exp(-d*d*1.1)*step(4.7,clock);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D map;uniform vec3 back;varying vec2 st;varying float glint;void main(){vec2 q=min(st,1.-st)*vec2(1.,1.5);if(q.x+q.y<.09)discard;vec3 c=gl_FrontFacing?texture2D(map,st).rgb:back;gl_FragColor=vec4(c+glint*.18,.5);}`}));q.renderOrder=3,q.frustumCulled=!1;let ct=new a(j([M([s(.08,E,.34),s(.3,-2.07,.62),s(.46,-2.27,.72)],.02,()=>D.pale,4)]),F(I,{begin:{value:4}}));ct.frustumCulled=!1,A.add(ct,q);let J=0,Y=!1,lt=s(.46,-2.25,.74),ut=new b,dt=new b,X=new b;q.userData.animate=()=>{let e=u.uniforms.time.value,t=d(4.05,4.75,N.value);q.visible=t>0;let n=Math.exp(-Math.max(0,N.value-4.4)*1.3)*Math.sin((N.value-4.4)*6)*.5;ut.setFromEuler(new r(-.08,.12,.3+n+.035*Math.sin(e*1.3)));let i=J*J*(3-2*J);A.getWorldQuaternion(X).invert();let a=u.width<u.height*.75,o=Math.min(3.3,u.width*.72/G/1.25,u.height*.52/K/1.25)/u.zoom,c=s(0,(K/2-.13)*o+(a?.35:0),5).applyQuaternion(X);return q.position.copy(lt).lerp(c,i),q.quaternion.copy(ut).slerp(dt.copy(X),i),q.scale.setScalar((.2+.8*t)*(1+(o-1)*i)),q.updateMatrixWorld(!0),()=>{}};let en=new Float32Array(330),Z=new Float32Array(440);for(let e=0;e<110;e++){let t=e>=46,n=O(e)*w,r=Math.sqrt(O(e+300));en.set(t?[(O(e+7)-.5)*7.4,2.5+1.9*O(e+90),-1.6-O(e)]:[Math.cos(n)*r*2.9,-2.2+5.6*O(e+40),.7+.6*O(e+9)],e*3),Z.set([O(e+60),+!!t,O(e+200),0],e*4)}let Q=new e;Q.setAttribute(`position`,new _(en,3)),Q.setAttribute(`fate`,new _(Z,4));let $=new c(Q,new C({vertexShader:tt,fragmentShader:nt,transparent:!0,depthWrite:!1,uniforms:{...P,unit:u.uniforms.unit,pale:{value:D.pale}}}));$.renderOrder=4,$.frustumCulled=!1,A.add($),A.position.y=.14;let tn=l,nn=()=>u.dress(1,m(tn,`bloomwithgrace`),new t(D.strong.x,D.strong.y,D.strong.z).getHex(f));return nn(),{group:A,tick(e){N.value+=e,J=T(J+(Y?1:-1)*Math.max(e,1/240)*2.6)},replay(){N.value=0,Y=!1,J=0},settle(){N.value=Math.max(N.value,L)},write(e){tn=e,rt(U,e,D),W.needsUpdate=!0,nn()},finished:()=>N.value>=L,time:()=>N.value,read(e,t){Y=e,e&&(N.value=Math.max(N.value,L)),t&&(J=Number(e))},reading:()=>Y,sway:()=>.75*(1-J),hit(e,t){if(!q.visible)return!1;let n=[[-1,.13],[1,.13],[1,-1.46],[-1,-1.46]].map(([e,t])=>q.localToWorld(s(e*G/2,t,0)).project(u.camera)),r=.03,i=n.map(e=>e.x),a=n.map(e=>e.y);return e>Math.min(...i)-r&&e<Math.max(...i)+r&&t>Math.min(...a)-r&&t<Math.max(...a)+r}}}function z(){let e=re(0x9a7cf0),t=ie(p);return{hue:0x9a7cf0,heads:t,green:[...t.map((t,n)=>{let r=k(S(t.bloom.stem),e.strong,.1).multiplyScalar(.8+.25*O(n));return M(t.stem,.04,()=>r)}),...ae(e),oe(e),...se(e)]}}[...u.map(e=>e.id)];export{z as posy,R as wrappedBouquet};