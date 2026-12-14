import {destinations,ease} from './sequence.js'
import {clamp,halo,rand,tau} from './horizon.js'

// Each walk has its own clock. The clock starts after the reveal, even when
// the year was picked on the cover or the visitor entered from the film.
export const lengths=[12,13,9,12]
export class Discovery {
  reset(z=0){
    this.elapsed=0;this.origin=z;this.anchor=null
    this.age=-1;this.level=0;this.speed=0
  }
  constructor(){this.reset()}
  tick(id,year,p,dt,speed,quiet,coachOrigin=this.origin){
    if(year!==destinations[id]||quiet){this.level=0;return false}
    this.elapsed+=dt
    if(this.anchor===null){
      // Let the arriving coach, ticket and first shadow finish their passes.
      const dwell=[16,15,17,14][id]
      if(this.elapsed<9||this.elapsed<dwell&&Math.abs(p.z-this.origin)<16)return false
      this.anchor=p.z;this.age=0
      this.speed=clamp(speed,0,4.75)
      this.wheel=34+65*Math.ceil((p.z+13+this.speed*4.5-34)/65)
      this.gondola=Math.round((-.55-((p.rideTime??0)+3)*.058)*16/tau)*tau/16
      // The same three bays are used when looking back. The coaches never
      // follow the camera or swap positions in the visible part of the street.
      this.firstBay=Math.ceil((Math.max(p.z+12+this.speed*3,coachOrigin+22)-9)/13)
      return true
    }
    this.age+=dt
    const duration=lengths[id]
    this.level=ease(.04,id===2?.85:1.9,this.age)*(1-ease(duration-2.9,duration,this.age))
    return false
  }
}

export function ascent(discovery,z){
  if(!discovery?.level)return 0
  const i=Math.round((z-9)/13)-discovery.firstBay
  if(i<0||i>2)return 0
  const a=discovery.age-i*1.15
  return ease(0,5.7,a)*(1-ease(7,10.6,a))
}

// A low double band crosses the whole river, passing the opposite shore
// before reaching the near rail. Its bearing stays fixed as the visitor turns.
export function penumbra(v,p){
  const {level,age}=p.discovery
  const c=v.c,cs=Math.cos(v.yaw+.92)
  const h=v.f*(.24+.08*cs),line=v.cy+v.f*(-.23+age*.082)
  const tilt=.23*Math.sin(v.yaw+.92)
  c.save();c.globalAlpha=level
  const b=c.createLinearGradient(v.w*.5,line-h,v.w*.5+tilt*h*2,line+h)
  for(const [at,col] of [[0,'#0a274300'],[.19,'#10264245'],[.34,'#051429a8'],[.65,'#031531c1'],[.72,'#091e3972'],[.755,'#17355018'],[.81,'#091f397c'],[1,'#11294600']])b.addColorStop(at,col)
  c.fillStyle=b;c.fillRect(0,0,v.w,v.h)
  c.restore()
}

export function railLight(v,amount,height=1.21){
  if(!amount)return
  const c=v.c
  c.save();c.globalCompositeOperation='screen'
  for(let k=Math.floor(v.z)-12;k<v.z+27;k++){
    const strength=amount*(.61+.39*Math.cos(k*.47-amount*4)**2)
    const low=v.point(-3.55,height,k),high=v.point(-3.55,height,k+1)
    if(!low||!high||Math.min(low[2],high[2])<1.2)continue
    c.globalAlpha=.72*strength;c.strokeStyle='#ffd096';c.lineWidth=clamp(v.f*.028/low[2],.55,4)
    c.beginPath();c.moveTo(low[0],low[1]);c.lineTo(high[0],high[1]);c.stroke()
    if(k%2===0)v.glow(-3.55,height,k,.47,'#ffbd75',.28*strength)
    v.glow(-3.17,.035,k,.78,'#ffb76b',.22*strength,.25)
  }
  c.restore()
}

// Light moves across the surface even if the visitor overtakes the bus.
export function sweep(v,p){
  const age=p.since,energy=ease(.7,2.35,age)*(1-ease(5.75,8.8,age))
  if(!energy)return
  const x=3.8-7.6*ease(1.4,6.7,age),z=v.z+7.8-3.5*ease(2,6,age)
  const c=v.c
  c.save();c.globalCompositeOperation='screen'
  for(let j of [-1,1]){
    const a=v.point(4.55,2.85,z+3+j*1.1),b=v.point(x+j*.86,.04,z)
    if(!a||!b)continue
    const r=v.f/Math.max(1.5,b[2])
    const g=c.createLinearGradient(a[0],a[1],b[0],b[1])
    g.addColorStop(0,'#adfcff00');g.addColorStop(.35,'#99fbff18');g.addColorStop(1,'#beffff42')
    c.fillStyle=g;c.globalAlpha=energy
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0]+r,b[1]);c.lineTo(b[0]-r,b[1]);c.fill()
    halo(c,b[0],b[1],r*1.72,'#79ffff',energy*.54,.19)
    halo(c,b[0],b[1],r*.87,'#cbfffb',energy*.42,.09)
  }
  c.restore()
}

