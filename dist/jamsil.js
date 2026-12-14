import {ease} from './sequence.js'
import {canvas,clamp,gradient,halo,rand,tau} from './horizon.js'
import {spray} from './grove.js'

// One cylindrical calibration for the morning skyline, its future silhouette,
// and the specular edge of the tower. The reference image is 1983 x 793.
const focal=8192/tau/1.23
export const bearing=-.314, crown=(759-382)/focal
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const shoreU=a=>1092+focal*wrap(a-bearing)
export function shorePoint(v,x,y){
  const a=bearing+(x-1092)/focal
  return v.point(v.x+100*Math.sin(a),v.y+100*(759-y)/focal,v.z+100*Math.cos(a))
}

// The tower has two separate tips. Keep it in front of both arcs of
// the rings, including when the viewer is looking away from the track.
export function buildShore(image){
  if(!image||image.width!==1983||image.height!==793)return null
  const face=canvas(1983,400),c=face.getContext('2d'),r=rand(856)
  c.save();c.translate(0,-359)
  c.beginPath()
  const roof=[
    [0,687],[39,684],[45,704],[112,704],[112,687],[164,687],[164,679],[280,671],
    [332,671],[332,690],[377,690],[377,681],[457,681],[457,675],[487,675],[487,683],
    [512,683],[512,696],[592,696],[592,679],[629,679],[629,696],[717,696],[717,680],
    [743,680],[743,652],[761,652],[761,681],[780,681],[780,650],[811,650],[811,679],
    [859,679],[859,659],[880,659],[880,648],[908,648],[908,674],[931,674],
    [931,649],[972,649],[972,662],[1008,662],[1008,650],[1024,650],[1024,643],[1066,643]
  ]
  for(const [x,y] of roof)c.lineTo(x,y)
  c.bezierCurveTo(1067,551,1073,449,1085,383)
  c.lineTo(1089,383);c.lineTo(1092,409);c.lineTo(1095,383);c.lineTo(1099,383)
  c.bezierCurveTo(1110,447,1117,574,1118,681)
  for(const [x,y] of [[1150,681],[1150,674],[1197,674],[1197,688],[1227,688],[1227,663],
    [1263,663],[1263,678],[1298,678],[1298,659],[1315,659],[1315,674],[1363,674],
    [1363,664],[1407,664],[1407,657],[1425,657],[1425,666],[1511,666],[1511,651],
    [1534,651],[1534,672],[1564,672],[1564,632],[1613,632],[1613,680],[1621,680],
    [1621,632],[1650,632],[1650,678],[1711,678],[1711,675],[1775,675],[1775,631],
    [1785,631],[1785,619],[1808,619],[1808,677],[1838,677],[1838,647],[1856,647],
    [1856,674],[1983,675],[1983,760],[0,760]])c.lineTo(x,y)
  c.closePath();c.clip()
  c.drawImage(image,0,0)
  c.globalCompositeOperation='multiply'
  c.fillStyle='#889fb4';c.fillRect(0,360,1983,400)
  c.globalCompositeOperation='source-over'
  c.fillStyle=gradient(c,382,758,[[0,'#29496719'],[.6,'#20475436'],[.86,'#26465573'],[1,'#18323fe8']])
  c.fillRect(0,359,1983,400)
  // Vegetation advances irregularly up the embankment. Surviving verticals
  // on the tower catch the same amber source as the planet's limb.
  for(let i=0;i<1900;i++){
    const x=r()*1983,y=731+8*Math.sin(x*.013)+4*Math.cos(x*.058)-r()*11
    c.fillStyle=['#182f39','#1d3840','#264348','#2c4743'][i%4]
    c.beginPath();c.arc(x,y,2+r()*8,0,tau);c.fill()
    c.fillStyle='#a5c4a51c';c.fillRect(x-3,y-6,4*r(),1)
  }
  c.strokeStyle='#f4c589c0';c.lineWidth=1.4
  c.beginPath();c.moveTo(1067,638);c.bezierCurveTo(1068,551,1074,449,1086,384);c.stroke()
  c.restore()
  c.globalCompositeOperation='destination-in'
  const edge=c.createLinearGradient(0,0,1983,0)
  for(const [u,col] of [[0,'#0000'],[.09,'#000'],[.91,'#000'],[1,'#0000']])edge.addColorStop(u,col)
  c.fillStyle=edge;c.fillRect(0,0,1983,400)
  c.globalCompositeOperation='source-over'
  return face
}

