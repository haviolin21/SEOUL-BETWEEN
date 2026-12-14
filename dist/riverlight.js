import {ease} from './sequence.js'
import {canvas,clamp,halo,rand,tau} from './horizon.js'

// A soft-edged, backlit cloud bank for the light renderer. Keep it in
// sky coordinates so a pan can uncover either end of the break.
let vapour
function cloudMap(){
  const img=canvas(512,196),ctx=img.getContext('2d'),rng=rand(40013)
  for(let j=0;j<540;j++){
    const x=rng()-.5,curve=Math.sqrt(1-4*x*x)
    const y=(rng()-.5)*curve
    const r=(.14+rng()**2*.86)*81*curve+3
    halo(ctx,256+384*x,99+y*110,r,y<-.16?'#536783':'#102039',.26,.39)
  }
  return img
}
export function dusk(v,s){
  const c=v.c
  c.save()
  const dim=c.createLinearGradient(0,0,0,v.h)
  dim.addColorStop(0,'#01091e');dim.addColorStop(clamp(v.cy/v.h,.16,.97),'#07172cbb')
  dim.addColorStop(1,'#010b1f')
  c.globalAlpha=.91*s.sun
  c.fillStyle=dim;c.fillRect(0,0,v.w,v.h)
  const glow=v.point(v.x-65,11,v.z+76)
  if(glow)halo(c,glow[0],glow[1],v.f*.97,'#ff8c46',.21,.125)
  c.restore()
}
export function splitSky(v,s){
  if(!s.sun)return
  vapour??=cloudMap()
  const c=v.c,r=rand(1922)
  c.save()
  c.beginPath();c.rect(0,0,v.w,Math.max(0,v.cy-.035*v.f));c.clip()
  for(let i=0;i<52;i++){
    const side=i%2?1:-1,seed=r(),rise=r(),width=r(),shine=r()
    const spread=side*(.07+seed*.84+s.open*(.46-.25*seed)+s.t*.003)
    const a=s.bearing+spread
    const y=.119+rise*.36+.06*Math.cos(4*spread)+s.pull*(.026+.033*rise)
    const pt=v.point(v.x+100*Math.sin(a),v.y+100*y,v.z+100*Math.cos(a))
    if(!pt||pt[2]<30)continue
    const k=100*v.f/pt[2],w=k*(.29+width*.56),h=w*(.21+.17*rise)
    c.globalAlpha=s.sun*(.31+.34*shine)
    c.drawImage(vapour,pt[0]-w*.5,pt[1]-h*.5,w,h)
    if(i<16)halo(c,pt[0]-side*w*.33,pt[1]+h*.12,k*.2,'#ffc277',.26*s.pull,.2)
  }
  c.restore()
}

