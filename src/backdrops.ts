// Where the flowers stand. Every place is drawn by a small shader, so it stays
// sharp at any size and costs no download.
export type Backdrop = {
  id: string
  name: string
  // 0 the original night, 1 a wash of color, 2 northern lights, 3 snow, 4 Christmas,
  // 5 a meadow at sunrise, 6 rain on a window, 7 cherry trees at dusk
  kind: number
  // Top, glow and bottom.
  colors: [number, number, number]
}
export const backdrops: Backdrop[] = [
  { id: 'midnight', name: 'Midnight', kind: 0, colors: [0x05040a, 0x1c0a16, 0x05040a] },
  { id: 'meadow', name: 'Sunrise meadow', kind: 5, colors: [0x2a2350, 0xe58a5c, 0x16301f] },
  { id: 'rain', name: 'Rain on glass', kind: 6, colors: [0x0a121d, 0x2c4a63, 0x121a26] },
  { id: 'evening', name: 'Cherry evening', kind: 7, colors: [0x1a1338, 0xa8496f, 0x1c1026] },
  { id: 'winter', name: 'Winter wonderland', kind: 3, colors: [0x071127, 0x3b6190, 0x8fb0d4] },
  { id: 'christmas', name: 'Christmas', kind: 4, colors: [0x0b1712, 0x5a1420, 0x16301f] },
  { id: 'aurora', name: 'Northern lights', kind: 2, colors: [0x040b18, 0x1fae86, 0x0a1526] },
  { id: 'black', name: 'Black', kind: 1, colors: [0x000000, 0x000000, 0x000000] },
  { id: 'rose', name: 'Rose', kind: 1, colors: [0x1c0611, 0x8a2a4c, 0x22081a] },
  { id: 'sunset', name: 'Sunset', kind: 1, colors: [0x1b1036, 0xb0512f, 0x2a0c1c] },
  { id: 'ocean', name: 'Ocean', kind: 1, colors: [0x02131f, 0x12657c, 0x031a2c] },
  { id: 'forest', name: 'Forest', kind: 1, colors: [0x04130d, 0x24613f, 0x06180f] },
  { id: 'lavender', name: 'Lavender', kind: 1, colors: [0x120c26, 0x5d4a9c, 0x1a1030] },
  { id: 'custom', name: 'Your color', kind: 1, colors: [0, 0, 0] },
]
export type Place = { backdrop?: string; shade?: string }
// Links and saved views are data from outside.
export function validPlace(id: unknown, shade: unknown): Place {
  const known = backdrops.find((b) => b.id === id)
  if (!known || known.id === 'midnight') return {}
  if (known.id !== 'custom') return { backdrop: known.id }
  return { backdrop: 'custom', shade: typeof shade === 'string' && /^#[0-9a-f]{6}$/i.test(shade) ? shade.toLowerCase() : '#7a2f5a' }
}
export function colorsOf(place: Place): Backdrop {
  const b = backdrops.find((x) => x.id === place.backdrop) ?? backdrops[0]
  if (b.id !== 'custom') return b
  // Any color works behind white text once it is kept from getting too light.
  const n = parseInt((place.shade ?? '#7a2f5a').slice(1), 16)
  const rgb = [n >> 16, (n >> 8) & 255, n & 255]
  const lum = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255
  const cap = lum > 0.42 ? 0.42 / lum : 1
  const at = (k: number) => rgb.reduce((s, c) => (s << 8) | Math.round(c * cap * k), 0)
  return { ...b, colors: [at(0.32), at(1), at(0.42)] }
}
export const cssOf = (b: Backdrop) => {
  const hex = (n: number) => '#' + n.toString(16).padStart(6, '0')
  return `radial-gradient(circle at 50% 55%, ${hex(b.colors[1])}, transparent 75%), linear-gradient(${hex(b.colors[0])}, ${hex(b.colors[2])})`
}

// Color in rgb. Snow that falls in front of the flowers goes in alpha.
export const backdropShader = /* glsl */ `
uniform vec2 res,tileOrigin,frameSize;uniform float time,kind;uniform vec3 top,glow,low;
varying vec2 coord;
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float cloudy(vec2 p){return .5*n2(p)+.25*n2(p*2.1+7.)+.125*n2(p*4.3+3.)+.06*n2(p*8.7);}
float ridge(float x,float s){return n1(x*2.1+s)*.6+n1(x*5.3+s*3.)*.25+n1(x*13.+s*7.)*.06;}
// Snow drifting at one distance.
float flakes(vec2 q,float cells,float speed,float size,float seed){
  q.y+=time*speed;q.x+=.035*sin(time*.33+seed)+.02*sin(q.y*5.+time*.4+seed);
  q*=cells;vec2 id=floor(q);
  float r=h2(id+seed);if(r>.62)return 0.;
  vec2 c=vec2(.2+.6*h2(id+seed+3.),.2+.6*h2(id+seed+9.));
  float s=size*(.45+.55*h2(id+seed+5.));
  return smoothstep(s,s*.25,length(fract(q)-c))*(.4+.6*r/.62);
}
// A fir: x is outline, y is snow or light on it. q starts at the foot, height 1.
vec2 fir(vec2 q,float seed){
  if(q.y<-.04||q.y>1.02||abs(q.x)>.4)return vec2(0.);
  float trunk=step(abs(q.x),.018)*step(q.y,.08);
  float y=(q.y-.06)/.94;if(y<0.)return vec2(trunk,0.);
  float jag=abs(fract(q.x*34.+seed)-.5)+.5*abs(fract(q.x*81.+seed*3.)-.5);
  float tier=fract(y*7.+.34*jag-2.6*q.x*q.x*4.);
  float w=.31*pow(1.-y,.86)*(1.-.36*tier)+.006;
  w+=.012*sin(q.y*140.+seed*9.)*(1.-y)+.016*(n1(q.y*60.+seed+step(0.,q.x)*40.)-.5);
  float in_=smoothstep(.004,-.004,abs(q.x)-w);
  float cap=in_*smoothstep(.42,.95,tier+.22*n1(q.x*46.+seed*5.)-.22);
  return vec2(max(in_,trunk),cap);
}
// Round lamps out of focus.
vec3 lamps(vec2 q,float cells,float seed){
  q*=cells;vec2 id=floor(q);vec3 sum=vec3(0.);
  float r=h2(id+seed);if(r>.45)return sum;
  vec2 c=.3+.4*vec2(h2(id+seed+2.),h2(id+seed+4.));
  float s=.16+.13*h2(id+seed+6.),d=length(fract(q)-c);
  float k=h2(id+seed+8.);
  vec3 col=k<.3?vec3(1.,.2,.16):k<.52?vec3(.2,.85,.36):k<.84?vec3(1.,.7,.3):vec3(.4,.62,1.);
  float disc=smoothstep(s,s*.86,d)*(.55+.45*smoothstep(s*.5,s,d));
  return col*disc*(.6+.4*sin(time*(.5+k)+r*30.));
}
// The street outside a wet window, seen soft.
vec3 street(vec2 q){
  float y=q.y+.5;
  vec3 c=mix(low,top,smoothstep(0.,1.,y))+glow*(.5*exp(-pow((y-.42)*3.4,2.)))*(.7+.5*cloudy(q*1.8));
  vec3 l=lamps(q*vec2(1.,.92)+vec2(.13,.07),4.6,2.)*.34+lamps(q+vec2(.41,.23),7.4,31.)*.26+lamps(q*1.02+vec2(.77,.5),11.,57.)*.17;
  return c+l*vec3(1.,.8,.72)*smoothstep(.98,.55,y)*smoothstep(-.02,.2,y);
}
// Beads of water: the slope of the surface in xy, how much of it there is in z.
vec3 beads(vec2 q,float cells,float seed){
  q*=cells;vec2 id=floor(q),f=fract(q)-.5;
  float r=h2(id+seed);if(r>.7)return vec3(0.);
  vec2 d=f-(vec2(h2(id+seed+3.),h2(id+seed+7.))-.5)*.55;d.x*=1.12;
  float s=.09+.17*h2(id+seed+11.);
  float life=fract(time*.035*(.5+r)+r*9.);
  float on=smoothstep(s,s*.72,length(d))*smoothstep(0.,.08,life)*smoothstep(1.,.86,life);
  return vec3(d/s*on,on);
}
// Drops that run down and leave a trail of small ones.
vec3 runs(vec2 q,float cols,float seed){
  float x=q.x*cols,id=floor(x);
  float r=h1(id+seed);
  float fx=fract(x)-.5-.22*(r-.5)-.1*sin(q.y*9.+r*40.)*sin(q.y*3.7+r*11.);
  float t=time*(.05+.07*r)+r*7.;
  float cyc=floor(t),k=fract(t);
  if(h1(id*3.1+cyc+seed)>.6)return vec3(0.);
  // It hesitates on the way.
  float at=.62-1.28*(k+.05*sin(k*19.+r*30.));
  vec2 d=vec2(fx/cols,q.y-at);
  float s=.3/cols;
  vec2 e=d*vec2(1.,d.y>0.?.62:1.);
  float head=smoothstep(s,s*.7,length(e));
  float behind=smoothstep(0.,.02,d.y)*smoothstep(.55,.0,d.y);
  float cell=q.y*cols*2.2,ci=floor(cell);
  vec2 g=vec2(fx,(fract(cell)-.5)/2.2);
  float ts=.05+.09*h1(ci+id*7.);
  float trail=smoothstep(ts,ts*.6,length(g))*behind;
  return vec3(e/s*head+vec2(g/ts*trail),max(head,trail))+vec3(0.,0.,.18*behind*smoothstep(.16,.05,abs(fx)));
}
// Five notched petals inside a circle of radius 1. x is cover, y the center.
vec2 blossom(vec2 q,float turn){
  float a=atan(q.y,q.x)+turn,r=length(q);
  float k=abs(fract(a*.79577)-.5);
  float edge=.62+.38*cos((k-.02)*3.1)-.14*smoothstep(.07,.0,k)*1.;
  float cover=smoothstep(edge,edge-.14,r);
  return vec2(cover*(1.-.34*smoothstep(.36,.5,k)),smoothstep(.3,.12,r));
}
// Distance to a branch that sags from a to b, and how far along it.
vec2 bough(vec2 p,vec2 a,vec2 b,float sag){
  vec2 ab=b-a;float t=clamp(dot(p-a,ab)/dot(ab,ab),0.,1.);
  vec2 on=a+ab*t+vec2(0.,sag*4.*t*(1.-t)+.012*sin(t*23.+a.x*9.));
  return vec2(length(p-on),t);
}
void main(){
  vec2 uv=(coord*res+tileOrigin-.5*frameSize)/frameSize.y;
  float half_=.5*frameSize.x/frameSize.y;
  float y=uv.y+.5;
  vec3 c;float near=0.;
  if(kind<1.5){
    c=mix(low,top,smoothstep(0.,1.,y));
    vec2 q=uv*vec2(.8,1.)-vec2(0.,.02);
    float m=cloudy(uv*2.2+vec2(.03*time,.8*cloudy(uv*1.7-vec2(.02*time,0.))));
    c+=glow*(.62*exp(-dot(q,q)*5.2)+.34*smoothstep(.3,.75,m)*exp(-dot(q,q)*1.7));
  }else if(kind<2.5){
    c=mix(low,top,smoothstep(0.,.7,y));
    for(int i=0;i<3;i++){
      float k=float(i);
      float x=uv.x*1.3+k*.7+.25*sin(uv.x*2.1+time*.07+k*2.);
      float foot=.36+.1*k+.13*sin(x*2.3+time*.05*(1.+k))+.05*n1(x*7.+time*.1);
      float rays=.45+.55*n1(x*34.+time*.25*(1.+k*.4))*n1(x*9.-time*.12);
      float up=max(0.,y-foot);
      float veil=smoothstep(foot-.03,foot+.02,y)*exp(-up*(4.6-k*.6))*rays;
      c+=veil*mix(glow,vec3(.45,.2,.72),smoothstep(.06,.42,up)+.16*k)*(.62-.12*k);
    }
    vec2 s=uv*95.;float r=h2(floor(s));
    c+=step(.975,r)*smoothstep(.34,.05,length(fract(s)-.5))*(.35+.35*sin(time*1.6+r*900.))*smoothstep(.2,.6,y);
    float hill=.105+.09*ridge(uv.x*1.2,4.);
    c=mix(c,vec3(.012,.026,.045),smoothstep(.004,-.004,y-hill));
  }else if(kind<3.5){
    // Winter wonderland: a cold evening, firs under snow and a low moon.
    c=mix(glow*.95,top,pow(smoothstep(.16,.98,y),.62));
    vec2 moon=uv-vec2(min(half_*.58,.52),.27);
    float d=length(moon);
    c+=vec3(.62,.76,.95)*(.26*exp(-d*7.)+.13*exp(-d*2.4))+vec3(.93,.96,1.)*.72*smoothstep(.046,.043,d)*(.88+.12*n2(moon*70.));
    vec2 s=uv*85.;float r=h2(floor(s));
    c+=step(.978,r)*smoothstep(.36,.05,length(fract(s)-.5))*(.3+.25*sin(time*1.3+r*800.))*smoothstep(.5,.85,y);
    c=mix(c,c+vec3(.1,.13,.18),smoothstep(.42,.72,cloudy(uv*vec2(1.6,4.)+vec2(.012*time,0.)))*.7*smoothstep(.3,.6,y));
    for(int i=0;i<4;i++){
      float k=float(i);
      float line=.335-.076*k+(.1-.012*k)*(ridge(uv.x*(1.1-.12*k),k*5.+2.)-.4);
      vec3 snow=mix(vec3(.27,.4,.59),vec3(.41,.54,.73),k/3.);
      vec3 wood=mix(vec3(.16,.27,.42),vec3(.035,.075,.125),k/3.);
      // Firs stand along each ridge, larger as they come closer.
      float w=.052+.036*k;
      for(int j=-1;j<=1;j++){
        float id=floor(uv.x/w)+float(j);
        float e=h1(id+k*31.);
        // Leave a clearing in front, where the flowers stand.
        float open_=k>1.5?smoothstep(.2,.42,abs((id+.5)*w)/max(half_,.3)):1.;
        if(e<.35+.1*k||open_<.5)continue;
        float x=(id+.5+.55*(h1(id*3.+k)-.5))*w;
        float foot=.335-.076*k+(.1-.012*k)*(ridge(x*(1.1-.12*k),k*5.+2.)-.4)-.006;
        float tall=(.085+.055*k)*(.7+.65*h1(id*7.+k));
        vec2 f=fir((vec2(uv.x-x,y-foot))/tall,id+k*13.);
        c=mix(c,mix(wood,snow*1.28,f.y*.94),f.x);
      }
      float ground=smoothstep(.0016,-.0016,y-line);
      float under=max(0.,line-y);
      vec3 lay=snow*(1.05-1.5*under-.16*n2(vec2(uv.x*6.+k*9.,y*26.)))+vec3(.2,.24,.28)*exp(-under*46.);
      lay+=step(.986,h2(floor(uv*420.)+k))*.3*(.5+.5*sin(time*2.+h2(floor(uv*420.))*60.));
      c=mix(c,lay*mix(.86,.6,k/3.),ground);
    }
    // Darker toward the bottom, where the controls are.
    c*=mix(.42,1.,smoothstep(-.02,.27,y));
    float far=flakes(uv,30.,.028,.13,1.)*.45+flakes(uv,19.,.042,.13,2.)*.6+flakes(uv,12.,.06,.11,3.)*.75;
    c+=vec3(.86,.92,1.)*far*.6;
    near=flakes(uv,8.,.085,.085,4.)*.8+flakes(uv,4.6,.12,.075,5.)*.55;
  }else if(kind<4.5){
    // Christmas: lamps out of focus, lit trees on both sides, a string of
    // colored bulbs and a little snow.
    c=mix(low*.8,top,smoothstep(.05,.9,y));
    c+=glow*.72*exp(-dot(uv*vec2(.7,1.),uv*vec2(.7,1.))*4.6);
    float haze=smoothstep(.12,.5,y);
    c+=(lamps(uv+vec2(.004*time,0.),5.2,1.)*.2+lamps(uv+vec2(.31,.17),8.5,20.)*.16)*haze;
    float rise=ridge(uv.x*.9,3.);
    float line=.13+.05*rise;
    for(int i=0;i<4;i++){
      float k=float(i),side=mod(k,2.)<.5?-1.:1.;
      bool big=k>1.5;
      float tall=big?.6:.42;
      vec2 foot=vec2(side*(half_-(big?.075:.27)),line-(big?.05:.012));
      if(!big&&half_<.42)continue;
      vec2 q=(vec2(uv.x,y)-foot)/tall;
      vec2 f=fir(q,k*17.+3.);
      vec3 needles=mix(vec3(.02,.085,.05),vec3(.05,.17,.095),n2(q*vec2(70.,90.)));
      c=mix(c,mix(needles,vec3(.5,.6,.68),f.y*.5),f.x);
      // Bulbs hang on slanting garlands.
      vec2 g=vec2(q.x*15.,q.y*15.+q.x*4.);
      vec2 id=floor(g);float r=h2(id+k*7.);
      if(q.y>.06&&q.y<.93){
        float in_=fir((id+.5-vec2(0.,(id.x+.5)/15.*4.))/15.,k*17.+3.).x;
        float d=length(fract(g)-.5);
        vec3 bulb=r<.27?vec3(1.,.16,.14):r<.47?vec3(.25,.95,.42):r<.8?vec3(1.,.74,.3):vec3(.4,.65,1.);
        float beat=.55+.45*sin(time*(.8+r*1.6)+r*50.);
        c+=bulb*in_*step(.3,h2(id*1.7+k))*(smoothstep(.17,.07,d)*1.1+.24*exp(-d*6.))*beat;
      }
      // The star on top.
      vec2 s=q-vec2(0.,1.02);
      float a=atan(s.x,s.y),rad=length(s);
      // Straight edges between long and short points.
      float w=abs(mod(a+.62832,1.25664)-.62832);
      vec2 e=rad*vec2(cos(w),sin(w));
      float star=(.014*.5878*(.036-e.x)-(.036-.014*.809)*e.y)/length(vec2(.014*.5878,.036-.014*.809));
      c+=vec3(1.,.82,.4)*(smoothstep(-.001,.0012,star)+.35*exp(-rad*16.)+.1*exp(-rad*5.));
    }
    // Garland of bulbs across the top.
    float span=.46;
    float t=fract(uv.x/span+.5)-.5;
    float rope=.485-.052*(1.-4.*t*t)+.004*sin(uv.x*20.);
    float ry=uv.y-rope;
    c=mix(c,vec3(.02,.06,.035),smoothstep(.0022,.0009,abs(ry)));
    for(int i=-2;i<=2;i++){
      float bi=floor(uv.x*22.)+float(i);
      float x=(bi+.5)/22.,bt=fract(x/span+.5)-.5;
      vec2 b=uv-vec2(x,.4725-.052*(1.-4.*bt*bt));
      float br=h1(bi*1.3+2.);
      vec3 bulb=br<.27?vec3(1.,.17,.15):br<.5?vec3(.25,.95,.42):br<.78?vec3(1.,.74,.32):vec3(.42,.66,1.);
      float on=.6+.4*sin(time*1.4+bi*1.9);
      float bd=length(b*vec2(1.25,.86));
      c+=bulb*on*(smoothstep(.0085,.006,bd)*.95+.3*exp(-bd*60.));
    }
    // Snow on the ground, warm where the lights fall on it.
    float ground=smoothstep(.002,-.002,y-line);
    float under=max(0.,line-y);
    vec3 snow=mix(vec3(.29,.33,.4),vec3(.42,.25,.2),.5+.5*sin(uv.x*7.+1.))*(.95-3.*under)+vec3(.16)*exp(-under*50.);
    c=mix(c,snow*(.9+.2*n2(vec2(uv.x*9.,y*40.))),ground*.93);
    c*=mix(.5,1.,smoothstep(-.02,.16,y));
    float far=flakes(uv,24.,.026,.12,1.)*.4+flakes(uv,14.,.045,.11,3.)*.55;
    c+=vec3(1.,.95,.9)*far*.5;
    near=flakes(uv,7.,.08,.075,4.)*.6;
  }else if(kind<5.5){
    // A meadow at sunrise: mist between the hills and light in the grass.
    float sx=min(half_*.5,.42);
    vec2 sun=uv-vec2(sx,-.085);
    float d=length(sun);
    c=mix(glow*.86,vec3(.42,.2,.36),smoothstep(.36,.62,y));
    c=mix(c,top*.78,smoothstep(.5,1.,y));
    float streak=smoothstep(.45,.8,cloudy(uv*vec2(1.3,6.)+vec2(.01*time,2.)));
    c+=vec3(.5,.24,.2)*streak*smoothstep(.42,.6,y)*smoothstep(1.02,.7,y)*(.25+.6*exp(-d*2.));
    c+=vec3(1.,.62,.32)*(.55*exp(-d*5.5)+.22*exp(-d*1.9))+vec3(1.,.86,.62)*smoothstep(.052,.047,d)*.9;
    for(int i=0;i<4;i++){
      float k=float(i);
      float line=.43-.062*k+(.075-.01*k)*(ridge(uv.x*(.8+.22*k),k*7.+3.)-.42);
      vec3 hill=mix(vec3(.45,.25,.3),vec3(.07,.13,.1),k/3.);
      // A soft edge of trees on the farther hills.
      line+=(.005+.004*k)*n1(uv.x*(90.-14.*k)+k*50.)*step(k,2.5);
      float under=max(0.,line-y);
      hill+=vec3(.85,.46,.28)*exp(-under*(26.+8.*k))*(.34-.06*k)*exp(-abs(uv.x-sx)*1.6);
      hill+=vec3(.62,.36,.33)*smoothstep(.0,.07,under)*(.2-.055*k)*(.6+.6*cloudy(vec2(uv.x*2.+.014*time*(k+1.),y*9.+k)));
      c=mix(c,hill,smoothstep(.0025,-.0025,y-line));
    }
    // Three rows of grass, taller toward the front, with small flowers in it.
    for(int j=0;j<3;j++){
      float k=float(j),w=.0062+.0042*k;
      float base=.215-.085*k;
      vec3 row=vec3(0.);float cover=0.;
      for(int s=-2;s<=2;s++){
        float id=floor(uv.x/w)+float(s),r=h1(id+k*77.);
        float tall=(.05+.035*k)*(.45+.75*r);
        float up=clamp((y-base+.02)/tall,0.,1.);
        float lean=(h1(id*3.+k)-.5)*.05*(1.+k*.5)+.006*sin(time*.9+id*.13+k)*(1.+k);
        float x=(id+.5)*w+lean*up*up;
        float in_=smoothstep(w*.55*(1.-up)+.0006,0.,abs(uv.x-x))*step(y,base-.02+tall);
        vec3 tone=mix(vec3(.02,.05,.03),mix(vec3(.12,.2,.08),vec3(.62,.44,.2),exp(-abs(uv.x-sx)*2.)),up*(.45+.55*r));
        if(in_>cover){cover=in_;row=tone;}
        if(r>.86-.03*k){
          vec2 b=vec2(uv.x,y)-vec2(x+lean*.1,base-.02+tall);
          float q=smoothstep(.0052+.002*k,.002,length(b));
          vec3 petal=r<.92?vec3(1.,.72,.78):r<.965?vec3(1.,.9,.72):vec3(.78,.66,1.);
          if(q>cover*.4){row=mix(row,petal*(.5+.12*k),q);cover=max(cover,q);}
        }
      }
      float ground=smoothstep(.004,-.012,y-base+.004*n1(uv.x*60.));
      c=mix(c,vec3(.018,.042,.026)*(1.3-.25*k),ground);
      c=mix(c,row,cover);
    }
    // Seeds adrift in the light.
    vec2 m=uv*13.+vec2(-.12*time,.1*sin(time*.3)+.05*time);
    vec2 mi=floor(m);float mr=h2(mi+5.);
    c+=vec3(1.,.8,.52)*step(mr,.16)*smoothstep(.06,.0,length(fract(m)-.5-.3*vec2(sin(time*.5+mr*60.),cos(time*.4+mr*90.))))*.6;
    c*=mix(.42,1.,smoothstep(-.02,.24,y));
  }else if(kind<6.5){
    // Rain on a window at night. Every drop holds the street upside down.
    vec3 w=beads(uv+3.,17.,1.)*.9+beads(uv*1.02+7.,31.,40.)*.75;
    vec3 a=runs(uv,9.,3.),b=runs(uv+vec2(.37,.1),14.,60.);
    vec3 r=a.z>b.z?a:b;
    if(r.z>.3)w=r;
    vec2 n=clamp(w.xy,-1.,1.);
    float wet=clamp(w.z,0.,1.);
    // The glass is misted. Drops wipe it clear.
    vec3 mist=street(uv)*.62+vec3(.045,.06,.078);
    vec3 clear_=street(uv-n*.34);
    c=mix(mist,clear_*1.12,wet);
    c+=vec3(.7,.82,.95)*wet*(.42*pow(max(0.,dot(n,normalize(vec2(-.5,.8)))),5.)-.16*pow(max(0.,-n.y),2.));
    c*=mix(.55,1.,smoothstep(-.02,.2,y));
  }else{
    // Cherry trees at dusk: a low moon, boughs in flower and loose petals.
    c=mix(low,glow*.8,smoothstep(0.,.42,y));
    c=mix(c,top,smoothstep(.36,1.,y));
    vec2 moon=uv-vec2(min(half_*.52,.46),.2);
    float d=length(moon);
    c+=vec3(1.,.76,.66)*(.2*exp(-d*5.)+.1*exp(-d*2.))+vec3(1.,.9,.8)*.74*smoothstep(.062,.058,d)*(.86+.14*n2(moon*55.));
    c=mix(c,c+vec3(.13,.06,.09),smoothstep(.42,.74,cloudy(uv*vec2(1.4,4.6)+vec2(.01*time,1.)))*smoothstep(.25,.6,y));
    for(int i=0;i<3;i++){
      float k=float(i);
      float line=.3-.07*k+(.09-.012*k)*(ridge(uv.x*(.9+.2*k),k*5.+8.)-.4);
      // Orchards in flower along each ridge.
      float puff=.011*(1.+k*.6)*(smoothstep(.25,.8,n1(uv.x*(26.-5.*k)+k*20.))*.7+.5*n1(uv.x*(70.-12.*k))+.22*n1(uv.x*210.));
      float under=max(0.,line+puff-y);
      vec3 tree=mix(vec3(.44,.21,.33),vec3(.3,.12,.2),k/2.)*(.6+.55*n2(vec2(uv.x*150.,y*170.))+.4*n2(vec2(uv.x*60.,y*70.)));
      vec3 land=mix(vec3(.17,.09,.18),vec3(.05,.03,.07),k/2.);
      c=mix(c,mix(tree,land,smoothstep(-.004,.03,line-y+.012*n1(uv.x*30.))),smoothstep(.002,-.002,y-line-puff));
      c+=vec3(.4,.18,.24)*exp(-under*38.)*(.12-.03*k)*step(y,line+puff);
    }
    // Boughs reach in from the upper corners.
    // The left side, where the name stands, only has them along the top.
    for(int i=0;i<5;i++){
      float k=float(i),side=k<1.5?-1.:1.,j=side<0.?k*.32:k-2.;
      vec2 from=vec2(side*(half_+.05),.42-.13*j);
      vec2 to=vec2(side*(half_*(.42+.17*j)),.51-.2*j);
      vec2 sway_=vec2(0.,.004*sin(time*.6+k*2.));
      vec2 q=bough(uv+sway_,from,to,.035-.05*mod(k,2.));
      c=mix(c,vec3(.075,.035,.05),smoothstep(.0085*(1.15-q.y),.0055*(1.1-q.y),q.x));
      if(q.x>.09)continue;
      for(int l=0;l<3;l++){
        float cells=l==0?33.:l==1?27.:21.,turn=.45+1.07*float(l)+.6*k;
        // Each layer lies on a turned grid, so no rows show.
        mat2 lay=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
        vec2 g=lay*(uv+sway_)*cells+k*3.7+float(l)*9.3,id=floor(g);
        float r=h2(id+k);
        vec2 mid=((id+.5+.22*(vec2(h2(id+2.),h2(id+4.))-.5)-k*3.7-float(l)*9.3)/cells)*lay-sway_;
        float reach=bough(mid+sway_,from,to,.035-.05*mod(k,2.)).x;
        if(reach>.056*(.25+.95*h2(id+9.))||r<.3)continue;
        vec2 f=blossom((uv-mid)*cells/(.3+.09*r),r*6.);
        vec3 pet=mix(vec3(.72,.33,.48),vec3(1.,.76,.83),.2+.8*r)*(l==0?.55:l==1?.74:.92)*(side<0.?.42:1.);
        pet=mix(pet,vec3(.72,.16,.34),f.y*.75);
        c=mix(c,pet,min(1.,f.x*1.1));
      }
    }
    // Petals on the wind.
    for(int i=0;i<3;i++){
      float k=float(i),cells=6.+4.*k;
      vec2 q=uv+vec2(-.035*time-.03*sin(time*.4+k),(.045+.012*k)*time);
      q*=cells;vec2 id=floor(q);float r=h2(id+k*19.);
      if(r>.34)continue;
      float a=time*(.5+r*2.)+r*50.;
      vec2 e=fract(q)-.5-.24*vec2(sin(a*.7),cos(a*.5));
      e=mat2(cos(a),-sin(a),sin(a),cos(a))*e;
      e.y/=.35+.65*abs(sin(a*.8));
      float s=.1+.05*r*3.;
      c=mix(c,vec3(1.,.66,.76)*(.86-.16*k),smoothstep(s,s*.6,length(e*vec2(1.,1.7)))*.85);
    }
    c*=mix(.5,1.,smoothstep(-.02,.2,y));
  }
  gl_FragColor=vec4(c,near);
}`