// Reproject the skyline into a small intermediate strip. Reflect the
// strip itself so the same tower is present even in the light renderer.
export function projectShore(v,sky,t,s){
  if(!sky.bank)return
  const {c,w,f,cy}=v,a=s?.open??1
  if(!a||cy<1||Math.abs(wrap(v.yaw+.41))>1.02+Math.atan(.5*w/f))return
  const scale=v.economy?.78:1
  const width=Math.ceil(w*scale),height=Math.ceil(.38*Math.hypot(f,w*.5)*scale)
  const strip=sky.shoreFrame??=canvas(1,1)
  const stamp=[f,w,v.yaw,width,height].join()
  if(stamp!==sky.lastShore){
    sky.lastShore=stamp
    if(strip.width!==width||strip.height!==height){strip.width=width;strip.height=height}
    const ctx=strip.getContext('2d')
    ctx.clearRect(0,0,width,height)
    const inc=v.economy?4:2
    for(let i=0;i<width;i+=inc){
      const d=((i+inc*.5)*w/width-w*.5)/f
      const x=shoreU(v.yaw+Math.atan(d))
      if(x<0||x>1983)continue
      const sw=inc*w/width*focal/(f*(1+d*d))
      const h=400*f*scale*Math.sqrt(1+d*d)/focal
      ctx.drawImage(sky.bank,x-sw*.5,0,sw,400,i,height-h,inc+.1,h)
    }
  }
  c.save()
  c.globalAlpha=a
  c.drawImage(strip,0,cy-height/scale,w,height/scale+.5)
  const shadow=(s?.sun||0)
  if(shadow){
    c.globalAlpha=a*shadow*.45
    c.globalCompositeOperation='multiply'
    c.drawImage(strip,0,cy-height/scale,w,height/scale+.5)
    c.globalCompositeOperation='source-over'
  }
  const n=Math.min(height/scale,v.h-cy)
  for(let j=0;j<n;j+=2){
    const z=1-(s?.still||0)*.95
    const b=z*(.6*Math.sin(1.14*j+t)+.37*Math.sin(j*3.32-t*.7))
    const y=height-(1+j*(1.04+b*.12))*scale
    if(y<0)continue
    c.globalAlpha=a*(.43+.10*b)*(1-ease(0,.42*f,j))
    c.drawImage(strip,0,y,width,2*scale,4*b,cy+j,w,2.13)
  }
  c.restore()
}

// A specular streak runs down the crown and breaks up in the water.
export function lastSun(v,t,s){
  const c=v.c,fade=s?ease(4,6.08,s.t):1
  if(!fade)return
  const q=shorePoint(v,1092,759)
  if(!q||q[2]<32||q[0]<-130||q[0]>v.w+130)return
  const u=v.f/q[2],h=u*100*crown
  const x=q[0],y=q[1]
  const drop=s?ease(5.04,9.04,s.t):1
  const peak=Math.sin(Math.PI*drop)
  const k=fade*(.38+.62*peak)*(1-.76*(s?.flare||0))
  c.save();c.globalCompositeOperation='screen'
  const hotspot=shorePoint(v,1085-17*drop,390+236*drop)
  if(hotspot){
    const [a,b]=hotspot
    halo(c,a,b,u*(4+11*peak),'#ffba76',.59*k)
    halo(c,a,b,13*u,'#ffd98c',.82*k,.038)
    halo(c,a,b,1.15*u,'#fff2c1',.94*k,4)
  }
  const r=rand(56)
  for(let i=0;i<96;i++){
    const d=r()**1.6
    const pos=x+u*(r()+r()-1)*(1+5*d)
    const gleam=.5+.5*Math.cos(1.5*t+3.44*i)
    c.fillStyle=i%4?'#ffe2a7':'#ff975c'
    c.globalAlpha=k*gleam*(1-d)*.54
    c.fillRect(pos,y+d*h*.93,.7+u*r()*(.34+d),1.3)
  }
  c.restore()
}

