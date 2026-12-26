import{A as e,C as t,D as n,E as r,F as i,Ft as a,It as o,L as s,Mn as c,O as l,Ot as u,Qt as d,R as f,T as p,U as m,Xt as h,Zn as g,a as _,c as v,dt as y,f as b,i as x,it as S,k as C,m as w,n as T,nt as E,o as ee,ot as te,p as ne,r as re,t as ie,tn as D,ut as ae,w as oe,y as se,z as ce}from"./index-CFLXpv_t.js";import{a as le,i as ue,n as de,o as O,posy as et,r as tt,s as nt,solid as rt,t as it}from"./wrapped-CdbZK0GJ.js";var k=5.5,A=3.55,j=4.75,at=.065,M=2.39996,N=e=>{let t=Math.sin(e*78.233+5.17)*43758.5453;return t-Math.floor(t)},ot=3.05,st=6.4,ct=e=>n(e/9/19)*9||.4,P=340;function lt(e,t){let n=e.getContext(`2d`),r=t.trim(),i=.235,a=[],o=0,s=e=>`500 `+e*P+`px `+w,c=r.split(`
`).length;for(;;i-=.006){n.font=s(i),a=r?T(r,e=>n.measureText(e.trimEnd()).width<=4.13*P):[``],o=i*(a.length<=5?2.1:a.length<=9?1.8:1.55);let e=i>.185?4.55:st;if(i<.08||a.length*o+.86<=e&&(a.length<=c||i<.172||a.length>12))break}let l=Math.min(st,Math.max(1.7,a.length*o+.86));e.width=Math.round(j*P),e.height=Math.round((l+1)*P),n.fillStyle=`#000`,n.fillRect(0,0,e.width,e.height),n.globalCompositeOperation=`lighter`,n.strokeStyle=`#00f`,n.lineWidth=3;for(let t of[.1,.15])n.strokeRect(t*P,t*P,e.width-2*t*P,e.height);n.font=s(i),n.textBaseline=`middle`;let u=(l-a.length*o)/2+.06,d=0,f=a.length-1;for(;f>0&&!a[f].trim();)f--;let p=a.map((t,r)=>{let i=u+(r+.5)*o,a=[...t],s=(e.width-n.measureText(t).width)/2;n.fillStyle=r===f&&f>0?`#0f0`:`#f00`,n.fillText(t,s,i*P),d+=a.length;let c=[s/e.width],p=``;for(let t of a)c.push((s+n.measureText(p+=t).width)/e.width);return{x:c,y:i/(l+1)}});return n.globalCompositeOperation=`source-over`,{lines:a,size:i,step:o,seen:l,ends:p,count:d}}function ut(e,t,n,r,i){let a=i;for(let i of e){let e=0,o=i.at(.5,0,1);for(let t=1;t<=8;t++){let n=i.at(.5,t/8,1);e+=n.distanceTo(o),o=n}let s=Math.max(1,Math.round(e/(n*1.16)));for(let e=0;e<s;e++){let o=(e+.5)/s,c=[0],l=i.at(0,o,1);for(let e=1;e<=10;e++){let t=i.at(e/10,o,1);c.push(c[e-1]+t.distanceTo(l)),l=t}let u=c[10],d=Math.max(1,Math.floor(u/n));for(let e=0;e<d;e++){let n=(e+.5)/d*u,s=1;for(;s<10&&c[s]<n;)s++;let l=(s-1+(n-c[s-1])/Math.max(1e-6,c[s]-c[s-1]))/10,f=i.at(l,o,1),p=i.at(Math.min(1,l+.04),o,1).sub(i.at(Math.max(0,l-.04),o,1)),m=i.at(l,Math.min(1,o+.04),1).sub(i.at(l,Math.max(0,o-.04),1));r.push({at:f,bud:i.at(l,o,0),tint:i.tone(l,o),normal:p.cross(m).normalize(),order:i.order,kind:t,nth:a++})}}}return a}var F=(t,n)=>e(t.position[n]*.22,.12+t.position[n+1]*.62,t.position[n+2]*.22);function I(e,t){let[n,r,i]=[e.skin.tint[t],e.skin.tint[t+1],e.skin.tint[t+2]];return e.grows&&e.skin.position[t+1]<.55&&r>n*1.04&&r>i*1.04}function dt(t,n,r,i){let{position:a,normal:o,tint:s,index:c}=t.skin,l=t.at.getMaxScaleOnAxis(),u=t=>e(a[t],a[t+1],a[t+2]),d=new Float64Array(c.length/3),f=0;for(let e=0;e<d.length;e++){let[t,n,r]=[0,1,2].map(t=>u(c[e*3+t]*3));d[e]=f+=n.sub(t).cross(r.sub(t)).length()/2*l*l}let p=n*.86,m=new Map,h=Math.min(26e4,Math.round(f/(n*n)*4)),g=[];for(let n=0;n<h;n++){let r=(n+N(n*.71))/h*f,i=0,l=d.length-1;for(;i<l;){let e=i+l>>1;d[e]<r?i=e+1:l=e}let u=N(n*1.13+.3),_=N(n*2.17+.9);u+_>1&&([u,_]=[1-u,1-_]);let v=[0,1,2].map(e=>c[i*3+e]*3),y=t=>e(...[0,1,2].map(e=>t[v[0]+e]*(1-u-_)+t[v[1]+e]*u+t[v[2]+e]*_)),b=y(a),x=b.clone().applyMatrix4(t.at),S=[x.x,x.y,x.z].map(e=>Math.floor(e/p)),C=!0;for(let e=-1;e<=1&&C;e++)for(let t=-1;t<=1&&C;t++)for(let n=-1;n<=1&&C;n++)C=!m.get(S[0]+e+`,`+(S[1]+t)+`,`+(S[2]+n))?.some(e=>e.distanceTo(x)<p);if(!C)continue;let w=S.join();m.set(w,[...m.get(w)??[],x]);let T=I(t,v[0]),E=T?x.clone():e(b.x*.22,.12+b.y*.62,b.z*.22).applyMatrix4(t.at);g.push({at:x,bud:E,tint:y(s).multiplyScalar(t.shade),normal:y(o).transformDirection(t.at),order:T?b.y:b.y*.6,kind:+T,nth:0})}g.sort((e,t)=>Math.round((t.at.y-e.at.y)/n)||e.at.x-t.at.x);for(let e of g)r.push({...e,nth:i++});return i}function en(t){let n=t.reduce((e,t)=>e+t.skin.position.length/3,0),r=e=>new Float32Array(n*e),[i,a,o,c,l,u,d]=[r(3),r(3),r(3),r(3),r(3),r(2),r(2)],p=new Uint32Array(t.reduce((e,t)=>e+t.skin.index.length,0)),m=0,h=0;for(let n of t){for(let e of n.skin.index)p[h++]=e+m;for(let t=0;t<n.skin.position.length;t+=3,m++){let r=I(n,t),s=n.skin.position[t+1],d=e().fromArray(n.skin.position,t).applyMatrix4(n.at);d.toArray(i,m*3),(r?d:F(n.skin,t).applyMatrix4(n.at)).toArray(o,m*3);let f=e().fromArray(n.skin.normal,t).transformDirection(n.at);f.toArray(a,m*3),f.toArray(c,m*3);for(let e=0;e<3;e++)l[m*3+e]=n.skin.tint[t+e]*n.shade;u.set([r?s:s*.6,+r],m*2)}}let g=new f;for(let[e,t,r]of[[`position`,i,3],[`normal`,a,3],[`bud`,o,3],[`budN`,c,3],[`tint`,l,3],[`info`,u,2],[`st`,d,2],[`hem`,new Float32Array(n),1]])g.setAttribute(e,new s(t,r));return g.setIndex(new s(p,1)),g}var L=(e,t,n)=>e.map(e=>({...e,at:(r,i,a)=>e.at(r,i,a).applyMatrix4(a?n:t)}));function tn(n){let i=n.skin(6e4),o=0,s=0;for(let e=0;e<i.position.length;e+=3)o=Math.max(o,Math.abs(i.position[e])*2),s=Math.max(s,i.position[e+1]);let c=-3.78,l=s/o>1.12,u=l?Math.min(7.5/s,5.4/o):4.1,d=l?(-.05999999999999961-u*s)/2:3.72-u*s,f=[{skin:i,at:new a().compose(e(0,d,0),new D().setFromEuler(new E(0,.12,0)),e(u,u,u)),shade:1,grows:l}];if(l)return{head:[],green:[],bodies:f};let m=t=>e(.13*Math.sin(t*p),c+(d+.5-c)*t,.06*Math.sin(t*p)),h=r(n.stem);return{head:[],green:[{grid:[8,40],order:0,tone:(e,t)=>h.clone().multiplyScalar(.8+.25*t),at:(t,n)=>{let r=.1*(1.1-.25*n);return m(n).add(e(Math.cos(t*C)*r,0,Math.sin(t*C)*r))}},...t(`oval`,m,n.stem)],bodies:f}}function nn(o){if(o.skin)return tn(o);let s=o.id===`lavender`?[0,-1,1,-2,2]:o.id===`cherry-blossom`?[0,-1,1]:[0],c=[],l=[],u=-3.78;for(let d of s){let f=o.head(),m=o.size*(s.length>1?o.id===`lavender`?.92-.09*Math.abs(d):.84-.12*Math.abs(d):1),h=new E(o.tilt*.86+.04,0,-d*(o.id===`lavender`?.2:.62)),g=new D().setFromEuler(h);(o.id===`sunflower`||o.id===`daisy`||o.id===`lily`||o.id===`princess`)&&g.multiply(new D().setFromAxisAngle(e(0,1,0),.2));let _=new D().setFromEuler(new E(o.tilt*.3,0,-d*.12)),v=new i,y=new a().compose(e(),g,e(m,m,m));for(let e of f)for(let t of[0,.5,1])for(let n of[0,.5,.8,1])v.expandByPoint(e.at(t,n,1).applyMatrix4(y));let b=e(d*(o.id===`lavender`?.62:1.02+.14*d),3.72-v.max.y-Math.abs(d)*(o.id===`lavender`?.42:1.3+.45*d),d?-.12*Math.abs(d):0),x=e(m,m,m);c.push(...L(f,new a().compose(b,_,x.clone().multiplyScalar(.94)),y.clone().setPosition(b)));let S=d&&o.id===`cherry-blossom`?.34-.08*d:0,w=t=>{if(S){let r=n((t-S)/(1-S));return e(.13*Math.sin(t*p)*(1-r)+b.x*r**1.15,u+(b.y-u)*t,b.z*r)}let r=t**1.25;return e(d*.1+(b.x-d*.1)*r+.13*Math.sin(t*p)*(d||1),u+(b.y-u)*t,b.z*t+.06*Math.sin(t*p))},T=r(o.stem),ee=o.heads>40||s.length>1?.055:.1;if(l.push({grid:[8,40],order:0,tone:(e,t)=>T.clone().multiplyScalar(.8+.25*t),at:(t,n)=>{let r=w(S+(1-S)*n),i=ee*(1.1-.25*n);return e(r.x+Math.cos(t*C)*i,r.y,r.z+Math.sin(t*C)*i)}}),o.id===`rose`)for(let t=0;t<7;t++){let n=.12+t*.12,r=t*M,i=w(n).add(e(Math.cos(r)*ee,0,Math.sin(r)*ee));l.push({grid:[3,3],order:n,tone:()=>T.clone().multiplyScalar(.8),at:(t,n)=>i.clone().add(e(Math.cos(r)*.15*n,.02*n+(t-.5)*.1*(1-n),Math.sin(r)*.15*n))})}d&&o.id!==`lavender`||l.push(...t(d?`none`:o.leaf,w,o.stem))}return{head:c,green:l}}function rn(t,n,r,i){let{heads:o,green:s}=et(t,n,r,i),c=[],l=o.filter(e=>e.bloom.skin).length;return{head:o.flatMap(t=>{let n=new D().setFromUnitVectors(e(0,1,0),t.axis).multiply(new D().setFromAxisAngle(e(0,1,0),t.spin)),r=r=>new a().compose(t.base,n,e(r,r,r));return t.bloom.skin&&c.push({skin:t.bloom.skin(Math.max(5e3,Math.round(13e4/l/1e3)*1e3)),at:r(t.size),shade:t.shade,grows:!1}),L(t.bloom.head(),r(t.size*.7),r(t.size)).map(e=>({...e,tone:(n,r)=>e.tone(n,r).multiplyScalar(t.shade)}))}),bodies:c,green:s.map(e=>({...e,order:Math.min(1,e.order/4)}))}}var R=`
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float mist(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
`,an=R+`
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
    float rel=${(A/2).toFixed(3)}-p.y;
    float a=3.14159*o;
    p.y=${(A/2).toFixed(3)}-rel*cos(a);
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
}`,on=`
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
}`;function sn(t,i,a,C,w=!1,T,E,et){let M=w||t===`mixed`,st=se(t,et)??se(`rose`),P=r(ie(t===`mixed`?oe:st.id,E,et)),F=re(C)??x[0],I=new te,L=ne(i,`withallmylove`),tn=b(`abcdefghijklmnopqrstuvwxyz0123456789!?&.,'"-+*#@()/:;=`),sn=(e,t=L)=>Math.max(0,tn.letters.indexOf(t[e%t.length])),cn=document.createElement(`canvas`),z=lt(cn,i),B=a.uniforms,V={clock:{value:0},part:{value:0},seen:{value:z.seen},scale:{value:1},near:{value:0}},H={...V,time:B.time,unit:B.unit,grainSize:B.grainSize,density:B.density,breeze:B.breeze,pointer:B.pointer,touch:B.touch,aspect:B.aspect,force:B.force,ascii:a.composite.ascii},ln=()=>{V.seen.value=z.seen,V.scale.value=Math.min(1,8/(A+z.seen)),V.part.value=ot+ct(z.count)+1.2+Math.min(7,Math.max(0,z.count-90)/70)};ln();let U=[],un=e(.86,.82,.74),dn=(e,t)=>{let n=A*.53/(k/2),r=Math.abs(t-(-1.775+(k/2-Math.abs(e))*n)),i=A/2-(k/2-Math.abs(e))*(2.0749999999999997/(k/2))-t,a=Math.abs(Math.hypot(e,(t+.52)*1.25)-.62)+(t<-.3?9:0),o=Math.min(Math.abs(e)<.5?9:r,a),s=i>-.02?.8*Math.exp(-((i/.17)**2)):.35,c=Math.exp(-(((Math.abs(e)<.5?9:i)/.055)**2));return{seam:1-.72*Math.max(Math.exp(-((o/.055)**2)),c*.8),shadow:s}},er=Math.round(k/.082),tr=Math.round(A/.098),W=0;for(let t of[0,1])for(let n=0;n<tr;n++)for(let r=0;r<er;r++){let i=((r+.5)/er-.5)*k,a=A/2-(n+.5)/tr*A,o=.62+.2*N(r*3.3)+.2*N(r*17+n*131),{seam:s,shadow:c}=dn(i,a);U.push({p:e(i,a,t?.01:-.11),c:un.clone().multiplyScalar(o*(t?s:.5)),kind:t&&1+.45*c,nth:W++,size:.128})}let nr=-.3;for(let t=A/2-.04;t>nr;t-=.086){let n=(A/2-t)/(A/2-nr),r=k/2*(1-n)+.16*Math.sqrt(Math.max(0,1-n))*n,i=Math.floor(r*2/.078);for(let n=0;n<i;n++){let a=((n+.5)/i-.5)*r*2,o=Math.min(1,(r-Math.abs(a))/.16);U.push({p:e(a+(N(W)-.5)*.03,t+(N(W+.5)-.5)*.035,.06),c:un.clone().multiplyScalar((.72+.32*N(W*1.7))*(.5+.5*o)),kind:2,nth:W++,size:.122})}}let G=.47,rr=-.28;for(let t=1.3;t>-1.3;t-=.105)for(let n=-1.32;n<1.32;n+=.088){if(F.height(n,t)<=.002)continue;let{z:r,color:i}=_(F,n,t);U.push({p:e(n*G,t*G+rr,.09+r),c:e(i[0],i[1],i[2]),kind:n<0?3:4,nth:W++,size:.066})}let ir=(t,n)=>U.push({p:e(t,n,-.035),c:un.clone().multiplyScalar(.92),kind:5,nth:W++,size:.105}),ar=A/2-.12;for(let e=0;e<64;e++)ir(((e+.5)/64-.5)*4.81,1.6999999999999997);for(let e=0;e<70;e++)for(let t of[-1,1])ir(t*4.84/2,ar-e*.095);let or=e=>{let t=new f;return{g:t,add:(n,r)=>{let i=new s(new Float32Array(e*r),r);return t.setAttribute(n,i),i}}},sr=or(U.length);{let e=sr.add(`position`,3),t=sr.add(`tint`,3),n=sr.add(`kind`,1),r=sr.add(`meta`,3);U.forEach((i,a)=>{e.setXYZ(a,i.p.x,i.p.y,i.p.z),t.setXYZ(a,i.c.x,i.c.y,i.c.z),n.setX(a,i.kind),r.setXYZ(a,sn(i.nth,`qwertyuiopasdfghjklzxcvbnm`),i.size,N(a*1.91))})}let cr=(e,t={})=>new c({vertexShader:e,fragmentShader:on,transparent:!0,uniforms:{...H,map:{value:tn.map},...t}}),lr=new d(sr.g,cr(an+`
attribute vec3 tint,meta;
uniform float unit,grainSize,near;uniform vec3 hue,wax;
varying vec3 ink;varying float glyph,soft;
void main(){
  float turned;
  vec3 p=fold(position,turned);
  bool gone=false;
  if(kind>4.5&&p.y<${(A/2-.02).toFixed(3)})gone=true;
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
}`,{hue:{value:P},wax:{value:e(F.wax[0],F.wax[1],F.wax[2]).multiplyScalar(.5).addScalar(.45).multiply(F.id===`heart`?e(1.32,1.16,1.27):e(1,1,1))}}));lr.renderOrder=2,lr.frustumCulled=!1;let ur=new f;{let e=[],t=[],n=[],r=(r,i,...a)=>a.forEach(a=>(e.push(...a),t.push(r),n.push(...i))),i=(e,t,n)=>{let[i,a]=[k/2,A/2];r(e,t,[-i,-a,n],[i,-a,n],[i,a,n],[-i,-a,n],[i,a,n],[-i,a,n])},a=[.052,.047,.042];i(0,[.03,.028,.03],-.12),i(1,a,0),r(2,a,[-2.75,A/2,.05],[0,-.32,.05],[k/2,A/2,.05]);let o=.04;for(let e=-1.3;e<1.3;e+=o)for(let t=-1.32;t<1.32;t+=o){if(F.height(t+o/2,e+o/2)<=0)continue;let[n,i,a,s]=[t*G,(t+o)*G,e*G+rr,(e+o)*G+rr],c=.075;r(t+o/2<0?3:4,F.wax.map(e=>e*.27),[n,a,c],[i,a,c],[i,s,c],[n,a,c],[i,s,c],[n,s,c])}ur.setAttribute(`position`,new S(e,3)),ur.setAttribute(`kind`,new S(t,1)),ur.setAttribute(`tint`,new S(n,3))}let dr=new o(ur,new c({side:2,uniforms:H,vertexShader:an+`attribute vec3 tint;varying vec3 c;varying float k;varying vec2 at;
void main(){float turned;vec3 p=settle(fold(position,turned));c=tint*mix(1.,.6,turned);k=kind;at=p.xy;
if(kind<.5&&clock<2.3)p.z=-40.;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:R+`uniform float clock,part,ascii;varying vec3 c;varying float k;varying vec2 at;
void main(){float t=clock-part;
if(t>.2&&hash(floor(at*14.))<(t-.2)*1.5-.12*abs(at.x))discard;
if(k>2.5&&hash(floor(at*30.))<(clock-1.75)*1.6)discard;
gl_FragColor=vec4(c*mix(1.,k>2.5?2.:3.4,ascii),.76);}`}));dr.frustumCulled=!1;let K=new ce(cn),ei=()=>{K.flipY=!1,K.colorSpace=``,K.anisotropy=8};ei();let ti={cut:{value:new g(0,0,0,0)},cursor:{value:1},high:{value:z.seen+1}},ni=P.clone().multiplyScalar(.55),ri=new o(new h(1,1),new c({side:2,uniforms:{...H,...ti,map:{value:K},letters:{value:tn.map},look:{value:0},accent:{value:ni.multiplyScalar(.62/Math.max(.62,ni.length()))}},vertexShader:an.replace(`attribute float kind;`,`const float kind=5.;`)+`uniform float high;varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  st=vec2(uv.x,1.-uv.y);
  float turned;
  vec3 p=fold(vec3(position.x*${j.toFixed(3)},${ar.toFixed(3)}-st.y*high,-.045),turned);
  clip_=p.y;
  p=settle(p);at=p.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,fragmentShader:R+`uniform sampler2D map,letters;uniform vec4 cut;uniform float cursor,clock,part,high,seen,look,time;uniform vec3 accent;
varying vec2 st;varying vec2 at;varying float clip_;
void main(){
  if(clip_<-${(A/2-.06).toFixed(3)})discard;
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
}`}));ri.frustumCulled=!1;let{head:ii,green:ai,bodies:oi=[]}=M?rn(t,T,E,et):nn(st),q=[],si=M&&!O()?9e4:42e3;for(let e=M?.052:at;;e*=1.12){q=[];let t=ut(ii,0,e,q,0);for(let n of oi)t=dt(n,e,q,t);if(ut(ai,1,Math.max(at,e*.95),q,t),q.length<si||e>.13){V.scale.value=V.scale.value,I.userData.gap=e;break}}let ci=I.userData.gap,li=9e3,J=or(q.length+li),ui=J.add(`meta`,4);{let e=J.add(`position`,3),t=J.add(`bud`,3),n=J.add(`tint`,3),r=J.add(`facing`,3),i=J.add(`from`,4);for(let a=0;a<q.length+li;a++){let o=a>=q.length,s=q[o?Math.floor(N(a*1.3)*q.length):a];e.setXYZ(a,s.at.x,s.at.y,s.at.z),t.setXYZ(a,s.bud.x,s.bud.y,s.bud.z),n.setXYZ(a,s.tint.x,s.tint.y,s.tint.z),r.setXYZ(a,s.normal.x,s.normal.y,s.normal.z),i.setXYZW(a,N(a*1.1),N(a*2.3+.7),N(a*3.7+.2),N(a*5.3+.9)),ui.setXYZW(a,sn(s.nth),s.order,N(a*7.7),o?2:s.kind)}}let di=`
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
}`,ea=new d(J.g,cr(`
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
  vec3 p,c;float size=${(ci*1.52).toFixed(4)};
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
    vec3 start=page?vec3((from.x-.5)*${j.toFixed(2)},${(A/2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${k.toFixed(2)},(from.y-.5)*${A.toFixed(2)},.05);
    start.y-=.5*seen;start*=scale;
    float mid=${(A/2).toFixed(3)}*scale-.5*seen*scale;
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
}`,{hue:{value:P}}));ea.renderOrder=2,ea.frustumCulled=!1;let Y=new f;{let e=[],t=[],n=[],r=[],i=[],a=(a,o)=>{for(let s of a){let[a,c]=s.grid,l=e.length/3;for(let i=0;i<=c;i++)for(let l=0;l<=a;l++){let u=s.at(l/a,i/c,1),d=s.at(l/a,i/c,0),f=s.tone(l/a,i/c);e.push(u.x,u.y,u.z),t.push(d.x,d.y,d.z),n.push(f.x,f.y,f.z),r.push(s.order,o)}for(let e=0;e<c;e++)for(let t=0;t<a;t++){let n=l+e*(a+1)+t,r=n+a+1;i.push(n,n+1,r,n+1,r+1,r)}}};a(ii,0),a(ai,1),Y.setAttribute(`position`,new S(e,3)),Y.setAttribute(`bud`,new S(t,3)),Y.setAttribute(`tint`,new S(n,3)),Y.setAttribute(`info`,new S(r,2)),Y.setIndex(i)}let ta=new o(Y,new c({side:2,uniforms:H,vertexShader:di+`attribute vec3 bud,tint;attribute vec2 info;varying vec3 c;varying float show;varying vec2 at;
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
}`,fragmentShader:R+`varying vec3 c;varying float show;varying vec2 at;void main(){if(hash(floor(at*22.))>=show)discard;gl_FragColor=vec4(c*3.1,.76);}`}));ta.frustumCulled=!1;let na=or(120);{let e=na.add(`position`,3),t=na.add(`fate`,3);for(let n=0;n<120;n++)e.setXYZ(n,(N(n)-.5)*10.5,(N(n+50)-.5)*9.4,-2.6+2.2*N(n+99)),t.setXYZ(n,N(n+150),+(n<46),N(n+210))}let X=new d(na.g,cr(`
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
}`,{hue:{value:P}}));X.material.depthWrite=!1,X.renderOrder=1,X.frustumCulled=!1,I.add(dr,ri,lr,ta,X,ea);let ra=()=>{let t=[],n=[],r=[],i=[],a=[],o=[],s=(e,s,c,l,u)=>{let d=t.length/3;for(let o=0;o<=s;o++)for(let u=0;u<=e;u++){let{p:d,c:f,edge:p=1}=l(u/e,o/s);t.push(d.x,d.y,d.z),n.push(f.x,f.y,f.z),r.push(c(u,o)),i.push(o/s,u/e),a.push(p)}for(let t=0;t<s;t++)for(let n=0;n<e;n++){if(u&&!u(n,t))continue;let r=d+t*(e+1)+n,i=r+e+1;o.push(r,r+1,i,r+1,i+1,i)}},c=e(.9,.855,.77),u=P.clone().multiplyScalar(.42).addScalar(.05);s(8,8,()=>0,(t,n)=>({p:e((t-.5)*k,(n-.5)*A,-.11),c:u}));let d=A*.53/(k/2);s(260,170,()=>1,(t,n)=>{let r=(t-.5)*k,i=(n-.5)*A,a=-1.775+(k/2-Math.abs(r))*d,o=-.52+Math.sqrt(Math.max(0,.62**2-r*r))/1.25,s=Math.abs(r)<.5?Math.max(o,Math.min(a,o)):a,u=l(-.012,.012,s-i),f=.05*Math.cos(r/k*p)*Math.cos(i/A*p),m=Math.min(k/2-Math.abs(r),A/2-Math.abs(i));return{p:e(r,i,-.03+f+.022*u-.03*Math.exp(-m*22)),c:c.clone().multiplyScalar(u>.5?1:.95),edge:1+Math.exp(-(((s-i)/.05)**2))+Math.exp(-((m/.04)**2))}}),s(150,110,()=>2,(t,n)=>{let r=n*.999,i=k/2*(1-r)+.16*Math.sqrt(Math.max(0,1-r))*r,a=t*2-1,o=A/2-r*(A/2-nr),s=(1-Math.abs(a))*i;return{p:e(a*i,o,.075+.05*Math.sin(r*p)*(1-a*a)-.02*Math.exp(-s*26)),c:c.clone().multiplyScalar(1.03),edge:1.18+Math.exp(-((s/.05)**2))}});let m=O()?110:176,h=1.4,g=ee(F,m,h);for(let t of[0,1]){let n=(e,n)=>[(t?e:e-1)*h,(n*2-1)*h],r=(e,t)=>{let[r,i]=n(e/(m/2),t/m);return F.height(r,i)>0};s(m/2,m,()=>3+t,(t,r)=>{let[i,a]=n(t,r),o=F.height(i,a),s=F.tone?.(i,a)??F.wax,c=g((i/h+1)/2,r);return{p:e(i*G,a*G+rr,.09+c),c:e(s[0],s[1],s[2]).multiplyScalar(1.12).addScalar(.03),edge:o}},(e,t)=>r(e,t)||r(e+1,t)||r(e,t+1)||r(e+1,t+1))}let _=new f;return _.setAttribute(`position`,new S(t,3)),_.setAttribute(`tint`,new S(n,3)),_.setAttribute(`kind`,new S(r,1)),_.setAttribute(`st`,new S(i,2)),_.setAttribute(`rim`,new S(a,1)),_.setIndex(o),_.computeVertexNormals(),_},ia={value:0},aa={...H,loose:ia,...a.sun,pixels:B.pixels,hue:{value:P}},oa=an+tt+`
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
}`,sa=R+v+de+`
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
}`,ca=di+le+`
attribute vec3 bud,budN,tint;attribute vec2 info,st;attribute float hem;uniform float loose;varying float edge;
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
  tone=tint;pale=0.;along=st;edge=hem;
  float front=mix(-4.1,4.2,ease(.55,3.1,t));
#ifdef GRAIN
  gl_PointSize=1.;
  if(t<0.||mote.z>density)return;
  tone=petalTone(tint*mote.y,hem,st.x,mote.z);
  if(info.y>.5){
    if(home.y>front||(open<.02&&distance(position,bud)>.12))return;
    pale=exp(-(front-home.y)*7.)*(1.-ease(2.8,3.2,t));
  }else{
    // Grains leave the page, spiral in three strands and close into a bud.
    bool page=from.z<.52;
    vec3 start=page?vec3((from.x-.5)*${j.toFixed(2)},${(A/2).toFixed(3)}+from.y*seen,0.)
      :vec3((from.x-.5)*${k.toFixed(2)},(from.y-.5)*${A.toFixed(2)},.05);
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
  float size;petalPoint(mote,pixels,grainSize,time,-e.z,spark,size);
  gl_PointSize=size;
#endif
}`,la=v+ue+`
varying vec3 tone,facingN,eyeAt;varying vec2 along;varying float show,pale,edge;uniform float silk,loose;
#ifdef GRAIN
varying float spark;
#endif
void main(){
#ifdef GRAIN
  vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
  float key=max(0.,dot(N,normalize(vec3(-.5,.74,.6))));
  float rim=pow(1.-max(0.,dot(N,normalize(-eyeAt))),2.5);
  gl_FragColor=vec4(tone*(.62+.66*key+.35*rim)+pale*vec3(.4,.5,.45)+spark*vec3(1.,.85,.75),petalDot(spark));
  return;
#endif
  if(show<.996&&grainAt(gl_FragCoord.xy)>=show)discard;
  if(loose>.5){
    vec3 N=normalize(facingN);if(dot(N,-eyeAt)<0.)N=-N;
    // Petals thin out toward their edges, so only loose grains are left there.
    if(grainAt(gl_FragCoord.xy)<smoothstep(.74,.98,edge))discard;
    gl_FragColor=vec4(tone*(.13+.27*max(0.,dot(N,normalize(vec3(-.5,.74,.6))))),1.);
    return;
  }
  gl_FragColor=vec4(daylit(tone,facingN,eyeAt,along,silk),1.);
}`,ua=()=>{let e=new y,t=[],n=[];for(let e=0;e<=5;e++)for(let r=0;r<=5;r++){let i=e/5,a=r/5*2-1,o=.62*Math.sin(p*i**.72)**.75;if(t.push(a*o,i-.5,.36*(i-.5)**2+.24*a*a*o),r<5&&e<5){let t=e*6+r;n.push(t,t+1,t+5+1,t+1,t+5+2,t+5+1)}}e.setAttribute(`position`,new S(t,3)),e.setIndex(n),e.computeVertexNormals();let r=O()?900:1700,i=new Float32Array(r*4),a=new Float32Array(r*3),s=q.filter(e=>e.kind===0);for(let e=0;e<r;e++){for(let t=0;t<4;t++)i[e*4+t]=N(e*1.7+t*31.3);let t=s[Math.floor(N(e*1.3)*s.length)];a.set([t.bud.x,t.bud.y,t.bud.z],e*3)}return e.setAttribute(`from`,new ae(i,4)),e.setAttribute(`goal`,new ae(a,3)),e.instanceCount=r,new o(e,new c({side:2,uniforms:aa,vertexShader:`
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
  vec3 start=page?vec3((from.x-.5)*${j.toFixed(2)},${(A/2).toFixed(3)}+from.y*seen,0.):vec3((from.x-.5)*${k.toFixed(2)},(from.y-.5)*${A.toFixed(2)},.05);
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
}`,fragmentShader:v+`varying vec3 tone,facingN,eyeAt;void main(){gl_FragColor=vec4(daylit(tone,facingN,eyeAt,vec2(0.),.7),1.);}`}))},da,eo=()=>{if(da)return da;let e=it([...ii,...ai],11e5),t=[ii,ai].flatMap((t,n)=>{if(!t.length)return[];let r=rt(t,1,e),i=rt(t,0,e);r.setAttribute(`bud`,i.getAttribute(`position`)),r.setAttribute(`budN`,i.getAttribute(`normal`));let a=r.getAttribute(`turn`),o=new Float32Array(a.count*2);for(let e=0;e<a.count;e++)o.set([a.getX(e),n],e*2);r.setAttribute(`info`,new s(o,2)),r.deleteAttribute(`piece`),r.deleteAttribute(`turn`);let c=(n?M?15e4:6e4:M?42e4:26e4)*(O()?.55:1);return[{g:r,silk:n?.2:1,count:Math.round(c)}]});return oi.length&&t.push({g:en(oi),silk:0,count:Math.round((ii.length?Math.min(24e4,oi.length*4e4):3e5)*(O()?.55:1))}),da={stationery:ra(),parts:t}},Z={},to=e=>{let{stationery:t,parts:n}=eo(),r=(n,r,i,a,l={})=>{let u={...aa,...l};if(!e)return new o(n,new c({side:2,vertexShader:i,fragmentShader:a,uniforms:u}));let f=nt(n,r,.13);if(f.getAttribute(`info`)){let e=new Float32Array(r*4);for(let t=0;t<e.length;t++)e[t]=N(t*1.31+.7);f.setAttribute(`from`,new s(e,4))}return new d(f,new c({defines:{GRAIN:1},transparent:!0,depthWrite:n!==t,vertexShader:i,fragmentShader:a,uniforms:u}))},i=[r(t,O()?19e4:42e4,oa,sa),...n.map(e=>r(e.g,e.count,ca,la,{silk:{value:e.silk}}))];for(let e of i)e.frustumCulled=!1;return I.add(...i),i};function no(){let e=a.look;ia.value=+(e===`particles`),e===`particles`&&(Z.grain??=to(!0)),e!==`ascii`&&(Z.solid??=to(!1)),e===`solid`&&!Z.scraps&&(Z.scraps=ua(),Z.scraps.frustumCulled=!1,I.add(Z.scraps)),Z.scraps&&(Z.scraps.visible=e===`solid`);for(let t of Z.grain??[])t.visible=e===`particles`;for(let t of Z.solid??[])t.visible=e!==`ascii`;for(let t of[dr,lr,ta,ea])t.visible=e===`ascii`;X.visible=!a.composite.placed.value,ri.material.uniforms.look.value=[`particles`,`ascii`,`solid`].indexOf(e)}ri.userData.animate=()=>{let e=n((V.clock.value-ot)/ct(z.count)),t=Math.floor(e*z.count+1e-6),r=0;for(;r<z.ends.length-1&&t>=z.ends[r].x.length-1;)t-=z.ends[r++].x.length-1;let{x:i,y:a}=z.ends[r];ti.cut.value.set(a,z.step*.5/(z.seen+1),i[Math.min(t,i.length-1)],z.size*.1/j);let o=e<=0||e>=1;return ti.cursor.value=+(V.clock.value>2.3499999999999996&&(!o||Math.sin(B.time.value*7)>-.2)),()=>{}};let Q=0,$=!1,ro=new D;I.userData.animate=()=>{let e=Q*Q*(3-2*Q),t=V.scale.value,{clientHeight:n,clientWidth:r}=a.renderer.domElement,i=r<=760?560:Math.min(560,r*.35),o=(n||800)*a.zoom/a.height,s=Math.max(.6,Math.min(.92*a.width/a.zoom/(j*t),i/(j*t*o),7.7/(z.seen*t+.2)));return V.near.value=e,I.scale.setScalar(1+(s-1)*e),I.parent?.getWorldQuaternion(ro).invert(),I.quaternion.identity().slerp(ro,e),I.position.set(0,-1.775*t*s*e,0).applyQuaternion(I.quaternion),no(),()=>{}};let io=P.clone().multiplyScalar(.34),ao=()=>a.dress(2,L.slice(0,48),new m(io.x,io.y,io.z).getHex(u));ao();let oo=()=>V.part.value+7.6;return{group:I,tick(e){$||(V.clock.value+=e),Q=n(Q+($?1:-1)*e*2.4)},replay(){V.clock.value=Q=0,$=!1},settle(){$||(V.clock.value=Math.max(V.clock.value,oo()))},finished:()=>V.clock.value>=oo(),time:()=>V.clock.value,read(e,t){e?V.clock.value=V.part.value-.6:$&&(V.clock.value=t?oo():V.part.value-.35),$=e,t&&(Q=Number(e))},reading:()=>$,sway:()=>V.clock.value<V.part.value?.2:n((V.clock.value-V.part.value)/5)*.8+.2,present(){V.clock.value=-1.6,Q=0,$=!1},bloom(){V.clock.value=V.part.value-.25},write(e){let t=V.clock.value-V.part.value;z=lt(cn,e),L=ne(e,`withallmylove`),ao(),K.dispose(),K=new ce(cn),ei(),ri.material.uniforms.map.value=K,ti.high.value=z.seen+1,ln(),t>-1.3&&(V.clock.value=V.part.value+t);for(let e=0;e<q.length;e++)ui.setX(e,sn(q[e].nth));ui.needsUpdate=!0}}}export{sn as loveLetter};