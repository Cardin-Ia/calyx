import{$ as e,A as t,D as n,E as r,G as i,M as a,O as o,Tt as s,Vt as c,Wt as l,Y as u,_ as d,_t as f,a as p,c as m,et as h,g,h as _,i as v,l as y,m as b,n as x,r as S,t as C,v as w,xn as T,y as E,zt as ee}from"./index-D5DGdRBM.js";var D=-1.95,te=-4.05,O=2.39996,k=e=>{let t=Math.sin(e*91.7+3.1)*24634.6345;return t-Math.floor(t)},A=(e,t,n)=>e.clone().lerp(t,g(n));function ne(e){let t=_(e),n=t.x*.3+t.y*.59+t.z*.11,r=t.clone().sub(E(n,n,n)).multiplyScalar(1.05).addScalar(n);return{pale:A(r,E(.95,.94,1),.46),paper:A(r,E(.7,.7,.92),.2),deep:r.clone().multiplyScalar(.34),ribbon:r.clone().multiplyScalar(.92),tag:A(r,E(.86,.85,.98),.52),ink:r.clone().multiplyScalar(.2),strong:r}}var j=e=>`#`+[e.x,e.y,e.z].map(e=>Math.round(g(e)*255).toString(16).padStart(2,`0`)).join(``);function M(e,t=1){let i=0,a=0;for(let{grid:t}of e)i+=(t[0]+1)*(t[1]+1),a+=t[0]*t[1];let o=new Float32Array(i*3),s=new Float32Array(i*3),c=new Float32Array(i*3),l=new Float32Array(i*4),u=new Float32Array(i),d=new Uint32Array(a*6),f=0,p=0;e.forEach((e,n)=>{let[r,i]=e.grid,a=f,m=E(),h=[];for(let n=0;n<=i;n++)for(let a=0;a<=r;a++)h.push(e.at(a/r,n/i,t));for(let e of h)m.addScaledVector(e,1/h.length);let g=(e,t)=>h[Math.min(i,Math.max(0,t))*(r+1)+Math.min(r,Math.max(0,e))];for(let t=0;t<=i;t++)for(let a=0;a<=r;a++){let d=g(a,t),p=g(a+1,t).clone().sub(g(a-1,t)),h=g(a,t+1).clone().sub(g(a,t-1));if(p.lengthSq()<1e-9){let e=t===0?1:t-1;p.copy(g(a+1,e)).sub(g(a-1,e))}let _=p.cross(h).normalize(),v=e.tone(a/r,t/i);o.set([d.x,d.y,d.z],f*3),s.set([_.x,_.y,_.z],f*3),c.set([v.x,v.y,v.z],f*3),l.set([m.x,m.y,m.z,k(n*1.37)],f*4),u[f]=e.order,f++}for(let e=0;e<i;e++)for(let t=0;t<r;t++){let n=a+e*(r+1)+t,i=n+r+1;d.set([n,n+1,i,n+1,i+1,i],p),p+=6}});let m=new n;return m.setAttribute(`position`,new r(o,3)),m.setAttribute(`normal`,new r(s,3)),m.setAttribute(`tint`,new r(c,3)),m.setAttribute(`piece`,new r(l,4)),m.setAttribute(`turn`,new r(u,1)),m.setIndex(new r(d,1)),m}function re(e){let t=S(e),n=t?Array.from({length:t.heads},()=>t):`peony.iris.lily.rose.sunflower.princess.hydrangea.dahlia.tulip.daisy.lotus.poppy.calla.spider-lily.cherry-blossom.lavender.rose.daisy.princess.iris.lavender.peony.lily.cherry-blossom.daisy.dahlia.lavender.tulip.poppy.daisy.lavender.rose.princess.daisy`.split(`.`).map(e=>S(e)),r=n.length,i=e=>e.id===`lavender`||e.id===`cherry-blossom`?1.8*e.scale:0;return n.map((e,n)=>{let a=t?n:n*13%r,o=Math.sqrt((a+.5)/r),s=a*O+.6,c=i(e),l=k(n+5)-.5,u,f,p;if(c){let e=Math.cos(s)*o*3.3,t=Math.sin(s)*o*1.25,n=3.75-1.5*Math.abs(Math.cos(s)*o)**1.7-.35*o*o-.28*Math.max(0,t)+l*.62;f=E(e*.27,1,t*.3).normalize(),u=E(e,n,t).addScaledVector(f,-c),p=t}else{let t=1-1.42*((a+.5)/r),n=Math.sqrt(1-t*t),i=E(Math.cos(s)*n,t,Math.sin(s)*n),o=2.5-.42*e.scale;u=E(i.x*o,1.32+i.y*1.42+l*.16,i.z*1.5);let c=E(i.x*.75,i.y*.8+.25,i.z).normalize();f=E(u.x*.3,1,u.z*.34).normalize().lerp(c,g(.18+e.tilt/1.15)).normalize(),p=i.z*.9+i.y*.7}let m=e.scale*(t?1:.9)*(.92+.16*k(n*3)),h=E(Math.cos(s)*o*.2,D,Math.sin(s)*o*.16),_=E(Math.cos(s)*o*.5,te-.16*k(n*7),Math.sin(s)*o*.36),v=[];for(let e=0;e<=6;e++)v.push(_.clone().lerp(h,1-(1-e/7)**1.5));for(let e=0;e<=20;e++){let t=e/20;v.push(E(h.x+(u.x-h.x)*t**1.55,h.y+(u.y-h.y)*t,h.z+(u.z-h.z)*t**1.4))}let y=(.6+.45*d(-1,.9,p))*(c?.74+.36*k(n*23):.92+.1*k(n*23));return{bloom:e,base:u,axis:f,size:m,spin:k(n*13)*w,shade:y,birth:k(n*17),stem:v}})}function N(e,n,r,i=5){let a=new t(e),o=Math.max(8,e.length*2),s=a.computeFrenetFrames(o,!1),c=Array.from({length:o+1},(e,t)=>a.getPointAt(t/o));return{grid:[i,o],order:0,tone:(e,t)=>r(t),at(e,t){let r=Math.round(t*o);return c[r].clone().addScaledVector(s.normals[r],Math.cos(e*w)*n).addScaledVector(s.binormals[r],Math.sin(e*w)*n)}}}var P=(e,t,n)=>e*n.folds+n.seed*5+.9*Math.sin(t*2.6+e*2+n.seed)+.35*Math.sin(t*7+n.seed*2);function F(e){return{grid:[110,34],order:e.layer,tone:(t,n)=>{let r=t*2-1,i=P(r,n,e),a=d(-.5,.5,Math.cos(i))*(.72+.28*Math.sin(i*.37+e.seed*9)),o=Math.exp(-((Math.sin(i)-1)**2)*260)+.6*Math.exp(-((Math.sin(i)+1)**2)*420),s=d(.955,.985,n)+d(.955,.985,Math.abs(r));return A(e.tone[1],e.tone[0],.04+.6*a*d(0,.35,n)+.75*o*d(.02,.2,n)+.7*s)},at(t,n){let r=t*2-1,i=e.middle+r*e.span,a=Math.max(0,1-Math.abs(Math.abs(r)-e.peak)/.62),o=n*(e.low+(e.high-e.low)*a**1.1+.07*Math.sin(r*9+e.seed)+.045*Math.sin(r*23+e.seed*3)),s=Math.sin(P(r,n,e))*.075*n**1.1,c=(.14+.42*a**3)*d(.6,1,n)**2,l=.2+e.layer*.028+e.flare*(o/2.9)**.92+s+c;return E(Math.cos(i)*l*1.06,D+o,Math.sin(i)*l*.74)}}}function ie(e){let t=b/2,n=[e.pale,e.paper],r=[A(e.paper,e.pale,.6),e.deep.clone().multiplyScalar(1.1)];return[F({middle:-b/2,span:1.75,low:2.55,high:3.05,peak:.55,flare:2.5,folds:17,seed:1.3,tone:n,clear:1,layer:0}),F({middle:t+1.32,span:1.42,low:1.35,high:2.62,peak:.34,flare:2.62,folds:15,seed:2.2,tone:r,clear:.86,layer:1}),F({middle:t-1.3,span:1.42,low:1.32,high:2.74,peak:.3,flare:2.66,folds:14,seed:3.9,tone:r,clear:.86,layer:2}),F({middle:t,span:1.02,low:1.3,high:1.42,peak:.6,flare:2.15,folds:9,seed:.4,tone:[A(e.paper,e.pale,.2),A(e.deep,e.paper,.42)],clear:.8,layer:3})]}function ae(e){return{grid:[72,8],order:4,tone:(t,n)=>A(e.deep,e.pale,.28+.5*(.5+.5*Math.sin(t*w*9))+.25*d(.9,1,n)),at(e,t){let n=e*w,r=.55+.42*Math.abs((e*9+.25)%1*2-1)+.16*Math.sin(n*2+1),i=.2+.42*t**.9*(.9+.2*Math.sin(n*9));return E(Math.cos(n)*i,-1.98-t*r,Math.sin(n)*i*.86)}}}function oe(e){let t=(t,n,r)=>({grid:[36,6],order:0,tone:(t,n)=>A(e.ribbon.clone().multiplyScalar(.6),e.pale,.5+.5*Math.cos(n*w-1)),at(e,i){let a=e*w,o=i*w,s=n+Math.cos(o)*r;return E(Math.cos(a)*s,D+t+Math.sin(o)*r*1.2+.03*Math.sin(a+t*30),Math.sin(a)*s*.88)}}),n=(t,n)=>N(t,n,t=>A(e.ribbon,e.pale,.2+.3*t),4);return[t(.09,.25,.05),t(0,.27,.055),t(-.09,.25,.05),n([E(.05,D,.27),E(-.24,-1.73,.42),E(-.42,-1.89,.4),E(-.05,D,.3)],.034),n([E(.05,D,.27),E(.32,-1.71,.42),E(.5,-1.9,.4),E(.1,D,.3)],.034),n([E(.05,D,.3),E(-.1,-2.17,.5),E(-.2,-2.5,.56)],.03)]}var I=`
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
}`,se=`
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
}`,ce=I+`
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
}`,le=I+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
varying float up;
void main(){
  up=turn-(1.35*smoothstep(0.,1.25,clock));
  finish(swing(position),normal,tint+vec3(.5,.48,.62)*exp(-up*up*900.)*(1.-smoothstep(1.2,1.7,clock)));
}`,ue=se.replace(`void main(){`,`varying float up;
void main(){
  if(up>0.)discard;`),de=I+`
attribute vec3 tint;attribute vec4 piece;attribute float turn;
uniform float begin,along;
void main(){
  // The sheet climbs out of the knot, its edge still curled over.
  float g=smoothstep(0.,1.,(clock-begin)/1.05);
  float v=turn;
  vec3 p=position;
  float rise=p.y-(${D.toFixed(2)});
  p.y=${D.toFixed(2)}+rise*g;
  p.xz*=mix(.3,1.,g*g);
  float curl=(1.-g)*v*v;
  p.xz*=1.+curl*.7;
  p.y-=curl*.5*sign(rise);
  finish(swing(p),normal,tint*(1.+.7*(1.-g)*v));
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`,L=I+`
attribute vec3 tint;
uniform float begin;
void main(){
  float g=smoothstep(0.,1.,(clock-begin)/.55);
  vec3 knot=vec3(0.,${D.toFixed(2)},.2);
  finish(swing(mix(knot,position,g)),normal,tint);
  if(clock<begin)gl_Position=vec4(2.,2.,2.,1.);
}`,et=`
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
}`,tt=`
varying float shine;varying float dust;
uniform vec3 pale;
void main(){
  if(shine<.02)discard;
  vec2 q=abs(gl_PointCoord*2.-1.);
  float r=length(q);
  float i=dust>.5?1.-smoothstep(.4,1.,r):exp(-r*7.)*1.1+exp(-min(q.x,q.y)*34.)*pow(max(0.,1.-r),1.6);
  gl_FragColor=vec4(mix(pale,vec3(1.),.6)*1.25,clamp(i*shine,0.,1.));
}`;function nt(e,t,n){let r=e.width=640,i=e.height=960,a=e.getContext(`2d`);a.fillStyle=j(n.tag),a.fillRect(0,0,r,i);let o=a.createLinearGradient(0,0,r,i);o.addColorStop(0,`#ffffff3a`),o.addColorStop(.5,`#ffffff00`),o.addColorStop(1,j(n.ink)+`40`),a.fillStyle=o,a.fillRect(0,0,r,i);let s=m(t,`bloomwithgrace`);a.font=`500 25px `+y,a.textBaseline=`middle`,a.fillStyle=j(A(n.tag,E(1,1,1),.62));let c=a.measureText(`m`).width;for(let e=0,t=0;e<i/25;e++){let n=``;for(;n.length*c<r+40;)n+=s[t++%s.length];a.fillText(n,-6,e*25+12)}a.strokeStyle=j(n.ink)+`70`,a.lineWidth=3,a.strokeRect(26,26,r-52,i-52),a.fillStyle=j(n.ink),a.beginPath(),a.arc(r/2,82,25,0,w),a.fill(),a.lineWidth=9,a.strokeStyle=j(A(n.tag,E(1,1,1),.5)),a.stroke();let l=t.trim();if(!l)return;let u=112,d=[],f=[r-92,i-230];for(;u>26;u-=3){a.font=`700 `+u+`px `+y;let e=l.split(/\s+/).every(e=>u<=44||a.measureText(e).width<=f[0]);if(d=C(l,e=>a.measureText(e.trimEnd()).width<=f[0]),e&&d.length*u*1.28<=f[1])break}a.textAlign=`center`;let p=u*1.28,h=150+(i-150-46)/2-(d.length-1)*p/2;for(let e of d)a.strokeStyle=j(n.tag),a.lineJoin=`round`,a.lineWidth=u*.34,a.strokeText(e,r/2,h),a.fillStyle=j(n.ink),a.fillText(e,r/2,h),h+=p}var R=6.4;function z(t,y,b){let x=S(t),C=ne(x?.hue??0x9a7cf0),O=new u,j={value:0},P={clock:j,time:b.uniforms.time,breeze:b.uniforms.breeze},F=(e,t={},n=se)=>new T({vertexShader:e,fragmentShader:n,side:2,uniforms:{...P,clear:{value:1},...t}}),I=re(x?t:p);for(let t of new Set(I.map(e=>e.bloom))){let n=I.filter(e=>e.bloom===t),r=new h,i=M(t.head());for(let[e,t]of Object.entries(i.attributes))r.setAttribute(e,t);r.setIndex(i.index);let a=new Float32Array(n.length*4),o=new Float32Array(n.length*4),c=new Float32Array(n.length*3);n.forEach((e,n)=>{let r=new l().setFromUnitVectors(E(0,1,0),e.axis);r.multiply(new l().setFromAxisAngle(E(0,1,0),t.id===`calla`?(k(n)-.5)*1.4:e.spin)),a.set([e.base.x,e.base.y,e.base.z,e.size],n*4),o.set([r.x,r.y,r.z,r.w],n*4),c.set([e.birth,e.shade,k(n*31+t.name.length)],n*3)}),r.setAttribute(`spot`,new e(a,4)),r.setAttribute(`pose`,new e(o,4)),r.setAttribute(`fate`,new e(c,3)),r.instanceCount=n.length;let u=new s(r,F(ce));u.frustumCulled=!1,O.add(u)}let z=[];I.forEach((e,t)=>{let n=d(-.1,.45,C.strong.z-C.strong.x),r=A(_(e.bloom.stem),C.strong,.1+.34*n).multiplyScalar(.72+.3*k(t)),i=A(r,E(.8,.85,1),.12);if(z.push(N(e.stem,e.bloom.heads>40?.026:.04,e=>A(i,r.clone().multiplyScalar(.62),d(.35,.8,e)))),e.bloom.heads>40)return;let a=e.bloom.leaf===`none`||e.bloom.leaf===`rose`?`oval`:e.bloom.leaf,[o]=v(a===`strap`?`oval`:a,()=>E(),0xffffff);for(let n of[0,1]){let r=e.stem[Math.round(e.stem.length*(.74+.12*n+.05*k(t+n)))],a=E(r.x,.4,r.z+.2).normalize(),s=Math.atan2(a.z,a.x)+(n?1:-1)*(.7+k(t*3+n)),c=.62+.2*k(t*5+n);z.push({...o,order:.5,tone:(e,t)=>o.tone(e,t).multiply(i).multiplyScalar(.85),at:(e,t)=>o.at(e,t,1).multiplyScalar(c).applyAxisAngle(E(0,1,0),-s).add(r)})}});let B=M(z),rt=B.getAttribute(`position`),it=B.getAttribute(`turn`);for(let e=0;e<it.count;e++)it.setX(e,(rt.getY(e)-te+.2)/7.449999999999999);let at=new s(B,F(le,{},ue));at.frustumCulled=!1,O.add(at),[...ie(C),ae(C)].forEach((e,t)=>{let n=M([e]),r=n.getAttribute(`turn`),[i,a]=e.grid;for(let e=0;e<r.count;e++)r.setX(e,Math.floor(e/(i+1))/a);let o=[1,.8,.8,.6,1][t],c=F(de,{begin:{value:2.75+[.1,.2,.3,.42,0][t]},clear:{value:o}});o<1&&(c.transparent=!0);let l=new s(n,c);l.frustumCulled=!1,l.renderOrder=1+t*.1,O.add(l)});let V=new s(M(oe(C)),F(L,{begin:{value:3.75}}));V.renderOrder=2,V.frustumCulled=!1;let H=new s(M([N([E(.12,-2,.3),E(.7,-2.7,.62),E(1.5,-3.5,.6),E(2.5,-3.9699999999999998,.3),E(3.5,-4.15,0)],.026,e=>A(C.pale,C.ribbon,.35+.65*e),4)]),F(L,{begin:{value:4}}));H.renderOrder=2,H.frustumCulled=!1,O.add(V,H);let U=document.createElement(`canvas`);nt(U,y,C);let W=new o(U);W.colorSpace=``,W.anisotropy=8;let G=1.06,K=G*1.5,ot=new ee(G,K,1,1);ot.translate(0,-.665,0);let q=new s(ot,new T({side:2,blending:0,uniforms:{map:{value:W},clock:j,back:{value:C.tag.clone().multiplyScalar(.8)}},vertexShader:`varying vec2 st;varying float glint;uniform float clock;void main(){st=uv;vec4 w=modelMatrix*vec4(position,1.);float d=w.x*.8+w.y*.6-((clock-4.75)*7.-4.5);glint=exp(-d*d*1.1)*step(4.7,clock);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D map;uniform vec3 back;varying vec2 st;varying float glint;void main(){vec2 q=min(st,1.-st)*vec2(1.,1.5);if(q.x+q.y<.09)discard;vec3 c=gl_FrontFacing?texture2D(map,st).rgb:back;gl_FragColor=vec4(c+glint*.18,.5);}`}));q.renderOrder=3,q.frustumCulled=!1;let st=new s(M([N([E(.08,D,.34),E(.3,-2.07,.62),E(.46,-2.27,.72)],.02,()=>C.pale,4)]),F(L,{begin:{value:4}}));st.frustumCulled=!1,O.add(st,q);let J=0,Y=!1,ct=E(.46,-2.25,.74),lt=new l,ut=new l,X=new l;q.userData.animate=()=>{let e=b.uniforms.time.value,t=d(4.05,4.75,j.value);q.visible=t>0;let n=Math.exp(-Math.max(0,j.value-4.4)*1.3)*Math.sin((j.value-4.4)*6)*.5;lt.setFromEuler(new i(-.08,.12,.3+n+.035*Math.sin(e*1.3)));let r=J*J*(3-2*J);O.getWorldQuaternion(X).invert();let a=b.width<b.height*.75,o=Math.min(3.3,b.width*.72/G/1.25,b.height*.52/K/1.25)/b.zoom,s=E(0,(K/2-.13)*o+(a?.35:0),5).applyQuaternion(X);return q.position.copy(ct).lerp(s,r),q.quaternion.copy(lt).slerp(ut.copy(X),r),q.scale.setScalar((.2+.8*t)*(1+(o-1)*r)),q.updateMatrixWorld(!0),()=>{}};let Z=new Float32Array(330),dt=new Float32Array(440);for(let e=0;e<110;e++){let t=e>=46,n=k(e)*w,r=Math.sqrt(k(e+300));Z.set(t?[(k(e+7)-.5)*7.4,2.5+1.9*k(e+90),-1.6-k(e)]:[Math.cos(n)*r*2.9,-2.2+5.6*k(e+40),.7+.6*k(e+9)],e*3),dt.set([k(e+60),+!!t,k(e+200),0],e*4)}let Q=new n;Q.setAttribute(`position`,new r(Z,3)),Q.setAttribute(`fate`,new r(dt,4));let $=new c(Q,new T({vertexShader:et,fragmentShader:tt,transparent:!0,depthWrite:!1,uniforms:{...P,unit:b.uniforms.unit,pale:{value:C.pale}}}));$.renderOrder=4,$.frustumCulled=!1,O.add($),O.position.y=.14;let en=y,tn=()=>b.dress(1,m(en,`bloomwithgrace`),new a(C.strong.x,C.strong.y,C.strong.z).getHex(f));return tn(),{group:O,tick(e){j.value+=e,J=g(J+(Y?1:-1)*Math.max(e,1/240)*2.6)},replay(){j.value=0,Y=!1,J=0},settle(){j.value=Math.max(j.value,R)},write(e){en=e,nt(U,e,C),W.needsUpdate=!0,tn()},finished:()=>j.value>=R,time:()=>j.value,read(e,t){Y=e,e&&(j.value=Math.max(j.value,R)),t&&(J=Number(e))},reading:()=>Y,sway:()=>.75*(1-J),hit(e,t){if(!q.visible)return!1;let n=[[-1,.13],[1,.13],[1,-1.46],[-1,-1.46]].map(([e,t])=>q.localToWorld(E(e*G/2,t,0)).project(b.camera)),r=.03,i=n.map(e=>e.x),a=n.map(e=>e.y);return e>Math.min(...i)-r&&e<Math.max(...i)+r&&t>Math.min(...a)-r&&t<Math.max(...a)+r}}}[...x.map(e=>e.id)];export{z as wrappedBouquet};