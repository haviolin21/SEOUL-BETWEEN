import {halo,rand,tau,clamp} from './horizon.js'
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}

// The crest rolls over the camera. The second frame slowly comes into focus
// below it, with refracted light from the surface and bubbles passing the lens.
export function flood(c,w,h,frame,t){
  const e=Math.sin(Math.PI*t),m=Math.min(w,h),y=h*(1.16-2.65*smooth(t*.98))
  c.save()
  c.drawImage(frame,0,0,w,h)
  c.beginPath()
  for(let x=-8;x<=w+8;x+=3){
    const u=x/m
    const ripple=.017*Math.sin(u*13+t*11)+.01*Math.sin(u*23+t*17)+.0055*Math.sin(u*58-t*22)+.002*Math.sin(u*135+t*52)
    c.lineTo(x,y+m*ripple+(x-w*.5)*.049)
  }
  c.lineTo(w,h);c.lineTo(0,h);c.closePath()
  c.lineWidth=2.2;c.strokeStyle='#c8f9ff8c';c.stroke()
  c.clip()
  c.globalAlpha=e
  c.fillStyle='#032135';c.fillRect(0,0,w,h)
  c.globalAlpha=e*.54
  for(let k=0;k<h;k+=4){
    const u=k/h,drift=.018*Math.sin(k*.036+t*13)+.009*Math.cos(k*.075+t*14)
    const row=clamp(u+.017*Math.cos(t*19+k*.026)*e,0,.995)
    c.drawImage(frame,(.11+drift)*frame.width,frame.height*row,frame.width*.78,4,0,k,w,4.3)
  }
  const depth=c.createLinearGradient(0,0,0,h)
  depth.addColorStop(0,'#3e8a98');depth.addColorStop(.25,'#09435a')
  depth.addColorStop(.74,'#063452');depth.addColorStop(1,'#03162f')
  c.globalAlpha=Math.pow(e,3);c.fillStyle=depth;c.fillRect(0,0,w,h)
  c.globalCompositeOperation='screen'
  let r=rand(1526)
  c.save()
  c.translate(w*.62,-.16*h)
  for(let i=0;i<27;i++){
    const theta=(r()-.58)*1.56+.046*Math.sin(4*t+i)
    c.save();c.rotate(theta)
    halo(c,0,.16*h,m*(.021+r()*.12),'#78efef',e*(.06+.135*r()),6.8)
    c.restore()
  }
  c.restore()
  halo(c,w*.65,y+18,m*1.59,'#60fff7',e,.12)
  halo(c,w*.26,y-4,m*1.7,'#d7fffd',e,.061)
  for(let i=0;i<216;i++){
    const q=r(),x=w*r()+m*.017*Math.cos(9*t+i),fy=h*((r()-t*(.53+q*1.08)+3)%1)
    const radius=m*(.0008+.015*q**10)
    c.globalAlpha=e*(.09+r()*.51)
    c.strokeStyle='#a9fafc';c.lineWidth=Math.max(.45,radius*.048)
    c.fillStyle='#85c4cb54'
    c.beginPath();c.ellipse(x,fy,radius,radius*(.64+.24*Math.sin(i+t*19)),.32,.11,5.9);c.fill()
    if(radius>2.3)c.stroke()
    c.lineWidth=radius*.13;c.beginPath();c.arc(x,fy,radius*.76,3.55,4.87);c.stroke()
  }
  c.restore()
}