const columns=[
  [-94,191,29,11],[-66,134,60,15],[-84,105,21,8],[-75,56,33,11],
  [-42,64,14,6],[-87,18,54,11],[-52,-39,34,8],[-105,-118,49,13],
  [-13.6,30,15,4.3],[-20.1,5.5,19,3.9],[-14,-22,13,3.1],
  [-15,88,24,3.7],[-28,55,12,4],[-32,-65,18,5.4]
]
// Water rises from fixed points on the Han. A strand is a tapered helix,
// bending towards the same sky bearing as the planet. Its breaking end
// separates into spray before the whole crest falls under gravity.
export function streamPoint(col,z0,k,u,t,phase,offset){
  const [x,z,h,width]=col
  const a=phase+u*(2.4+Math.sin(k*81.3))-.48*t
  const r=width*offset*(1-.61*u+.14*Math.cos(u*11+t*.71))
  const pull=u*u*h
  return [x+r*Math.cos(a)-pull*.33+Math.sin(phase*.3+u*9-t*.7)*width*.061,
    -5.52+h*u,z0+z+r*Math.sin(a)+pull*.19]
}
// A 12-metre crest reaches the surface well before a 60-metre one.
// Use the very same impact time for the falling water, foam and ripples.
export function collapse(k){
  const lag=.4+.54*Math.sin(k*3.1)+.33*Math.cos(k*7)
  const release=8.37+.17*lag
  const top=.92+.064*Math.sin(release*1.36+k*3.14)
  const impact=release+Math.sqrt(2*columns[k][2]*top/9.81)
  return {lag,release,top,impact}
}
const falls=columns.map((_,k)=>collapse(k))
export function waterHeight(t,k){
  const {lag,release,top}=falls[k]
  if(t<release)return ease(1.36+lag,5.32+lag,t)*(.92+.064*Math.sin(t*1.36+k*3.14))
  return Math.max(0,top-4.905*(t-release)**2/columns[k][2])
}
// Bake the froth once. Coarse noise bends the liquid sheet, anisotropic
// detail makes glints break into spray instead of drawing solid light rays.
let foam
function makeFroth(){
  const w=176,h=352,tex=canvas(w,h),ctx=tex.getContext('2d')
  const image=ctx.createImageData(w,h),pixels=image.data,r=rand(292)
  const grid=Float32Array.from({length:65536},()=>r()-.5)
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y)
    const a=i&255,b=(i+1)&255,c=(j&255)*256,d=((j+1)&255)*256
    let m=x-i,n=y-j
    m*=m*(3-2*m);n*=n*(3-2*n)
    return ((1-m)*grid[c+a]+m*grid[c+b])*(1-n)+((1-m)*grid[d+a]+m*grid[d+b])*n
  }
  for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){
    const y=j/h,x=k/w-.5
    const f=noise(x*5,y*6),g=noise(x*17,y*20)
    const u=x+.2*f+.05*g+.008*noise(x*44,y*40)
    const v=y+.065*g
    const curtain=noise(u*19,v*8)+.53*noise(u*44,v*21)+.29*noise(u*89,v*44)
    const grain=r()-.5,beads=noise(u*71,v*96)+.66*grain
    const envelope=ease(0,.34,y+.27*f+.11*g)*ease(0,.09,y)*ease(0,.27,1-y)
    const width=.21+.15*y**4+.06*Math.sin(y*8)+.14*g
    const mist=1-ease(.01,width+.13,Math.abs(u))
    const density=clamp(.38+.89*curtain+.27*beads+.39*g,0,1)
    const glint=ease(.38,.7,density+.38*beads-.25*x)
    const light=clamp(.32+.4*curtain+.47*glint+.3*grain-.23*x,0,1)
    pixels[i]=26+211*light;pixels[i+1]=67+185*light;pixels[i+2]=96+159*light
    pixels[i+3]=255*mist*envelope*(.1+.77*density+.19*glint)
  }
  ctx.putImageData(image,0,0)
  return tex
}
function crestMist(v,s,col,k,height,energy,q){
  const c=v.c,radius=col[3]*v.f/q[2]
  foam??=makeFroth()
  // The upward rush follows a different bend in each column. Cross-faded
  // sheets move past each other, then collapse with the breaking crest.
  const layers=v.economy?3:5
  for(let j=0;j<layers;j++){
    const dt=Math.max(0,s.t-falls[k].release)
    const flow=s.t-.83*dt*dt
    const phase=((flow*(.47+.026*(k%4))+k*.73+j/layers)%1+1)%1
    const a=j*2.4+k
    const bottom=height*(phase*.41-.24)
    const top=height*(.53+.65*phase)
    const foot=v.point(...streamPoint(col,s.anchor,k,bottom,s.t,a,.31))
    const head=v.point(...streamPoint(col,s.anchor,k,top,s.t,a,.29))
    if(!foot||!head||Math.min(head[2],foot[2])<2)continue
    const w=radius*(1.44+.65*Math.sin(a+phase*4)+.24*dt)*(j%2?-1:1)
    c.save()
    c.globalAlpha=energy*(v.economy?.87:.61)*Math.sin(Math.PI*phase)**1.3
    c.transform(w,0,foot[0]-head[0],foot[1]-head[1],head[0],head[1])
    c.drawImage(foam,-.5,0,1,1)
    c.restore()
  }
  c.globalAlpha=energy*.86
  const reach=radius*(1+.22*Math.sin(k+s.t*3))
  c.drawImage(foam,q[0]-reach*1.7,q[1]-reach*.86,reach*3.4,reach*.98)
  halo(c,q[0],q[1],reach*1.75,'#99d4ee',.65,.17)
}
function plumes(v,s){
  const c=v.c
  const count=v.economy?18:32
  c.save()
  // Mask the bridge deck where it crosses the river sightline.
  const edge=[[-3.55,180,v.z-1200],[-3.55,180,v.z+1200],[-3.55,1.2,v.z+1200],[-3.55,1.2,v.z-1200]]
  const mask=v.clip(edge.map(a=>v.vertex(...a)))
  if(!mask.length){c.restore();return}
  c.beginPath()
  for(const q of mask)c.lineTo(q[0],q[1])
  c.closePath();c.clip()
  for(let k=0;k<columns.length;k++){
    const col=columns[k],height=waterHeight(s.t,k)
    const q=v.point(col[0],-5.51,col[1]+s.anchor)
    if(!q||q[2]<3||q[0]<-v.f||q[0]>v.w+v.f)continue
    const unit=v.f/q[2],r=rand(2111+k*617)
    const energy=s.current*ease(.015,.23,height)
    const delta=s.t-falls[k].impact
    const after=Math.max(0,delta)
    const pulse=ease(-.34,.12,delta)*(1-ease(.12,1.58,delta))
    const radius=unit*col[3]
    // A breaking crest throws out a broad fan, leaving only drifting mist.
    if(pulse>0){
      c.globalAlpha=pulse*s.current*.87
      const size=radius*(1.3+after*1.7)
      halo(c,q[0],q[1],size*1.87,'#c6f0ff',.7,.21)
      for(let j=-2;j<=2;j++){
        const h=radius*(.63+.44*Math.abs(Math.sin(j*4+k))+.26*after)
        const x=q[0]+j*size*.35
        c.drawImage(foam,x-size*.6,q[1]-h*.88,size*1.2,h)
      }
    }
    c.lineWidth=clamp(unit*.03,.6,1.7)
    for(let j=0;j<5;j++){
      const size=radius*(.71+j*.28+after*2.74+Math.sin(s.t*2.2+k)*.052)
      c.globalAlpha=s.current*(1-ease(.3,2.09,after))*(.18-.028*j+.27*pulse)
      c.strokeStyle=j%2?'#b3dffa':'#ffdeb1'
      const turn=k+j*.52+s.t*.29
      c.beginPath();c.ellipse(q[0],q[1],size,size*Math.min(.61,7.2/q[2]),0,turn,turn+4.85);c.stroke()
    }
    if(!energy)continue
    crestMist(v,s,col,k,height,energy,q)
    for(let i=0;i<count;i++){
      const phase=tau*r(),offset=.1+.91*r(),top=height*(.55+.45*r())
      const start=(i%4===1?((s.t*.41+r())%1)*.89:0)*top
      const end=Math.min(top,start+top*(i%4===1?.22:1))
      const thick=unit*col[3]*(.003+.047*r()**5)
      const light=i%6===2?'#ffce99':i%3===0?'#d2f8ff':i%3===1?'#71accf':'#33749c'
      const strength=energy*(.06+.16*r())
      const n=v.economy?12:18
      c.strokeStyle=light
      c.globalAlpha=strength
      c.lineWidth=clamp(thick,.42,1.55)
      c.beginPath()
      let tip
      for(let j=0;j<=n;j++){
        const u=start+(end-start)*j/n
        const p=v.point(...streamPoint(col,s.anchor,k,u,s.t,phase,offset))
        if(p&&p[2]>2){c.lineTo(p[0],p[1]);tip=p}
      }
      c.stroke()
      if(!tip)continue
      if(i%5===0)halo(c,tip[0],tip[1],unit*col[3]*.94,'#c4ebff',.41,1.32)
      const size=unit*col[3]
      c.globalAlpha=Math.min(.96,strength*4.37)
      c.fillStyle=light
      for(let j=0;j<6;j++){
        const drift=(r()+s.t*(.23+.21*r()))%1
        const a=phase+j*2.41
        const x=tip[0]+Math.sin(a)*size*drift*1.11
        const y=tip[1]-drift*(1-drift*.54)*size*2.5
        const d=clamp((1-drift)*.024*size,.4,2.25)
        c.fillRect(x,y,d,d*1.31)
      }
    }
    // The streaks under the spray share the point of contact with the river.
    c.globalAlpha=energy*.21
    for(let j=0;j<95;j++){
      const d=r()
      c.fillStyle=j%4?'#a6d6e9':'#ffc67d'
      c.fillRect(q[0]+(r()-.59)*unit*col[3]*(1.44+d),q[1]+unit*d*col[2]*height*.63,unit*col[3]*r()*.36+1,1+r())
    }
  }
  c.restore()
}

