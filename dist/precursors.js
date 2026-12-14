import {ease} from './sequence.js'
import {clamp,rand,tau,halo} from './horizon.js'

// Progress comes from visible playback time, not the tempo of footsteps.
export const leadSeconds=3.4
export const cueProgress=remaining=>clamp(1-remaining/leadSeconds,0,1)
export const rideRate=u=>1-ease(.02,.32,u)-3.15*ease(.42,.91,u)
export const stillness=u=>ease(.08,.72,u)

// Droplets detach from fixed points on the platform. Projecting each point and
// its footprint independently keeps the water grounded as the viewer moves.
export function risingRain(v,u,economy=false){
  const c=v.c
  c.save()
  const wash=c.createLinearGradient(0,v.cy,0,v.h)
  wash.addColorStop(0,'#17507800');wash.addColorStop(1,'#13969d')
  c.globalAlpha=.43*ease(0,.96,u);c.fillStyle=wash;c.fillRect(0,0,v.w,v.h)
  c.globalCompositeOperation='screen'
  for(let cell=Math.floor(v.z/4)-4;cell<=Math.floor(v.z/4)+4;cell++){
    const rng=rand(9123+cell*317)
    for(let i=0;i<(economy?39:72);i++){
      const x=-3.88+6.1*rng(),z=4*(cell+rng())
      const born=rng()*.81, t=3.4*(u-born),speed=.64+rng()*.59
      const radius=.008+.041*rng()**3
      if(t<=0)continue
      const y=.02+speed*t*(.35+.56*t)
      if(y>4.96)continue
      const p=v.point(x+.043*Math.sin(3*t+z)*t,y,z)
      if(!p||p[2]<.92||p[0]<-45||p[0]>v.w+45||p[1]<-45||p[1]>v.h+45)continue
      const r=Math.max(.92,radius*v.f/p[2]),a=ease(0,.13,t)*(1-ease(3.8,4.95,y))
      c.globalAlpha=a
      if(t<.76){
        const foot=v.point(x,.018,z)
        if(foot){
          const spread=(.025+.22*t)*v.f/foot[2]
          c.strokeStyle='#b1edff';c.lineWidth=.9;c.globalAlpha=.57*a*(1-t/.76)
          c.beginPath();c.ellipse(foot[0],foot[1],spread,spread*clamp(v.y/p[2],.07,.8),0,0,tau);c.stroke()
          c.globalAlpha=a
        }
      }
      c.save();c.translate(p[0],p[1]);c.scale(1,1+.2*Math.sin(t*9+z)+.21*speed)
      c.fillStyle='#6cbfdb2c';c.strokeStyle='#a5f2ff92';c.lineWidth=clamp(r*.085,.58,1.85)
      c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.stroke()
      c.lineWidth=Math.max(.8,r*.2);c.strokeStyle='#e9fdff'
      c.beginPath();c.arc(0,0,r*.75,3.61,4.85);c.stroke()
      c.strokeStyle='#71ddff';c.beginPath();c.arc(0,0,r*.85,.54,1.26);c.stroke()
      if(r>3)halo(c,-r*.43,-r*.69,r*2.3,'#a8eeff',.4)
      c.restore()
    }
  }
  c.restore()
}

// Lamps go dark briefly as the rides brake. Power returns down the string
// lights and around the two rims while the mechanism runs backwards.
export function relightPark(v,u,t,gl){
  const c=v.c
  c.save()
  const power=ease(.02,.29,u)
  c.globalAlpha=power*(.91-.65*ease(.37,.98,u))
  c.fillStyle='#040a23';c.fillRect(0,0,v.w,v.h)
  c.globalAlpha=1;c.globalCompositeOperation='screen'
  const bulb=(x,y,z,level,rad,color)=>{
    if(level<=0)return
    const q=v.point(x,y,z)
    if(!q||q[2]<1.6||q[0]<-35||q[0]>v.w+35||q[1]<-35||q[1]>v.h+35)return
    const r=Math.max(1,v.f*rad/q[2])
    c.globalAlpha=level
    halo(c,q[0],q[1],r*7.9,color,.63)
    c.fillStyle='#fff4d4';c.beginPath();c.arc(q[0],q[1],r,0,tau);c.fill()
  }
  for(let i=Math.floor(v.z/65)-1;i<=Math.floor(v.z/65)+2;i++){
    const z=34+65*i
    if(Math.abs(z-v.z)>56)continue
    for(let j=0;j<96;j++){
      const a=j*tau/96+t*(gl?.058:.083)
      const k=.34+.52*j/96
      const x=(gl?-10.8:-10.3)+Math.cos(a)*(gl?7.8:7.75)
      const y=(gl?9.2:9.35)+Math.sin(a)*(gl?7.8:7.75)
      if(!gl&&v.z<16.95&&y<4&&Math.abs((x-v.x)*(16.95-v.z)/(z-v.z)+v.x+5.6)<1.85)continue
      bulb(x,y,z-(gl?.69:0),ease(k,k+.062,u),.072,j%4?'#ffad41':'#ff5142')
    }
    if(Math.abs(z-18-v.z)>34)continue
    const count=gl?28:24
    for(let j=0;j<count;j++){
      const a=j*tau/count+(gl?.16:.17)*t,k=.24+.36*j/count
      if(Math.sin(a)*(z-18-v.z)>.1)continue
      bulb((gl?8.72:8.65)+4.5*Math.cos(a),gl?3.45:3.58,z-18+4.5*Math.sin(a),ease(k,k+.12,u),.085,'#ffab4b')
    }
  }
  for(let i=Math.floor(v.z/22)-2;i<=Math.floor(v.z/22)+2;i++)for(let j=0;j<20;j++){
    const x=(j-10)*.41, z=17+i*22, k=.21+.29*j/20
    if(Math.abs(z-v.z)>34)continue
    bulb(x,(gl?3.74:3.835)+(gl?.005:.008)*(j-10)**2,z,ease(k,k+.06,u),.047,j%4?'#ffa75c':'#ff6761')
  }
  c.restore()
}
