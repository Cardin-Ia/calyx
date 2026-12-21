import { BufferAttribute, BufferGeometry, Vector3 } from 'three'

export const v = (x=0,y=0,z=0) => new Vector3(x,y,z)
export type V = Vector3
export const {sin,cos,pow,sqrt,abs,PI} = Math, tau = PI*2
export const sat = (x:number) => Math.max(0, Math.min(x,1))
export function smooth(a:number,b:number,x:number){
  const f = sat((x-a)/(b-a))
  return f*f*(3-2*f)
}
// Colors are authored in display space, with headroom for the bloom pass.
export function rgb(hex:number){
  return v(hex>>16,(hex>>8)&255,hex&255).multiplyScalar(1/255)
}
export function frame(axis:V){
  const n = axis.clone().normalize()
  const x = v().crossVectors(abs(n.y)>.97 ? v(0,0,1):v(0,1,0),n).normalize()
  const y = v().crossVectors(n,x)
  const ray = (a:number)=>x.clone().multiplyScalar(cos(a)).addScaledVector(y,sin(a))
  return {n,x,y,ray}
}
export class Cloud {
  private data:number[]=[]
  private colors:number[]=[]
  private info:number[]=[]
  constructor(public density=1, private seed=179){}
  rand = () => ((this.seed = (Math.imul(this.seed,1664525)+1013904223)>>>0)/4294967296)
  jitter = () => this.rand()*2-1
  put(p:V,c:V,r=1,l=1){
    this.data.push(p.x,p.y,p.z)
    this.colors.push(c.x*l,c.y*l,c.z*l)
    this.info.push(r,this.rand())
  }
  dust(p:V,c:V,dist:number){
    const s=dist*pow(this.rand(),2.2)
    const q=p.clone().addScaledVector(v(this.jitter(),this.jitter(),this.jitter()),s)
    this.put(q,c,this.rand()<.03 ? -1.2 : .32+this.rand()*.68,.78+this.rand()*.52)
  }
  // Evenly sampled skin of an ellipsoid, including the long pollen sacs.
  oval(p:V,axis:V,length:number,radius:number,color:V,count:number){
    const {n,ray}=frame(axis)
    for(let i=0;i<count*this.density;i++){
      const t=this.jitter(),a=tau*this.rand(), w=sqrt(1-t*t)
      const pos=ray(a).multiplyScalar(w*radius).addScaledVector(n,t*length).add(p)
      this.put(pos,color,.65+this.rand()*.64,.69+.32*this.rand()+.24*sin(a)*w+.14*t)
    }
  }
  geometry(){
    const g = new BufferGeometry()
    for(const [name,array,size] of [['position',this.data,3],['tint',this.colors,3],['info',this.info,2]] as const)
      g.setAttribute(name,new BufferAttribute(new Float32Array(array),size))
    return g
  }
}