// Airborne beads use a bright rim and an inverted amber horizon inside.
// Their world positions are independent of the viewer's position and yaw.
function spray(v,s){
  const c=v.c,n=v.economy?230:474,r=rand(619)
  c.save()
  for(let i=0;i<n;i++){
    const x0=-4.32+r()*6.5,z=s.anchor+r()*94-27
    const up=r()**2*7.7+.68,phase=r()*tau,lag=r()*2.57,rad=.004+r()**5*.044
    const lift=ease(1.53+lag,5.38+lag,s.t)
    const dt=Math.max(0,s.t-8.49-lag*.22)
    const y=.044+lift*up+.22*lift*Math.sin(s.t*1.8+phase)-dt*dt*4.9
    if(y<.04)continue
    const x=x0-1.25*lift*lift+lift*Math.cos(phase+s.t*.71)
    const q=v.point(x,y,z+lift*Math.sin(phase+.47*s.t))
    if(!q||q[2]<.32||q[0]<-30||q[0]>v.w+30||q[1]<-30||q[1]>v.h+30)continue
    const [a,b,d]=q,k=Math.min(11,v.f*rad/d)
    c.globalAlpha=s.current*ease(.03,.43,lift)*ease(.36,1.54,d)*.93
    c.fillStyle=i%5?'#c9efff':'#ffe0a9'
    if(k<1.41){c.fillRect(a,b,Math.max(.68,k),Math.max(.9,k*(1.18+dt*2.72)));continue}
    const g=c.createRadialGradient(a-.13*k,b-.21*k,.04*k,a,b,k)
    g.addColorStop(0,'#142f4e89');g.addColorStop(.52,'#1b354d9e')
    g.addColorStop(.81,'#9ccbeccd');g.addColorStop(1,'#fff6dc')
    c.fillStyle=g;c.beginPath();c.ellipse(a,b,k,k*(1+dt*.81),phase*.015,0,tau);c.fill()
    c.fillStyle='#fff6d7';c.beginPath();c.arc(a-.53*k,b-.43*k,k*.21,0,tau);c.fill()
    if(k>3)halo(c,a-.51*k,b-.43*k,k*2,'#fff4d9',.53)
  }
  c.restore()
}

