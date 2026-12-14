import {rand,clamp,halo,tau} from './skyfield.js'
import {ease} from './sequence.js'

// Registration marks, ink bars and interrupted columns on a curling proof.
// Each leaf is bent about a rotating spine, lit differently on its two faces.
export function proof(v,x,y,z,span,twist,roll,n){
  const c=v.c
  const sx=Math.cos(roll),sy=Math.sin(roll)
  const phase=Math.cos(twist),slope=Math.sin(twist)
  const warm=x<0
  const at=(s,t)=>{
    const curl=.48*Math.sin(1.7*t+twist)*s*s+.24*Math.sin(3*t+roll)
    const across=span*(phase*s+slope*curl)
    return [x+sx*across-sy*t*span,y+sy*across+sx*t*span,z+span*(phase*curl-slope*s)]
  }
  const a=v.point(x,y,z)
  if(!a||a[2]<1.2||a[0]<-100||a[0]>v.w+100||a[1]<-100||a[1]>v.h+100)return
  const flat=Math.abs(phase)
  c.save()
  for(const s of [-1,1]){
    const pts=[]
    for(const d of [s*.72,0])for(let i=0;i<5;i++)pts.push(at(d,d===0?1-i*.5:-1+i*.5))
    const shade=clamp(.64+.24*slope*s+.16*flat,.36,1)
    v.poly(pts,warm?'rgb('+[235,178,144].map(a=>Math.round(a*shade))+')':
      'rgb('+[154,221,241].map(a=>Math.round(a*shade))+')')
  }
  if(flat>.27&&span*v.f/a[2]>6){
    for(let k=0;k<6;k++){
      const j=.7-k*.24
      v.tube(at(-.55,j),at(k%3===0?.23:.54,j+.01),span*(k?.032:.12),k===0&&n%2?'#d25539':'#23304499')
    }
    v.tube(at(-.63,-.88),at(.63,-.88),span*.048,'#fff3d2')
  }
  c.restore()
}

export function printLift(v,p,t){
  const c=v.c
  const age=p.since
  const energy=ease(.04,1.9,age)*(1-ease(6.1,9.7,age))
  const r=rand(12345)
  c.save()
  // Project the two ribbons of wet reflected neon with the same curvature
  // as both road meshes. Avoid a second, screen-aligned vanishing point.
  const {fold,turnDistance}=v
  v.fold=true;v.turnDistance=62*(1-ease(0,1,p.fold??1))
  c.globalCompositeOperation='screen'
  const pulse=6+11.7*age
  for(let k=4;k<76;k++){
    const z=Math.floor(v.z)+k
    const crest=Math.exp(-Math.abs(pulse-k)*.235)*energy
    for(let side of [-1,1]){
      const hue=side<0?'#ff683c':'#44d9ff'
      const az=1.78+.44*Math.sin(z*1.12+side*.75)
      const q=v.point(az*side,.108,z)
      if(!q||q[2]<3||q[1]<-.26*v.h||q[1]>v.h)continue
      const light=.5+.5*Math.sin(z*.96+side*2.04+.36*Math.sin(t*.6))
      const radius=v.f/q[2]
      halo(c,q[0],q[1],radius*(1.65+.8*crest),hue,.12*light+.19*crest,.55)
      for(let j=0;j<(p.economy?3:7);j++){
        const x=(az+.74*Math.sin(z*5.42+j*41))*side
        const a=z+j*.124+.07*Math.sin(z*18.51)
        c.globalAlpha=(.12*light+.4*crest)*(.36+.64*Math.cos(z*j+1)**2)
        v.tube([x,.135,a],[x+side*.023,.135,a+.26+.25*Math.sin(z*3.56+j)],.028+.02*Math.sin(j*31+z),hue)
      }
      c.globalAlpha=1
      if(crest>.035&&k%3===0){
        v.glow(side*3.24,2.38,z,3.25,hue,crest*.5)
        v.glow(side*2.94,.14,z,1.15,'#ffefce',crest*.58)
      }
    }
  }
  c.restore()
  v.fold=fold;v.turnDistance=turnDistance
  // Pages peel off the pavement in a wave and settle on the ceiling.
  // Recycle at the far end of each physical block, not on camera turns.
  const count=p.economy?58:95
  for(let i=0;i<count;i++){
    const side=i%2?1:-1
    const seed=r()*36
    const z=seed+36*Math.round((v.z+5-seed)/36)
    const start=.21+1.42*r()+.05*(seed%7)
    const duration=5.25+r()*3.45
    const theta=r()*tau,span=.106+.253*r()**2
    const u=i%6===0?(r()+age/(duration*1.54))%1:(age-start)/duration
    if(u<=0||u>=1||z<v.z-7)continue
    const lift=ease(.02,.99,u)
    const width=span*ease(0,.14,u)*(1-ease(.89,1,u))
    if(width<.008)continue
    const x=side*(2.58-1.77*Math.sin(u*Math.PI))+.74*Math.sin(theta+14*u)
    const y=.15+lift*29.68
    proof(v,x,y,z+1.46*Math.sin(theta+u*7),width,theta+u*13,theta+u*6.6,i)
  }
}
