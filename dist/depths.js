import {clamp,halo,rand,tau,gradient} from './horizon.js'
import {ease} from './sequence.js'

// Anchor the coach to the platform at immersion, even if the visitor walks away.
export function submerged(start,age,gentle=false){
  // Drift slowly once the underside reaches the viewer, including a held shot.
  const t=gentle?6:Math.max(0,Math.min(9.94,age))
  const bob=gentle?6:age
  const approach=ease(.65,8.8,t),over=ease(6.1,13.8,t)
  const x=11.2-6.2*approach-.94*over+.18*Math.sin(.79*bob)
  const z=start+18.1-13.7*approach-12.9*over
  const lift=1.14+1.54*approach+3.42*ease(5.5,12.2,t)+.18*Math.sin(.91*bob)
  return {x,z,lift,light:ease(.46,2.12,t)*(1-.66*over)}
}
export function platform(s,v,t,omen){
  if(omen<=0)return
  for(let i=-1;i<=7;i++){
    const z=2+(Math.floor(v.z/7)+i)*7
    const a=ease(.11+(6-i)*.09,.24+(6-i)*.09,omen)
    if(!a)continue
    for(let x of [-3.2,.9]){
      v.tube([x,4.87,z+1],[x,4.87,z+4.9],.118,'rgba(6,18,28,'+a+')')
    }
  }
}
export function headlight(v,x,y,z,intensity,wet){
  const c=v.c,q=v.point(x,y,z)
  if(!q||q[2]<.65||intensity<.01)return
  const r=v.f/q[2],tint=wet?'#a9fbff':'#ffe2ac'
  c.save();c.globalCompositeOperation='screen'
  const spill=v.point(x+(wet?-.76:0),wet?y-.94:.03,z-Math.min(4,q[2]*.5))
  if(spill){
    const beam=c.createLinearGradient(q[0],q[1],spill[0],spill[1])
    beam.addColorStop(0,tint);beam.addColorStop(1,wet?'#6dfaff00':'#ffe3b410')
    c.globalAlpha=intensity*(wet?.43:.21);c.fillStyle=beam
    c.beginPath();c.moveTo(q[0]-.17*r,q[1]);c.lineTo(q[0]+.17*r,q[1])
    c.lineTo(spill[0]+1.29*r,spill[1]);c.lineTo(spill[0]-1.29*r,spill[1]);c.fill()
    if(!wet)halo(c,spill[0],spill[1],r*2.38,tint,.9,.38)
  }
  c.globalAlpha=intensity
  halo(c,q[0],q[1],r*1.96,tint,wet?.86:.42)
  halo(c,q[0],q[1],r*.55,'#f9ffff',.99,.55)
  c.fillStyle='#fffcea';c.beginPath();c.ellipse(q[0],q[1],.145*r,.046*r,0,0,tau);c.fill()
  c.restore()
}
export function brine(v,t,age,hero,economy){
  const {c,w,h}=v,rng=rand(506)
  c.save()
  // Suspended sediment obscures the distant city. Leave a shaft of light
  // behind the approaching coach, then reveal the mass between its lamps.
  const fog=gradient(c,0,h,[[0,'#04617888'],[.43,'#0030475e'],[1,'#001321a6']])
  c.fillStyle=fog;c.fillRect(0,0,w,h)
  const veil=1-ease(1.4,5.1,age)
  c.globalAlpha=.93*veil;c.fillStyle='#021a2a';c.fillRect(0,0,w,h)
  c.globalAlpha=1;c.globalCompositeOperation='screen'
  const m=Math.min(w,h)
  const brightness=.5+.5*ease(1.4,6,age)
  halo(c,w*.72,-.13*h,m*1.23,'#4eb7bb',.55*brightness)
  for(let k=0;k<32;k++){
    const x=w*(rng()*1.4-.2)+m*.041*Math.sin(t*.49+k)
    const span=m*(.01+.16*rng()**4)
    const g=gradient(c,-.1*h,h*(.4+.65*rng()),[[0,'#a9f5ee'],[1,'#318aa000']])
    c.globalAlpha=(.016+.09*rng())*brightness;c.fillStyle=g
    c.beginPath();c.moveTo(x,0);c.lineTo(x+span,0);c.lineTo(x-m*.48+span*1.8,h);c.lineTo(x-m*.48,h);c.fill()
  }
  for(let i=0;i<(economy?96:230);i++){
    const z=rng(),x=w*rng()+m*.034*Math.sin(t*.39+i),y=h*((rng()+1-t*(.008+.097*z)%1)%1)
    const r=.4+m*.0031*z**5
    c.globalAlpha=(.12+.29*z)*brightness;c.fillStyle='#76cfdb'
    c.beginPath();c.ellipse(x,y,r,r*(.61+.24*Math.cos(i+t)),i+t*.3,0,tau);c.fill()
    if(r>1.3){c.fillStyle='#ffffff';c.fillRect(x-r*.55,y-r*.46,r*.73,.82)}
  }
  c.restore()
  for(let k of [-1,1])headlight(v,hero.x+k*1.19,hero.lift+.83,hero.z,hero.light,true)
}
