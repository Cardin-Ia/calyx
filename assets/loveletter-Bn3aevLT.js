import{At as e,C as t,En as n,Gn as r,Kt as i,L as a,M as o,N as s,Q as c,S as l,St as u,Wt as d,X as f,Yt as p,_ as m,a as ee,at as te,b as h,c as g,et as ne,g as _,i as v,it as re,j as y,k as ie,kt as ae,l as oe,n as se,r as ce,s as le,t as ue,u as b,w as x,x as S,y as C}from"./index-CpVviHBc.js";import{a as de,i as w,n as et,posy as tt,r as nt,solid as rt,t as it}from"./wrapped-Bpfc5m25.js";var T=5.5,E=3.55,D=4.75,at=.065,O=2.39996,k=e=>{let t=Math.sin(e*78.233+5.17)*43758.5453;return t-Math.floor(t)},ot=3.05,A=6.4,st=e=>S(e/9/19)*9||.4,j=340;function ct(e,t){let n=e.getContext(`2d`),r=t.trim(),i=.235,a=[],o=0,s=e=>`500 `+e*j+`px `+b,c=r.split(`
`).length;for(;;i-=.006){n.font=s(i),a=r?ue(r,e=>n.measureText(e.trimEnd()).width<=4.13*j):[``],o=i*(a.length<=5?2.1:a.length<=9?1.8:1.55);let e=i>.185?4.55:A;if(i<.08||a.length*o+.86<=e&&(a.length<=c||i<.172||a.length>12))break}let l=Math.min(A,Math.max(1.7,a.length*o+.86));e.width=Math.round(D*j),e.height=Math.round((l+1)*j),n.fillStyle=`#000`,n.fillRect(0,0,e.width,e.height),n.globalCompositeOperation=`lighter`,n.strokeStyle=`#00f`,n.lineWidth=3;for(let t of[.1,.15])n.strokeRect(t*j,t*j,e.width-2*t*j,e.height);n.font=s(i),n.textBaseline=`middle`;let u=(l-a.length*o)/2+.06,d=0,f=a.length-1;for(;f>0&&!a[f].trim();)f--;let p=a.map((t,r)=>{let i=u+(r+.5)*o,a=[...t],s=(e.width-n.measureText(t).width)/2;n.fillStyle=r===f&&f>0?`#0f0`:`#f00`,n.fillText(t,s,i*j),d+=a.length;let c=[s/e.width],p=``;for(let t of a)c.push((s+n.measureText(p+=t).width)/e.width);return{x:c,y:i/(l+1)}});return n.globalCompositeOperation=`source-over`,{lines:a,size:i,step:o,seen:l,ends:p,count:d}}function lt(e,t,n,r,i){let a=i;for(let i of e){let e=0,o=i.at(.5,0,1);for(let t=1;t<=8;t++){let n=i.at(.5,t/8,1);e+=n.distanceTo(o),o=n}let s=Math.max(1,Math.round(e/(n*1.16)));for(let e=0;e<s;e++){let o=(e+.5)/s,c=[0],l=i.at(0,o,1);for(let e=1;e<=10;e++){let t=i.at(e/10,o,1);c.push(c[e-1]+t.distanceTo(l)),l=t}let u=c[10],d=Math.max(1,Math.floor(u/n));for(let e=0;e<d;e++){let n=(e+.5)/d*u,s=1;for(;s<10&&c[s]<n;)s++;let l=(s-1+(n-c[s-1])/Math.max(1e-6,c[s]-c[s-1]))/10,f=i.at(l,o,1),p=i.at(Math.min(1,l+.04),o,1).sub(i.at(Math.max(0,l-.04),o,1)),m=i.at(l,Math.min(1,o+.04),1).sub(i.at(l,Math.max(0,o-.04),1));r.push({at:f,bud:i.at(l,o,0),tint:i.tone(l,o),normal:p.cross(m).normalize(),order:i.order,kind:t,nth:a++})}}}return a}var M=(e,t,n)=>e.map(e=>({...e,at:(r,i,a)=>e.at(r,i,a).applyMatrix4(a?n:t)}));function ut(e){let n=e.id===`lavender`?[0,-1,1,-2,2]:e.id===`cherry-blossom`?[0,-1,1]:[0],r=[],i=[],a=-3.78;for(let o of n){let s=e.head(),c=e.size*(n.length>1?e.id===`lavender`?.92-.09*Math.abs(o):.84-.12*Math.abs(o):1),l=new f(e.tilt*.86+.04,0,-o*(e.id===`lavender`?.2:.62)),u=new p().setFromEuler(l);(e.id===`sunflower`||e.id===`daisy`||e.id===`lily`||e.id===`princess`)&&u.multiply(new p().setFromAxisAngle(x(0,1,0),.2));let d=new p().setFromEuler(new f(e.tilt*.3,0,-o*.12)),ee=new ie,te=new ae().compose(x(),u,x(c,c,c));for(let e of s)for(let t of[0,.5,1])for(let n of[0,.5,.8,1])ee.expandByPoint(e.at(t,n,1).applyMatrix4(te));let g=x(o*(e.id===`lavender`?.62:1.02+.14*o),3.72-ee.max.y-Math.abs(o)*(e.id===`lavender`?.42:1.3+.45*o),o?-.12*Math.abs(o):0),ne=x(c,c,c);r.push(...M(s,new ae().compose(g,d,ne.clone().multiplyScalar(.94)),te.clone().setPosition(g)));let _=o&&e.id===`cherry-blossom`?.34-.08*o:0,v=e=>{if(_){let t=S((e-_)/(1-_));return x(.13*Math.sin(e*C)*(1-t)+g.x*t**1.15,a+(g.y-a)*e,g.z*t)}let t=e**1.25;return x(o*.1+(g.x-o*.1)*t+.13*Math.sin(e*C)*(o||1),a+(g.y-a)*e,g.z*e+.06*Math.sin(e*C))},re=h(e.stem),y=e.heads>40||n.length>1?.055:.1;if(i.push({grid:[8,40],order:0,tone:(e,t)=>re.clone().multiplyScalar(.8+.25*t),at:(e,n)=>{let r=v(_+(1-_)*n),i=y*(1.1-.25*n);return x(r.x+Math.cos(e*t)*i,r.y,r.z+Math.sin(e*t)*i)}}),e.id===`rose`)for(let e=0;e<7;e++){let t=.12+e*.12,n=e*O,r=v(t).add(x(Math.cos(n)*y,0,Math.sin(n)*y));i.push({grid:[3,3],order:t,tone:()=>re.clone().multiplyScalar(.8),at:(e,t)=>r.clone().add(x(Math.cos(n)*.15*t,.02*t+(e-.5)*.1*(1-t),Math.sin(n)*.15*t))})}o&&e.id!==`lavender`||i.push(...m(o?`none`:e.leaf,v,e.stem))}return{head:r,green:i}}function dt(e,t){let{heads:n,green:r}=tt(e,t);return{head:n.flatMap(e=>{let t=new p().setFromUnitVectors(x(0,1,0),e.axis).multiply(new p().setFromAxisAngle(x(0,1,0),e.spin)),n=n=>new ae().compose(e.base,t,x(n,n,n));return M(e.bloom.head(),n(e.size*.7),n(e.size)).map(t=>({...t,tone:(n,r)=>t.tone(n,r).multiplyScalar(e.shade)}))}),green:r.map(e=>({...e,order:Math.min(1,e.order/4)}))}}var N=`
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float mist(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
`,P=N+`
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
}`,en=`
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
}`;function F(t,f,m,ie,ae=!1,ue){let b=ae||t===`mixed`,tt=_(t)??_(`rose`),O=h(t===`mixed`?0x9a7cf0:tt.hue),A=se(ie)??ce[0],j=new ne,M=oe(f,`withallmylove`),F=g(`abcdefghijklmnopqrstuvwxyz0123456789!?&.,'"-+*#@()/:;=`),tn=(e,t=M)=>Math.max(0,F.letters.indexOf(t[e%t.length])),I=document.createElement(`canvas`),L=ct(I,f),R=m.uniforms,z={clock:{value:0},part:{value:0},seen:{value:L.seen},scale:{value:1},near:{value:0}},B={...z,time:R.time,unit:R.unit,grainSize:R.grainSize,density:R.density,breeze:R.breeze,pointer:R.pointer,touch:R.touch,aspect:R.aspect,force:R.force,ascii:m.composite.ascii},nn=()=>{z.seen.value=L.seen,z.scale.value=Math.min(1,8/(E+L.seen)),z.part.value=ot+st(L.count)+1.2+Math.min(7,Math.max(0,L.count-90)/70)};nn();let V=[],rn=x(.86,.82,.74),an=(e,t)=>{let n=E*.53/(T/2),r=Math.abs(t-(-1.775+(T/2-Math.abs(e))*n)),i=E/2-(T/2-Math.abs(e))*(2.0749999999999997/(T/2))-t,a=Math.abs(Math.hypot(e,(t+.52)*1.25)-.62)+(t<-.3?9:0),o=Math.min(Math.abs(e)<.5?9:r,a),s=i>-.02?.8*Math.exp(-((i/.17)**2)):.35,c=Math.exp(-(((Math.abs(e)<.5?9:i)/.055)**2));return{seam:1-.72*Math.max(Math.exp(-((o/.055)**2)),c*.8),shadow:s}},on=Math.round(T/.082),sn=Math.round(E/.098),H=0;for(let e of[0,1])for(let t=0;t<sn;t++)for(let n=0;n<on;n++){let r=((n+.5)/on-.5)*T,i=E/2-(t+.5)/sn*E,a=.62+.2*k(n*3.3)+.2*k(n*17+t*131),{seam:o,shadow:s}=an(r,i);V.push({p:x(r,i,e?.01:-.11),c:rn.clone().multiplyScalar(a*(e?o:.5)),kind:e&&1+.45*s,nth:H++,size:.128})}let cn=-.3;for(let e=E/2-.04;e>cn;e-=.086){let t=(E/2-e)/(E/2-cn),n=T/2*(1-t)+.16*Math.sqrt(Math.max(0,1-t))*t,r=Math.floor(n*2/.078);for(let t=0;t<r;t++){let i=((t+.5)/r-.5)*n*2,a=Math.min(1,(n-Math.abs(i))/.16);V.push({p:x(i+(k(H)-.5)*.03,e+(k(H+.5)-.5)*.035,.06),c:rn.clone().multiplyScalar((.72+.32*k(H*1.7))*(.5+.5*a)),kind:2,nth:H++,size:.122})}}let U=.47,ln=-.28;for(let e=1.3;e>-1.3;e-=.105)for(let t=-1.32;t<1.32;t+=.088){if(A.height(t,e)<=.002)continue;let{z:n,color:r}=v(A,t,e);V.push({p:x(t*U,e*U+ln,.09+n),c:x(r[0],r[1],r[2]),kind:t<0?3:4,nth:H++,size:.066})}let un=(e,t)=>V.push({p:x(e,t,-.035),c:rn.clone().multiplyScalar(.92),kind:5,nth:H++,size:.105}),dn=E/2-.12;for(let e=0;e<64;e++)un(((e+.5)/64-.5)*4.81,1.6999999999999997);for(let e=0;e<70;e++)for(let t of[-1,1])un(t*4.84/2,dn-e*.095);let er=e=>{let t=new o;return{g:t,add:(n,r)=>{let i=new y(new Float32Array(e*r),r);return t.setAttribute(n,i),i}}},W=er(V.length);{let e=W.add(`position`,3),t=W.add(`tint`,3),n=W.add(`kind`,1),r=W.add(`meta`,3);V.forEach((i,a)=>{e.setXYZ(a,i.p.x,i.p.y,i.p.z),t.setXYZ(a,i.c.x,i.c.y,i.c.z),n.setX(a,i.kind),r.setXYZ(a,tn(i.nth,`qwertyuiopasdfghjklzxcvbnm`),i.size,k(a*1.91))})}let tr=(e,t={})=>new n({vertexShader:e,fragmentShader:en,transparent:!0,uniforms:{...B,map:{value:F.map},...t}}),nr=new i(W.g,tr(P+`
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
}`,{hue:{value:O},wax:{value:x(A.wax[0],A.wax[1],A.wax[2]).multiplyScalar(.5).addScalar(.45).multiply(A.id===`heart`?x(1.32,1.16,1.27):x(1,1,1))}}));nr.renderOrder=2,nr.frustumCulled=!1;let rr=new o;{let e=[],t=[],n=[],r=(r,i,...a)=>a.forEach(a=>(e.push(...a),t.push(r),n.push(...i))),i=(e,t,n)=>{let[i,a]=[T/2,E/2];r(e,t,[-i,-a,n],[i,-a,n],[i,a,n],[-i,-a,n],[i,a,n],[-i,a,n])},a=[.052,.047,.042];i(0,[.03,.028,.03],-.12),i(1,a,0),r(2,a,[-2.75,E/2,.05],[0,-.32,.05],[T/2,E/2,.05]);let o=.04;for(let e=-1.3;e<1.3;e+=o)for(let t=-1.32;t<1.32;t+=o){if(A.height(t+o/2,e+o/2)<=0)continue;let[n,i,a,s]=[t*U,(t+o)*U,e*U+ln,(e+o)*U+ln],c=.075;r(t+o/2<0?3:4,A.wax.map(e=>e*.27),[n,a,c],[i,a,c],[i,s,c],[n,a,c],[i,s,c],[n,s,c])}rr.setAttribute(`position`,new c(e,3)),rr.setAttribute(`kind`,new c(t,1)),rr.setAttribute(`tint`,new c(n,3))}let ir=new e(rr,new n({side:2,uniforms:B,vertexShader:P+`attribute vec3 tint;varying vec3 c;varying float k;varying vec2 at;
void main(){float turned;vec3 p=settle(fold(position,turned));c=tint*mix(1.,.6,turned);k=kind;at=p.xy;
if(kind<.5&&clock<2.3)p.z=-40.;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:N+`uniform float clock,part,ascii;varying vec3 c;varying float k;varying vec2 at;
void main(){float t=clock-part;
if(t>.2&&hash(floor(at*14.))<(t-.2)*1.5-.12*abs(at.x))discard;
if(k>2.5&&hash(floor(at*30.))<(clock-1.75)*1.6)discard;
gl_FragColor=vec4(c*mix(1.,k>2.5?2.:3.4,ascii),.76);}`}));ir.frustumCulled=!1;let G=new s(I),ar=()=>{G.flipY=!1,G.colorSpace=``,G.anisotropy=8};ar();let or={cut:{value:new r(0,0,0,0)},cursor:{value:1},high:{value:L.seen+1}},sr=O.clone().multiplyScalar(.55),K=new e(new d(1,1),new n({side:2,uniforms:{...B,...or,map:{value:G},letters:{value:F.map},look:{value:0},accent:{value:sr.multiplyScalar(.62/Math.max(.62,sr.length()))}},vertexShader:P.replace(`attribute float kind;`,`const float kind=5.;`)+`uniform float high;varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  st=vec2(uv.x,1.-uv.y);
  float turned;
  vec3 p=fold(vec3(position.x*${D.toFixed(3)},${dn.toFixed(3)}-st.y*high,-.045),turned);
  clip_=p.y;
  p=settle(p);at=p.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,fragmentShader:N+`uniform sampler2D map,letters;uniform vec4 cut;uniform float cursor,clock,part,high,seen,look,time;uniform vec3 accent;
varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  if(clip_<-${(E/2-.06).toFixed(3)})discard;
  float t=clock-part;
  // Crumbles from the pocket upward.
  float up=(seen-st.y*high)/seen;
  float d=hash(floor(at*24.));
  // Grains keep one size on the page and melt together before they are too
  // small to draw, so nothing flickers.
  vec2 q0=at*46.,id0=floor(q0);
  float plain=smoothstep(.18,.5,fwidth(q0.x));
  if(look<.5)d=hash(id0+3.);
  else if(look>1.5)d=mist(at*5.)*.62+mist(at*13.)*.38;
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
  if(look<.5){
    // Paper made of grains of light, a few of them glittering.
    vec2 q=q0,id=id0;
    vec2 o=vec2(hash(id),hash(id+17.))*.5+.25;
    float r=hash(id+41.);
    float dot_=1.-smoothstep(.12,.52,length(fract(q)-o));
    c*=mix(mix(.72,.88+.26*r,dot_),.9,plain);
    c+=(1.-plain)*dot_*step(.9965,r)*(.3+.5*pow(max(0.,sin(time*2.+r*9000.)),4.));
  }else if(look<1.5){
    // Paper woven of small faint letters.
    vec2 q=vec2(at.x/.052,-at.y/.074),id=floor(q);
    float g1=floor(hash(id)*26.);
    vec2 f=fract(q);f.x=.2+.6*f.x;
    float a=texture2D(letters,(vec2(mod(g1,8.),floor(g1/8.))+f)/8.).a;
    c*=mix(.84,1.1,a);
  }else c*=1.+.05*(mist(at*34.)-.5)+.04*(mist(at*vec2(9.,60.))-.5);
  c=mix(c,vec3(.42,.37,.31),s.b*.6);
  c=mix(c,vec3(.085,.075,.08),s.r*shown);
  c=mix(c,accent,s.g*shown);
  float pen=step(abs(st.y-cut.x),cut.y*.62)*step(cut.z+cut.w*.35,st.x)*step(st.x,cut.z+cut.w*1.15);
  c=mix(c,vec3(.1,.08,.09),pen*cursor);
  c=mix(c,vec3(1.,.95,.9),smoothstep(.0,.12,gone+.12-d)*step(0.,t)*.5);
  gl_FragColor=vec4(c,1.);
}`}));K.frustumCulled=!1;let{head:cr,green:lr}=b?dt(t,ue):ut(tt),q=[];for(let e=at;;e*=1.12){q=[];let t=lt(cr,0,e,q,0);if(lt(lr,1,Math.max(at,e*.95),q,t),q.length<42e3||e>.13){z.scale.value=z.scale.value,j.userData.gap=e;break}}let ur=j.userData.gap,dr=9e3,J=er(q.length+dr),ei=J.add(`meta`,4);{let e=J.add(`position`,3),t=J.add(`bud`,3),n=J.add(`tint`,3),r=J.add(`facing`,3),i=J.add(`from`,4);for(let a=0;a<q.length+dr;a++){let o=a>=q.length,s=q[o?Math.floor(k(a*1.3)*q.length):a];e.setXYZ(a,s.at.x,s.at.y,s.at.z),t.setXYZ(a,s.bud.x,s.bud.y,s.bud.z),n.setXYZ(a,s.tint.x,s.tint.y,s.tint.z),r.setXYZ(a,s.normal.x,s.normal.y,s.normal.z),i.setXYZW(a,k(a*1.1),k(a*2.3+.7),k(a*3.7+.2),k(a*5.3+.9)),ei.setXYZW(a,tn(s.nth),s.order,k(a*7.7),o?2:s.kind)}}let ti=`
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
}`,ni=new i(J.g,tr(`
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
  vec3 p,c;float size=${(ur*1.52).toFixed(4)};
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
}`,{hue:{value:O}}));ni.renderOrder=2,ni.frustumCulled=!1;let Y=new o;{let e=[],t=[],n=[],r=[],i=[],a=(a,o)=>{for(let s of a){let[a,c]=s.grid,l=e.length/3;for(let i=0;i<=c;i++)for(let l=0;l<=a;l++){let u=s.at(l/a,i/c,1),d=s.at(l/a,i/c,0),f=s.tone(l/a,i/c);e.push(u.x,u.y,u.z),t.push(d.x,d.y,d.z),n.push(f.x,f.y,f.z),r.push(s.order,o)}for(let e=0;e<c;e++)for(let t=0;t<a;t++){let n=l+e*(a+1)+t,r=n+a+1;i.push(n,n+1,r,n+1,r+1,r)}}};a(cr,0),a(lr,1),Y.setAttribute(`position`,new c(e,3)),Y.setAttribute(`bud`,new c(t,3)),Y.setAttribute(`tint`,new c(n,3)),Y.setAttribute(`info`,new c(r,2)),Y.setIndex(i)}let ri=new e(Y,new n({side:2,uniforms:B,vertexShader:ti+`attribute vec3 bud,tint;attribute vec2 info;varying vec3 c;varying float show;varying vec2 at;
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
}`,fragmentShader:N+`varying vec3 c;varying float show;varying vec2 at;void main(){if(hash(floor(at*22.))>=show)discard;gl_FragColor=vec4(c*3.1,.76);}`}));ri.frustumCulled=!1;let ii=er(120);{let e=ii.add(`position`,3),t=ii.add(`fate`,3);for(let n=0;n<120;n++)e.setXYZ(n,(k(n)-.5)*10.5,(k(n+50)-.5)*9.4,-2.6+2.2*k(n+99)),t.setXYZ(n,k(n+150),+(n<46),k(n+210))}let X=new i(ii.g,tr(`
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
}`,{hue:{value:O}}));X.material.depthWrite=!1,X.renderOrder=1,X.frustumCulled=!1,j.add(ir,K,nr,ri,X,ni);let ai=()=>{let e=[],t=[],n=[],r=[],i=[],a=[],s=(o,s,c,l,u)=>{let d=e.length/3;for(let a=0;a<=s;a++)for(let u=0;u<=o;u++){let{p:d,c:f,edge:p=1}=l(u/o,a/s);e.push(d.x,d.y,d.z),t.push(f.x,f.y,f.z),n.push(c(u,a)),r.push(a/s,u/o),i.push(p)}for(let e=0;e<s;e++)for(let t=0;t<o;t++){if(u&&!u(t,e))continue;let n=d+e*(o+1)+t,r=n+o+1;a.push(n,n+1,r,n+1,r+1,r)}},u=x(.9,.855,.77),d=O.clone().multiplyScalar(.42).addScalar(.05);s(8,8,()=>0,(e,t)=>({p:x((e-.5)*T,(t-.5)*E,-.11),c:d}));let f=E*.53/(T/2);s(260,170,()=>1,(e,t)=>{let n=(e-.5)*T,r=(t-.5)*E,i=-1.775+(T/2-Math.abs(n))*f,a=-.52+Math.sqrt(Math.max(0,.62**2-n*n))/1.25,o=Math.abs(n)<.5?Math.max(a,Math.min(i,a)):i,s=l(-.012,.012,o-r),c=.05*Math.cos(n/T*C)*Math.cos(r/E*C),d=Math.min(T/2-Math.abs(n),E/2-Math.abs(r));return{p:x(n,r,-.03+c+.022*s-.03*Math.exp(-d*22)),c:u.clone().multiplyScalar(s>.5?1:.95),edge:1+Math.exp(-(((o-r)/.05)**2))+Math.exp(-((d/.04)**2))}}),s(150,110,()=>2,(e,t)=>{let n=t*.999,r=T/2*(1-n)+.16*Math.sqrt(Math.max(0,1-n))*n,i=e*2-1,a=E/2-n*(E/2-cn),o=(1-Math.abs(i))*r;return{p:x(i*r,a,.075+.05*Math.sin(n*C)*(1-i*i)-.02*Math.exp(-o*26)),c:u.clone().multiplyScalar(1.03),edge:1.18+Math.exp(-((o/.05)**2))}});let p=w()?110:176,m=1.4,te=ee(A,p,m);for(let e of[0,1]){let t=(t,n)=>[(e?t:t-1)*m,(n*2-1)*m],n=(e,n)=>{let[r,i]=t(e/(p/2),n/p);return A.height(r,i)>0};s(p/2,p,()=>3+e,(e,n)=>{let[r,i]=t(e,n),a=A.height(r,i),o=A.tone?.(r,i)??A.wax,s=te((r/m+1)/2,n);return{p:x(r*U,i*U+ln,.09+s),c:x(o[0],o[1],o[2]).multiplyScalar(1.12).addScalar(.03),edge:a}},(e,t)=>n(e,t)||n(e+1,t)||n(e,t+1)||n(e+1,t+1))}let h=new o;return h.setAttribute(`position`,new c(e,3)),h.setAttribute(`tint`,new c(t,3)),h.setAttribute(`kind`,new c(n,1)),h.setAttribute(`st`,new c(r,2)),h.setAttribute(`rim`,new c(i,1)),h.setIndex(a),h.computeVertexNormals(),h},oi={value:0},si={...B,loose:oi,...m.sun,pixels:R.pixels,hue:{value:O}},ci=P+nt+`
attribute vec3 tint;attribute vec2 st;attribute float rim;
uniform float near,loose;
varying vec3 tone,facingN,eyeAt;varying vec2 along,spot;varying float k,edge,l_;
#ifdef GRAIN
uniform float pixels,grainSize,density,touch,aspect,force;uniform vec2 pointer;
attribute vec3 mote;varying float spark;
#endif
void main(){
  float turned;
  vec3 p=fold(position,turned),n=normal;
  if(kind>1.5&&kind<2.5){
    float a=3.14159*ease(1.85,2.7,clock);
    n=vec3(n.x,n.y*cos(a)+n.z*sin(a),n.z*cos(a)-n.y*sin(a));
  }
  bool gone=kind<.5&&clock<2.3;
  if(kind>2.5){
    // The broken halves tumble away.
    float fall=ease(1.75,2.75,clock);
    p.y-=fall*fall*2.6;p.z+=fall*.5;
    if(fall>.98)gone=true;
  }
  p=settle(p);
  float t=clock-part;
  tone=tint*mix(1.,.86,turned);k=kind;edge=rim;along=st;spot=position.xy;
#ifdef GRAIN
  float l=.35+.12*abs(p.x)+.1*max(0.,-p.y-.4)+.35*mote.z;
  float a=ease(l,l+.6,t);
  p.xy+=a*vec2(sin(mote.z*50.+p.y),cos(mote.z*31.))*.35;
  if(kind>2.5){float s=ease(1.6,2.7,clock);p.xy+=s*.5*vec2(sin(mote.z*90.),cos(mote.z*170.));}
  tone*=(1.-a)*mote.y*(1.-.72*near);
  // Folds and edges catch the light, like the rims of petals.
  if(kind<2.5)tone*=kind<.5?.9:.84+.55*(rim-1.);
  // Rounded edges come from leaving out what lies outside them.
  if(gone||a>.97||mote.z>density||rim<=0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
#endif
  l_=.3+.12*abs(p.x)+.1*max(0.,-p.y-.4);
  vec4 e=modelViewMatrix*vec4(p,1.);
  eyeAt=e.xyz;facingN=normalMatrix*n;
#ifndef GRAIN
  e.z-=.012*loose;
#endif
  gl_Position=projectionMatrix*e;
#ifdef GRAIN
  vec2 delta=(gl_Position.xy/gl_Position.w-pointer)*vec2(aspect,1.);
  float by=exp(-dot(delta,delta)*30.)*touch;
  e.xy+=delta*.8*by*force;e.z+=by*.15;
  gl_Position=projectionMatrix*e;
  float size;glowPoint(mote,pixels,grainSize,time,-e.z,spark,size);
  gl_PointSize=size;
#else
  if(gone)gl_Position=vec4(2.,2.,2.,1.);
#endif
}`,li=N+le+et+`
uniform float clock,part,near,loose;
varying vec3 tone,facingN,eyeAt;varying vec2 along,spot;varying float k,edge,l_;
#ifdef GRAIN
varying float spark;
#endif
void main(){
  bool wax=k>2.5;
#ifdef GRAIN
  vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.5,.74,.6))));
  float shine=wax?pow(max(0.,dot(N,normalize(vec3(-.4,.52,.86)))),16.):0.;
  vec3 g=tone*(wax?.4+1.15*key:.38+.8*key)+shine*vec3(.5,.42,.42)+spark*vec3(1.,.9,.82)*(1.-near);
  gl_FragColor=vec4(g,glowDot(spark));
  return;
#endif
  if(wax&&edge<.004)discard;
  float t=clock-part;
  if(loose>.5){
    // The shade behind the grains, close enough in tone that they never flicker.
    if(hash(floor(spot*40.))<smoothstep(l_,l_+.6,t)||(wax&&hash(floor(spot*60.))<smoothstep(1.7,2.5,clock)))discard;
    vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
    float key=max(0.,dot(N,normalize(vec3(-.5,.74,.6))));
    float fold_=wax?0.:.5*(edge-1.);
    gl_FragColor=vec4(tone*(wax?.2+.6*key:.3+.42*key+.2*fold_)*(1.-.72*near),1.);
    return;
  }
  if(t>.1&&mist(spot*5.)*.62+mist(spot*13.)*.38<(t-l_)*1.5)discard;
  if(wax&&grainAt(gl_FragCoord.xy)<(clock-2.2)*2.4)discard;
  vec3 c=tone;
  // Fibers in the paper.
  if(!wax)c*=1.+.06*(mist(spot*34.)-.5)+.05*(mist(spot*vec2(9.,60.))-.5);
  c=daylit(c,facingN,eyeAt,along,0.);
  if(wax){
    vec3 V=normalize(-eyeAt),N=normalize(facingN);if(dot(N,V)<0.)N=-N;
    vec3 H=normalize(normalize(vec3(-.5,.74,.6))+V);
    c+=vec3(1.,.93,.9)*(.42*pow(max(0.,dot(N,H)),60.)+.1*pow(max(0.,dot(N,H)),12.));
    c+=tone*.25*pow(1.-max(0.,dot(N,V)),2.);
  }
  gl_FragColor=vec4(c*(1.-.62*near),1.);
}`,ui=ti+nt+`
attribute vec3 bud,budN,tint;attribute vec2 info,st;uniform float loose;
varying vec3 tone,facingN,eyeAt;varying vec2 along;varying float show,pale;
uniform vec3 hue;
#ifdef GRAIN
uniform float pixels,grainSize,density,touch,aspect,force;uniform vec2 pointer;
attribute vec3 mote;attribute vec4 from;varying float spark;
#endif
void main(){
  float t=clock-part;
  gl_Position=vec4(2.,2.,2.,1.);
  float open=opening(info.y,info.x,t);
  vec3 home=mix(bud,position,open);
  vec3 n=normalize(mix(budN,normal,open)+1e-5);
  vec3 p=home;
  tone=tint;pale=0.;along=st;
  float front=mix(-4.1,4.2,ease(.55,3.1,t));
#ifdef GRAIN
  gl_PointSize=1.;
  if(t<0.||mote.z>density)return;
  tone*=mote.y;
  if(info.y>.5){
    if(home.y>front||(open<.02&&distance(position,bud)>.12))return;
    pale=exp(-(front-home.y)*7.)*(1.-ease(2.8,3.2,t));
  }else{
    // Grains leave the page, spiral in three strands and close into a bud.
    bool page=from.z<.52;
    vec3 start=page?vec3((from.x-.5)*${D.toFixed(2)},${(E/2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${T.toFixed(2)},(from.y-.5)*${E.toFixed(2)},.05);
    start.y-=.5*seen;start*=scale;
    float leave=(page?.75*from.y:.35+.11*abs(start.x)+.4*(1.-from.y))+.3*mote.z;
    if(t<leave)return;
    float a=ease(leave,leave+1.15,t);
    float strand=floor(from.w*3.),stray=step(.93,fract(from.w*37.));
    float R=mix(1.95,.1,ease(1.3,3.,t))*(.62+.6*fract(mote.z*17.))*(1.+stray*1.1);
    float th=strand*2.0944+(fract(from.w*3.)-.5)*1.15+t*1.75+start.y*.16;
    vec3 spin=vec3(cos(th)*R,start.y*1.02+.2*sin(t*1.4+mote.z*30.),sin(th)*R);
    p=mix(start,spin,a);
    p.xy+=(1.-a)*a*vec2(sin(mote.z*90.),cos(mote.z*70.))*.8;
    float b=ease(2.1+.85*mote.z,3.15+.85*mote.z,t);
    p=mix(p,home,b);
    vec3 far=mix(mix(vec3(.8,.76,.7),hue*.9+.1,a),hue*.8,ease(1.,2.6,t));
    tone=mix(far,tone*mix(.6,1.,open),b);
  }
#else
  show=info.y>.5?step(p.y,front)*(distance(position,bud)>.12?step(.02,open):1.):ease(2.9,3.9,t);
  if(t<.5)return;
#endif
  vec4 e=modelViewMatrix*vec4(swing(p),1.);
  eyeAt=e.xyz;facingN=normalMatrix*n;
#ifndef GRAIN
  e.z-=.03*loose;
#endif
  gl_Position=projectionMatrix*e;
#ifdef GRAIN
  vec2 delta=(gl_Position.xy/gl_Position.w-pointer)*vec2(aspect,1.);
  float by=exp(-dot(delta,delta)*27.)*touch*ease(5.,6.,t);
  e.xy+=(delta*1.22+.1*vec2(sin(mote.z*135.),cos(mote.z*910.)))*by*force;e.z+=by*.23;
  gl_Position=projectionMatrix*e;
  float size;glowPoint(mote,pixels,grainSize,time,-e.z,spark,size);
  gl_PointSize=size;
#endif
}`,di=le+et+`
varying vec3 tone,facingN,eyeAt;varying vec2 along;varying float show,pale;uniform float silk,loose;
#ifdef GRAIN
varying float spark;
#endif
void main(){
#ifdef GRAIN
  vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.5,.74,.6))));
  float rim=pow(1.-max(0.,dot(N,normalize(-eyeAt))),2.5);
  gl_FragColor=vec4(tone*(.5+.8*key+.3*rim)*(1.06-.4*pow(dot(tone,vec3(.333)),2.))+pale*vec3(.4,.5,.45)+spark*vec3(1.,.85,.75),glowDot(spark));
  return;
#endif
  if(show<.996&&grainAt(gl_FragCoord.xy)>=show)discard;
  if(loose>.5){
    vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
    gl_FragColor=vec4(tone*(.2+.34*max(0.,dot(N,normalize(vec3(-.5,.74,.6))))),1.);
    return;
  }
  gl_FragColor=vec4(daylit(tone,facingN,eyeAt,along,silk),1.);
}`,ea=()=>{let t=new te,r=[],i=[];for(let e=0;e<=5;e++)for(let t=0;t<=5;t++){let n=e/5,a=t/5*2-1,o=.62*Math.sin(C*n**.72)**.75;if(r.push(a*o,n-.5,.36*(n-.5)**2+.24*a*a*o),t<5&&e<5){let n=e*6+t;i.push(n,n+1,n+5+1,n+1,n+5+2,n+5+1)}}t.setAttribute(`position`,new c(r,3)),t.setIndex(i),t.computeVertexNormals();let a=w()?900:1700,o=new Float32Array(a*4),s=new Float32Array(a*3),l=q.filter(e=>e.kind===0);for(let e=0;e<a;e++){for(let t=0;t<4;t++)o[e*4+t]=k(e*1.7+t*31.3);let t=l[Math.floor(k(e*1.3)*l.length)];s.set([t.bud.x,t.bud.y,t.bud.z],e*3)}return t.setAttribute(`from`,new re(o,4)),t.setAttribute(`goal`,new re(s,3)),t.instanceCount=a,new e(t,new n({side:2,uniforms:si,vertexShader:`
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
attribute vec4 from;attribute vec3 goal;uniform vec3 hue;
varying vec3 tone,facingN,eyeAt;
void main(){
  float t=clock-part,m=fract(from.w*7.3);
  gl_Position=vec4(2.,2.,2.,1.);
  if(t<0.||t>4.4)return;
  bool page=from.z<.52;
  vec3 start=page?vec3((from.x-.5)*${D.toFixed(2)},${(E/2).toFixed(3)}+from.y*seen,0.):vec3((from.x-.5)*${T.toFixed(2)},(from.y-.5)*${E.toFixed(2)},.05);
  start.y-=.5*seen;start*=scale;
  float leave=(page?.75*from.y:.35+.11*abs(start.x)+.4*(1.-from.y))+.3*m;
  if(t<leave)return;
  float a=ease(leave,leave+1.15,t);
  float R=mix(1.95,.1,ease(1.3,3.,t))*(.62+.6*fract(m*17.))*(1.+step(.93,m)*1.1);
  float th=floor(from.w*3.)*2.0944+(fract(from.w*3.)-.5)*1.15+t*1.75+start.y*.16;
  vec3 p=mix(start,vec3(cos(th)*R,start.y*1.02+.2*sin(t*1.4+m*30.),sin(th)*R),a);
  float b=ease(2.1+.85*m,3.15+.85*m,t);
  p=mix(p,goal,b);
  float x=a*(from.x*8.+t*(1.+2.*m)),y=a*(from.y*8.+t*(1.5+m));
  mat3 r=mat3(cos(y),0.,-sin(y),0.,1.,0.,sin(y),0.,cos(y))*mat3(1.,0.,0.,0.,cos(x),sin(x),0.,-sin(x),cos(x));
  float size=(.13+.2*m*m)*ease(0.,.3,t-leave)*(1.-ease(.55,1.,b));
  p+=r*position*size;
  tone=1.35*mix(vec3(.88,.82,.72),hue*(.75+.45*m)+.05,ease(.5+.8*from.w,1.6+.9*from.w,t));
  vec4 e=modelViewMatrix*vec4(p,1.);
  eyeAt=e.xyz;facingN=normalMatrix*(r*normal);
  gl_Position=projectionMatrix*e;
}`,fragmentShader:le+`varying vec3 tone,facingN,eyeAt;void main(){gl_FragColor=vec4(daylit(tone,facingN,eyeAt,vec2(0.),.7),1.);}`}))},ta,na=()=>{if(ta)return ta;let e=it([...cr,...lr],11e5),t=[cr,lr].map((t,n)=>{let r=rt(t,1,e),i=rt(t,0,e);r.setAttribute(`bud`,i.getAttribute(`position`)),r.setAttribute(`budN`,i.getAttribute(`normal`));let a=r.getAttribute(`turn`),o=new Float32Array(a.count*2);for(let e=0;e<a.count;e++)o.set([a.getX(e),n],e*2);r.setAttribute(`info`,new y(o,2)),r.deleteAttribute(`piece`),r.deleteAttribute(`turn`);let s=(n?b?11e4:42e3:b?3e5:19e4)*(w()?.55:1);return{g:r,silk:n?.2:1,count:Math.round(s)}});return ta={stationery:ai(),parts:t}},Z={},ra=t=>{let{stationery:r,parts:a}=na(),o=(r,a,o,s,c={})=>{let l={...si,...c};if(!t)return new e(r,new n({side:2,vertexShader:o,fragmentShader:s,uniforms:l}));let u=de(r,a,.13);if(u.getAttribute(`info`)){let e=new Float32Array(a*4);for(let t=0;t<e.length;t++)e[t]=k(t*1.31+.7);u.setAttribute(`from`,new y(e,4))}return new i(u,new n({defines:{GRAIN:1},transparent:!0,depthWrite:!1,vertexShader:o,fragmentShader:s,uniforms:l}))},s=[o(r,w()?19e4:42e4,ci,li),...a.map(e=>o(e.g,e.count,ui,di,{silk:{value:e.silk}}))];for(let e of s)e.frustumCulled=!1;return j.add(...s),s};function ia(){let e=m.look;oi.value=+(e===`particles`),e===`particles`&&(Z.grain??=ra(!0)),e!==`ascii`&&(Z.solid??=ra(!1)),e===`solid`&&!Z.scraps&&(Z.scraps=ea(),Z.scraps.frustumCulled=!1,j.add(Z.scraps)),Z.scraps&&(Z.scraps.visible=e===`solid`);for(let t of Z.grain??[])t.visible=e===`particles`;for(let t of Z.solid??[])t.visible=e!==`ascii`;for(let t of[ir,nr,ri,ni])t.visible=e===`ascii`;X.visible=!m.composite.placed.value,K.material.uniforms.look.value=[`particles`,`ascii`,`solid`].indexOf(e)}K.userData.animate=()=>{let e=S((z.clock.value-ot)/st(L.count)),t=Math.floor(e*L.count+1e-6),n=0;for(;n<L.ends.length-1&&t>=L.ends[n].x.length-1;)t-=L.ends[n++].x.length-1;let{x:r,y:i}=L.ends[n];or.cut.value.set(i,L.step*.5/(L.seen+1),r[Math.min(t,r.length-1)],L.size*.1/D);let a=e<=0||e>=1;return or.cursor.value=+(z.clock.value>2.3499999999999996&&(!a||Math.sin(R.time.value*7)>-.2)),()=>{}};let Q=0,$=!1,aa=new p;j.userData.animate=()=>{let e=Q*Q*(3-2*Q),t=z.scale.value,{clientHeight:n,clientWidth:r}=m.renderer.domElement,i=r<=760?560:Math.min(560,r*.35),a=(n||800)*m.zoom/m.height,o=Math.max(.6,Math.min(.92*m.width/m.zoom/(D*t),i/(D*t*a),7.7/(L.seen*t+.2)));return z.near.value=e,j.scale.setScalar(1+(o-1)*e),j.parent?.getWorldQuaternion(aa).invert(),j.quaternion.identity().slerp(aa,e),j.position.set(0,-1.775*t*o*e,0).applyQuaternion(j.quaternion),ia(),()=>{}};let oa=O.clone().multiplyScalar(.34),sa=()=>m.dress(2,M.slice(0,48),new a(oa.x,oa.y,oa.z).getHex(u));sa();let ca=()=>z.part.value+7.6;return{group:j,tick(e){$||(z.clock.value+=e),Q=S(Q+($?1:-1)*e*2.4)},replay(){z.clock.value=Q=0,$=!1},settle(){$||(z.clock.value=Math.max(z.clock.value,ca()))},finished:()=>z.clock.value>=ca(),time:()=>z.clock.value,read(e,t){e?z.clock.value=z.part.value-.6:$&&(z.clock.value=t?ca():z.part.value-.35),$=e,t&&(Q=Number(e))},reading:()=>$,sway:()=>z.clock.value<z.part.value?.2:S((z.clock.value-z.part.value)/5)*.8+.2,present(){z.clock.value=-1.6,Q=0,$=!1},bloom(){z.clock.value=z.part.value-.25},write(e){let t=z.clock.value-z.part.value;L=ct(I,e),M=oe(e,`withallmylove`),sa(),G.dispose(),G=new s(I),ar(),K.material.uniforms.map.value=G,or.high.value=L.seen+1,nn(),t>-1.3&&(z.clock.value=z.part.value+t);for(let e=0;e<q.length;e++)ei.setX(e,tn(q[e].nth));ei.needsUpdate=!0}}}export{F as loveLetter};