import {canvas,rand,tau} from './horizon.js'

// Cutout branchlets are placed at different depths, pitches and scales on the trees.
export function leafSpray(seed,kind='canopy',night=false){
  const size=kind==='grass'?256:512,pic=canvas(size,size),ctx=pic.getContext('2d'),r=rand(seed)
  ctx.scale(size/512,size/512)
  function twig(x,y,X,Y,w,tone){
    ctx.strokeStyle=tone;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y)
    ctx.quadraticCurveTo((x+X)*.5+4,(y+Y)*.5-3,X,Y);ctx.stroke()
  }
  function leaf(x,y,ang,len,value){
    const width=len*(.19+.21*r())
    ctx.save();ctx.translate(x,y);ctx.rotate(ang)
    const hue=65+33*r(),light=night?8+value*12:16+value*40
    ctx.fillStyle='hsl('+hue+' 42% '+light+'%)'
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.44,-width,len,-1)
    ctx.quadraticCurveTo(len*.6,width,0,0);ctx.fill()
    ctx.fillStyle='rgba(249,255,165,'+(night?.035:.15)+')'
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.44,-width,len,-1);ctx.fill()
    ctx.restore()
  }
  if(kind==='grass'){
    for(let i=0;i<280;i++){
      let x=116+r()*280,y=513,dx=(x-256)*.57+r()*63-32,h=(.18+r()*.81)*(492-Math.abs(x-256)*1.24)
      const g=ctx.createLinearGradient(x,y,x+dx,y-h)
      g.addColorStop(0,'#132c20');g.addColorStop(.66,r()<.5?'#679337':'#8ea53d');g.addColorStop(1,'#d8db77')
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.22,y-h,x+dx,y-h)
      ctx.quadraticCurveTo(x+dx*.25+7,y-h+8,x+7,y);ctx.fill()
      if(i%11===0)twig(x+dx-11,y-h+6,x+dx*1.16,y-h-24,4,'#e5db9f')
    }
  }else if(kind==='vine'){
    for(let j=0;j<16;j++){
      let x=24+r()*462,h=100+r()*380,X=x,Y=-8
      for(let y=0;y<h;y+=8){
        let xx=x+Math.sin(y*.04+x)*9
        twig(X,Y,xx,y,1.9,'#485025')
        leaf(xx,y,r()<.5?.4+r():2.2+r(),13+r()*17,r()*.7+.05)
        X=xx;Y=y
      }
    }
  }else{
    for(let j=0;j<42;j++){
      const a=tau*r(),radius=Math.sqrt(r())*185
      let X=253+Math.cos(a)*radius,Y=240+Math.sin(a)*radius*.93
      twig(253+24*r(),279+r()*39,X,Y,1+r()*2,'#352f23')
      for(let i=0;i<6;i++){
        let ang=tau*r(),x=X+Math.cos(ang)*r()*57,y=Y+Math.sin(ang)*r()*52
        twig(X,Y,x,y,.7+r(),'#414323')
        for(let k=0;k<17;k++){
          let u=x+30*r()-15,v=y+r()*25-12
          leaf(u,v,r()*tau,6+r()*15,.1+r()*.45+Math.max(0,(354-Y)/600))
        }
      }
    }
  }
  return pic
}
const maps=new Map()
export function spray(i,type,night=false){
  const key=i+type+night
  if(!maps.has(key))maps.set(key,leafSpray(72+i*173,type,night))
  return maps.get(key)
}