// Light leaks around the sunlit limb for just one beat. Angle and size
// follow the same projected sphere as the foreground arc, even on a pan.
export function edgeLight(v,s){
  const k=ease(4.45,6.94,s.t)*(1-ease(7.08,8.77,s.t))
  if(!k)return
  const q=v.point(v.x+100*Math.sin(s.bearing),v.y+100*s.height,v.z+100*Math.cos(s.bearing))
  if(!q||q[2]<44)return
  const r=v.f*28.1*s.planet/q[2],x=q[0]-.967*r,y=q[1]-.253*r,c=v.c
  if(x< -r||x>v.w+r)return
  c.save();c.globalCompositeOperation='screen'
  halo(c,x,y,r*.97,'#ff943c',.52*k)
  halo(c,x,y,r*.32,'#ffe4b0',.84*k,.74)
  halo(c,x,y,r*.09,'#fffbe2',k)
  halo(c,x,y,r*1.21,'#ffd293',k*.62,.017)
  halo(c,x,y,r*.57,'#ffeba4',k*.38,.078)
  // The scattered light has a wider reflection in the foreground.
  const h=Math.max(0,Math.min(v.h-v.cy,.53*v.f)),rng=rand(461)
  for(let i=0;i<230;i++){
    const u=rng(),span=(.022+.125*u)*v.f
    const drift=.18*Math.sin(s.t*.89+i)+rng()+rng()-1
    const z=u*h,shimmer=.5+.5*Math.sin(s.t*2.1+i*3.9)
    c.fillStyle=i%4?'#ffa760':'#ffdda8'
    c.globalAlpha=k*(.07+.41*shimmer)*(1-u*.61)
    c.fillRect(x+drift*span,v.cy+z,1+span*rng()*.35,.63+u)
  }
  c.restore()
}

export function surfaceWave(v,s){
  const c=v.c
  if(s.current){plumes(v,s);spray(v,s)}
  if(s.flare){
    c.save()
    c.globalCompositeOperation='screen'
    halo(c,v.w*.5,v.cy,v.w*1.25,'#b2deff',s.flare*.86,.23)
    halo(c,v.w*.5,v.cy,v.w*.91,'#fff1ce',s.flare**3*.77,.061)
    c.restore()
  }
  const z=s.radius
  if(s.t<8.55||z<0||z>104)return
  c.save()
  c.globalCompositeOperation='screen'
  c.globalAlpha=ease(0,1.14,z)*(1-ease(71,104,z))
  for(const dir of [-1,1]){
    const at=v.z+dir*z
    for(let x=-3.45;x<2.55;x+=.31){
      const wave=at+.24*Math.sin(x*4+s.t*5.3)
      v.glow(x,.04,wave,.61,'#96e4ff',.52,.32)
    }
    for(const x of [-3.55,2.55])v.glow(x,x<0?1.13:1.43,at,1.01,'#fff3ce',.82)
  }
  c.restore()
}