// A burst of incandescent bulbs springs loose from the last turn of the wheel.
export function carnival(c,w,h,t,center){
  const e=Math.sin(Math.PI*t),r=rand(778),m=Math.min(w,h)
  const onScreen=center&&center[0]>0&&center[0]<w&&center[1]>0&&center[1]<h
  const x=onScreen?center[0]:w*.5,y=onScreen?center[1]:h*.48
  c.save();c.globalCompositeOperation='screen'
  halo(c,x,y,Math.hypot(w,h)*1.03,'#ff912a',e**4*.97)
  for(let i=0;i<380;i++){
    let a=i*2.39996+2*t,lag=r()*.39,u=clamp((Math.abs(2*t-1)-lag)/.61,0,1)
    const d=m*(.066+u*u*(1.05+r()*.86)),sz=m*(.002+.035*r()**4)*(.25+u*3)
    if(!u)continue
    const dx=x+d*Math.cos(a),dy=y+d*Math.sin(a)+u*u*m*.23
    if(dx<-sz||dx>w+sz||dy<-sz||dy>h+sz)continue
    const color=['#ffb64d','#fff1b9','#ff7250','#ffeac9'][i%4]
    c.globalAlpha=e*clamp(u*6,0,1);c.lineCap="round";c.lineWidth=Math.max(.63,sz*.058)
    c.beginPath();c.strokeStyle=color
    c.moveTo(dx,dy);c.lineTo(x+d*.84*Math.cos(a-.042),y+d*.84*Math.sin(a-.042)+u*u*m*.21);c.stroke()
    halo(c,dx,dy,sz*3.7,color,.75*e)
  }
  halo(c,x,y,Math.hypot(w,h)*1.36,'#fff1b7',e**14*.75)
  c.restore()
}

// The reflected lane lifts first. A short flare along the vanishing point
// veils the change of era without slicing or displacing the buildings.
export function press(c,w,h,t){
  const e=Math.sin(Math.PI*t),m=Math.min(w,h)
  c.save();c.globalCompositeOperation='screen'
  const y=h*(.52-.41*smooth((t-.36)/.65))
  halo(c,w*.5,y,m*.74,'#6acfe6',.31*e**4,.91)
  halo(c,w*.5,y,m*.5,'#ffdeb9',.65*e**40,.18)
  for(const side of [-1,1]){
    const x=w*.5+side*m*(.056+.08*e)
    halo(c,x,y,m*.39,side<0?'#ff7944':'#3ce1f7',.19*e,.81)
  }
  c.restore()
}

