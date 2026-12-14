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
  if(!q||q[2]<.65||intensity<.01||wet&&v.z>z)return
  const r=v.f/q[2],tint=wet?'#a9fbff':'#ffe2ac'
  c.save();c.globalCompositeOperation='screen'
  const spill=v.point(x+(wet?-.76:0),wet?y-.94:.03,z-Math.min(4,q[2]*.5))
  if(spill){
    // Integrate a feathered cone along the beam. The joints of a filled
    // trapezoid show up like cardboard when the lamps pass close to the lens.
    const reach=Math.min(v.h*.23,r)
    for(let j=0;j<9;j++){
      const u=j*.125
      halo(c,q[0]+u*(spill[0]-q[0]),q[1]+u*(spill[1]-q[1]),reach*(.38+u*1.48),
        tint,intensity*(wet?.091:.056)*(1-.79*u),.59)
    }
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
  const fog=gradient(c,0,h,[[0,'#00435c14'],[.45,'#07344926'],[1,'#00132192']])
  c.fillStyle=fog;c.fillRect(0,0,w,h)
  const veil=1-ease(.42,3.38,age)
  c.globalAlpha=.93*veil;c.fillStyle='#021a2a';c.fillRect(0,0,w,h)
  c.globalAlpha=1;c.globalCompositeOperation='screen'
  const m=Math.min(w,h)
  const brightness=.5+.5*ease(1.4,6,age)
  const sun=v.point(v.x+34,v.y+48,v.z+27)
  if(sun)halo(c,sun[0],sun[1],m*.82,'#7adacf',.23*brightness)
  // Bubbles emerge from the four wheel wells and the vents on the roof.
  // Every droplet follows the coach position at release, not its current pose.
  const bubbles=rand(328),now=submerged(0,age)
  for(let i=0;i<(economy?92:202);i++){
    const life=(bubbles()+t*(.19+bubbles()*.13))%1
    const origin=submerged(0,Math.max(0,age-life*3))
    const trail=origin.z-now.z
    const side=i%2?1:-1
    const x=hero.x+side*1.54+life*(.32*Math.cos(i+2*t)+.36*Math.sin(t+i*7))
    const y=hero.lift+(i%3?.45:3.71)+life*(3.8+3.7*bubbles())
    const z=hero.z+(i%4<2?1.85:8.8)+trail+.67*bubbles()
    const point=v.point(x,y,z),radius=bubbles()
    if(!point||point[2]<1.1||point[0]<0||point[0]>w||point[1]<0||point[1]>h)continue
    const [u,b,d]=point,r=clamp(v.f*(.006+.039*radius**4)/d,.52,6)
    c.globalAlpha=.65*(1-life)*brightness*ease(.24,1.5,age)
    c.lineWidth=Math.max(.5,r*.15)
    c.strokeStyle='#90f4ef';c.beginPath();c.ellipse(u,b,r,.8*r,i+t*.64,.2,5.98);c.stroke()
    c.fillStyle='#edffff';c.fillRect(u-.48*r,b-.66*r,.72*r+.36,.42*r+.33)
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
