import{$ as e,B as t,C as n,D as r,E as i,F as a,I as o,Jn as s,M as c,Mt as l,Nt as u,P as d,Qt as f,S as p,T as m,Tt as h,Yt as g,a as _,b as v,c as y,ct as b,d as x,g as S,i as C,kn as w,l as T,n as E,o as ee,qt as te,r as ne,rt as re,st as ie,t as ae,tt as D,u as oe,w as O,x as se}from"./index-ugCXyjbz.js";import{a as ce,i as k,n as le,posy as ue,r as de,solid as et,t as tt}from"./wrapped-BkymtQpM.js";var A=5.5,j=3.55,M=4.75,nt=.065,rt=2.39996,N=e=>{let t=Math.sin(e*78.233+5.17)*43758.5453;return t-Math.floor(t)},it=3.05,at=6.4,ot=e=>O(e/9/19)*9||.4,P=340;function st(e,t){let n=e.getContext(`2d`),r=t.trim(),i=.235,a=[],o=0,s=e=>`500 `+e*P+`px `+x,c=r.split(`
`).length;for(;;i-=.006){n.font=s(i),a=r?E(r,e=>n.measureText(e.trimEnd()).width<=4.13*P):[``],o=i*(a.length<=5?2.1:a.length<=9?1.8:1.55);let e=i>.185?4.55:at;if(i<.08||a.length*o+.86<=e&&(a.length<=c||i<.172||a.length>12))break}let l=Math.min(at,Math.max(1.7,a.length*o+.86));e.width=Math.round(M*P),e.height=Math.round((l+1)*P),n.fillStyle=`#000`,n.fillRect(0,0,e.width,e.height),n.globalCompositeOperation=`lighter`,n.strokeStyle=`#00f`,n.lineWidth=3;for(let t of[.1,.15])n.strokeRect(t*P,t*P,e.width-2*t*P,e.height);n.font=s(i),n.textBaseline=`middle`;let u=(l-a.length*o)/2+.06,d=0,f=a.length-1;for(;f>0&&!a[f].trim();)f--;let p=a.map((t,r)=>{let i=u+(r+.5)*o,a=[...t],s=(e.width-n.measureText(t).width)/2;n.fillStyle=r===f&&f>0?`#0f0`:`#f00`,n.fillText(t,s,i*P),d+=a.length;let c=[s/e.width],p=``;for(let t of a)c.push((s+n.measureText(p+=t).width)/e.width);return{x:c,y:i/(l+1)}});return n.globalCompositeOperation=`source-over`,{lines:a,size:i,step:o,seen:l,ends:p,count:d}}function ct(e,t,n,r,i){let a=i;for(let i of e){let e=0,o=i.at(.5,0,1);for(let t=1;t<=8;t++){let n=i.at(.5,t/8,1);e+=n.distanceTo(o),o=n}let s=Math.max(1,Math.round(e/(n*1.16)));for(let e=0;e<s;e++){let o=(e+.5)/s,c=[0],l=i.at(0,o,1);for(let e=1;e<=10;e++){let t=i.at(e/10,o,1);c.push(c[e-1]+t.distanceTo(l)),l=t}let u=c[10],d=Math.max(1,Math.floor(u/n));for(let e=0;e<d;e++){let n=(e+.5)/d*u,s=1;for(;s<10&&c[s]<n;)s++;let l=(s-1+(n-c[s-1])/Math.max(1e-6,c[s]-c[s-1]))/10,f=i.at(l,o,1),p=i.at(Math.min(1,l+.04),o,1).sub(i.at(Math.max(0,l-.04),o,1)),m=i.at(l,Math.min(1,o+.04),1).sub(i.at(l,Math.max(0,o-.04),1));r.push({at:f,bud:i.at(l,o,0),tint:i.tone(l,o),normal:p.cross(m).normalize(),order:i.order,kind:t,nth:a++})}}}return a}var F=(e,t)=>r(e.position[t]*.22,.12+e.position[t+1]*.62,e.position[t+2]*.22);function I(e,t){let[n,r,i]=[e.skin.tint[t],e.skin.tint[t+1],e.skin.tint[t+2]];return e.grows&&e.skin.position[t+1]<.55&&r>n*1.04&&r>i*1.04}function lt(e,t,n,i){let{position:a,normal:o,tint:s,index:c}=e.skin,l=e.at.getMaxScaleOnAxis(),u=e=>r(a[e],a[e+1],a[e+2]),d=new Float64Array(c.length/3),f=0;for(let e=0;e<d.length;e++){let[t,n,r]=[0,1,2].map(t=>u(c[e*3+t]*3));d[e]=f+=n.sub(t).cross(r.sub(t)).length()/2*l*l}let p=t*.86,m=new Map,h=Math.min(26e4,Math.round(f/(t*t)*4)),g=[];for(let t=0;t<h;t++){let n=(t+N(t*.71))/h*f,i=0,l=d.length-1;for(;i<l;){let e=i+l>>1;d[e]<n?i=e+1:l=e}let u=N(t*1.13+.3),_=N(t*2.17+.9);u+_>1&&([u,_]=[1-u,1-_]);let v=[0,1,2].map(e=>c[i*3+e]*3),y=e=>r(...[0,1,2].map(t=>e[v[0]+t]*(1-u-_)+e[v[1]+t]*u+e[v[2]+t]*_)),b=y(a),x=b.clone().applyMatrix4(e.at),S=[x.x,x.y,x.z].map(e=>Math.floor(e/p)),C=!0;for(let e=-1;e<=1&&C;e++)for(let t=-1;t<=1&&C;t++)for(let n=-1;n<=1&&C;n++)C=!m.get(S[0]+e+`,`+(S[1]+t)+`,`+(S[2]+n))?.some(e=>e.distanceTo(x)<p);if(!C)continue;let w=S.join();m.set(w,[...m.get(w)??[],x]);let T=I(e,v[0]),E=T?x.clone():r(b.x*.22,.12+b.y*.62,b.z*.22).applyMatrix4(e.at);g.push({at:x,bud:E,tint:y(s).multiplyScalar(e.shade),normal:y(o).transformDirection(e.at),order:T?b.y:b.y*.6,kind:+T,nth:0})}g.sort((e,n)=>Math.round((n.at.y-e.at.y)/t)||e.at.x-n.at.x);for(let e of g)n.push({...e,nth:i++});return i}function ut(e){let t=e.reduce((e,t)=>e+t.skin.position.length/3,0),n=e=>new Float32Array(t*e),[i,o,s,c,l,u,f]=[n(3),n(3),n(3),n(3),n(3),n(2),n(2)],p=new Uint32Array(e.reduce((e,t)=>e+t.skin.index.length,0)),m=0,h=0;for(let t of e){for(let e of t.skin.index)p[h++]=e+m;for(let e=0;e<t.skin.position.length;e+=3,m++){let n=I(t,e),a=t.skin.position[e+1],d=r().fromArray(t.skin.position,e).applyMatrix4(t.at);d.toArray(i,m*3),(n?d:F(t.skin,e).applyMatrix4(t.at)).toArray(s,m*3);let f=r().fromArray(t.skin.normal,e).transformDirection(t.at);f.toArray(o,m*3),f.toArray(c,m*3);for(let n=0;n<3;n++)l[m*3+n]=t.skin.tint[e+n]*t.shade;u.set([n?a:a*.6,+n],m*2)}}let g=new a;for(let[e,t,n]of[[`position`,i,3],[`normal`,o,3],[`bud`,s,3],[`budN`,c,3],[`tint`,l,3],[`info`,u,2],[`st`,f,2]])g.setAttribute(e,new d(t,n));return g.setIndex(new d(p,1)),g}var L=(e,t,n)=>e.map(e=>({...e,at:(r,i,a)=>e.at(r,i,a).applyMatrix4(a?n:t)}));function dt(t){let a=t.skin(6e4),o=0,s=0;for(let e=0;e<a.position.length;e+=3)o=Math.max(o,Math.abs(a.position[e])*2),s=Math.max(s,a.position[e+1]);let c=-3.78,u=s/o>1.12,d=u?Math.min(7.5/s,5.4/o):4.1,m=u?(-.05999999999999961-d*s)/2:3.72-d*s,h=[{skin:a,at:new l().compose(r(0,m,0),new f().setFromEuler(new e(0,.12,0)),r(d,d,d)),shade:1,grows:u}];if(u)return{head:[],green:[],bodies:h};let g=e=>r(.13*Math.sin(e*p),c+(m+.5-c)*e,.06*Math.sin(e*p)),_=n(t.stem);return{head:[],green:[{grid:[8,40],order:0,tone:(e,t)=>_.clone().multiplyScalar(.8+.25*t),at:(e,t)=>{let n=.1*(1.1-.25*t);return g(t).add(r(Math.cos(e*i)*n,0,Math.sin(e*i)*n))}},...v(`oval`,g,t.stem)],bodies:h}}function en(t){if(t.skin)return dt(t);let a=t.id===`lavender`?[0,-1,1,-2,2]:t.id===`cherry-blossom`?[0,-1,1]:[0],o=[],s=[],u=-3.78;for(let d of a){let m=t.head(),h=t.size*(a.length>1?t.id===`lavender`?.92-.09*Math.abs(d):.84-.12*Math.abs(d):1),g=new e(t.tilt*.86+.04,0,-d*(t.id===`lavender`?.2:.62)),_=new f().setFromEuler(g);(t.id===`sunflower`||t.id===`daisy`||t.id===`lily`||t.id===`princess`)&&_.multiply(new f().setFromAxisAngle(r(0,1,0),.2));let y=new f().setFromEuler(new e(t.tilt*.3,0,-d*.12)),b=new c,x=new l().compose(r(),_,r(h,h,h));for(let e of m)for(let t of[0,.5,1])for(let n of[0,.5,.8,1])b.expandByPoint(e.at(t,n,1).applyMatrix4(x));let S=r(d*(t.id===`lavender`?.62:1.02+.14*d),3.72-b.max.y-Math.abs(d)*(t.id===`lavender`?.42:1.3+.45*d),d?-.12*Math.abs(d):0),C=r(h,h,h);o.push(...L(m,new l().compose(S,y,C.clone().multiplyScalar(.94)),x.clone().setPosition(S)));let w=d&&t.id===`cherry-blossom`?.34-.08*d:0,T=e=>{if(w){let t=O((e-w)/(1-w));return r(.13*Math.sin(e*p)*(1-t)+S.x*t**1.15,u+(S.y-u)*e,S.z*t)}let t=e**1.25;return r(d*.1+(S.x-d*.1)*t+.13*Math.sin(e*p)*(d||1),u+(S.y-u)*e,S.z*e+.06*Math.sin(e*p))},E=n(t.stem),ee=t.heads>40||a.length>1?.055:.1;if(s.push({grid:[8,40],order:0,tone:(e,t)=>E.clone().multiplyScalar(.8+.25*t),at:(e,t)=>{let n=T(w+(1-w)*t),a=ee*(1.1-.25*t);return r(n.x+Math.cos(e*i)*a,n.y,n.z+Math.sin(e*i)*a)}}),t.id===`rose`)for(let e=0;e<7;e++){let t=.12+e*.12,n=e*rt,i=T(t).add(r(Math.cos(n)*ee,0,Math.sin(n)*ee));s.push({grid:[3,3],order:t,tone:()=>E.clone().multiplyScalar(.8),at:(e,t)=>i.clone().add(r(Math.cos(n)*.15*t,.02*t+(e-.5)*.1*(1-t),Math.sin(n)*.15*t))})}d&&t.id!==`lavender`||s.push(...v(d?`none`:t.leaf,T,t.stem))}return{head:o,green:s}}function tn(e,t,n,i){let{heads:a,green:o}=ue(e,t,n,i),s=[],c=a.filter(e=>e.bloom.skin).length;return{head:a.flatMap(e=>{let t=new f().setFromUnitVectors(r(0,1,0),e.axis).multiply(new f().setFromAxisAngle(r(0,1,0),e.spin)),n=n=>new l().compose(e.base,t,r(n,n,n));return e.bloom.skin&&s.push({skin:e.bloom.skin(Math.max(5e3,Math.round(13e4/c/1e3)*1e3)),at:n(e.size),shade:e.shade,grows:!1}),L(e.bloom.head(),n(e.size*.7),n(e.size)).map(t=>({...t,tone:(n,r)=>t.tone(n,r).multiplyScalar(e.shade)}))}),bodies:s,green:o.map(e=>({...e,order:Math.min(1,e.order/4)}))}}var R=`
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float mist(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
`,nn=R+`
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
    float rel=${(j/2).toFixed(3)}-p.y;
    float a=3.14159*o;
    p.y=${(j/2).toFixed(3)}-rel*cos(a);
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
}`,rn=`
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
}`;function an(e,i,c,l,v=!1,x,E,ue){let rt=v||e===`mixed`,at=S(e,ue)??S(`rose`),P=n(ae(e===`mixed`?se:at.id,E,ue)),F=ne(l)??C[0],I=new re,L=oe(i,`withallmylove`),dt=T(`abcdefghijklmnopqrstuvwxyz0123456789!?&.,'"-+*#@()/:;=`),an=(e,t=L)=>Math.max(0,dt.letters.indexOf(t[e%t.length])),on=document.createElement(`canvas`),z=st(on,i),B=c.uniforms,V={clock:{value:0},part:{value:0},seen:{value:z.seen},scale:{value:1},near:{value:0}},H={...V,time:B.time,unit:B.unit,grainSize:B.grainSize,density:B.density,breeze:B.breeze,pointer:B.pointer,touch:B.touch,aspect:B.aspect,force:B.force,ascii:c.composite.ascii},sn=()=>{V.seen.value=z.seen,V.scale.value=Math.min(1,8/(j+z.seen)),V.part.value=it+ot(z.count)+1.2+Math.min(7,Math.max(0,z.count-90)/70)};sn();let U=[],cn=r(.86,.82,.74),ln=(e,t)=>{let n=j*.53/(A/2),r=Math.abs(t-(-1.775+(A/2-Math.abs(e))*n)),i=j/2-(A/2-Math.abs(e))*(2.0749999999999997/(A/2))-t,a=Math.abs(Math.hypot(e,(t+.52)*1.25)-.62)+(t<-.3?9:0),o=Math.min(Math.abs(e)<.5?9:r,a),s=i>-.02?.8*Math.exp(-((i/.17)**2)):.35,c=Math.exp(-(((Math.abs(e)<.5?9:i)/.055)**2));return{seam:1-.72*Math.max(Math.exp(-((o/.055)**2)),c*.8),shadow:s}},un=Math.round(A/.082),dn=Math.round(j/.098),W=0;for(let e of[0,1])for(let t=0;t<dn;t++)for(let n=0;n<un;n++){let i=((n+.5)/un-.5)*A,a=j/2-(t+.5)/dn*j,o=.62+.2*N(n*3.3)+.2*N(n*17+t*131),{seam:s,shadow:c}=ln(i,a);U.push({p:r(i,a,e?.01:-.11),c:cn.clone().multiplyScalar(o*(e?s:.5)),kind:e&&1+.45*c,nth:W++,size:.128})}let er=-.3;for(let e=j/2-.04;e>er;e-=.086){let t=(j/2-e)/(j/2-er),n=A/2*(1-t)+.16*Math.sqrt(Math.max(0,1-t))*t,i=Math.floor(n*2/.078);for(let t=0;t<i;t++){let a=((t+.5)/i-.5)*n*2,o=Math.min(1,(n-Math.abs(a))/.16);U.push({p:r(a+(N(W)-.5)*.03,e+(N(W+.5)-.5)*.035,.06),c:cn.clone().multiplyScalar((.72+.32*N(W*1.7))*(.5+.5*o)),kind:2,nth:W++,size:.122})}}let G=.47,tr=-.28;for(let e=1.3;e>-1.3;e-=.105)for(let t=-1.32;t<1.32;t+=.088){if(F.height(t,e)<=.002)continue;let{z:n,color:i}=_(F,t,e);U.push({p:r(t*G,e*G+tr,.09+n),c:r(i[0],i[1],i[2]),kind:t<0?3:4,nth:W++,size:.066})}let nr=(e,t)=>U.push({p:r(e,t,-.035),c:cn.clone().multiplyScalar(.92),kind:5,nth:W++,size:.105}),rr=j/2-.12;for(let e=0;e<64;e++)nr(((e+.5)/64-.5)*4.81,1.6999999999999997);for(let e=0;e<70;e++)for(let t of[-1,1])nr(t*4.84/2,rr-e*.095);let ir=e=>{let t=new a;return{g:t,add:(n,r)=>{let i=new d(new Float32Array(e*r),r);return t.setAttribute(n,i),i}}},K=ir(U.length);{let e=K.add(`position`,3),t=K.add(`tint`,3),n=K.add(`kind`,1),r=K.add(`meta`,3);U.forEach((i,a)=>{e.setXYZ(a,i.p.x,i.p.y,i.p.z),t.setXYZ(a,i.c.x,i.c.y,i.c.z),n.setX(a,i.kind),r.setXYZ(a,an(i.nth,`qwertyuiopasdfghjklzxcvbnm`),i.size,N(a*1.91))})}let ar=(e,t={})=>new w({vertexShader:e,fragmentShader:rn,transparent:!0,uniforms:{...H,map:{value:dt.map},...t}}),or=new g(K.g,ar(nn+`
attribute vec3 tint,meta;
uniform float unit,grainSize,near;uniform vec3 hue,wax;
varying vec3 ink;varying float glyph,soft;
void main(){
  float turned;
  vec3 p=fold(position,turned);
  bool gone=false;
  if(kind>4.5&&p.y<${(j/2-.02).toFixed(3)})gone=true;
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
}`,{hue:{value:P},wax:{value:r(F.wax[0],F.wax[1],F.wax[2]).multiplyScalar(.5).addScalar(.45).multiply(F.id===`heart`?r(1.32,1.16,1.27):r(1,1,1))}}));or.renderOrder=2,or.frustumCulled=!1;let sr=new a;{let e=[],t=[],n=[],r=(r,i,...a)=>a.forEach(a=>(e.push(...a),t.push(r),n.push(...i))),i=(e,t,n)=>{let[i,a]=[A/2,j/2];r(e,t,[-i,-a,n],[i,-a,n],[i,a,n],[-i,-a,n],[i,a,n],[-i,a,n])},a=[.052,.047,.042];i(0,[.03,.028,.03],-.12),i(1,a,0),r(2,a,[-2.75,j/2,.05],[0,-.32,.05],[A/2,j/2,.05]);let o=.04;for(let e=-1.3;e<1.3;e+=o)for(let t=-1.32;t<1.32;t+=o){if(F.height(t+o/2,e+o/2)<=0)continue;let[n,i,a,s]=[t*G,(t+o)*G,e*G+tr,(e+o)*G+tr],c=.075;r(t+o/2<0?3:4,F.wax.map(e=>e*.27),[n,a,c],[i,a,c],[i,s,c],[n,a,c],[i,s,c],[n,s,c])}sr.setAttribute(`position`,new D(e,3)),sr.setAttribute(`kind`,new D(t,1)),sr.setAttribute(`tint`,new D(n,3))}let cr=new u(sr,new w({side:2,uniforms:H,vertexShader:nn+`attribute vec3 tint;varying vec3 c;varying float k;varying vec2 at;
void main(){float turned;vec3 p=settle(fold(position,turned));c=tint*mix(1.,.6,turned);k=kind;at=p.xy;
if(kind<.5&&clock<2.3)p.z=-40.;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:R+`uniform float clock,part,ascii;varying vec3 c;varying float k;varying vec2 at;
void main(){float t=clock-part;
if(t>.2&&hash(floor(at*14.))<(t-.2)*1.5-.12*abs(at.x))discard;
if(k>2.5&&hash(floor(at*30.))<(clock-1.75)*1.6)discard;
gl_FragColor=vec4(c*mix(1.,k>2.5?2.:3.4,ascii),.76);}`}));cr.frustumCulled=!1;let q=new o(on),lr=()=>{q.flipY=!1,q.colorSpace=``,q.anisotropy=8};lr();let ur={cut:{value:new s(0,0,0,0)},cursor:{value:1},high:{value:z.seen+1}},dr=P.clone().multiplyScalar(.55),ei=new u(new te(1,1),new w({side:2,uniforms:{...H,...ur,map:{value:q},letters:{value:dt.map},look:{value:0},accent:{value:dr.multiplyScalar(.62/Math.max(.62,dr.length()))}},vertexShader:nn.replace(`attribute float kind;`,`const float kind=5.;`)+`uniform float high;varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  st=vec2(uv.x,1.-uv.y);
  float turned;
  vec3 p=fold(vec3(position.x*${M.toFixed(3)},${rr.toFixed(3)}-st.y*high,-.045),turned);
  clip_=p.y;
  p=settle(p);at=p.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,fragmentShader:R+`uniform sampler2D map,letters;uniform vec4 cut;uniform float cursor,clock,part,high,seen,look,time;uniform vec3 accent;
varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  if(clip_<-${(j/2-.06).toFixed(3)})discard;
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
}`}));ei.frustumCulled=!1;let{head:ti,green:ni,bodies:ri=[]}=rt?tn(e,x,E,ue):en(at),J=[];for(let e=nt;;e*=1.12){J=[];let t=ct(ti,0,e,J,0);for(let n of ri)t=lt(n,e,J,t);if(ct(ni,1,Math.max(nt,e*.95),J,t),J.length<42e3||e>.13){V.scale.value=V.scale.value,I.userData.gap=e;break}}let ii=I.userData.gap,ai=9e3,Y=ir(J.length+ai),oi=Y.add(`meta`,4);{let e=Y.add(`position`,3),t=Y.add(`bud`,3),n=Y.add(`tint`,3),r=Y.add(`facing`,3),i=Y.add(`from`,4);for(let a=0;a<J.length+ai;a++){let o=a>=J.length,s=J[o?Math.floor(N(a*1.3)*J.length):a];e.setXYZ(a,s.at.x,s.at.y,s.at.z),t.setXYZ(a,s.bud.x,s.bud.y,s.bud.z),n.setXYZ(a,s.tint.x,s.tint.y,s.tint.z),r.setXYZ(a,s.normal.x,s.normal.y,s.normal.z),i.setXYZW(a,N(a*1.1),N(a*2.3+.7),N(a*3.7+.2),N(a*5.3+.9)),oi.setXYZW(a,an(s.nth),s.order,N(a*7.7),o?2:s.kind)}}let si=`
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
}`,ci=new g(Y.g,ar(`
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
  vec3 p,c;float size=${(ii*1.52).toFixed(4)};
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
    vec3 start=page?vec3((from.x-.5)*${M.toFixed(2)},${(j/2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${A.toFixed(2)},(from.y-.5)*${j.toFixed(2)},.05);
    start.y-=.5*seen;start*=scale;
    float mid=${(j/2).toFixed(3)}*scale-.5*seen*scale;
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
}`,{hue:{value:P}}));ci.renderOrder=2,ci.frustumCulled=!1;let X=new a;{let e=[],t=[],n=[],r=[],i=[],a=(a,o)=>{for(let s of a){let[a,c]=s.grid,l=e.length/3;for(let i=0;i<=c;i++)for(let l=0;l<=a;l++){let u=s.at(l/a,i/c,1),d=s.at(l/a,i/c,0),f=s.tone(l/a,i/c);e.push(u.x,u.y,u.z),t.push(d.x,d.y,d.z),n.push(f.x,f.y,f.z),r.push(s.order,o)}for(let e=0;e<c;e++)for(let t=0;t<a;t++){let n=l+e*(a+1)+t,r=n+a+1;i.push(n,n+1,r,n+1,r+1,r)}}};a(ti,0),a(ni,1),X.setAttribute(`position`,new D(e,3)),X.setAttribute(`bud`,new D(t,3)),X.setAttribute(`tint`,new D(n,3)),X.setAttribute(`info`,new D(r,2)),X.setIndex(i)}let li=new u(X,new w({side:2,uniforms:H,vertexShader:si+`attribute vec3 bud,tint;attribute vec2 info;varying vec3 c;varying float show;varying vec2 at;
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
}`,fragmentShader:R+`varying vec3 c;varying float show;varying vec2 at;void main(){if(hash(floor(at*22.))>=show)discard;gl_FragColor=vec4(c*3.1,.76);}`}));li.frustumCulled=!1;let ui=ir(120);{let e=ui.add(`position`,3),t=ui.add(`fate`,3);for(let n=0;n<120;n++)e.setXYZ(n,(N(n)-.5)*10.5,(N(n+50)-.5)*9.4,-2.6+2.2*N(n+99)),t.setXYZ(n,N(n+150),+(n<46),N(n+210))}let di=new g(ui.g,ar(`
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
}`,{hue:{value:P}}));di.material.depthWrite=!1,di.renderOrder=1,di.frustumCulled=!1,I.add(cr,ei,or,li,di,ci);let ea=()=>{let e=[],t=[],n=[],i=[],o=[],s=[],c=(r,a,c,l,u)=>{let d=e.length/3;for(let s=0;s<=a;s++)for(let u=0;u<=r;u++){let{p:d,c:f,edge:p=1}=l(u/r,s/a);e.push(d.x,d.y,d.z),t.push(f.x,f.y,f.z),n.push(c(u,s)),i.push(s/a,u/r),o.push(p)}for(let e=0;e<a;e++)for(let t=0;t<r;t++){if(u&&!u(t,e))continue;let n=d+e*(r+1)+t,i=n+r+1;s.push(n,n+1,i,n+1,i+1,i)}},l=r(.9,.855,.77),u=P.clone().multiplyScalar(.42).addScalar(.05);c(8,8,()=>0,(e,t)=>({p:r((e-.5)*A,(t-.5)*j,-.11),c:u}));let d=j*.53/(A/2);c(260,170,()=>1,(e,t)=>{let n=(e-.5)*A,i=(t-.5)*j,a=-1.775+(A/2-Math.abs(n))*d,o=-.52+Math.sqrt(Math.max(0,.62**2-n*n))/1.25,s=Math.abs(n)<.5?Math.max(o,Math.min(a,o)):a,c=m(-.012,.012,s-i),u=.05*Math.cos(n/A*p)*Math.cos(i/j*p),f=Math.min(A/2-Math.abs(n),j/2-Math.abs(i));return{p:r(n,i,-.03+u+.022*c-.03*Math.exp(-f*22)),c:l.clone().multiplyScalar(c>.5?1:.95),edge:1+Math.exp(-(((s-i)/.05)**2))+Math.exp(-((f/.04)**2))}}),c(150,110,()=>2,(e,t)=>{let n=t*.999,i=A/2*(1-n)+.16*Math.sqrt(Math.max(0,1-n))*n,a=e*2-1,o=j/2-n*(j/2-er),s=(1-Math.abs(a))*i;return{p:r(a*i,o,.075+.05*Math.sin(n*p)*(1-a*a)-.02*Math.exp(-s*26)),c:l.clone().multiplyScalar(1.03),edge:1.18+Math.exp(-((s/.05)**2))}});let f=k()?110:176,h=1.4,g=ee(F,f,h);for(let e of[0,1]){let t=(t,n)=>[(e?t:t-1)*h,(n*2-1)*h],n=(e,n)=>{let[r,i]=t(e/(f/2),n/f);return F.height(r,i)>0};c(f/2,f,()=>3+e,(e,n)=>{let[i,a]=t(e,n),o=F.height(i,a),s=F.tone?.(i,a)??F.wax,c=g((i/h+1)/2,n);return{p:r(i*G,a*G+tr,.09+c),c:r(s[0],s[1],s[2]).multiplyScalar(1.12).addScalar(.03),edge:o}},(e,t)=>n(e,t)||n(e+1,t)||n(e,t+1)||n(e+1,t+1))}let _=new a;return _.setAttribute(`position`,new D(e,3)),_.setAttribute(`tint`,new D(t,3)),_.setAttribute(`kind`,new D(n,1)),_.setAttribute(`st`,new D(i,2)),_.setAttribute(`rim`,new D(o,1)),_.setIndex(s),_.computeVertexNormals(),_},ta={value:0},na={...H,loose:ta,...c.sun,pixels:B.pixels,hue:{value:P}},ra=nn+de+`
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
}`,ia=R+y+le+`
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
}`,aa=si+de+`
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
    vec3 start=page?vec3((from.x-.5)*${M.toFixed(2)},${(j/2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${A.toFixed(2)},(from.y-.5)*${j.toFixed(2)},.05);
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
}`,oa=y+le+`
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
}`,sa=()=>{let e=new b,t=[],n=[];for(let e=0;e<=5;e++)for(let r=0;r<=5;r++){let i=e/5,a=r/5*2-1,o=.62*Math.sin(p*i**.72)**.75;if(t.push(a*o,i-.5,.36*(i-.5)**2+.24*a*a*o),r<5&&e<5){let t=e*6+r;n.push(t,t+1,t+5+1,t+1,t+5+2,t+5+1)}}e.setAttribute(`position`,new D(t,3)),e.setIndex(n),e.computeVertexNormals();let r=k()?900:1700,i=new Float32Array(r*4),a=new Float32Array(r*3),o=J.filter(e=>e.kind===0);for(let e=0;e<r;e++){for(let t=0;t<4;t++)i[e*4+t]=N(e*1.7+t*31.3);let t=o[Math.floor(N(e*1.3)*o.length)];a.set([t.bud.x,t.bud.y,t.bud.z],e*3)}return e.setAttribute(`from`,new ie(i,4)),e.setAttribute(`goal`,new ie(a,3)),e.instanceCount=r,new u(e,new w({side:2,uniforms:na,vertexShader:`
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
  vec3 start=page?vec3((from.x-.5)*${M.toFixed(2)},${(j/2).toFixed(3)}+from.y*seen,0.):vec3((from.x-.5)*${A.toFixed(2)},(from.y-.5)*${j.toFixed(2)},.05);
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
}`,fragmentShader:y+`varying vec3 tone,facingN,eyeAt;void main(){gl_FragColor=vec4(daylit(tone,facingN,eyeAt,vec2(0.),.7),1.);}`}))},ca,la=()=>{if(ca)return ca;let e=tt([...ti,...ni],11e5),t=[ti,ni].flatMap((t,n)=>{if(!t.length)return[];let r=et(t,1,e),i=et(t,0,e);r.setAttribute(`bud`,i.getAttribute(`position`)),r.setAttribute(`budN`,i.getAttribute(`normal`));let a=r.getAttribute(`turn`),o=new Float32Array(a.count*2);for(let e=0;e<a.count;e++)o.set([a.getX(e),n],e*2);r.setAttribute(`info`,new d(o,2)),r.deleteAttribute(`piece`),r.deleteAttribute(`turn`);let s=(n?rt?11e4:42e3:rt?3e5:19e4)*(k()?.55:1);return[{g:r,silk:n?.2:1,count:Math.round(s)}]});return ri.length&&t.push({g:ut(ri),silk:0,count:Math.round((ti.length?Math.min(24e4,ri.length*4e4):3e5)*(k()?.55:1))}),ca={stationery:ea(),parts:t}},Z={},ua=e=>{let{stationery:t,parts:n}=la(),r=(t,n,r,i,a={})=>{let o={...na,...a};if(!e)return new u(t,new w({side:2,vertexShader:r,fragmentShader:i,uniforms:o}));let s=ce(t,n,.13);if(s.getAttribute(`info`)){let e=new Float32Array(n*4);for(let t=0;t<e.length;t++)e[t]=N(t*1.31+.7);s.setAttribute(`from`,new d(e,4))}return new g(s,new w({defines:{GRAIN:1},transparent:!0,depthWrite:!1,vertexShader:r,fragmentShader:i,uniforms:o}))},i=[r(t,k()?19e4:42e4,ra,ia),...n.map(e=>r(e.g,e.count,aa,oa,{silk:{value:e.silk}}))];for(let e of i)e.frustumCulled=!1;return I.add(...i),i};function da(){let e=c.look;ta.value=+(e===`particles`),e===`particles`&&(Z.grain??=ua(!0)),e!==`ascii`&&(Z.solid??=ua(!1)),e===`solid`&&!Z.scraps&&(Z.scraps=sa(),Z.scraps.frustumCulled=!1,I.add(Z.scraps)),Z.scraps&&(Z.scraps.visible=e===`solid`);for(let t of Z.grain??[])t.visible=e===`particles`;for(let t of Z.solid??[])t.visible=e!==`ascii`;for(let t of[cr,or,li,ci])t.visible=e===`ascii`;di.visible=!c.composite.placed.value,ei.material.uniforms.look.value=[`particles`,`ascii`,`solid`].indexOf(e)}ei.userData.animate=()=>{let e=O((V.clock.value-it)/ot(z.count)),t=Math.floor(e*z.count+1e-6),n=0;for(;n<z.ends.length-1&&t>=z.ends[n].x.length-1;)t-=z.ends[n++].x.length-1;let{x:r,y:i}=z.ends[n];ur.cut.value.set(i,z.step*.5/(z.seen+1),r[Math.min(t,r.length-1)],z.size*.1/M);let a=e<=0||e>=1;return ur.cursor.value=+(V.clock.value>2.3499999999999996&&(!a||Math.sin(B.time.value*7)>-.2)),()=>{}};let Q=0,$=!1,eo=new f;I.userData.animate=()=>{let e=Q*Q*(3-2*Q),t=V.scale.value,{clientHeight:n,clientWidth:r}=c.renderer.domElement,i=r<=760?560:Math.min(560,r*.35),a=(n||800)*c.zoom/c.height,o=Math.max(.6,Math.min(.92*c.width/c.zoom/(M*t),i/(M*t*a),7.7/(z.seen*t+.2)));return V.near.value=e,I.scale.setScalar(1+(o-1)*e),I.parent?.getWorldQuaternion(eo).invert(),I.quaternion.identity().slerp(eo,e),I.position.set(0,-1.775*t*o*e,0).applyQuaternion(I.quaternion),da(),()=>{}};let to=P.clone().multiplyScalar(.34),no=()=>c.dress(2,L.slice(0,48),new t(to.x,to.y,to.z).getHex(h));no();let ro=()=>V.part.value+7.6;return{group:I,tick(e){$||(V.clock.value+=e),Q=O(Q+($?1:-1)*e*2.4)},replay(){V.clock.value=Q=0,$=!1},settle(){$||(V.clock.value=Math.max(V.clock.value,ro()))},finished:()=>V.clock.value>=ro(),time:()=>V.clock.value,read(e,t){e?V.clock.value=V.part.value-.6:$&&(V.clock.value=t?ro():V.part.value-.35),$=e,t&&(Q=Number(e))},reading:()=>$,sway:()=>V.clock.value<V.part.value?.2:O((V.clock.value-V.part.value)/5)*.8+.2,present(){V.clock.value=-1.6,Q=0,$=!1},bloom(){V.clock.value=V.part.value-.25},write(e){let t=V.clock.value-V.part.value;z=st(on,e),L=oe(e,`withallmylove`),no(),q.dispose(),q=new o(on),lr(),ei.material.uniforms.map.value=q,ur.high.value=z.seen+1,sn(),t>-1.3&&(V.clock.value=V.part.value+t);for(let e=0;e<J.length;e++)oi.setX(e,an(J[e].nth));oi.needsUpdate=!0}}}export{an as loveLetter};