// Ballistic trails in world coordinates, projected with the park camera. Particles
// spread through a spherical shell, slow in the air and descend under gravity.
// Core, high peony, reflected fan and the long falling willow. Times match
// the report track. Positions stay between the wheel and the carousel.
const bursts=[
  [0,-2,28,54,16,'#ffb554'],[1.2,11,32,64,14,'#ff6046'],
  [2.03,-8,35,61,13,'#89f1df'],[3.11,3,29,57,18,'#ffcc78'],
  [4.3,-3,27,66,12,'#f78c6e']
]
export function firelight(t){
  let light=0
  for(const [time] of bursts){
    const age=(t-time+60)%6
    light+=smooth(16*age)*Math.exp(-age*2.77)
  }
  return light
}
// Place walking bursts farther down the path. Choose a point once, then
// project from there for the entire burst, including its reflected bloom.
export function launchSite(v,x,y,z,size,walking){
  if(!walking)return {x,y,z:z+65*Math.max(0,Math.ceil((v.z-39)/65)),size}
  const depth=53+(z-48)*1.17
  const spread=Math.min(1,v.w/v.f*.83)
  const height=Math.min(y,depth*.51+1.2)
  // Fit a shell to the unassisted lens, too (reduced motion / a manual pan).
  const upper=Math.max(.17,Math.min(.84,(v.cy-.032*v.h)/v.f))
  const scale=Math.min(1,upper*depth/(height+size))
  return {x:x*.72*spread,y:1.2+(height-1.2)*scale,z:v.z+depth,size:size*scale}
}
export function fireworks(v,t,reverse=false,walking=false,dim=0){
  const c=v.c
  c.save();c.globalCompositeOperation='screen';c.lineCap='round'
  for(const [time,bx,by,bz,radius,color] of bursts){
    const age=(t-time+60)%6
    if(age>2.65||reverse&&time!==0)continue
    // Anchor a burst when it opens. Walking past a wheel must never
    // teleport a firework that is already visible.
    const slot=Math.floor((t-time+60)/6)
    const sites=v.burstSites??=new Map()
    const previous=sites.get(time)
    const site=previous?.slot===slot&&previous.reverse===reverse?previous:
      {slot,reverse,...launchSite(v,bx,by,bz,radius,walking)}
    sites.set(time,site)
    const {x,y,z,size}=site
    const r=rand(535+time*100)
    const willow=time===0||time===3.11
    const life=willow?2.63:1.84
    const energy=(1-dim)*(reverse?.78:1)
    const strength=energy*Math.sqrt(Math.max(0,1-age/2.65))
    const centre=v.point(x,y,z)
    if(!centre||centre[2]<2)continue
    const span=size*v.f/centre[2]
    if(centre[0]<-1.8*span||centre[0]>v.w+1.8*span)continue
    c.globalAlpha=1
    v.glow(x,y,z,size*2.05,color,.43*strength)
    v.glow(x,y,z,size*(.53+age),'#fff7db',.96*Math.exp(-age*7)*energy)
    // Small plumes catch light from the shell as it expands. The smoke
    // keeps drifting after the shortest stars have already gone dark.
    for(let i=0;i<32;i++){
      const a=r()*tau,k=r()**.5*size*(.54+.34*age)
      const drift=Math.cos(a)*k+age*1.31
      v.glow(x+drift,y+Math.sin(a)*k+.21*age,z,size*(.19+.33*r()),
        i%4===0?'#bdafdb':color,(.04+.091*r())*strength, .52+.68*r())
    }
    const n=v.economy?128:226
    const flight=u=>size*(1-Math.exp(-2.14*u))
    const gravity=willow?2.38:1.89
    const pixels=clamp(span*.0057,.82,2.45)
    for(let k=0;k<n;k++){
      const theta=k*2.399963+r()*.11,cos=2*r()-1
      const speed=(k%6?.85+.23*r():.21+.44*r())*Math.sqrt(1-cos*cos)
      const a=speed*Math.cos(theta),b=speed*Math.sin(theta),spark=r()
      const end=life*(.53+.58*r()),wind=r()*.62
      if(age>end)continue
      const at=u=>{
        const d=flight(u)
        return v.point(x+a*d+wind*u*u,y+b*d-gravity*u*u,z+cos*d*.72)
      }
      const head=at(age)
      if(!head||head[0]<-20||head[0]>v.w+20||head[1]<-24||head[1]>v.h+24)continue
      const flicker=.69+.31*Math.sin(k*37+age*(18+11*spark))
      const intensity=energy*flicker*smooth((end-age)*3.8)
      const tail=(willow?.55:.23)*(.48+.68*spark)
      c.strokeStyle=k%6===0?'#fff7d6':color
      const steps=v.economy?4:7
      let a0=head
      for(let j=1;j<=steps;j++){
        const u=age+(reverse?1:-1)*tail*j/steps
        const q=at(Math.max(0,u))
        if(!q)break
        const fade=1-j/(steps+1)
        c.globalAlpha=intensity*(.23+.68*fade)
        c.lineWidth=pixels*(.34+.76*fade)
        c.beginPath();c.moveTo(a0[0],a0[1]);c.lineTo(q[0],q[1]);c.stroke()
        if((k+3*j)%5===1){
          c.fillStyle='#fff6ae'
          c.fillRect(q[0]-.5,q[1]-.5,pixels,pixels)
        }
        a0=q
        if(u<=0)break
      }
      c.globalAlpha=intensity
      if(k%3===0)halo(c,head[0],head[1],pixels*(6+5*spark),color,.88)
      c.fillStyle='#fffbd4'
      c.fillRect(head[0]-pixels,head[1]-pixels,pixels*1.76,pixels*1.76)
    }
  }
  c.restore()
}
