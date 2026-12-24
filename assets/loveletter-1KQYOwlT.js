import{At as e,C as t,En as n,Gn as r,Kt as i,L as a,M as o,N as s,Q as c,S as l,St as u,Wt as d,X as f,Yt as p,a as ee,at as m,b as te,c as h,d as g,et as ne,f as _,i as v,it as y,j as b,k as re,kt as x,m as S,n as ie,p as ae,r as oe,s as se,t as ce,w as C,x as w,y as T}from"./index-CBUIczJh.js";import{a as le,i as ue,n as de,posy as E,r as et,solid as tt,t as nt}from"./wrapped-CNUAB411.js";var D=5.5,O=3.55,k=4.75,rt=.065,A=2.39996,j=e=>{let t=Math.sin(e*78.233+5.17)*43758.5453;return t-Math.floor(t)},it=3.05,M=6.4,at=e=>w(e/9/19)*9||.4,N=340;function ot(e,t){let n=e.getContext(`2d`),r=t.trim(),i=.235,a=[],o=0,s=e=>`500 `+e*N+`px `+S,c=r.split(`
`).length;for(;;i-=.006){n.font=s(i),a=r?ce(r,e=>n.measureText(e.trimEnd()).width<=4.13*N):[``],o=i*(a.length<=5?2.1:a.length<=9?1.8:1.55);let e=i>.185?4.55:M;if(i<.08||a.length*o+.86<=e&&(a.length<=c||i<.172||a.length>12))break}let l=Math.min(M,Math.max(1.7,a.length*o+.86));e.width=Math.round(k*N),e.height=Math.round((l+1)*N),n.fillStyle=`#000`,n.fillRect(0,0,e.width,e.height),n.globalCompositeOperation=`lighter`,n.strokeStyle=`#00f`,n.lineWidth=3;for(let t of[.1,.15])n.strokeRect(t*N,t*N,e.width-2*t*N,e.height);n.font=s(i),n.textBaseline=`middle`;let u=(l-a.length*o)/2+.06,d=0,f=a.length-1;for(;f>0&&!a[f].trim();)f--;let p=a.map((t,r)=>{let i=u+(r+.5)*o,a=[...t],s=(e.width-n.measureText(t).width)/2;n.fillStyle=r===f&&f>0?`#0f0`:`#f00`,n.fillText(t,s,i*N),d+=a.length;let c=[s/e.width],p=``;for(let t of a)c.push((s+n.measureText(p+=t).width)/e.width);return{x:c,y:i/(l+1)}});return n.globalCompositeOperation=`source-over`,{lines:a,size:i,step:o,seen:l,ends:p,count:d}}function st(e,t,n,r,i){let a=i;for(let i of e){let e=0,o=i.at(.5,0,1);for(let t=1;t<=8;t++){let n=i.at(.5,t/8,1);e+=n.distanceTo(o),o=n}let s=Math.max(1,Math.round(e/(n*1.16)));for(let e=0;e<s;e++){let o=(e+.5)/s,c=[0],l=i.at(0,o,1);for(let e=1;e<=10;e++){let t=i.at(e/10,o,1);c.push(c[e-1]+t.distanceTo(l)),l=t}let u=c[10],d=Math.max(1,Math.floor(u/n));for(let e=0;e<d;e++){let n=(e+.5)/d*u,s=1;for(;s<10&&c[s]<n;)s++;let l=(s-1+(n-c[s-1])/Math.max(1e-6,c[s]-c[s-1]))/10,f=i.at(l,o,1),p=i.at(Math.min(1,l+.04),o,1).sub(i.at(Math.max(0,l-.04),o,1)),ee=i.at(l,Math.min(1,o+.04),1).sub(i.at(l,Math.max(0,o-.04),1));r.push({at:f,bud:i.at(l,o,0),tint:i.tone(l,o),normal:p.cross(ee).normalize(),order:i.order,kind:t,nth:a++})}}}return a}var P=(e,t,n)=>e.map(e=>({...e,at:(r,i,a)=>e.at(r,i,a).applyMatrix4(a?n:t)}));function ct(e){let n=e.id===`lavender`?[0,-1,1,-2,2]:e.id===`cherry-blossom`?[0,-1,1]:[0],r=[],i=[],a=-3.78;for(let o of n){let s=e.head(),c=e.size*(n.length>1?e.id===`lavender`?.92-.09*Math.abs(o):.84-.12*Math.abs(o):1),l=new f(e.tilt*.86+.04,0,-o*(e.id===`lavender`?.2:.62)),u=new p().setFromEuler(l);(e.id===`sunflower`||e.id===`daisy`||e.id===`lily`||e.id===`princess`)&&u.multiply(new p().setFromAxisAngle(C(0,1,0),.2));let d=new p().setFromEuler(new f(e.tilt*.3,0,-o*.12)),ee=new re,m=new x().compose(C(),u,C(c,c,c));for(let e of s)for(let t of[0,.5,1])for(let n of[0,.5,.8,1])ee.expandByPoint(e.at(t,n,1).applyMatrix4(m));let g=C(o*(e.id===`lavender`?.62:1.02+.14*o),3.72-ee.max.y-Math.abs(o)*(e.id===`lavender`?.42:1.3+.45*o),o?-.12*Math.abs(o):0),ne=C(c,c,c);r.push(...P(s,new x().compose(g,d,ne.clone().multiplyScalar(.94)),m.clone().setPosition(g)));let _=o&&e.id===`cherry-blossom`?.34-.08*o:0,v=e=>{if(_){let t=w((e-_)/(1-_));return C(.13*Math.sin(e*T)*(1-t)+g.x*t**1.15,a+(g.y-a)*e,g.z*t)}let t=e**1.25;return C(o*.1+(g.x-o*.1)*t+.13*Math.sin(e*T)*(o||1),a+(g.y-a)*e,g.z*e+.06*Math.sin(e*T))},y=te(e.stem),b=e.heads>40||n.length>1?.055:.1;if(i.push({grid:[8,40],order:0,tone:(e,t)=>y.clone().multiplyScalar(.8+.25*t),at:(e,n)=>{let r=v(_+(1-_)*n),i=b*(1.1-.25*n);return C(r.x+Math.cos(e*t)*i,r.y,r.z+Math.sin(e*t)*i)}}),e.id===`rose`)for(let e=0;e<7;e++){let t=.12+e*.12,n=e*A,r=v(t).add(C(Math.cos(n)*b,0,Math.sin(n)*b));i.push({grid:[3,3],order:t,tone:()=>y.clone().multiplyScalar(.8),at:(e,t)=>r.clone().add(C(Math.cos(n)*.15*t,.02*t+(e-.5)*.1*(1-t),Math.sin(n)*.15*t))})}o&&e.id!==`lavender`||i.push(...h(o?`none`:e.leaf,v,e.stem))}return{head:r,green:i}}function lt(e){let{heads:t,green:n}=E(e);return{head:t.flatMap(e=>{let t=new p().setFromUnitVectors(C(0,1,0),e.axis).multiply(new p().setFromAxisAngle(C(0,1,0),e.spin)),n=n=>new x().compose(e.base,t,C(n,n,n));return P(e.bloom.head(),n(e.size*.7),n(e.size)).map(t=>({...t,tone:(n,r)=>t.tone(n,r).multiplyScalar(e.shade)}))}),green:n.map(e=>({...e,order:Math.min(1,e.order/4)}))}}var F=`
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float mist(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
`,I=F+`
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
    float rel=${(O/2).toFixed(3)}-p.y;
    float a=3.14159*o;
    p.y=${(O/2).toFixed(3)}-rel*cos(a);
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
}`,ut=`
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
}`;function L(t,f,h,re,x=!1){let S=x||t===`mixed`,ce=se(t)??se(`rose`),E=te(t===`mixed`?0x9a7cf0:ce.hue),A=ie(re)??oe[0],M=new ne,N=ae(f,`withallmylove`),P=_(`abcdefghijklmnopqrstuvwxyz0123456789!?&.,'"-+*#@()/:;=`),L=(e,t=N)=>Math.max(0,P.letters.indexOf(t[e%t.length])),dt=document.createElement(`canvas`),R=ot(dt,f),z=h.uniforms,B={clock:{value:0},part:{value:0},seen:{value:R.seen},scale:{value:1},near:{value:0}},V={...B,time:z.time,unit:z.unit,grainSize:z.grainSize,density:z.density,breeze:z.breeze,pointer:z.pointer,touch:z.touch,aspect:z.aspect,force:z.force,ascii:h.composite.ascii},en=()=>{B.seen.value=R.seen,B.scale.value=Math.min(1,8/(O+R.seen)),B.part.value=it+at(R.count)+1.2+Math.min(7,Math.max(0,R.count-90)/70)};en();let H=[],tn=C(.86,.82,.74),nn=(e,t)=>{let n=O*.53/(D/2),r=Math.abs(t-(-1.775+(D/2-Math.abs(e))*n)),i=O/2-(D/2-Math.abs(e))*(2.0749999999999997/(D/2))-t,a=Math.abs(Math.hypot(e,(t+.52)*1.25)-.62)+(t<-.3?9:0),o=Math.min(Math.abs(e)<.5?9:r,a),s=i>-.02?.8*Math.exp(-((i/.17)**2)):.35,c=Math.exp(-(((Math.abs(e)<.5?9:i)/.055)**2));return{seam:1-.72*Math.max(Math.exp(-((o/.055)**2)),c*.8),shadow:s}},rn=Math.round(D/.082),an=Math.round(O/.098),U=0;for(let e of[0,1])for(let t=0;t<an;t++)for(let n=0;n<rn;n++){let r=((n+.5)/rn-.5)*D,i=O/2-(t+.5)/an*O,a=.62+.2*j(n*3.3)+.2*j(n*17+t*131),{seam:o,shadow:s}=nn(r,i);H.push({p:C(r,i,e?.01:-.11),c:tn.clone().multiplyScalar(a*(e?o:.5)),kind:e&&1+.45*s,nth:U++,size:.128})}let on=-.3;for(let e=O/2-.04;e>on;e-=.086){let t=(O/2-e)/(O/2-on),n=D/2*(1-t)+.16*Math.sqrt(Math.max(0,1-t))*t,r=Math.floor(n*2/.078);for(let t=0;t<r;t++){let i=((t+.5)/r-.5)*n*2,a=Math.min(1,(n-Math.abs(i))/.16);H.push({p:C(i+(j(U)-.5)*.03,e+(j(U+.5)-.5)*.035,.06),c:tn.clone().multiplyScalar((.72+.32*j(U*1.7))*(.5+.5*a)),kind:2,nth:U++,size:.122})}}let W=.47,sn=-.28;for(let e=1.3;e>-1.3;e-=.105)for(let t=-1.32;t<1.32;t+=.088){if(A.height(t,e)<=.002)continue;let{z:n,color:r}=v(A,t,e);H.push({p:C(t*W,e*W+sn,.09+n),c:C(r[0],r[1],r[2]),kind:t<0?3:4,nth:U++,size:.066})}let cn=(e,t)=>H.push({p:C(e,t,-.035),c:tn.clone().multiplyScalar(.92),kind:5,nth:U++,size:.105}),ln=O/2-.12;for(let e=0;e<64;e++)cn(((e+.5)/64-.5)*4.81,1.6999999999999997);for(let e=0;e<70;e++)for(let t of[-1,1])cn(t*4.84/2,ln-e*.095);let un=e=>{let t=new o;return{g:t,add:(n,r)=>{let i=new b(new Float32Array(e*r),r);return t.setAttribute(n,i),i}}},G=un(H.length);{let e=G.add(`position`,3),t=G.add(`tint`,3),n=G.add(`kind`,1),r=G.add(`meta`,3);H.forEach((i,a)=>{e.setXYZ(a,i.p.x,i.p.y,i.p.z),t.setXYZ(a,i.c.x,i.c.y,i.c.z),n.setX(a,i.kind),r.setXYZ(a,L(i.nth,`qwertyuiopasdfghjklzxcvbnm`),i.size,j(a*1.91))})}let dn=(e,t={})=>new n({vertexShader:e,fragmentShader:ut,transparent:!0,uniforms:{...V,map:{value:P.map},...t}}),er=new i(G.g,dn(I+`
attribute vec3 tint,meta;
uniform float unit,grainSize,near;uniform vec3 hue,wax;
varying vec3 ink;varying float glyph,soft;
void main(){
  float turned;
  vec3 p=fold(position,turned);
  bool gone=false;
  if(kind>4.5&&p.y<${(O/2-.02).toFixed(3)})gone=true;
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
}`,{hue:{value:E},wax:{value:C(A.wax[0],A.wax[1],A.wax[2]).multiplyScalar(.5).addScalar(.45).multiply(A.id===`heart`?C(1.32,1.16,1.27):C(1,1,1))}}));er.renderOrder=2,er.frustumCulled=!1;let tr=new o;{let e=[],t=[],n=[],r=(r,i,...a)=>a.forEach(a=>(e.push(...a),t.push(r),n.push(...i))),i=(e,t,n)=>{let[i,a]=[D/2,O/2];r(e,t,[-i,-a,n],[i,-a,n],[i,a,n],[-i,-a,n],[i,a,n],[-i,a,n])},a=[.052,.047,.042];i(0,[.03,.028,.03],-.12),i(1,a,0),r(2,a,[-2.75,O/2,.05],[0,-.32,.05],[D/2,O/2,.05]);let o=.04;for(let e=-1.3;e<1.3;e+=o)for(let t=-1.32;t<1.32;t+=o){if(A.height(t+o/2,e+o/2)<=0)continue;let[n,i,a,s]=[t*W,(t+o)*W,e*W+sn,(e+o)*W+sn],c=.075;r(t+o/2<0?3:4,A.wax.map(e=>e*.27),[n,a,c],[i,a,c],[i,s,c],[n,a,c],[i,s,c],[n,s,c])}tr.setAttribute(`position`,new c(e,3)),tr.setAttribute(`kind`,new c(t,1)),tr.setAttribute(`tint`,new c(n,3))}let nr=new e(tr,new n({side:2,uniforms:V,vertexShader:I+`attribute vec3 tint;varying vec3 c;varying float k;varying vec2 at;
void main(){float turned;vec3 p=settle(fold(position,turned));c=tint*mix(1.,.6,turned);k=kind;at=p.xy;
if(kind<.5&&clock<2.3)p.z=-40.;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:F+`uniform float clock,part,ascii;varying vec3 c;varying float k;varying vec2 at;
void main(){float t=clock-part;
if(t>.2&&hash(floor(at*14.))<(t-.2)*1.5-.12*abs(at.x))discard;
if(k>2.5&&hash(floor(at*30.))<(clock-1.75)*1.6)discard;
gl_FragColor=vec4(c*mix(1.,k>2.5?2.:3.4,ascii),.76);}`}));nr.frustumCulled=!1;let K=new s(dt),rr=()=>{K.flipY=!1,K.colorSpace=``,K.anisotropy=8};rr();let ir={cut:{value:new r(0,0,0,0)},cursor:{value:1},high:{value:R.seen+1}},ar=E.clone().multiplyScalar(.55),q=new e(new d(1,1),new n({side:2,uniforms:{...V,...ir,map:{value:K},letters:{value:P.map},look:{value:0},accent:{value:ar.multiplyScalar(.62/Math.max(.62,ar.length()))}},vertexShader:I.replace(`attribute float kind;`,`const float kind=5.;`)+`uniform float high;varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  st=vec2(uv.x,1.-uv.y);
  float turned;
  vec3 p=fold(vec3(position.x*${k.toFixed(3)},${ln.toFixed(3)}-st.y*high,-.045),turned);
  clip_=p.y;
  p=settle(p);at=p.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,fragmentShader:F+`uniform sampler2D map,letters;uniform vec4 cut;uniform float cursor,clock,part,high,seen,look,time;uniform vec3 accent;
varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  if(clip_<-${(O/2-.06).toFixed(3)})discard;
  float t=clock-part;
  // Crumbles from the pocket upward.
  float up=(seen-st.y*high)/seen;
  float d=hash(floor(at*24.));
  // Grains sit a little over two pixels apart at any size.
  float fine=exp2(floor(log2(.62/max(1e-5,fwidth(at.x)))));
  vec2 q0=at*fine,id0=floor(q0);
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
    float dot_=1.-smoothstep(.3,.62,length(fract(q)-o));
    c*=mix(.4,.86+.4*r,dot_);
    c+=step(.9965,r)*(.3+.5*pow(max(0.,sin(time*2.+r*9000.)),4.));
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
}`}));q.frustumCulled=!1;let{head:or,green:sr}=S?lt(t):ct(ce),J=[];for(let e=rt;;e*=1.12){J=[];let t=st(or,0,e,J,0);if(st(sr,1,Math.max(rt,e*.95),J,t),J.length<42e3||e>.13){B.scale.value=B.scale.value,M.userData.gap=e;break}}let cr=M.userData.gap,lr=9e3,Y=un(J.length+lr),ur=Y.add(`meta`,4);{let e=Y.add(`position`,3),t=Y.add(`bud`,3),n=Y.add(`tint`,3),r=Y.add(`facing`,3),i=Y.add(`from`,4);for(let a=0;a<J.length+lr;a++){let o=a>=J.length,s=J[o?Math.floor(j(a*1.3)*J.length):a];e.setXYZ(a,s.at.x,s.at.y,s.at.z),t.setXYZ(a,s.bud.x,s.bud.y,s.bud.z),n.setXYZ(a,s.tint.x,s.tint.y,s.tint.z),r.setXYZ(a,s.normal.x,s.normal.y,s.normal.z),i.setXYZW(a,j(a*1.1),j(a*2.3+.7),j(a*3.7+.2),j(a*5.3+.9)),ur.setXYZW(a,L(s.nth),s.order,j(a*7.7),o?2:s.kind)}}let dr=`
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
}`,ei=new i(Y.g,dn(`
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
  vec3 p,c;float size=${(cr*1.52).toFixed(4)};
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
    vec3 start=page?vec3((from.x-.5)*${k.toFixed(2)},${(O/2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${D.toFixed(2)},(from.y-.5)*${O.toFixed(2)},.05);
    start.y-=.5*seen;start*=scale;
    float mid=${(O/2).toFixed(3)}*scale-.5*seen*scale;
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
}`,{hue:{value:E}}));ei.renderOrder=2,ei.frustumCulled=!1;let X=new o;{let e=[],t=[],n=[],r=[],i=[],a=(a,o)=>{for(let s of a){let[a,c]=s.grid,l=e.length/3;for(let i=0;i<=c;i++)for(let l=0;l<=a;l++){let u=s.at(l/a,i/c,1),d=s.at(l/a,i/c,0),f=s.tone(l/a,i/c);e.push(u.x,u.y,u.z),t.push(d.x,d.y,d.z),n.push(f.x,f.y,f.z),r.push(s.order,o)}for(let e=0;e<c;e++)for(let t=0;t<a;t++){let n=l+e*(a+1)+t,r=n+a+1;i.push(n,n+1,r,n+1,r+1,r)}}};a(or,0),a(sr,1),X.setAttribute(`position`,new c(e,3)),X.setAttribute(`bud`,new c(t,3)),X.setAttribute(`tint`,new c(n,3)),X.setAttribute(`info`,new c(r,2)),X.setIndex(i)}let ti=new e(X,new n({side:2,uniforms:V,vertexShader:dr+`attribute vec3 bud,tint;attribute vec2 info;varying vec3 c;varying float show;varying vec2 at;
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
}`,fragmentShader:F+`varying vec3 c;varying float show;varying vec2 at;void main(){if(hash(floor(at*22.))>=show)discard;gl_FragColor=vec4(c*3.1,.76);}`}));ti.frustumCulled=!1;let ni=un(120);{let e=ni.add(`position`,3),t=ni.add(`fate`,3);for(let n=0;n<120;n++)e.setXYZ(n,(j(n)-.5)*10.5,(j(n+50)-.5)*9.4,-2.6+2.2*j(n+99)),t.setXYZ(n,j(n+150),+(n<46),j(n+210))}let Z=new i(ni.g,dn(`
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
}`,{hue:{value:E}}));Z.material.depthWrite=!1,Z.renderOrder=1,Z.frustumCulled=!1,M.add(nr,q,er,ti,Z,ei);let ri=()=>{let e=[],t=[],n=[],r=[],i=[],a=[],s=(o,s,c,l,u)=>{let d=e.length/3;for(let a=0;a<=s;a++)for(let u=0;u<=o;u++){let{p:d,c:f,edge:p=1}=l(u/o,a/s);e.push(d.x,d.y,d.z),t.push(f.x,f.y,f.z),n.push(c(u,a)),r.push(a/s,u/o),i.push(p)}for(let e=0;e<s;e++)for(let t=0;t<o;t++){if(u&&!u(t,e))continue;let n=d+e*(o+1)+t,r=n+o+1;a.push(n,n+1,r,n+1,r+1,r)}},u=C(.9,.855,.77),d=E.clone().multiplyScalar(.42).addScalar(.05);s(8,8,()=>0,(e,t)=>({p:C((e-.5)*D,(t-.5)*O,-.11),c:d}));let f=O*.53/(D/2);s(260,170,()=>1,(e,t)=>{let n=(e-.5)*D,r=(t-.5)*O,i=-1.775+(D/2-Math.abs(n))*f,a=-.52+Math.sqrt(Math.max(0,.62**2-n*n))/1.25,o=Math.abs(n)<.5?Math.max(a,Math.min(i,a)):i,s=l(-.012,.012,o-r),c=.05*Math.cos(n/D*T)*Math.cos(r/O*T),d=Math.min(D/2-Math.abs(n),O/2-Math.abs(r));return{p:C(n,r,-.03+c+.022*s-.03*Math.exp(-d*22)),c:u.clone().multiplyScalar(s>.5?1:.95),edge:1+Math.exp(-(((o-r)/.05)**2))+Math.exp(-((d/.04)**2))}}),s(150,110,()=>2,(e,t)=>{let n=t*.999,r=D/2*(1-n)+.16*Math.sqrt(Math.max(0,1-n))*n,i=e*2-1,a=O/2-n*(O/2-on),o=(1-Math.abs(i))*r;return{p:C(i*r,a,.075+.05*Math.sin(n*T)*(1-i*i)-.02*Math.exp(-o*26)),c:u.clone().multiplyScalar(1.03),edge:1.18+Math.exp(-((o/.05)**2))}});let p=ue()?110:176,m=1.4,te=ee(A,p,m);for(let e of[0,1]){let t=(t,n)=>[(e?t:t-1)*m,(n*2-1)*m],n=(e,n)=>{let[r,i]=t(e/(p/2),n/p);return A.height(r,i)>0};s(p/2,p,()=>3+e,(e,n)=>{let[r,i]=t(e,n),a=A.height(r,i),o=A.tone?.(r,i)??A.wax,s=te((r/m+1)/2,n);return{p:C(r*W,i*W+sn,.09+s),c:C(o[0],o[1],o[2]).multiplyScalar(1.12).addScalar(.03),edge:a}},(e,t)=>n(e,t)||n(e+1,t)||n(e,t+1)||n(e+1,t+1))}let h=new o;return h.setAttribute(`position`,new c(e,3)),h.setAttribute(`tint`,new c(t,3)),h.setAttribute(`kind`,new c(n,1)),h.setAttribute(`st`,new c(r,2)),h.setAttribute(`rim`,new c(i,1)),h.setIndex(a),h.computeVertexNormals(),h},ii={...V,...h.sun,pixels:z.pixels,hue:{value:E}},ai=I+et+`
attribute vec3 tint;attribute vec2 st;attribute float rim;
uniform float near;
varying vec3 tone,facingN,eyeAt;varying vec2 along,spot;varying float k,edge,l_;
#ifdef GRAIN
uniform float pixels,grainSize,density,touch,aspect,force;uniform vec2 pointer;
attribute vec3 mote;varying float spark;
#endif
void main(){
  float turned;
  vec3 from_=position;
#ifdef GRAIN
  // Clear of the dark card behind.
  if(kind>1.5)from_.z+=.075;
  else if(kind>.5)from_.z=.014+.4*(position.z+.03);
#endif
  vec3 p=fold(from_,turned),n=normal;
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
}`,oi=F+g+de+`
uniform float clock,part,near;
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
}`,si=dr+et+`
attribute vec3 bud,budN,tint;attribute vec2 info,st;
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
    vec3 start=page?vec3((from.x-.5)*${k.toFixed(2)},${(O/2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${D.toFixed(2)},(from.y-.5)*${O.toFixed(2)},.05);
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
  gl_Position=projectionMatrix*e;
#ifdef GRAIN
  vec2 delta=(gl_Position.xy/gl_Position.w-pointer)*vec2(aspect,1.);
  float by=exp(-dot(delta,delta)*27.)*touch*ease(5.,6.,t);
  e.xy+=(delta*1.22+.1*vec2(sin(mote.z*135.),cos(mote.z*910.)))*by*force;e.z+=by*.23;
  gl_Position=projectionMatrix*e;
  float size;glowPoint(mote,pixels,grainSize,time,-e.z,spark,size);
  gl_PointSize=size;
#endif
}`,ci=g+de+`
varying vec3 tone,facingN,eyeAt;varying vec2 along;varying float show,pale;uniform float silk;
#ifdef GRAIN
varying float spark;
#endif
void main(){
#ifdef GRAIN
  vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.5,.74,.6))));
  float rim=pow(1.-max(0.,dot(N,normalize(-eyeAt))),2.5);
  gl_FragColor=vec4(tone*(.6+.62*key+.3*rim)+pale*vec3(.4,.5,.45)+spark*vec3(1.,.85,.75),glowDot(spark));
  return;
#endif
  if(show<.996&&grainAt(gl_FragCoord.xy)>=show)discard;
  gl_FragColor=vec4(daylit(tone,facingN,eyeAt,along,silk),1.);
}`,li=()=>{let t=new m,r=[],i=[];for(let e=0;e<=5;e++)for(let t=0;t<=5;t++){let n=e/5,a=t/5*2-1,o=.62*Math.sin(T*n**.72)**.75;if(r.push(a*o,n-.5,.36*(n-.5)**2+.24*a*a*o),t<5&&e<5){let n=e*6+t;i.push(n,n+1,n+5+1,n+1,n+5+2,n+5+1)}}t.setAttribute(`position`,new c(r,3)),t.setIndex(i),t.computeVertexNormals();let a=ue()?900:1700,o=new Float32Array(a*4),s=new Float32Array(a*3),l=J.filter(e=>e.kind===0);for(let e=0;e<a;e++){for(let t=0;t<4;t++)o[e*4+t]=j(e*1.7+t*31.3);let t=l[Math.floor(j(e*1.3)*l.length)];s.set([t.bud.x,t.bud.y,t.bud.z],e*3)}return t.setAttribute(`from`,new y(o,4)),t.setAttribute(`goal`,new y(s,3)),t.instanceCount=a,new e(t,new n({side:2,uniforms:ii,vertexShader:`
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
  vec3 start=page?vec3((from.x-.5)*${k.toFixed(2)},${(O/2).toFixed(3)}+from.y*seen,0.):vec3((from.x-.5)*${D.toFixed(2)},(from.y-.5)*${O.toFixed(2)},.05);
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
}`,fragmentShader:g+`varying vec3 tone,facingN,eyeAt;void main(){gl_FragColor=vec4(daylit(tone,facingN,eyeAt,vec2(0.),.7),1.);}`}))},ui,di=()=>{if(ui)return ui;let e=nt([...or,...sr],11e5),t=[or,sr].map((t,n)=>{let r=tt(t,1,e),i=tt(t,0,e);r.setAttribute(`bud`,i.getAttribute(`position`)),r.setAttribute(`budN`,i.getAttribute(`normal`));let a=r.getAttribute(`turn`),o=new Float32Array(a.count*2);for(let e=0;e<a.count;e++)o.set([a.getX(e),n],e*2);r.setAttribute(`info`,new b(o,2)),r.deleteAttribute(`piece`),r.deleteAttribute(`turn`);let s=(n?S?11e4:42e3:S?3e5:19e4)*(ue()?.55:1);return{g:r,silk:n?.2:1,count:Math.round(s)}});return ui={stationery:ri(),parts:t}},ea={},ta=t=>{let{stationery:r,parts:a}=di(),o=(r,a,o,s,c={})=>{let l={...ii,...c};if(!t)return new e(r,new n({side:2,vertexShader:o,fragmentShader:s,uniforms:l}));let u=le(r,a,.13);if(u.getAttribute(`info`)){let e=new Float32Array(a*4);for(let t=0;t<e.length;t++)e[t]=j(t*1.31+.7);u.setAttribute(`from`,new b(e,4))}return new i(u,new n({defines:{GRAIN:1},transparent:!0,vertexShader:o,fragmentShader:s,uniforms:l}))},s=[o(r,ue()?19e4:42e4,ai,oi),...a.map(e=>o(e.g,e.count,si,ci,{silk:{value:e.silk}})),...t?[]:[li()]];for(let e of s)e.frustumCulled=!1;return M.add(...s),s};function na(){let e=h.look;e===`particles`&&(ea.grain??=ta(!0)),e===`solid`&&(ea.solid??=ta(!1));for(let t of ea.grain??[])t.visible=e===`particles`;for(let t of ea.solid??[])t.visible=e===`solid`;for(let t of[er,ti,ei])t.visible=e===`ascii`;nr.visible=e!==`solid`,Z.visible=!h.composite.placed.value,q.material.uniforms.look.value=[`particles`,`ascii`,`solid`].indexOf(e)}q.userData.animate=()=>{let e=w((B.clock.value-it)/at(R.count)),t=Math.floor(e*R.count+1e-6),n=0;for(;n<R.ends.length-1&&t>=R.ends[n].x.length-1;)t-=R.ends[n++].x.length-1;let{x:r,y:i}=R.ends[n];ir.cut.value.set(i,R.step*.5/(R.seen+1),r[Math.min(t,r.length-1)],R.size*.1/k);let a=e<=0||e>=1;return ir.cursor.value=+(B.clock.value>2.3499999999999996&&(!a||Math.sin(z.time.value*7)>-.2)),()=>{}};let Q=0,$=!1,ra=new p;M.userData.animate=()=>{let e=Q*Q*(3-2*Q),t=B.scale.value,{clientHeight:n,clientWidth:r}=h.renderer.domElement,i=r<=760?560:Math.min(560,r*.35),a=(n||800)*h.zoom/h.height,o=Math.max(.6,Math.min(.92*h.width/h.zoom/(k*t),i/(k*t*a),7.7/(R.seen*t+.2)));return B.near.value=e,M.scale.setScalar(1+(o-1)*e),M.parent?.getWorldQuaternion(ra).invert(),M.quaternion.identity().slerp(ra,e),M.position.set(0,-1.775*t*o*e,0).applyQuaternion(M.quaternion),na(),()=>{}};let ia=E.clone().multiplyScalar(.34),aa=()=>h.dress(2,N.slice(0,48),new a(ia.x,ia.y,ia.z).getHex(u));aa();let oa=()=>B.part.value+7.6;return{group:M,tick(e){$||(B.clock.value+=e),Q=w(Q+($?1:-1)*e*2.4)},replay(){B.clock.value=Q=0,$=!1},settle(){$||(B.clock.value=Math.max(B.clock.value,oa()))},finished:()=>B.clock.value>=oa(),time:()=>B.clock.value,read(e,t){e?B.clock.value=B.part.value-.6:$&&(B.clock.value=t?oa():B.part.value-.35),$=e,t&&(Q=Number(e))},reading:()=>$,sway:()=>B.clock.value<B.part.value?.2:w((B.clock.value-B.part.value)/5)*.8+.2,present(){B.clock.value=-1.6,Q=0,$=!1},bloom(){B.clock.value=B.part.value-.25},write(e){let t=B.clock.value-B.part.value;R=ot(dt,e),N=ae(e,`withallmylove`),aa(),K.dispose(),K=new s(dt),rr(),q.material.uniforms.map.value=K,ir.high.value=R.seen+1,en(),t>-1.3&&(B.clock.value=B.part.value+t);for(let e=0;e<J.length;e++)ur.setX(e,L(J[e].nth));ur.needsUpdate=!0}}}export{L as loveLetter};