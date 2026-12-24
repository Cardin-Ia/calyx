import{A as e,D as t,Dt as n,F as r,Ht as i,J as a,Ot as o,Q as s,S as c,Un as l,Wt as u,X as d,_ as f,bt as p,c as m,d as ee,f as h,i as te,j as g,k as ne,n as _,o as v,qt as y,r as re,s as ie,t as b,u as ae,v as oe,wn as x,x as S,y as C}from"./index-CKK96xIV.js";import{posy as w}from"./wrapped-CZ8RtFjY.js";var T=5.5,E=3.55,D=4.75,se=.065,ce=2.39996,O=e=>{let t=Math.sin(e*78.233+5.17)*43758.5453;return t-Math.floor(t)},le=3.05,k=6.4,ue=e=>C(e/9/19)*9||.4,A=340;function de(e,t){let n=e.getContext(`2d`),r=t.trim(),i=.235,a=[],o=0,s=e=>`500 `+e*A+`px `+h,c=r.split(`
`).length;for(;;i-=.006){n.font=s(i),a=r?b(r,e=>n.measureText(e.trimEnd()).width<=4.13*A):[``],o=i*(a.length<=5?2.1:a.length<=9?1.8:1.55);let e=i>.185?4.55:k;if(i<.08||a.length*o+.86<=e&&(a.length<=c||i<.172||a.length>12))break}let l=Math.min(k,Math.max(1.7,a.length*o+.86));e.width=Math.round(D*A),e.height=Math.round((l+1)*A),n.fillStyle=`#000`,n.fillRect(0,0,e.width,e.height),n.globalCompositeOperation=`lighter`,n.strokeStyle=`#00f`,n.lineWidth=3;for(let t of[.1,.15])n.strokeRect(t*A,t*A,e.width-2*t*A,e.height);n.font=s(i),n.textBaseline=`middle`;let u=(l-a.length*o)/2+.06,d=0,f=a.length-1;for(;f>0&&!a[f].trim();)f--;let p=a.map((t,r)=>{let i=u+(r+.5)*o,a=[...t],s=(e.width-n.measureText(t).width)/2;n.fillStyle=r===f&&f>0?`#0f0`:`#f00`,n.fillText(t,s,i*A),d+=a.length;let c=[s/e.width],p=``;for(let t of a)c.push((s+n.measureText(p+=t).width)/e.width);return{x:c,y:i/(l+1)}});return n.globalCompositeOperation=`source-over`,{lines:a,size:i,step:o,seen:l,ends:p,count:d}}function et(e,t,n,r,i){let a=i;for(let i of e){let e=0,o=i.at(.5,0,1);for(let t=1;t<=8;t++){let n=i.at(.5,t/8,1);e+=n.distanceTo(o),o=n}let s=Math.max(1,Math.round(e/(n*1.16)));for(let e=0;e<s;e++){let o=(e+.5)/s,c=[0],l=i.at(0,o,1);for(let e=1;e<=10;e++){let t=i.at(e/10,o,1);c.push(c[e-1]+t.distanceTo(l)),l=t}let u=c[10],d=Math.max(1,Math.floor(u/n));for(let e=0;e<d;e++){let n=(e+.5)/d*u,s=1;for(;s<10&&c[s]<n;)s++;let l=(s-1+(n-c[s-1])/Math.max(1e-6,c[s]-c[s-1]))/10,f=i.at(l,o,1),p=i.at(Math.min(1,l+.04),o,1).sub(i.at(Math.max(0,l-.04),o,1)),m=i.at(l,Math.min(1,o+.04),1).sub(i.at(l,Math.max(0,o-.04),1));r.push({at:f,bud:i.at(l,o,0),tint:i.tone(l,o),normal:p.cross(m).normalize(),order:i.order,kind:t,nth:a++})}}}return a}var j=(e,t,n)=>e.map(e=>({...e,at:(r,i,a)=>e.at(r,i,a).applyMatrix4(a?n:t)}));function tt(e){let r=e.id===`lavender`?[0,-1,1,-2,2]:e.id===`cherry-blossom`?[0,-1,1]:[0],i=[],o=[],s=-3.78;for(let l of r){let u=e.head(),d=e.size*(r.length>1?e.id===`lavender`?.92-.09*Math.abs(l):.84-.12*Math.abs(l):1),p=new a(e.tilt*.86+.04,0,-l*(e.id===`lavender`?.2:.62)),m=new y().setFromEuler(p);(e.id===`sunflower`||e.id===`daisy`||e.id===`lily`||e.id===`princess`)&&m.multiply(new y().setFromAxisAngle(c(0,1,0),.2));let ee=new y().setFromEuler(new a(e.tilt*.3,0,-l*.12)),h=new t,te=new n().compose(c(),m,c(d,d,d));for(let e of u)for(let t of[0,.5,1])for(let n of[0,.5,.8,1])h.expandByPoint(e.at(t,n,1).applyMatrix4(te));let g=c(l*(e.id===`lavender`?.62:1.02+.14*l),3.72-h.max.y-Math.abs(l)*(e.id===`lavender`?.42:1.3+.45*l),l?-.12*Math.abs(l):0),ne=c(d,d,d);i.push(...j(u,new n().compose(g,ee,ne.clone().multiplyScalar(.94)),te.clone().setPosition(g)));let _=l&&e.id===`cherry-blossom`?.34-.08*l:0,v=e=>{if(_){let t=C((e-_)/(1-_));return c(.13*Math.sin(e*f)*(1-t)+g.x*t**1.15,s+(g.y-s)*e,g.z*t)}let t=e**1.25;return c(l*.1+(g.x-l*.1)*t+.13*Math.sin(e*f)*(l||1),s+(g.y-s)*e,g.z*e+.06*Math.sin(e*f))},re=oe(e.stem),b=e.heads>40||r.length>1?.055:.1;if(o.push({grid:[8,40],order:0,tone:(e,t)=>re.clone().multiplyScalar(.8+.25*t),at:(e,t)=>{let n=v(_+(1-_)*t),r=b*(1.1-.25*t);return c(n.x+Math.cos(e*S)*r,n.y,n.z+Math.sin(e*S)*r)}}),e.id===`rose`)for(let e=0;e<7;e++){let t=.12+e*.12,n=e*ce,r=v(t).add(c(Math.cos(n)*b,0,Math.sin(n)*b));o.push({grid:[3,3],order:t,tone:()=>re.clone().multiplyScalar(.8),at:(e,t)=>r.clone().add(c(Math.cos(n)*.15*t,.02*t+(e-.5)*.1*(1-t),Math.sin(n)*.15*t))})}l&&e.id!==`lavender`||o.push(...ie(l?`none`:e.leaf,v,e.stem))}return{head:i,green:o}}function nt(){let{heads:e,green:t}=w();return{head:e.flatMap(e=>{let t=new y().setFromUnitVectors(c(0,1,0),e.axis).multiply(new y().setFromAxisAngle(c(0,1,0),e.spin)),r=r=>new n().compose(e.base,t,c(r,r,r));return j(e.bloom.head(),r(e.size*.7),r(e.size)).map(t=>({...t,tone:(n,r)=>t.tone(n,r).multiplyScalar(e.shade)}))}),green:t.map(e=>({...e,order:Math.min(1,e.order/4)}))}}var M=`
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
`,rt=M+`
uniform float clock,part,seen,scale,time;
attribute float kind;
float ease(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec3 settle(vec3 p){
  float out_=ease(2.45,3.55,clock);
  p.y-=.5*seen*out_;
  p*=mix(1.,scale,out_);
  p.y+=.05*sin(time*.9)*(1.-out_);
  return p;
}
vec3 fold(vec3 p,out float turned){
  turned=0.;
  if(kind>1.5&&kind<2.5){
    float o=ease(1.85,2.7,clock);
    float rel=${(E/2).toFixed(3)}-p.y;
    float a=3.14159*o;
    p.y=${(E/2).toFixed(3)}-rel*cos(a);
    p.z=mix(p.z,-.085,smoothstep(.45,.6,o))+rel*sin(a);
    turned=smoothstep(.45,.55,o);
  }else if(kind>2.5&&kind<4.5){
    float side=kind<3.5?-1.:1.;
    float s=ease(1.05,1.95,clock);
    float r=side*-.34*s;
    p.xy=mat2(cos(r),-sin(r),sin(r),cos(r))*p.xy;
    p.x+=side*(1.5*s+.06*ease(.85,1.1,clock));
    p.y-=.34*s*s;
    p.z+=.25*sin(s*3.14159);
  }else if(kind>4.5){
    p.y+=(seen+.12)*ease(2.45,3.55,clock);
  }
  return p;
}`,it=`
uniform sampler2D map;uniform float ascii;
varying vec3 ink;varying float glyph,soft;
void main(){
  float a;
  if(soft>.5||ascii<.5){
    float r=length(gl_PointCoord*2.-1.);
    a=1.-smoothstep(soft>.5?.1:.42,soft>.5?1.:.62,r);
    a*=soft>.5?1.1*(soft-.5):1.;
  }else{
    vec2 cell=vec2(mod(glyph,8.),floor(glyph/8.));
    a=smoothstep(.22,.62,texture2D(map,(cell+gl_PointCoord)/8.,-.6).a);
  }
  if(a<(soft>.5?.01:.12))discard;
  gl_FragColor=vec4(ink,a);
}`;function N(t,n,a,f){let h=t===m,ie=v(t)??v(`rose`),b=oe(h?0x9a7cf0:ie.hue),S=_(f)??re[0],w=new s,ce=ee(n,`withallmylove`),k=ae(`abcdefghijklmnopqrstuvwxyz0123456789!?&.,'"-+*#@()/:;=`),A=(e,t=ce)=>Math.max(0,k.letters.indexOf(t[e%t.length])),j=document.createElement(`canvas`),N=de(j,n),P=a.uniforms,F={clock:{value:0},part:{value:0},seen:{value:N.seen},scale:{value:1},near:{value:0}},I={...F,time:P.time,unit:P.unit,grainSize:P.grainSize,density:P.density,breeze:P.breeze,pointer:P.pointer,touch:P.touch,aspect:P.aspect,force:P.force,ascii:a.composite.ascii},at=()=>{F.seen.value=N.seen,F.scale.value=Math.min(1,8/(E+N.seen)),F.part.value=le+ue(N.count)+1.2+Math.min(7,Math.max(0,N.count-90)/70)};at();let L=[],ot=c(.86,.82,.74),st=(e,t)=>{let n=E*.53/(T/2),r=Math.abs(t-(-1.775+(T/2-Math.abs(e))*n)),i=E/2-(T/2-Math.abs(e))*(2.0749999999999997/(T/2))-t,a=Math.abs(Math.hypot(e,(t+.52)*1.25)-.62)+(t<-.3?9:0),o=Math.min(Math.abs(e)<.5?9:r,a),s=i>-.02?.8*Math.exp(-((i/.17)**2)):.35,c=Math.exp(-(((Math.abs(e)<.5?9:i)/.055)**2));return{seam:1-.72*Math.max(Math.exp(-((o/.055)**2)),c*.8),shadow:s}},ct=Math.round(T/.082),lt=Math.round(E/.098),R=0;for(let e of[0,1])for(let t=0;t<lt;t++)for(let n=0;n<ct;n++){let r=((n+.5)/ct-.5)*T,i=E/2-(t+.5)/lt*E,a=.62+.2*O(n*3.3)+.2*O(n*17+t*131),{seam:o,shadow:s}=st(r,i);L.push({p:c(r,i,e?.01:-.11),c:ot.clone().multiplyScalar(a*(e?o:.5)),kind:e&&1+.45*s,nth:R++,size:.128})}let ut=-.3;for(let e=E/2-.04;e>ut;e-=.086){let t=(E/2-e)/(E/2-ut),n=T/2*(1-t)+.16*Math.sqrt(Math.max(0,1-t))*t,r=Math.floor(n*2/.078);for(let t=0;t<r;t++){let i=((t+.5)/r-.5)*n*2,a=Math.min(1,(n-Math.abs(i))/.16);L.push({p:c(i+(O(R)-.5)*.03,e+(O(R+.5)-.5)*.035,.06),c:ot.clone().multiplyScalar((.72+.32*O(R*1.7))*(.5+.5*a)),kind:2,nth:R++,size:.122})}}let z=.47,dt=-.28;for(let e=1.3;e>-1.3;e-=.105)for(let t=-1.32;t<1.32;t+=.088){if(S.height(t,e)<=.002)continue;let{z:n,color:r}=te(S,t,e);L.push({p:c(t*z,e*z+dt,.09+n),c:c(r[0],r[1],r[2]),kind:t<0?3:4,nth:R++,size:.066})}let en=(e,t)=>L.push({p:c(e,t,-.035),c:ot.clone().multiplyScalar(.92),kind:5,nth:R++,size:.105}),tn=E/2-.12;for(let e=0;e<64;e++)en(((e+.5)/64-.5)*4.81,1.6999999999999997);for(let e=0;e<70;e++)for(let t of[-1,1])en(t*4.84/2,tn-e*.095);let nn=t=>{let n=new e;return{g:n,add:(e,r)=>{let i=new ne(new Float32Array(t*r),r);return n.setAttribute(e,i),i}}},B=nn(L.length);{let e=B.add(`position`,3),t=B.add(`tint`,3),n=B.add(`kind`,1),r=B.add(`meta`,3);L.forEach((i,a)=>{e.setXYZ(a,i.p.x,i.p.y,i.p.z),t.setXYZ(a,i.c.x,i.c.y,i.c.z),n.setX(a,i.kind),r.setXYZ(a,A(i.nth,`qwertyuiopasdfghjklzxcvbnm`),i.size,O(a*1.91))})}let V=(e,t={})=>new x({vertexShader:e,fragmentShader:it,transparent:!0,uniforms:{...I,map:{value:k.map},...t}}),H=new u(B.g,V(rt+`
attribute vec3 tint,meta;
uniform float unit,grainSize,near;uniform vec3 hue,wax;
varying vec3 ink;varying float glyph,soft;
void main(){
  float turned;
  vec3 p=fold(position,turned);
  bool gone=false;
  if(kind>4.5&&p.y<${(E/2-.02).toFixed(3)})gone=true;
  if(kind<.5&&clock<2.3)gone=true;
  vec3 c=tint;
  if(kind>.9&&kind<1.5)c*=1.-(kind-1.)/.45*(1.-ease(1.9,2.5,clock));
  c*=mix(1.,.5,turned);c=mix(c,c*vec3(.9,.95,1.08),turned);
  if(kind>2.5&&kind<4.5){
    float s=ease(1.1,1.75,clock);
    c=mix(c,mix(c*1.7+vec3(.24,.03,.09),wax,.35*max(c.r,c.b)),s);
    float fall=ease(1.7+.45*meta.z,2.5+.45*meta.z,clock);
    p.y-=fall*(.5+.7*meta.z);p.x+=fall*.3*sin(meta.z*40.);
    c*=1.-fall;if(fall>.98)gone=true;
    // The seal breathes while it waits.
    c*=1.+.16*sin(time*2.4)*(1.-s);
  }
  p=settle(p);
  float t=clock-part;
  // Loosen from the middle outward once the letter dissolves.
  float l=.35+.12*abs(p.x)+.1*max(0.,-p.y-.4)+.35*meta.z;
  float a=ease(l,l+.6,t);
  p.xy+=a*vec2(sin(meta.z*50.+p.y),cos(meta.z*31.))*.35;
  c*=1.-a;
  // The page has the light to itself while it is read.
  if(kind<4.5)c*=1.-.72*near;
  if(gone||a>.97){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
  ink=c;glyph=meta.x;soft=0.;
  vec4 e=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*e;
  gl_PointSize=unit*meta.y*mix(1.,scale,ease(2.45,3.55,clock))*grainSize*20./(-e.z)*(1.-.5*a);
}`,{hue:{value:b},wax:{value:c(S.wax[0],S.wax[1],S.wax[2]).multiplyScalar(.5).addScalar(.45).multiply(S.id===`heart`?c(1.32,1.16,1.27):c(1,1,1))}}));H.renderOrder=2,H.frustumCulled=!1;let U=new e;{let e=[],t=[],n=[],r=(r,i,...a)=>a.forEach(a=>(e.push(...a),t.push(r),n.push(...i))),i=(e,t,n)=>{let[i,a]=[T/2,E/2];r(e,t,[-i,-a,n],[i,-a,n],[i,a,n],[-i,-a,n],[i,a,n],[-i,a,n])},a=[.052,.047,.042];i(0,[.03,.028,.03],-.12),i(1,a,0),r(2,a,[-2.75,E/2,.05],[0,-.32,.05],[T/2,E/2,.05]);let o=.04;for(let e=-1.3;e<1.3;e+=o)for(let t=-1.32;t<1.32;t+=o){if(S.height(t+o/2,e+o/2)<=0)continue;let[n,i,a,s]=[t*z,(t+o)*z,e*z+dt,(e+o)*z+dt],c=.075;r(t+o/2<0?3:4,S.wax.map(e=>e*.27),[n,a,c],[i,a,c],[i,s,c],[n,a,c],[i,s,c],[n,s,c])}U.setAttribute(`position`,new d(e,3)),U.setAttribute(`kind`,new d(t,1)),U.setAttribute(`tint`,new d(n,3))}let rn=new o(U,new x({side:2,uniforms:I,vertexShader:rt+`attribute vec3 tint;varying vec3 c;varying float k;varying vec2 at;
void main(){float turned;vec3 p=settle(fold(position,turned));c=tint*mix(1.,.6,turned);k=kind;at=p.xy;
if(kind<.5&&clock<2.3)p.z=-40.;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:M+`uniform float clock,part;varying vec3 c;varying float k;varying vec2 at;
void main(){float t=clock-part;
if(t>.2&&hash(floor(at*14.))<(t-.2)*1.5-.12*abs(at.x))discard;
if(k>2.5&&hash(floor(at*30.))<(clock-1.75)*1.6)discard;
gl_FragColor=vec4(c,1.);}`}));rn.frustumCulled=!1;let W=new g(j),an=()=>{W.flipY=!1,W.colorSpace=``,W.anisotropy=8};an();let G={cut:{value:new l(0,0,0,0)},cursor:{value:1},high:{value:N.seen+1}},on=b.clone().multiplyScalar(.55),K=new o(new i(1,1),new x({side:2,uniforms:{...I,...G,map:{value:W},accent:{value:on.multiplyScalar(.62/Math.max(.62,on.length()))}},vertexShader:rt.replace(`attribute float kind;`,`const float kind=5.;`)+`uniform float high;varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  st=vec2(uv.x,1.-uv.y);
  float turned;
  vec3 p=fold(vec3(position.x*${D.toFixed(3)},${tn.toFixed(3)}-st.y*high,-.045),turned);
  clip_=p.y;
  p=settle(p);at=p.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,fragmentShader:M+`uniform sampler2D map;uniform vec4 cut;uniform float cursor,clock,part,high,seen;uniform vec3 accent;
varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  if(clip_<-${(E/2-.06).toFixed(3)})discard;
  float t=clock-part;
  // Crumbles from the pocket upward.
  float up=(seen-st.y*high)/seen;
  float d=hash(floor(at*24.));
  float gone=t*1.35-.85*up;
  if(d<gone)discard;
  vec3 s=texture2D(map,st).rgb;
  // cut: line center, half height, pen position, width of the pen
  float above=step(st.y,cut.x-cut.y);
  float here=step(abs(st.y-cut.x),cut.y)*step(st.x,cut.z);
  float shown=max(above,here);
  vec2 g=abs(fract(at*17.)-.5);
  vec3 c=vec3(.80,.752,.668)*(1.-.045*step(.44,max(g.x,g.y)))*(.97+.05*hash(floor(at*60.)));
  c*=1.-.16*smoothstep(.12,0.,min(st.x,1.-st.x)*4.);
  c=mix(c,vec3(.42,.37,.31),s.b*.6);
  c=mix(c,vec3(.085,.075,.08),s.r*shown);
  c=mix(c,accent,s.g*shown);
  float pen=step(abs(st.y-cut.x),cut.y*.62)*step(cut.z+cut.w*.35,st.x)*step(st.x,cut.z+cut.w*1.15);
  c=mix(c,vec3(.1,.08,.09),pen*cursor);
  c=mix(c,vec3(1.,.95,.9),smoothstep(.0,.12,gone+.12-d)*step(0.,t)*.5);
  gl_FragColor=vec4(c,1.);
}`}));K.frustumCulled=!1;let{head:sn,green:cn}=h?nt():tt(ie),q=[];for(let e=se;;e*=1.12){q=[];let t=et(sn,0,e,q,0);if(et(cn,1,Math.max(se,e*.95),q,t),q.length<42e3||e>.13){F.scale.value=F.scale.value,w.userData.gap=e;break}}let ln=w.userData.gap,un=9e3,J=nn(q.length+un),dn=J.add(`meta`,4);{let e=J.add(`position`,3),t=J.add(`bud`,3),n=J.add(`tint`,3),r=J.add(`facing`,3),i=J.add(`from`,4);for(let a=0;a<q.length+un;a++){let o=a>=q.length,s=q[o?Math.floor(O(a*1.3)*q.length):a];e.setXYZ(a,s.at.x,s.at.y,s.at.z),t.setXYZ(a,s.bud.x,s.bud.y,s.bud.z),n.setXYZ(a,s.tint.x,s.tint.y,s.tint.z),r.setXYZ(a,s.normal.x,s.normal.y,s.normal.z),i.setXYZW(a,O(a*1.1),O(a*2.3+.7),O(a*3.7+.2),O(a*5.3+.9)),dn.setXYZW(a,A(s.nth),s.order,O(a*7.7),o?2:s.kind)}}let Y=new u(J.g,V(`
uniform float clock,part,seen,scale,time,breeze;
float ease(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec3 swing(vec3 p){
  float high=smoothstep(-3.8,3.6,p.y);
  p.x+=.07*breeze*high*sin(time*.95+p.y*.35);
  p.z+=.05*breeze*high*sin(time*.8+p.x*.6);
  return p;
}
// Buds open from the outside in, leaves unfold as the stem passes them.
float opening(float kind,float order,float t){
  return kind>.5&&kind<1.5?ease(2.5+order*.7,3.5+order*.7,t):ease(3.75+order*1.25,6.+order*1.25,t);
}
attribute vec3 bud,tint,facing;attribute vec4 from,meta;
uniform float unit,grainSize,density,touch,aspect,force;uniform vec2 pointer;uniform vec3 hue;
varying vec3 ink;varying float glyph,soft;
void main(){
  float t=clock-part;
  bool green=meta.w>.5&&meta.w<1.5,ghost=meta.w>1.5;
  gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;
  if(t<0.||meta.z>density+.001)return;
  float open=opening(meta.w,meta.y,t);
  vec3 home=mix(bud,position,open);
  vec3 p,c;float size=${(ln*1.52).toFixed(4)};
  // Light on the finished flower.
  vec3 N=normalize(normalMatrix*facing);
  vec4 eye0=modelViewMatrix*vec4(home,1.);
  if(dot(N,-eye0.xyz)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.45,.72,.62))));
  float rim=pow(1.-max(0.,dot(N,normalize(-eye0.xyz))),2.5);
  vec3 lit=tint*(.42+.78*key+.45*rim)+vec3(.05)*key*key;
  if(green){
    // The stem climbs from the bottom of the picture.
    float front=mix(-4.1,4.2,ease(.55,3.1,t));
    if(home.y>front)return;
    p=home;c=lit+vec3(.5,.6,.55)*exp(-(front-home.y)*7.)*(1.-ease(2.8,3.2,t));
    if(open<.02&&distance(position,bud)>.12)return;
  }else{
    // Letters leave the page, spiral in three strands and close into a bud.
    bool page=from.z<.52;
    vec3 start=page?vec3((from.x-.5)*${D.toFixed(2)},${(E/2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${T.toFixed(2)},(from.y-.5)*${E.toFixed(2)},.05);
    start.y-=.5*seen;start*=scale;
    float mid=${(E/2).toFixed(3)}*scale-.5*seen*scale;
    float leave=(page?.75*from.y:.35+.22*abs(start.x)*.5+.4*(1.-from.y))+.3*meta.z;
    if(t<leave)return;
    float a=ease(leave,leave+1.15,t);
    float strand=floor(from.w*3.);
    float stray=step(.93,fract(from.w*37.));
    float R=mix(1.95,.1,ease(1.3,3.,t))*(.62+.6*fract(meta.z*17.))*(1.+stray*1.1);
    float th=strand*2.0944+(fract(from.w*3.)-.5)*1.15+t*1.75+start.y*.16;
    vec3 spin=vec3(cos(th)*R,start.y*1.02+.2*sin(t*1.4+meta.z*30.),sin(th)*R);
    p=mix(start,spin,a);
    p.xy+=(1.-a)*a*vec2(sin(meta.z*90.),cos(meta.z*70.))*.8;
    float b=ease(2.1+.85*meta.z,3.15+.85*meta.z,t);
    p=mix(p,home,b);
    vec3 pale=mix(vec3(.93,.88,.82),mix(vec3(1.),hue,.42),a);
    c=mix(pale,hue*1.05,ease(1.+.9*from.w,2.1+.9*from.w,t));
    c=mix(c,lit*mix(.5,1.,open),b);
    size*=mix(.52+.35*meta.z,1.,b);
    if(ghost){size*=1.-.4*b;c*=1.-ease(2.9,3.7,t);if(t>3.7)return;}
  }
  p=swing(p);
  vec4 e=modelViewMatrix*vec4(p,1.);
  vec4 clip=projectionMatrix*e;
  // Letters step aside for the pointer.
  vec2 delta=(clip.xy/clip.w-pointer)*vec2(aspect,1.);
  float near=exp(-dot(delta,delta)*34.)*touch*ease(5.,6.,t);
  e.xy+=delta*1.1*near*force;e.z+=near*.25;c+=hue*near*.25;
  ink=c;glyph=meta.x;soft=0.;
  gl_Position=projectionMatrix*e;
  gl_PointSize=max(1.,unit*size*grainSize*20./(-e.z));
}`,{hue:{value:b}}));Y.renderOrder=2,Y.frustumCulled=!1;let X=new e;{let e=[],t=[],n=[],r=[],i=[],a=(a,o)=>{for(let s of a){let[a,c]=s.grid,l=e.length/3;for(let i=0;i<=c;i++)for(let l=0;l<=a;l++){let u=s.at(l/a,i/c,1),d=s.at(l/a,i/c,0),f=s.tone(l/a,i/c);e.push(u.x,u.y,u.z),t.push(d.x,d.y,d.z),n.push(f.x,f.y,f.z),r.push(s.order,o)}for(let e=0;e<c;e++)for(let t=0;t<a;t++){let n=l+e*(a+1)+t,r=n+a+1;i.push(n,n+1,r,n+1,r+1,r)}}};a(sn,0),a(cn,1),X.setAttribute(`position`,new d(e,3)),X.setAttribute(`bud`,new d(t,3)),X.setAttribute(`tint`,new d(n,3)),X.setAttribute(`info`,new d(r,2)),X.setIndex(i)}let er=new o(X,new x({side:2,uniforms:I,vertexShader:`
uniform float clock,part,seen,scale,time,breeze;
float ease(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec3 swing(vec3 p){
  float high=smoothstep(-3.8,3.6,p.y);
  p.x+=.07*breeze*high*sin(time*.95+p.y*.35);
  p.z+=.05*breeze*high*sin(time*.8+p.x*.6);
  return p;
}
// Buds open from the outside in, leaves unfold as the stem passes them.
float opening(float kind,float order,float t){
  return kind>.5&&kind<1.5?ease(2.5+order*.7,3.5+order*.7,t):ease(3.75+order*1.25,6.+order*1.25,t);
}attribute vec3 bud,tint;attribute vec2 info;varying vec3 c;varying float show;varying vec2 at;
void main(){
  float t=clock-part;
  float open=opening(info.y,info.x,t);
  vec3 p=mix(bud,position,open);
  show=info.y>.5?step(p.y,mix(-4.1,4.2,ease(.55,3.1,t)))*(distance(position,bud)>.12?step(.02,open):1.):ease(3.,3.9,t);
  c=tint*mix(.08,.17,open);at=p.xy;
  vec4 e=modelViewMatrix*vec4(swing(p),1.);
  e.z-=.05;
  gl_Position=projectionMatrix*e;
  if(t<.5)gl_Position=vec4(2.,2.,2.,1.);
}`,fragmentShader:M+`varying vec3 c;varying float show;varying vec2 at;void main(){if(hash(floor(at*22.))>=show)discard;gl_FragColor=vec4(c,1.);}`}));er.frustumCulled=!1;let tr=nn(120);{let e=tr.add(`position`,3),t=tr.add(`fate`,3);for(let n=0;n<120;n++)e.setXYZ(n,(O(n)-.5)*10.5,(O(n+50)-.5)*9.4,-2.6+2.2*O(n+99)),t.setXYZ(n,O(n+150),+(n<46),O(n+210))}let Z=new u(tr.g,V(`
attribute vec3 fate;uniform float clock,time,unit;uniform vec3 hue;
varying vec3 ink;varying float glyph,soft;
void main(){
  vec3 p=position;
  p.y=mod(p.y+4.7-time*(.05+.16*fate.x),9.4)-4.7;
  p.x+=.35*sin(time*(.3+.4*fate.z)+fate.x*20.);
  vec4 e=modelViewMatrix*vec4(p,1.);
  float on=smoothstep(.9,2.6,clock);
  ink=(fate.y>.5?hue*(.2+.32*fate.z):vec3(.5,.52,.56)*(.35+.5*fate.z))*on;
  soft=.5+.5*on;glyph=0.;
  gl_Position=projectionMatrix*e;
  gl_PointSize=unit*20./(-e.z)*(fate.y>.5?.13+.13*fate.z:.05);
  if(on<.01)gl_Position=vec4(2.,2.,2.,1.);
}`,{hue:{value:b}}));Z.material.depthWrite=!1,Z.renderOrder=1,Z.frustumCulled=!1,w.add(rn,K,H,er,Z,Y),K.userData.animate=()=>{let e=C((F.clock.value-le)/ue(N.count)),t=Math.floor(e*N.count+1e-6),n=0;for(;n<N.ends.length-1&&t>=N.ends[n].x.length-1;)t-=N.ends[n++].x.length-1;let{x:r,y:i}=N.ends[n];G.cut.value.set(i,N.step*.5/(N.seen+1),r[Math.min(t,r.length-1)],N.size*.1/D);let a=e<=0||e>=1;return G.cursor.value=+(F.clock.value>2.3499999999999996&&(!a||Math.sin(P.time.value*7)>-.2)),()=>{}};let Q=0,$=!1,nr=new y;w.userData.animate=()=>{let e=Q*Q*(3-2*Q),t=F.scale.value,{clientHeight:n,clientWidth:r}=a.renderer.domElement,i=r<=760?560:Math.min(560,r*.35),o=(n||800)*a.zoom/a.height,s=Math.max(.6,Math.min(.92*a.width/a.zoom/(D*t),i/(D*t*o),7.7/(N.seen*t+.2)));return F.near.value=e,w.scale.setScalar(1+(s-1)*e),w.parent?.getWorldQuaternion(nr).invert(),w.quaternion.identity().slerp(nr,e),w.position.set(0,-1.775*t*s*e,0).applyQuaternion(w.quaternion),()=>{}};let rr=b.clone().multiplyScalar(.34);a.dress(2,``,new r(rr.x,rr.y,rr.z).getHex(p));let ir=()=>F.part.value+7.6;return{group:w,tick(e){$||(F.clock.value+=e),Q=C(Q+($?1:-1)*e*2.4)},replay(){F.clock.value=Q=0,$=!1},settle(){$||(F.clock.value=Math.max(F.clock.value,ir()))},finished:()=>F.clock.value>=ir(),time:()=>F.clock.value,read(e,t){e?F.clock.value=F.part.value-.6:$&&(F.clock.value=t?ir():F.part.value-.35),$=e,t&&(Q=Number(e))},reading:()=>$,sway:()=>F.clock.value<F.part.value?.2:C((F.clock.value-F.part.value)/5)*.8+.2,present(){F.clock.value=-1.6,Q=0,$=!1},bloom(){F.clock.value=F.part.value-.25},write(e){let t=F.clock.value-F.part.value;N=de(j,e),ce=ee(e,`withallmylove`),W.dispose(),W=new g(j),an(),K.material.uniforms.map.value=W,G.high.value=N.seen+1,at(),t>-1.3&&(F.clock.value=F.part.value+t);for(let e=0;e<q.length;e++)dn.setX(e,A(q[e].nth));dn.needsUpdate=!0}}}export{N as loveLetter};