export function reclaim(v,t,night=false,front=0){
  const c=v.c
  const order=[]
  for(let i=Math.floor(v.z/3)-19;i<Math.floor(v.z/3)+20;i++){
    const r=rand(i*431+371)
    for(let side of [-1,1]){
      const x=night?side*(3.1+r()*.45):(side>0?2.08:-3.14)+side*r()*.19
      const z=i*3+r(),q=v.point(x,0,z)
      if(!q||q[2]<.55)continue
      let unit=v.f/q[2]
      if(q[0]<-4*unit||q[0]>v.w+4*unit)continue
      order.push({q,x,z,unit,i,side})
    }
  }
  order.sort((a,b)=>b.q[2]-a.q[2])
  for(let {q:[x,y,d],unit:u,i,side,z} of order){
    if(front>0){
      const visibility=Math.min(1,(Math.abs(z-v.z)-front)/3)
      if(visibility<=0)continue
      c.save();c.globalAlpha*=visibility
    }
    const r=rand(i*11+side+231)
    let variant=Math.abs(i)%3
    if(!night){
      c.save();c.fillStyle='#0b211de0'
      c.beginPath();c.ellipse(x,y,.39*u,.055*u,0,0,tau);c.fill()
      c.restore()
    }
    if((i+side*2)%5===0 && (night?side<0:side>0)){
      let h=u*(3.9+r()*2.9),dx=(r()-.5)*h*.4
      c.strokeStyle=night?'#172227':'#594436'
      c.lineWidth=.16*u;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y-h*.52);c.lineTo(x+dx*.8,y-h*.78);c.stroke()
      for(let j=0;j<6;j++){
        let w=h*(.39+r()*.33)
        let X=x+dx+(r()-.5)*h*.57,Y=y-h*(.53+r()*.34)
        c.lineWidth=.055*u;c.beginPath();c.moveTo(x+dx,y-h*.52);c.lineTo(X,Y);c.stroke()
        c.drawImage(spray((variant+j)%3,'canopy',night),X-w*.5,Y-w*.5,w,w)
      }
      c.drawImage(spray(1,'vine',night),x+dx-.83*u,y-h*.58,1.63*u,2*u)
    }
    c.save();c.globalAlpha*=night?.53:1
    for(let j=0;j<4;j++){
      if(night){
        const h=u*(.26+r()*.65)
        c.drawImage(spray(j%2,'grass'),x-h+(r()-.5)*u*1.4+Math.sin(t*.8+i)*.013*u,y-h+(r()-.5)*.09*u,h*1.8,h)
      }else{
        const base=side===1?2.21:-3.21
        const root=v.point(base-side*r()*.36,.012,z-.65*j)
        if(!root||root[2]<.73)continue
        const unit=v.f/root[2],h=unit*(.12+r()**1.5*.52)
        const wind=Math.sin(t*.93+z*.67)*.03
        c.fillStyle='#091e1dc2'
        c.beginPath();c.ellipse(root[0],root[1],h*.63,h*.074,0,0,tau);c.fill()
        c.save();c.translate(root[0],root[1]);c.transform(1,0,wind,1,0,0)
        c.drawImage(spray(j%2,'grass'),-h*.81,-h,h*1.62,h)
        c.restore()
      }
    }
    c.restore()
    if(front>0)c.restore()
  }
}

// Reflection for the lightweight canvas path. Clip scanlines to the walk surface.
export function waterFilm(v,t,left,right,amount,front=0,bridge=false){
  const c=v.c,cy=v.cy,w=v.w,h=v.h
  if(cy<1||cy>=h)return
  if(!v.reflection)v.reflection=canvas(1,1)
  const copy=v.reflection
  if(copy.width!==w||copy.height!==h){copy.width=w;copy.height=h}
  copy.getContext('2d').drawImage(c.canvas,0,0,w,h)
  const p=v.clip([[left,0,v.z-110],[right,0,v.z-110],[right,0,v.z+110],[left,0,v.z+110]].map(a=>v.vertex(...a)))
  if(!p.length)return
  c.save();c.beginPath();for(let q of p)c.lineTo(q[0],q[1]);c.closePath();c.clip()
  if(front>0){
    const near=v.clip([[left,0,v.z-front],[right,0,v.z-front],[right,0,v.z+front],[left,0,v.z+front]].map(a=>v.vertex(...a)))
    if(near.length){
      c.beginPath();c.rect(0,0,w,h)
      for(let i=0;i<near.length;i++)i?c.lineTo(near[i][0],near[i][1]):c.moveTo(near[i][0],near[i][1])
      c.closePath();c.clip('evenodd')
    }
  }
  if(bridge){
    const film=c.createLinearGradient(0,cy,0,h)
    film.addColorStop(0,'#346d7755');film.addColorStop(.55,'#12384452');film.addColorStop(1,'#06152341')
    c.fillStyle=film
  }else c.fillStyle='#20636655'
  c.fillRect(0,cy,w,h-cy)
  for(let j=0;j<h-cy;j+=2){
    const n=Math.cos(t+j*3.12)*Math.sin(j*.37-t*.75),a=Math.sin(j*.41+t)
    const y=bridge?cy-j*.98+n*(2+j*.023):cy-j*.83+n*(4+j*.029)
    if(y<1)continue
    c.globalAlpha=amount*((bridge?.98-.43*Math.min(1,j/(.43*v.f)):.91)+.07*a+.11*n)*Math.min(1,j/48)
    c.drawImage(copy,0,y,w,3,3*a+n*3,cy+j,w,2.19)
  }
  c.restore()
}