// The silver train keeps its cab and door pitch. Rain tracks collect at
// the seams, the destination panel goes dark and vines root in the roof.
export function ageCoach(map,cab=false){
  const c=map.getContext('2d'),w=map.width,h=map.height,r=rand(cab?17:49)
  c.save()
  c.globalCompositeOperation='source-atop'
  c.fillStyle=gradient(c,0,h,[[0,'#172d29ae'],[.11,'#2a424e59'],[.56,'#34506050'],[.81,'#41554d7b'],[1,'#132928cb']])
  c.fillRect(0,0,w,h)
  function grime(x,y,a,b,fade){
    c.fillStyle=gradient(c,y,y+b,[[0,'#172a31dc'],[.37,'#102732b8'],[1,'#254141cb']])
    c.beginPath();c.roundRect(x,y,a,b,fade);c.fill()
  }
  if(cab){
    grime(206,84,385,96,7)
    for(const x of [67,630])grime(x,594,91,56,16)
    grime(69,204,655,304,27)
  }else for(let j=0;j<4;j++){
    const a=j*768
    grime(a+58,58,90,219,28);grime(a+210,58,80,219,26);grime(a+380,58,358,219,27)
  }
  for(let i=0;i<w*.48;i++){
    const x=r()*w,y=(i%3===0?.56:i%3===1?.04:.79)*h
    const len=h*(.043+r()**3*.28)
    c.fillStyle=gradient(c,y,y+len,[[0,i%3?'#562f1e8c':'#56462759'],[1,'#241e1400']])
    c.fillRect(x,y,.26+r()**4*5,len)
  }
  for(let j=0;j<(cab?3:8);j++){
    const L=h*(.2+.55*r())
    c.drawImage(spray(j%3,'vine'),w*r()-.07*L,-.12*L,L*.83,L)
  }
  c.restore()
  return map
}

// Airborne water acts as a convex lens. The reduced scene copy is made only
// for frames that have a large drop in view, and never includes the controls.
export function beadAt(i,s){
  const r=rand(99+i*7207),birth=1.63+r()*1.36
  const lift=ease(birth,birth+2.64,s.t),phase=r()*tau
  const start=8.42+r()*.47,fall=Math.max(0,s.t-start)
  const height=1.47+r()*.93
  const hit=start+Math.sqrt(2*height/9.81)
  const arc=Math.min(hit,s.t),radius=.012+r()**2*.043
  const x=-2.36+.48*Math.sin(phase+arc*1.06)-.25*lift
  const z=s.anchor+2.52+i*2.1+r()*.85+.28*Math.cos(phase+arc*.85)
  const drift=.125*Math.sin(arc*1.58+phase)*(1-ease(7.65,start,arc))
  return {x,z,y:(height+drift)*lift-4.905*fall*fall,radius,fall,hit,alpha:ease(0,.36,lift)}
}
function lens(v,x,y,r,stretch){
  const c=v.c
  const ref=v.lens??=canvas(1,1)
  if(!v.lensReady){
    const w=Math.ceil(v.w*.45),h=Math.ceil(v.h*.45)
    if(ref.width!==w||ref.height!==h){ref.width=w;ref.height=h}
    ref.getContext('2d').drawImage(c.canvas,0,0,w,h)
    v.lensReady=true
  }
  c.save();c.translate(x,y);c.scale(r,r*stretch)
  c.beginPath();c.arc(0,0,1,0,tau);c.clip()
  const size=Math.min(1.25*v.h,Math.max(.3*v.h,15*r))
  const u=clamp(x/v.w,.25,.75),b=clamp(y/v.h,.31,.69)
  c.save();c.rotate(Math.PI)
  c.drawImage(ref,-2*u*v.w/size,-2*b*v.h/size,2*v.w/size,2*v.h/size)
  c.restore()
  const sheen=c.createRadialGradient(-.09,.12,.04,0,0,1)
  for(const [q,col] of [[0,'#6dc9fb12'],[.5,'#4179aa21'],[.81,'#071a32b5'],[.96,'#9cdeefce'],[1,'#f1fcff']])sheen.addColorStop(q,col)
  c.fillStyle=sheen;c.fillRect(-1,-1,2,2)
  c.lineCap='round';c.lineWidth=.085;c.strokeStyle='#fff8d7'
  c.beginPath();c.arc(0,0,.83,3.7,4.42);c.stroke()
  c.fillStyle='#ffdda1';c.beginPath();c.arc(.42,.61,.105,0,tau);c.fill()
  c.restore()
}
export function suspendedWater(v,s){
  if(s.t<1.6||s.t>10.91)return
  const c=v.c
  v.lensReady=false
  c.save()
  for(let i=-1;i<24;i++){
    const b=beadAt(i,s)
    if(b.y<=0){
      if(s.t>b.hit)wake(v,b.x,b.z,s.t-b.hit,.56)
      continue
    }
    const q=v.point(b.x,b.y,b.z)
    if(!q||q[2]<.54||q[0]<-44||q[0]>v.w+44||q[1]<-44||q[1]>v.h+44)continue
    const [x,y,d]=q,R=v.f*b.radius/d
    if(R<2.35)continue
    c.globalAlpha=b.alpha*ease(.54,1.7,d)*ease(2.35,5,R)
    const k=Math.min(R,29)
    lens(v,x,y,k,1+.034*Math.sin(4.31*s.t+i)+b.fall*b.fall*2.75)
    halo(c,x-.5*k,y-.62*k,1.57*k,'#fff8dc',.48)
  }
  c.restore()
}

