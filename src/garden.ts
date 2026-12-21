import { CubicBezierCurve3 } from 'three'
import { Cloud, rgb, v, frame, abs, sat, pow, sin, cos, PI, tau, sqrt, smooth, type V } from './particles'

export const exhibits = [
  ['Lily','Stargazer Lily','Lilium orientalis'],
  ['Rose','Garden Rose','Rosa × hybrida'],
  ['Spider Lily','Spider Lily','Lycoris radiata'],
  ['Sunflower','Sunflower','Helianthus annuus'],
  ['Lavender','Lavender','Lavandula angustifolia'],
  ['Hydrangea','Hydrangea','Hydrangea macrophylla'],
  ['Bouquet','Mixed Bouquet','Flora composita']
]
const up=v(0,1,0), gold=rgb(0xffbb42), cream=rgb(0xfff4bc)
const pink=rgb(0xff97bd), white=rgb(0xffedf8)
class Garden extends Cloud {
  tube(curve:CubicBezierCurve3,r:number,c:V,end:V=c, taper=1){
    const steps=Math.ceil(curve.getLength()*86)
    for(let i=0;i<=steps;i++){
      const t=i/steps,pt=curve.getPoint(t),{ray}=frame(curve.getTangent(t))
      const color=c.clone().lerp(end,t)
      for(let k=0;k<(r*220+2)*this.density;k++){
        const a=this.rand()*tau,dir=ray(a)
        const pt2=pt.clone().addScaledVector(dir,r*(1+(taper-1)*t))
        this.put(pt2,color,.68+this.rand()*.7,.77+.32*this.rand()+.4*dir.dot(v(-.6,.5,.5)))
      }
    }
  }
  stem(p:V,base=0,r=.045,bend=-.3){
    const bottom=v(base,-4,-.32),d=p.clone().sub(bottom)
    const path=new CubicBezierCurve3(bottom,bottom.clone().addScaledVector(d,.42).add(v(bend,0,0)),
      p.clone().add(v(bend*.55,-d.y*.28,0)),p)
    this.tube(path,r,rgb(0x21674b),rgb(0x8aa642),.72)
    return path
  }
  leaf(start:V,delta:V,w:number,arch:number,roll=0){
    const dir=delta.clone().normalize(), side=v().crossVectors(v(0,0,1),dir).normalize().applyAxisAngle(dir,roll)
    const count=delta.length()*w*6400*this.density
    const edge=rgb(0xbade86),green=rgb(0x56dba2)
    for(let i=0;i<count;i++){
      const t=this.rand(),s=this.jitter(),b=sin(t*PI),m=abs(s)
      const pos=start.clone().addScaledVector(delta,t).addScaledVector(side,s*w*pow(b,.85)*(1.3-.75*t))
      pos.y+=arch*b
      pos.z+=w*b*(m*.46+.4*s*sin(t*5)+.2*cos(s*3))+.07*b
      const c=rgb(0x115545).lerp(green,.26+.29*s+.19*cos(t*5)+.23*sin(7*t+s))
      c.lerp(edge,.53*pow(m,18)+.48*Math.exp(-m*36)+.22*t)
      const l=(.67+this.rand()*.56+.08*sin(s*54))*(.46+.57*t)
      this.put(pos,c,.62+this.rand()*.74,l)
      if(m>.91&&this.rand()<.21) this.dust(pos,green,.13)
    }
  }
  bud(p:V,dir:V,size:number){
    const {n,ray}=frame(dir),mint=rgb(0xc3e375)
    for(let i=0;i<12000*size*this.density;i++){
      const t=this.rand(),a=this.rand()*tau,b=pow(sin(PI*t),.72)
      const pos=ray(a).multiplyScalar(b*size*.2*(1.18-.44*t+.09*cos(a*6))).addScaledVector(n,size*1.4*t).add(p)
      const c=rgb(0x3c7437).lerp(mint,.22+.21*sin(a)+.24*cos(a*6)).lerp(pink,smooth(.45,.94,t)*.91)
      this.put(pos,c,.75+this.rand()*.45,.8+this.rand()*.42)
    }
  }
  lily(p:V,axis:V,r:number,phase:number){
    const {n,ray}=frame(axis)
    const magenta=rgb(0xf41954), wine=rgb(0x970033),throat=rgb(0xffd356)
    for(let k=0;k<6;k++){
      const a=phase+k*PI/3+this.jitter()*.08,rad=ray(a),side=ray(a+PI/2)
      const wide=k%2===0, length=r*(.91+.15*this.rand()),wave=this.rand()*tau
      const curl=(wide?.86:.68)+this.jitter()*.14, twist=this.jitter()*.24
      // Irregular dark freckles concentrated in the throat of each tepal.
      const spots=Array.from({length:58},()=>[.14+this.rand()*.48,this.jitter()*.7,.015+this.rand()*.031])
      const count=length*length*(wide?5500:4050)*this.density
      for(let i=0;i<count;i++){
        const t=this.rand(),s=this.jitter(),m=abs(s),b=sin(t*PI)
        const w=(wide?.328:.243)*pow(b,.74)*(.64+.72*t)
        const u=t*(.48+.66*t)-.16*pow(t,7)-.12*m*m*b
        const h=t*(wide?1.37:1.15)-curl*pow(t,2.98)-.57*pow(t,7)
          +b*(.097*m*m-.037*Math.exp(-m*10)+s*twist*t+.019*sin(s*12+t*6+wave))
          +pow(m,3)*b*(.027*sin(t*37+wave)+.019*sin(t*63+wave))
        const pos=p.clone().addScaledVector(rad,length*u).addScaledVector(n,length*h)
          .addScaledVector(side,length*(s*w+.065*sin(t*4+wave)*t))
        const rim=smooth(.71,.997,m+.09*sin(t*14+wave)+.09*t)+smooth(.89,1,t)
        const c=wine.clone().lerp(magenta,smooth(0,.52,t)*.9+.1)
        c.lerp(throat,1-smooth(.055,.28,t+.13*m)).lerp(pink,sat(.2*t+.28*m+.13*sin(13*s+2*t)))
        c.lerp(white,sat(rim*.96+.24*Math.exp(-m*31)))
        let lit=(.86+.21*sin(t*5+wave+.9*s)+.08*cos(8*s+t*6)+.067*sin(s*44+t*6)+.036*sin(s*133+t*15))
          *(.67+.57*this.rand())*(.73+.3*smooth(.1,.46,t))*(wide?1.07:.92)
        if(t<.69 && m<.78) for(const [x,y,sz] of spots){
          if(abs(x-t)<sz && ((x-t)*1.65)**2+((y-s)*.8)**2<sz*sz){lit*=.21;break}
        }
        this.put(pos,c,.7+.73*this.rand(),lit)
        if(this.rand()<.014+rim*.11) this.dust(pos,white.clone().lerp(pink,.55),.19+.09*rim)
      }
    }
    for(let k=0;k<7;k++){
      const a=k*2.4,dir=ray(a),len=(k===6?.92:.62+this.rand()*.19)*r
      const tip=p.clone().addScaledVector(n,len).addScaledVector(dir,k===6?.035:r*(.17+this.rand()*.15)).addScaledVector(up,.16*r)
      const c1=p.clone().addScaledVector(n,len*.39)
      this.tube(new CubicBezierCurve3(p,c1,tip.clone().addScaledVector(up,-.2*r),tip),r*.009,throat,cream,.62)
      this.oval(tip,ray(a+1.37),r*(k===6?.036:.082),r*.025,k===6?cream:rgb(0xff9325),750*r)
      for(let j=0;j<80;j++) this.dust(tip,gold,.17*r)
    }
  }
  rose(p:V,axis:V,r:number){
    const {n,ray}=frame(axis)
    for(let k=0;k<32;k++){
      const a=k*2.39996,layer=pow((k+1)/32,.92),twist=this.jitter()*.22
      const count=(1400+4600*layer)*r*this.density
      for(let i=0;i<count;i++){
        const t=this.rand(),s=this.jitter(),b=sin(PI*t),m=abs(s)
        const angle=a+s*(.85+.38*pow(t,.4)-.44*layer)+(.64-layer*.2)*t
        const lip=pow(t,5)
        const f=.09+layer*.66
        const radius=f*(.24+.69*pow(t,.46)+.39*lip)+.078*(s+1)*t+.026*sin(6*s+a)*lip
        const h=(1.12-.56*layer)*pow(t,.74)+.25*b-.22*m*m*t+twist*s*t+.04*sin(7*s+a)*lip
        const pos=ray(angle).multiplyScalar(radius*r).addScaledVector(n,h*r).add(p)
        const c=rgb(0x570221).lerp(rgb(0xec123e),.09+.91*pow(t,1.75)).lerp(rgb(0xff8187),lip*.85+.13*layer)
        c.lerp(white,pow(t,44)*.72)
        this.put(pos,c,.7+.66*this.rand(),(.75+.54*this.rand())*(.86+.21*sin(angle+3*t)))
        if(t>.94 && this.rand()<.45)this.dust(pos,pink,.12)
      }
    }
  }
  spider(p:V,axis:V,r:number){
    const {n,ray}=frame(axis),red=rgb(0xff3b25)
    for(let k=0;k<8;k++){
      const a=k*tau/8,d=ray(a),q=p.clone().addScaledVector(d,r*.32).addScaledVector(n,r*.19)
      this.tube(new CubicBezierCurve3(p,p,q,q),r*.018,rgb(0xbf4522),red)
      for(let j=0;j<6;j++){
        const b=a+this.jitter()*1.15,dir=ray(b),side=ray(b+PI/2),length=r*(.54+.28*this.rand())
        for(let i=0;i<1420*r*this.density;i++){
          const t=this.rand(),s=this.jitter()
          const pos=q.clone().addScaledVector(dir,length*(t+.14*sin(t*6)))
            .addScaledVector(n,length*(.44*sin(t*4)+.038*sin(36*t+s)))
            .addScaledVector(side,length*(.09*s*sin(PI*t)+.12*sin(t*8+b)))
          const c=red.clone().lerp(rgb(0xffaaaa),pow(abs(s),7)*.72)
          this.put(pos,c,.85+this.rand()*.55,.56+this.rand()*.69)
          if(this.rand()<.04)this.dust(pos,red,.18)
        }
        const tip=q.clone().addScaledVector(dir,r*(.68+this.rand()*.45)).addScaledVector(n,r*(.47+.44*this.rand()))
        const c1=q.clone().addScaledVector(n,r*.72)
        const c2=tip.clone().addScaledVector(dir,-.15*r).addScaledVector(n,-.47*r)
        this.tube(new CubicBezierCurve3(q,c1,c2,tip),.009*r,red,rgb(0xff7943),.48)
        this.oval(tip,side,r*.036,r*.016,gold,140)
      }
    }
  }
  sunflower(p:V,axis:V,r:number){
    const {n,ray}=frame(axis)
    for(let k=0;k<59;k++){
      const a=k*2.4,d=ray(a),side=ray(a+PI/2),len=.57+.19*this.rand(),wave=this.jitter()*.13
      for(let j=0;j<1450*r*this.density;j++){
        const t=this.rand(),s=this.jitter(),b=sin(PI*t)
        const pos=p.clone().addScaledVector(d,r*(.32+t*len)).addScaledVector(side,r*(.12*s*pow(b,.72)+.04*t*sin(5*t+a)))
          .addScaledVector(n,r*((k%3)*.04+wave*t+.088*b-.14*t*t+.035*s*s*b+.018*sin(t*8+s)))
        const c=rgb(0xc15004).lerp(rgb(0xffcd12),smooth(0,.52,t)).lerp(cream,.44*pow(t,3)+.41*pow(abs(s),6))
        this.put(pos,c,.82+this.rand()*.5,(.77+this.rand()*.4)*(.82+.07*(k%3)+.09*sin(s*9+a)))
        if(this.rand()<.039)this.dust(pos,gold,.18)
      }
    }
    for(let k=0;k<1770;k++){
      const t=sqrt(k/1770),d=ray(k*2.39996),pos=p.clone().addScaledVector(d,r*.412*t).addScaledVector(n,r*(.18+.05*t+.042*sin(4*t)))
      const c=rgb(0x401323).lerp(rgb(0x9f4b09),t*.85).lerp(gold,smooth(.72,.94,t))
      this.oval(pos,n,r*(.018+.022*this.rand()),r*.011,c.multiplyScalar(.59+.67*this.rand()),16*r)
    }
  }
  // Small cupped florets shared between the compact and spiked inflorescences.
  floret(p:V,axis:V,r:number,c:V,petals:number,count:number){
    const {n,ray}=frame(axis)
    for(let j=0;j<petals;j++){
      const a=tau*j/petals+p.x*6,d=ray(a),side=ray(a+PI/2)
      for(let i=0;i<count*this.density;i++){
        const t=this.rand(),s=this.jitter()
        const pos=p.clone().addScaledVector(d,r*t*(1-.24*s*s))
          .addScaledVector(side,r*.51*s*pow(sin(PI*t),.58))
          .addScaledVector(n,r*t*(.35+.18*s*s+.13*cos(a)))
        const tint=c.clone().lerp(white,.48*pow(t,5)+.15*abs(s))
        this.put(pos,tint,.71+this.rand()*.62,(.56+.47*this.rand())*(.6+.61*t))
        if(this.rand()<.026)this.dust(pos,tint,.09)
      }
    }
    this.oval(p.clone().addScaledVector(n,r*.16),n,r*.14,r*.13,cream,count*.46)
  }
  hydrangea(p:V,r:number,hue=0){
    for(let i=0;i<152;i++){
      const y=1-i/89,a=i*2.4,l=sqrt(1-y*y),d=v(l*cos(a),y,l*sin(a))
      const pos=d.clone().multiplyScalar(r*(.8+this.rand()*.09)).add(p)
      const color=rgb(0x5751fb).lerp(rgb(0x69eeff),sat(.5*y+.74*this.rand()))
        .lerp(rgb(0xff80da),sat(hue+.29*this.jitter()))
      this.floret(pos,d,r*(.16+this.rand()*.088),color,4,145*r)
    }
  }
  lavender(tip:V,base:number,length:number){
    const path=this.stem(tip,base,.026,tip.x*.21)
    for(let k=0;k<12;k++){
      const t=1-k*length/12/(tip.y+4),q=path.getPoint(t)
      for(let j=0;j<6;j++){
        const a=tau*j/6+k*.9,dir=v(cos(a),.56+this.rand(),sin(a)).normalize()
        const r=.061+.074*sqrt(k/12)
        const pos=q.clone().addScaledVector(dir,r*1.26)
        const c=rgb(0x6932ed).lerp(rgb(0xeab6ff),this.rand()*.57+.21)
        this.oval(pos,dir,r*1.36,r*.65,c,160)
        this.floret(pos.addScaledVector(dir,r),dir,r*.81,c,5,37)
      }
    }
  }
  grow(id:number){
    const stalk=(p:V,base=0,bend=-.3)=>this.stem(p,base,.051,bend)
    function plant(g:Garden,p:V,axis:V,r:number,phase:number,base:number){
      const s=g.stem(p,base,.049,-.37)
      g.lily(p,axis,r,phase)
      return s
    }
    if(id===0){
      const q=v(1.05,1.91,-1.32)
      const branch=stalk(q,.16,.3)
      this.bud(q,v(.64,1,.05),1.58)
      this.leaf(branch.getPoint(.7),v(1.78,1.24,.25),.24,.43,.6)
      const stem=plant(this,v(-1.33,1.77,-1.04),v(-.79,.51,.52),2.02,1.51,-.1)
      const front=plant(this,v(.38,.25,.08),v(.08,.43,1),2.66,.33,.05)
      this.leaf(stem.getPoint(.32),v(-2.34,1.9,.7),.25,.78,.7)
      this.leaf(stem.getPoint(.52),v(-1.49,1.35,-.5),.19,.22,.1)
      this.leaf(front.getPoint(.21),v(2.92,1.72,.24),.31,.82,-.43)
      this.leaf(front.getPoint(.13),v(-1.58,1.21,.85),.17,.44,-.75)
      this.leaf(front.getPoint(.34),v(1.48,2.22,.48),.24,.34,.24)
    }else if(id===1){
      const p=v(-.14,.97,0),s=stalk(p)
      this.rose(p,v(-.19,.56,1),2.48)
      const b=v(1.8,-.52,-.83)
      stalk(b,.07,.42)
      this.rose(b,v(.65,1,.41),1.03)
      this.leaf(s.getPoint(.39),v(-2.46,1.11,.35),.55,.58,.59)
      this.leaf(s.getPoint(.19),v(1.94,.78,.89),.42,.42,-.5)
    }else if(id===2){
      const p=v(-.23,.99,0)
      stalk(p)
      this.spider(p,v(-.23,.53,1),2.29)
      this.spider(v(1.21,-.47,-.52),v(.86,.29,.57),1.12)
      stalk(v(1.21,-.47,-.52),.08,.14)
    }else if(id===3){
      const p=v(0,.94,0),s=stalk(p)
      this.sunflower(p,v(.29,.3,1),2.74)
      this.leaf(s.getPoint(.32),v(2.34,.75,.2),.62,.7,-.67)
      this.leaf(s.getPoint(.2),v(-2.09,.91,.37),.54,.63,.55)
    }else if(id===4){
      for(let i=-4;i<=4;i++){
        const x=i*.58
        this.lavender(v(x,3.64-abs(i)*.29-(i%2===0?0:1)+this.jitter()*.29,this.jitter()*.68),x*.11,2.4+this.jitter()*.6)
        this.leaf(v(x*.17,-3.31,.01),v(x*.63,1.45+this.rand(),.35),.08,.48)
      }
    }else if(id===5){
      for(const [x,y,z,r,h] of [[-.69,1.74,-.71,1.88,.09],[1.34,.44,.15,1.6,.72],[-1.3,-.34,.7,1.35,.18]]){
        const p=v(x,y,z)
        stalk(p,x*.13)
        this.hydrangea(p,r,h)
      }
      this.leaf(v(0,-2.84,0),v(2.43,1.28,.56),.66,.4,-.48)
    }else{
      const blooms=[v(-.47,1.95,-1.11),v(1.47,.97,.02),v(-1.72,1.08,-.48),v(-1.12,-.33,.45),v(.81,-.8,.74)]
      blooms.forEach((p,i)=>stalk(p,p.x*.12,i%2?.12:-.15))
      this.sunflower(blooms[0],v(-.21,.5,1),1.61)
      this.hydrangea(blooms[1],1.58)
      this.spider(blooms[2],v(-.76,.69,.59),1.23)
      this.lily(blooms[3],v(-.41,.41,1),1.63,.78)
      this.rose(blooms[4],v(.25,.42,1),1.32)
      for(let i=0;i<4;i++)this.lavender(v(.69+i*.44,3.77-i*.24,-1),.07*i,1.67)
      for(const sign of [-1,1]) this.leaf(v(0,-3.21,-.33),v(sign*2.84,2.04,.23),.32,.58)
    }
    const geometry=this.geometry()
    // Two broad lights cast soft shadows into the folds, even during rotation.
    const pos=geometry.getAttribute('position'),col=geometry.getAttribute('tint')
    const shadow=new Float32Array(512*512)
    const indices=new Int32Array(pos.count)
    const depth=new Float32Array(pos.count)
    for(const [x,y,z,amount] of [[-.56,.68,.63,.48],[.7,.38,.72,.34]]){
      const basis=frame(v(x,y,z)),pt=v()
      shadow.fill(-20)
      for(let i=0;i<pos.count;i++){
        pt.fromBufferAttribute(pos,i)
        const key=indices[i]=Math.floor(256+pt.dot(basis.x)*49)+512*Math.floor(256+pt.dot(basis.y)*49)
        depth[i]=pt.dot(basis.n)
        if(depth[i]>shadow[key]) shadow[key]=depth[i]
      }
      for(let i=0;i<pos.count;i++){
        const key=indices[i],d=depth[i]+.08
        let blocked=0
        for(let a=-2;a<=2;a++) for(let b=-2;b<=2;b++)
          if(shadow[key+a*512+b]>d) blocked++
        const light=1-blocked*amount/25
        col.setXYZ(i,col.getX(i)*light,col.getY(i)*light,col.getZ(i)*(.14+.86*light))
      }
    }
    return geometry
  }
}
export function grow(id:number){return new Garden(id===6?.79:1).grow(id)}
