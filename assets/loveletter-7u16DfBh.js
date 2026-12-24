import{Bn as e,D as t,E as n,G as r,M as i,O as a,Tt as o,Vt as s,Wt as c,Y as l,_t as u,c as d,g as f,h as p,i as m,l as h,m as g,q as _,r as v,s as ee,t as y,v as b,w as x,wt as S,xn as C,y as w,zt as T}from"./index-BX6hY1VQ.js";var E=5.5,D=3.55,O=4.75,te=.065,ne=2.39996,k=e=>{let t=Math.sin(e*78.233+5.17)*43758.5453;return t-Math.floor(t)},re=3.05,A=6.4,ie=e=>f(e/9/19)*9||.4,j=340;function ae(e,t){let n=e.getContext(`2d`),r=t.trim(),i=.235,a=[],o=0,s=e=>`500 `+e*j+`px `+h,c=r.split(`
`).length;for(;;i-=.006){n.font=s(i),a=r?y(r,e=>n.measureText(e.trimEnd()).width<=4.13*j):[``],o=i*(a.length<=5?2.1:a.length<=9?1.8:1.55);let e=i>.185?4.55:A;if(i<.08||a.length*o+.86<=e&&(a.length<=c||i<.172||a.length>12))break}let l=Math.min(A,Math.max(1.7,a.length*o+.86));e.width=Math.round(O*j),e.height=Math.round((l+1)*j),n.fillStyle=`#000`,n.fillRect(0,0,e.width,e.height),n.globalCompositeOperation=`lighter`,n.strokeStyle=`#00f`,n.lineWidth=3;for(let t of[.1,.15])n.strokeRect(t*j,t*j,e.width-2*t*j,e.height);n.font=s(i),n.textBaseline=`middle`;let u=(l-a.length*o)/2+.06,d=0,f=a.length-1;for(;f>0&&!a[f].trim();)f--;let p=a.map((t,r)=>{let i=u+(r+.5)*o,a=[...t],s=(e.width-n.measureText(t).width)/2;n.fillStyle=r===f&&f>0?`#0f0`:`#f00`,n.fillText(t,s,i*j),d+=a.length;let c=[s/e.width],p=``;for(let t of a)c.push((s+n.measureText(p+=t).width)/e.width);return{x:c,y:i/(l+1)}});return n.globalCompositeOperation=`source-over`,{lines:a,size:i,step:o,seen:l,ends:p,count:d}}function oe(e,t,n,r,i){let a=i;for(let i of e){let e=0,o=i.at(.5,0,1);for(let t=1;t<=8;t++){let n=i.at(.5,t/8,1);e+=n.distanceTo(o),o=n}let s=Math.max(1,Math.round(e/(n*1.16)));for(let e=0;e<s;e++){let o=(e+.5)/s,c=[0],l=i.at(0,o,1);for(let e=1;e<=10;e++){let t=i.at(e/10,o,1);c.push(c[e-1]+t.distanceTo(l)),l=t}let u=c[10],d=Math.max(1,Math.floor(u/n));for(let e=0;e<d;e++){let n=(e+.5)/d*u,s=1;for(;s<10&&c[s]<n;)s++;let l=(s-1+(n-c[s-1])/Math.max(1e-6,c[s]-c[s-1]))/10,f=i.at(l,o,1),p=i.at(Math.min(1,l+.04),o,1).sub(i.at(Math.max(0,l-.04),o,1)),m=i.at(l,Math.min(1,o+.04),1).sub(i.at(l,Math.max(0,o-.04),1));r.push({at:f,bud:i.at(l,o,0),tint:i.tone(l,o),normal:p.cross(m).normalize(),order:i.order,kind:t,nth:a++})}}}return a}var M=(e,t,n)=>e.map(e=>({...e,at:(r,i,a)=>e.at(r,i,a).applyMatrix4(a?n:t)}));function se(e){let t=e.id===`lavender`?[0,-1,1,-2,2]:e.id===`cherry-blossom`?[0,-1,1]:[0],n=[],i=[],a=-3.78;for(let o of t){let s=e.head(),l=e.size*(t.length>1?(e.id===`lavender`?.92:.98)-.09*Math.abs(o):1),u=new r(e.tilt*.86+.04,0,-o*(e.id===`lavender`?.2:.36)),d=new c().setFromEuler(u);(e.id===`sunflower`||e.id===`daisy`||e.id===`lily`||e.id===`princess`)&&d.multiply(new c().setFromAxisAngle(w(0,1,0),.2));let f=new c().setFromEuler(new r(e.tilt*.3,0,-o*.12)),h=new x,_=new S().compose(w(),d,w(l,l,l));for(let e of s)for(let t of[0,.5,1])for(let n of[0,.5,.8,1])h.expandByPoint(e.at(t,n,1).applyMatrix4(_));let v=w(o*(e.id===`lavender`?.62:.72),3.72-h.max.y-Math.abs(o)*.42,o?-.12*Math.abs(o):0),ee=w(l,l,l);n.push(...M(s,new S().compose(v,f,ee.clone().multiplyScalar(.94)),_.clone().setPosition(v)));let y=e=>{let t=e**1.25;return w(o*.1+(v.x-o*.1)*t+.13*Math.sin(e*g)*(o||1),a+(v.y-a)*e,v.z*e+.06*Math.sin(e*g))},C=p(e.stem),T=e.heads>40||t.length>1?.055:.1,E=o&&e.id===`cherry-blossom`?.3:0;if(i.push({grid:[8,40],order:0,tone:(e,t)=>C.clone().multiplyScalar(.8+.25*t),at:(e,t)=>{let n=y(E+(1-E)*t),r=T*(1.1-.25*t);return w(n.x+Math.cos(e*b)*r,n.y,n.z+Math.sin(e*b)*r)}}),e.id===`rose`)for(let e=0;e<7;e++){let t=.12+e*.12,n=e*ne,r=y(t).add(w(Math.cos(n)*T,0,Math.sin(n)*T));i.push({grid:[3,3],order:t,tone:()=>C.clone().multiplyScalar(.8),at:(e,t)=>r.clone().add(w(Math.cos(n)*.15*t,.02*t+(e-.5)*.1*(1-t),Math.sin(n)*.15*t))})}o&&e.id!==`lavender`||i.push(...m(o?`none`:e.leaf,y,e.stem))}return{head:n,green:i}}var N=`
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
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
    float rel=${(D/2).toFixed(3)}-p.y;
    float a=3.14159*o;
    p.y=${(D/2).toFixed(3)}-rel*cos(a);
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
}`,ce=`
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
}`;function F(r,m,h){let y=v(r)??v(`rose`),b=p(y.hue),x=new l,S=d(m,`withallmylove`),ne=ee(`abcdefghijklmnopqrstuvwxyz0123456789!?&.,'"-+*#@()/:;=`),A=(e,t=S)=>Math.max(0,ne.letters.indexOf(t[e%t.length])),j=document.createElement(`canvas`),M=ae(j,m),F=h.uniforms,I={clock:{value:0},part:{value:0},seen:{value:M.seen},scale:{value:1},near:{value:0}},L={...I,time:F.time,unit:F.unit,grainSize:F.grainSize,density:F.density,breeze:F.breeze,pointer:F.pointer,touch:F.touch,aspect:F.aspect,force:F.force,ascii:h.composite.ascii},le=()=>{I.seen.value=M.seen,I.scale.value=Math.min(1,8/(D+M.seen)),I.part.value=re+ie(M.count)+1.2+Math.min(7,Math.max(0,M.count-90)/70)};le();let R=[],z=w(.86,.82,.74),ue=(e,t)=>{let n=D*.53/(E/2),r=Math.abs(t-(-1.775+(E/2-Math.abs(e))*n)),i=D/2-(E/2-Math.abs(e))*(2.0749999999999997/(E/2))-t,a=Math.abs(Math.hypot(e,(t+.52)*1.25)-.62)+(t<-.3?9:0),o=Math.min(Math.abs(e)<.5?9:r,a),s=i>-.02?.8*Math.exp(-((i/.17)**2)):.35,c=Math.exp(-(((Math.abs(e)<.5?9:i)/.055)**2));return{seam:1-.72*Math.max(Math.exp(-((o/.055)**2)),c*.8),shadow:s}},de=Math.round(E/.082),et=Math.round(D/.098),B=0;for(let e of[0,1])for(let t=0;t<et;t++)for(let n=0;n<de;n++){let r=((n+.5)/de-.5)*E,i=D/2-(t+.5)/et*D,a=.62+.2*k(n*3.3)+.2*k(n*17+t*131),{seam:o,shadow:s}=ue(r,i);R.push({p:w(r,i,e?.01:-.11),c:z.clone().multiplyScalar(a*(e?o:.5)),kind:e&&1+.45*s,nth:B++,size:.128})}let tt=-.3;for(let e=D/2-.04;e>tt;e-=.086){let t=(D/2-e)/(D/2-tt),n=E/2*(1-t)+.16*Math.sqrt(Math.max(0,1-t))*t,r=Math.floor(n*2/.078);for(let t=0;t<r;t++){let i=((t+.5)/r-.5)*n*2,a=Math.min(1,(n-Math.abs(i))/.16);R.push({p:w(i+(k(B)-.5)*.03,e+(k(B+.5)-.5)*.035,.06),c:z.clone().multiplyScalar((.72+.32*k(B*1.7))*(.5+.5*a)),kind:2,nth:B++,size:.122})}}let nt=w(.62,.05,.17),V=(e,t)=>{let n=e*e+t*t-1;return n*n*n-e*e*t*t*t},H=.42,rt=-.28,it=(e,t)=>.27*Math.sqrt(f(-V(e,t)*1.15));for(let e=1.25;e>-1.05;e-=.105)for(let t=-1.2;t<1.2;t+=.088){if(V(t,e)>-.002)continue;let n=it(t,e),r=w(-(it(t+.03,e)-n)/.03,-(it(t,e+.03)-n)/.03,1).normalize(),i=Math.max(0,r.dot(w(-.42,.52,.74).normalize())),a=f(n/.16),o=nt.clone().multiplyScalar(.2+1.25*i*a).addScaledVector(w(1,.72,.74),.75*i**14*a);R.push({p:w(t*H,e*H+rt,.09+n),c:o,kind:t<0?3:4,nth:B++,size:.066})}let at=(e,t)=>R.push({p:w(e,t,-.035),c:z.clone().multiplyScalar(.92),kind:5,nth:B++,size:.105}),ot=D/2-.12;for(let e=0;e<64;e++)at(((e+.5)/64-.5)*4.81,1.6999999999999997);for(let e=0;e<70;e++)for(let t of[-1,1])at(t*4.84/2,ot-e*.095);let st=e=>{let r=new t;return{g:r,add:(t,i)=>{let a=new n(new Float32Array(e*i),i);return r.setAttribute(t,a),a}}},U=st(R.length);{let e=U.add(`position`,3),t=U.add(`tint`,3),n=U.add(`kind`,1),r=U.add(`meta`,3);R.forEach((i,a)=>{e.setXYZ(a,i.p.x,i.p.y,i.p.z),t.setXYZ(a,i.c.x,i.c.y,i.c.z),n.setX(a,i.kind),r.setXYZ(a,A(i.nth,`qwertyuiopasdfghjklzxcvbnm`),i.size,k(a*1.91))})}let ct=(e,t={})=>new C({vertexShader:e,fragmentShader:ce,transparent:!0,uniforms:{...L,map:{value:ne.map},...t}}),lt=new s(U.g,ct(P+`
attribute vec3 tint,meta;
uniform float unit,grainSize,near;uniform vec3 hue;
varying vec3 ink;varying float glyph,soft;
void main(){
  float turned;
  vec3 p=fold(position,turned);
  bool gone=false;
  if(kind>4.5&&p.y<${(D/2-.02).toFixed(3)})gone=true;
  if(kind<.5&&clock<2.3)gone=true;
  vec3 c=tint;
  if(kind>.9&&kind<1.5)c*=1.-(kind-1.)/.45*(1.-ease(1.9,2.5,clock));
  c*=mix(1.,.5,turned);c=mix(c,c*vec3(.9,.95,1.08),turned);
  if(kind>2.5&&kind<4.5){
    float s=ease(1.1,1.75,clock);
    c=mix(c,mix(c*1.7+vec3(.24,.03,.09),vec3(1.,.55,.68),.35*c.r),s);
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
}`,{hue:{value:b}}));lt.renderOrder=2,lt.frustumCulled=!1;let W=new t;{let e=[],t=[],n=[],r=(r,i,...a)=>a.forEach(a=>(e.push(...a),t.push(r),n.push(...i))),i=(e,t,n)=>{let[i,a]=[E/2,D/2];r(e,t,[-i,-a,n],[i,-a,n],[i,a,n],[-i,-a,n],[i,a,n],[-i,a,n])},a=[.052,.047,.042];i(0,[.03,.028,.03],-.12),i(1,a,0),r(2,a,[-2.75,D/2,.05],[0,-.32,.05],[E/2,D/2,.05]);for(let e of[-1,1]){let t=[];for(let n=0;n<=40;n++){let r=g/2-n/40*e*g,i=1.5;for(;i>0&&V(Math.cos(r)*i,Math.sin(r)*i)>0;i-=.01);t.push([Math.cos(r)*i*H,Math.sin(r)*i*H+rt,.075])}for(let n=0;n<40;n++)r(e<0?3:4,[.17,.012,.04],[0,-.18000000000000002,.075],t[n],t[n+1])}W.setAttribute(`position`,new _(e,3)),W.setAttribute(`kind`,new _(t,1)),W.setAttribute(`tint`,new _(n,3))}let ut=new o(W,new C({side:2,uniforms:L,vertexShader:P+`attribute vec3 tint;varying vec3 c;varying float k;varying vec2 at;
void main(){float turned;vec3 p=settle(fold(position,turned));c=tint*mix(1.,.6,turned);k=kind;at=p.xy;
if(kind<.5&&clock<2.3)p.z=-40.;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:N+`uniform float clock,part;varying vec3 c;varying float k;varying vec2 at;
void main(){float t=clock-part;
if(t>.2&&hash(floor(at*14.))<(t-.2)*1.5-.12*abs(at.x))discard;
if(k>2.5&&hash(floor(at*30.))<(clock-1.75)*1.6)discard;
gl_FragColor=vec4(c,1.);}`}));ut.frustumCulled=!1;let G=new a(j),dt=()=>{G.flipY=!1,G.colorSpace=``,G.anisotropy=8};dt();let K={cut:{value:new e(0,0,0,0)},cursor:{value:1},high:{value:M.seen+1}},en=b.clone().multiplyScalar(.55),q=new o(new T(1,1),new C({side:2,uniforms:{...L,...K,map:{value:G},accent:{value:en.multiplyScalar(.62/Math.max(.62,en.length()))}},vertexShader:P.replace(`attribute float kind;`,`const float kind=5.;`)+`uniform float high;varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  st=vec2(uv.x,1.-uv.y);
  float turned;
  vec3 p=fold(vec3(position.x*${O.toFixed(3)},${ot.toFixed(3)}-st.y*high,-.045),turned);
  clip_=p.y;
  p=settle(p);at=p.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,fragmentShader:N+`uniform sampler2D map;uniform vec4 cut;uniform float cursor,clock,part,high,seen;uniform vec3 accent;
varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  if(clip_<-${(D/2-.06).toFixed(3)})discard;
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
}`}));q.frustumCulled=!1;let{head:tn,green:nn}=se(y),J=[];for(let e=te;;e*=1.12){J=[];let t=oe(tn,0,e,J,0);if(oe(nn,1,Math.max(te,e*.95),J,t),J.length<42e3||e>.13){I.scale.value=I.scale.value,x.userData.gap=e;break}}let rn=x.userData.gap,an=9e3,Y=st(J.length+an),on=Y.add(`meta`,4);{let e=Y.add(`position`,3),t=Y.add(`bud`,3),n=Y.add(`tint`,3),r=Y.add(`facing`,3),i=Y.add(`from`,4);for(let a=0;a<J.length+an;a++){let o=a>=J.length,s=J[o?Math.floor(k(a*1.3)*J.length):a];e.setXYZ(a,s.at.x,s.at.y,s.at.z),t.setXYZ(a,s.bud.x,s.bud.y,s.bud.z),n.setXYZ(a,s.tint.x,s.tint.y,s.tint.z),r.setXYZ(a,s.normal.x,s.normal.y,s.normal.z),i.setXYZW(a,k(a*1.1),k(a*2.3+.7),k(a*3.7+.2),k(a*5.3+.9)),on.setXYZW(a,A(s.nth),s.order,k(a*7.7),o?2:s.kind)}}let sn=new s(Y.g,ct(`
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
  vec3 p,c;float size=${(rn*1.52).toFixed(4)};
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
    vec3 start=page?vec3((from.x-.5)*${O.toFixed(2)},${(D/2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${E.toFixed(2)},(from.y-.5)*${D.toFixed(2)},.05);
    start.y-=.5*seen;start*=scale;
    float mid=${(D/2).toFixed(3)}*scale-.5*seen*scale;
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
}`,{hue:{value:b}}));sn.renderOrder=2,sn.frustumCulled=!1;let X=new t;{let e=[],t=[],n=[],r=[],i=[],a=(a,o)=>{for(let s of a){let[a,c]=s.grid,l=e.length/3;for(let i=0;i<=c;i++)for(let l=0;l<=a;l++){let u=s.at(l/a,i/c,1),d=s.at(l/a,i/c,0),f=s.tone(l/a,i/c);e.push(u.x,u.y,u.z),t.push(d.x,d.y,d.z),n.push(f.x,f.y,f.z),r.push(s.order,o)}for(let e=0;e<c;e++)for(let t=0;t<a;t++){let n=l+e*(a+1)+t,r=n+a+1;i.push(n,n+1,r,n+1,r+1,r)}}};a(tn,0),a(nn,1),X.setAttribute(`position`,new _(e,3)),X.setAttribute(`bud`,new _(t,3)),X.setAttribute(`tint`,new _(n,3)),X.setAttribute(`info`,new _(r,2)),X.setIndex(i)}let cn=new o(X,new C({side:2,uniforms:L,vertexShader:`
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
}`,fragmentShader:N+`varying vec3 c;varying float show;varying vec2 at;void main(){if(hash(floor(at*22.))>=show)discard;gl_FragColor=vec4(c,1.);}`}));cn.frustumCulled=!1;let ln=st(120);{let e=ln.add(`position`,3),t=ln.add(`fate`,3);for(let n=0;n<120;n++)e.setXYZ(n,(k(n)-.5)*10.5,(k(n+50)-.5)*9.4,-2.6+2.2*k(n+99)),t.setXYZ(n,k(n+150),+(n<46),k(n+210))}let Z=new s(ln.g,ct(`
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
}`,{hue:{value:b}}));Z.material.depthWrite=!1,Z.renderOrder=1,Z.frustumCulled=!1,x.add(ut,q,lt,cn,Z,sn),q.userData.animate=()=>{let e=f((I.clock.value-re)/ie(M.count)),t=Math.floor(e*M.count+1e-6),n=0;for(;n<M.ends.length-1&&t>=M.ends[n].x.length-1;)t-=M.ends[n++].x.length-1;let{x:r,y:i}=M.ends[n];K.cut.value.set(i,M.step*.5/(M.seen+1),r[Math.min(t,r.length-1)],M.size*.1/O);let a=e<=0||e>=1;return K.cursor.value=+(I.clock.value>2.3499999999999996&&(!a||Math.sin(F.time.value*7)>-.2)),()=>{}};let Q=0,$=!1,un=new c;x.userData.animate=()=>{let e=Q*Q*(3-2*Q),t=I.scale.value,n=(h.renderer.domElement.clientHeight||800)*h.zoom/h.height,r=Math.max(.6,Math.min(.92*h.width/h.zoom/(O*t),560/(O*t*n),7.7/(M.seen*t+.2)));return I.near.value=e,x.scale.setScalar(1+(r-1)*e),x.parent?.getWorldQuaternion(un).invert(),x.quaternion.identity().slerp(un,e),x.position.set(0,-1.775*t*r*e,0).applyQuaternion(x.quaternion),()=>{}};let dn=b.clone().multiplyScalar(.34);h.dress(2,``,new i(dn.x,dn.y,dn.z).getHex(u));let er=()=>I.part.value+7.6;return{group:x,tick(e){$||(I.clock.value+=e),Q=f(Q+($?1:-1)*e*2.4)},replay(){I.clock.value=Q=0,$=!1},settle(){$||(I.clock.value=Math.max(I.clock.value,er()))},finished:()=>I.clock.value>=er(),time:()=>I.clock.value,read(e,t){e?I.clock.value=I.part.value-.6:$&&(I.clock.value=t?er():I.part.value-.35),$=e,t&&(Q=Number(e))},reading:()=>$,sway:()=>I.clock.value<I.part.value?.2:f((I.clock.value-I.part.value)/5)*.8+.2,bloom(){I.clock.value=I.part.value-.25},write(e){let t=I.clock.value-I.part.value;M=ae(j,e),S=d(e,`withallmylove`),G.dispose(),G=new a(j),dt(),q.material.uniforms.map.value=G,K.high.value=M.seen+1,le(),t>-1.3&&(I.clock.value=I.part.value+t);for(let e=0;e<J.length;e++)on.setX(e,A(J[e].nth));on.needsUpdate=!0}}}export{F as loveLetter};