export function tentSite(i,gl){
  const k=(i%5+5)%5
  return {x:[gl?8.72:8.65,11.4,9.8,13.7,8.7][k],
    z:34+65*i-[18,-5,6,-8,13][k],scale:gl?[1,.87,1.16,.82,1.02][k]:1}
}

// A ride emerges from the haze after its predecessor has passed. During
// the blackout the outline of the chosen wheel remains behind the window.
export function rideVisibility(z,viewer,d,carousel=false){
  const distance=Math.abs(z-viewer)
  const reveal=carousel?1-ease(28,43,distance):1-ease(42,64,distance)
  if(carousel||!d?.level||d.wheel!==z)return reveal
  return Math.max(reveal,d.level*ease(1,2.3,d.age))
}

export function cabinPosition(d,clock){
  const angle=d.gondola+clock*.058
  return [-10.8+Math.cos(angle)*7.8,8.58+Math.sin(angle)*7.8,d.wheel]
}

export function lastLight(v,p,gpu){
  const d=p.discovery,c=v.c
  if(!d?.level)return
  // Track one physical gondola as the wheel turns.
  const [x,y]=cabinPosition(d,p.rideTime)
  const z=d.wheel+(v.z<d.wheel?-.62:.62)
  const lamp=v.point(x,y,z)
  c.save()
  c.globalAlpha=d.level*(gpu?.36:.89)
  c.fillStyle='#02091a';c.fillRect(0,0,v.w,v.h)
  const a=d.level*ease(1.06,2.13,d.age)
  if(lamp&&lamp[2]>1.8&&a>0){
    const r=v.f/lamp[2],u=lamp[0],w=lamp[1]
    c.globalCompositeOperation='screen';c.globalAlpha=1
    halo(c,u,w,r*4.8,'#ffa04a',a*.63)
    halo(c,u,w,r*1.12,'#ffc367',a*.95)
    c.fillStyle='#ffdf88';c.globalAlpha=a
    for(const i of [-1,0,1])c.fillRect(u+r*(i*.31-.128),w-.27*r,r*.26,.48*r)
    v.glow(x,.15,z,3.4,'#ff9936',a*.34,.19)
  }
  c.restore()
}

// Droplets lift from the pavement and accelerate towards the inverted road.
// Use the same world coordinates for the rings and trails on both renderers.
export function updraft(v,p){
  const d=p.discovery,c=v.c,r=rand(3874)
  if(!d?.level)return
  c.save();c.globalCompositeOperation='screen';c.lineCap='round'
  const count=p.economy?210:440
  for(let i=0;i<count;i++){
    const x=(r()-.5)*6.1,seed=r()*32
    const z=seed+32*Math.round((v.z+5-seed)/32)
    const duration=2.35+r()*1.52,lum=.32+.63*r()
    const u=(r()+d.age/duration)%1
    const h=.038+29.83*u*u,drift=.2*Math.sin(u*9+i)*u
    const q=v.point(x+drift,h,z)
    if(!q||q[2]<1.2||q[0]<-20||q[0]>v.w+20||q[1]<-48||q[1]>v.h+48)continue
    const scale=v.f/q[2],warm=x<-.84||i%7===0
    c.strokeStyle=warm?'#ffb28a':'#8cf7ff'
    c.lineWidth=clamp(scale*.007,.66,2.3)
    c.globalAlpha=d.level*lum*(1-ease(.87,1,u))
    if(u<.112){
      const foot=v.point(x,.03,z)
      if(foot&&foot[2]>1){
        c.beginPath();c.ellipse(foot[0],foot[1],scale*(.164-1.35*u),.016*scale,0,0,tau);c.stroke()
      }
    }
    const b=v.point(x+drift*.96,h-.024-.63*u,z)
    if(!b)continue
    c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(q[0],q[1]);c.stroke()
    if(i%8===0)halo(c,q[0],q[1],scale*.049,warm?'#ff7f47':'#91f2ff',d.level*.68)
  }
  c.restore()
}
