import {parkLamp,stallType,stallNames} from './weathering.js'
import {rideVisibility,tentSite} from './discovery.js'
import {detail} from './details.js'
import {spray} from './grove.js'
import {tau,rand,canvas} from './horizon.js'

function foliage(i,era){
  const el=canvas(470,510),c=el.getContext('2d'),r=rand(i*255+90)
  c.fillStyle='#0b1320'
  const color=era===0?['#201827','#392333','#4c2c39','#77383d']:['#0a1523','#102231','#152e38','#294044']
  c.strokeStyle='#100e1a';c.lineWidth=22
  c.beginPath();c.moveTo(235,510);c.lineTo(222,254);c.stroke()
  for(let k=0;k<21;k++){
    let a=tau*r(),x=226+Math.cos(a)*144*r(),y=205+Math.sin(a)*115*r()
    c.beginPath();c.lineWidth=6;c.moveTo(231,389);c.lineTo(x,y);c.stroke()
    c.save();c.globalAlpha=era===0?.65:.48
    const w=164+r()*66
    c.drawImage(spray(k%3,'canopy',true),x-w*.5,y-w*.52,w,w)
    c.restore()
    for(let j=0;j<110;j++){
      let d=Math.sqrt(r())*82,b=r()*tau
      c.fillStyle=color[Math.floor(Math.max(0,Math.min(3,1.4+r()*1.6-Math.sin(b)*d*.012-y*.005)))]
      c.globalAlpha=.77
      c.beginPath();c.ellipse(x+d*Math.cos(b),y+d*Math.sin(b),1+r()*3,.67+r()*1.83,b,0,tau);c.fill()
    }
  }
  c.globalCompositeOperation='source-atop'
  c.fillStyle=era===0?'#74213655':'#03132755';c.fillRect(0,0,470,510)
  return el
}
function wheel(s,x,z,t){
  const {v,on,tint}=s,H=9.2,R=7.8
  let dark='#301e34',accent=on?(s.era===2?'#96aaff':'#ff7452'):'#41545b'
  if(!v.point(x,H,z)&&Math.abs(z-v.z)>10)return
  const hub=[x,H,z],pos=(a,r)=>[x+Math.cos(a)*r,H+Math.sin(a)*r,z]
  for(let side of [-1,1]){
    v.tube([x+side*4.2,0,z-1],hub,.43,dark)
    v.tube([x+side*4.2,0,z-1],hub,.09,accent)
    for(let j=0;j<10;j++){
      const point=(k,s)=>[x+side*(4.2-.39*k)+.21*s,.9*k,z-1+.09*k]
      v.tube(point(j,side),point(j+1,-side),.048,'#a58271')
      v.tube(point(j,-side),point(j+1,side),.033,'#483a3c')
    }
  }
  if(on)v.glow(x,H,z,R*1.65,accent,.23)
  for(let j=0;j<96;j++){
    let a=t*.058+j*tau/96,b=a+tau/96
    let p=pos(a,R)
    v.tube(pos(a,R).map((d,i)=>i===2?d+1.17:d),pos(b,R).map((d,i)=>i===2?d+1.17:d),.104,'#4b4051')
    v.tube(p,pos(b,R),.095,'#ad6556')
    v.tube(pos(a,R-.64),pos(b,R),.034,'#b5847a')
    v.tube(pos(a,R-.64),pos(b,R-.64),.067,on?tint:dark)
    v.tube(p,pos(b,R-.64),.043,'#ae5966')
    if(j%3===0)v.tube(hub,p,.049,j%6?accent:dark)
    if(on){
      v.disk(...p,.061,'#fff9db')
      if(j%2===0)v.glow(...p,.5,tint,.83)
    }
    if(j%6===0){
      let [u,y]=p
      let col=on?['#bd3439','#21878a','#d9813f','#395899'][j/6%4]:dark
      const cab=detail(s,'cabin')
      if(cab){
        const sway=.086*Math.cos(t*1.4+j)
        v.tube(p,[u+sway,y-.22,z],.069,'#474351')
        s.billboard(u+sway,z-.13,y-1.58,1.23,1.48,cab)
        if(on)v.glow(u+sway,y-.76,z-.15,.83,tint,s.era===0?.61:.32)
        continue
      }
      v.tube(p,[u,y-.88,z],.11,dark)
      v.disk(u,y-.74,z,.57,col,1.14)
      v.disk(u,y-.62,z,.47,on?'#ffdb91':'#162c32',.6)
      v.tube([u,y-.23,z],[u,y-.97,z],.062,col)
      if(on)v.glow(u,y-.64,z,.84,tint,.46)
    }
  }
  v.disk(...hub,.91,accent);v.disk(...hub,.65,tint)
  if(on){v.glow(...hub,2,tint,.75);v.disk(...hub,.36,'#fff6c9')}
}
function carousel(s,x,z,t){
  const {v,tint,on}=s,dark='#301c33'
  if(!v.point(x,1,z)&&Math.abs(z-v.z)>6)return
  let pos=(a,y,r=4.25)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)]
  v.tube([x,0,z],[x,5,z],1.36,dark)
  let sorted=Array.from({length:24},(_,j)=>j*tau/24+t*.17)
  const dist=a=>Math.hypot(pos(a,0)[0]-v.x,pos(a,0)[2]-v.z)
  sorted.sort((a,b)=>dist(b)-dist(a))
  for(let a of sorted){
    let b=a+tau/24,j=Math.round((a-t*.17)*24/tau)
    let red=on?(s.era===2?'#356197':'#ae3838'):'#23303b'
    let col=j%2?red:on?'#ffd394':'#42505c'
    v.poly([pos(a,0),pos(b,0),pos(b,.45),pos(a,.45)],red)
    v.tube(pos(a,.4),pos(b,.4),.074,tint)
    if(j%2===0){
      const pt=(y,offset=0)=>pos(a+offset,y,3.48)
      v.tube(pt(.4),pt(3.78),.068,tint)
      const dy=.14*Math.sin(t*2+a*5),h=1.43+dy
      const stallion=detail(s,'horse')
      if(stallion){
        const center=pt(h)
        // The near horse follows the tangent of the rotating platform.
        const dx=-Math.sin(a)*.84,dz=Math.cos(a)*.84
        const [X,Y,Z]=center
        v.tex(stallion,[X-dx,Y+.64,Z-dz],[X+dx,Y+.64,Z+dz],[X-dx,Y-.61,Z-dz],2,1)
      }else{
      const coat=on?(j%4?'#db875c':'#ffe5b0'):'#223443'
      v.tube(pt(h,-.16),pt(h+.03,.094),.34,coat)
      v.tube(pt(h,.085),pt(h+.46,.133),.28,coat)
      v.tube(pt(h+.46,.113),pt(h+.36,.22),.21,coat)
      for(let dir of [-1,1])v.tube(pt(h,.092*dir),pt(h-.5,.159*dir),.102,coat)
      v.disk(...pt(h+.092),.175,red,.77)
      }
    }
    v.poly([pos(a,3.73,4.46),pos(b,3.73,4.46),[x,5.91,z]],col)
    v.poly([pos(a,3.73,4.46),pos(b,3.73,4.46),pos(b,3.25,4.46),pos(a,3.25,4.46)],red)
    const crest=detail(s,'crown')
    if(crest)v.tex(crest,pos(a,4.04,4.48),pos(b,4.04,4.48),pos(a,3.16,4.48),2)
    v.tube(pos(a,3.19,4.46),pos(b,3.19,4.46),.048,'#f7c57b')
    v.tube(pos(a,3.75,4.46),[x,5.92,z],.028,'#946845')
    if(on)for(let n=0;n<4;n++)v.disk(...pos(a+n*tau/96,3.21,4.49),.035,'#fff0ab')
    if(on){
      if(!crest)v.disk(...pos(a,3.58,4.48),.085,'#fffbbe')
      v.glow(...pos(a,3.58,4.48),.72,tint,.85)
    }
  }
  v.tube([x,5.58,z],[x,7,z],.06,tint)
  v.poly([[x,6.3,z],[x,7,z],[x+1.38,6.59,z]],'#ea6050')
  if(on)v.glow(x,2.18,z,5.55,'#ff9a4c',.28,.69)
}
export function park(s,t){
  const {v,on,tint}=s
  const clock=on?s.rideTime??t:0
  for(let side of [-1,1]){
    v.slab(.02,4*side,45*side,v.z-160,v.z+385,'#0c1724')
    v.slab(.035,4*side,3.77*side,v.z-160,v.z+385,'#948380')
  }
  for(const i of s.order(8,0,85)){
    let z=i*8
    for(let side of [-1,1]){
      const breeze=s.gentle?0:.13*Math.sin(t*.74+z*.31)
      let x=side*(14.5+Math.cos(z)*3)+breeze,h=9.6+Math.sin(z)*2
      s.billboard(x,z,0,h,h,s.map('tree'+i%3,()=>foliage(i%3,s.era)))
    }
  }
  for(const i of s.order(65,34,83)){
    const z=34+65*i
    const rim=rideVisibility(z,v.z,s.discovery)
    if(rim>0){
      v.c.save();v.c.globalAlpha*=rim
      wheel(s,-10.8,z,clock)
      v.c.restore()
    }
    const tent=tentSite(i,false)
    const level=rideVisibility(tent.z,v.z,null,true)
    if(level>0){
      v.c.save();v.c.globalAlpha*=level
      carousel(s,tent.x,tent.z,clock)
      v.c.restore()
    }
  }
  for(let j of s.order(11,6,63)){
    let z=6+11*j
    for(let side of [-1,1]){
      let x=4.08*side
      if((j%3+3)%3===(side<0?0:2))s.billboard(side*6.95,z,0,6.7+(s.gentle?0:.091*Math.cos(t*1.27+j)),6.9,s.map('tree'+side,()=>foliage(side,s.era)))
      v.tube([x,0,z],[x,4.72,z],.128,'#100e22')
      v.tube([x,.08,z],[x,.65,z],.29,'#151025')
      v.tube([x,2.97,z],[x*.87,2.97,z],.11,'#0d0c20')
      v.tube([x*.87,2.87,z],[x*.87,2.98,z],.056,'#261d29')
      v.disk(x*.87,2.72,z,.144,on?'#ffdf98':'#495568',1.28)
      for(let j=0;j<5;j++)v.tube([x*.87-.144,2.58+j*.069,z],[x*.87+.144,2.58+j*.069,z],.013,'#4b3430')
      v.tube([x*.87-.1,2.53,z],[x*.87+.1,2.53,z],.051,'#291c24')
      if(on){
        v.glow(x*.87,2.72,z,1.54,tint,.7)
        v.glow(x*.87,.045,z,2.25,tint,.25,.224)
      }
      for(let k=0;k<5;k++){
        const u=z+k*2.2
        v.tube([x,.03,u],[x,.83,u],.086,'#151324')
        v.tube([x,.74,u],[x,.74,u+2.2],.087,'#6a5249')
      }
    }
    if(parkLamp(j)){
      let point=k=>[(k-10)*.41,3.92+.008*(k-10)**2,z]
      for(let k=0;k<20;k++){
        v.tube(point(k),point(k+1),.025,'#17182d')
        if(!on)continue
        let [x,y]=point(k),col=k%3?tint:'#ff7666'
        v.glow(x,y-.085,z,.37,col,.76)
        v.disk(x,y-.085,z,.051,col,1.32)
      }
    }
    if((j%6+6)%6===1){
      const kind=stallType(j)
      if(kind===1||kind===4){
        for(const side of [-1,1]){
          for(const end of [-.81,.81])v.tube([side*3.48,0,z+end],[side*3.48,.49,z+end],.11,'#181c28')
          v.slab(.49,side*3.17,side*3.72,z-1.14,z+1.14,'#865341')
          for(let k=0;k<3;k++)v.panel(side*3.7,.53+.13*k,.64+.13*k,z-1.14,z+1.14,'#7a4536')
        }
        continue
      }
      s.vertical(-3.83,z-.05,3.17,1.91,s.store(kind===0?2:kind===2?0:1))
      v.panel(-3.83,1.91,2.72,z-.05,z+3.12,'#672f33')
      v.tube([-3.83,1.93,z-.05],[-3.83,1.93,z+3.12],.096,'#d9a57b')
      s.billboard(-5.6,z-.05,1.89,3.6,.83,s.banner(stallNames[kind],'#77303d','#ffdf91',61))
      s.billboard(-5.6,z-.05,0,3.54,1.91,s.store(kind===0?2:kind===2?0:1))
      if(s.era===0&&!kind){
        s.billboard(-5.6,z-.09,.18,2.81,.51,s.banner('2000. 05. 05    어린이날','#7d2221','#ffebb8',44))
        v.glow(-5.6,1.03,z-.12,2.8,'#ffad58',.49)
      }
    }
  }
  const r=rand(112)
  for(let i=0;i<84;i++){
    const x=(i%2?1:-1)*(2.1+r()*4)+.3*Math.sin(t*.7+i),y=.25+r()*2.5+.25*Math.sin(i+t)
    const origin=r()*42-9,z=origin+42*Math.round((v.z-origin)/42)
    v.glow(x,y,z,.135,'#fff271',.65+.28*Math.sin(t+i))
  }
}