// Each puddle is fixed to the decking, so turning or backing up cannot
// make rings slide with the camera. Clip at the inside of both parapets.
export function wake(v,x,z,age,energy){
  const lifespan=1.5
  if(age<0||age>=lifespan||energy<=0)return
  const pt=v.point(x,.015,z)
  if(!pt||pt[2]<.82||pt[2]>25||pt[1]>v.h+v.f*.45)return
  const c=v.c,dim=energy*(1-age/lifespan)**1.75
  c.save()
  const n=v.economy?20:36
  for(let j=0;j<3;j++){
    const phase=age-j*.115
    if(phase<=0)break
    const radius=(.058+Math.sqrt(phase)*(.57+energy*.84))
    c.beginPath()
    let join=false
    for(let i=0;i<=n;i++){
      const a=tau*i/n,spread=radius*(1+.017*Math.sin(7*a+z))
      const X=x+Math.sin(a)*spread
      const q=X> -3.34&&X<2.28?v.point(X,.017,z+Math.cos(a)*spread):null
      if(!q||q[2]<.5){join=false;continue}
      if(join)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1])
      join=true
    }
    c.globalAlpha=dim*(.49-.103*j)
    c.lineWidth=clamp(v.f*.019/pt[2],1.6,4);c.strokeStyle='#0b2834';c.stroke()
    c.lineWidth*=.37;c.strokeStyle=j?'#92ccdc':'#ffebc0';c.stroke()
  }
  c.restore()
}
export function deckWeather(v,p,t,steps){
  if(p.gentle)return
  const local=p.tide?.local??1
  if(local<=0)return
  for(const a of steps||[])wake(v,a.x,a.z,t-a.time,a.strength*local)
  // Drops still run off the overhead wires after the river has settled.
  const heavy=p.tide?1:1-ease(0,5,p.since??10)
  for(let i=Math.floor(v.z/3)-7;i<=Math.floor(v.z/3)+7;i++){
    const r=rand(7493+i*739)
    for(let j=0;j<3;j++){
      const x=(j===0?1.51:-3.19)+r()*(j===2?4.7:.64)
      const z=3*i+r()*3
      const age=(t+8*r())%(2.8+4*r())
      if(j===2&&heavy===0)continue
      wake(v,x,z,age,(j===2?.83*heavy:.39+.28*heavy)*local)
    }
  }
}
