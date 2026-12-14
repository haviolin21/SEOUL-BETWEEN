// A celestial sphere, a much closer cloud deck and a grazing light on the
// atmosphere. The projection and the drift are shared by WebGL and Canvas.
import {ease} from './sequence.js'
export const tau=Math.PI*2
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export function rand(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function canvas(w,h){
  const el=document.createElement('canvas'); el.width=w; el.height=h; return el
}
export function gradient(c, y, y2, stops){
  const g=c.createLinearGradient(0,y,0,y2)
  for(const [s,v] of stops)g.addColorStop(s,v)
  return g
}
export function halo(c,x,y,r,col,a=1,f=1){
  if(r<.1||a<=0)return
  c.save();c.translate(x,y);c.scale(1,f)
  let g=c.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,col);g.addColorStop(.16,col+'99');g.addColorStop(.5,col+'33');g.addColorStop(1,col+'00')
  c.globalAlpha*=a;c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
export const centre=-.922
export const skyHeight=1.16
export const longitude=(a,origin)=>Math.atan2(Math.sin(a-origin),Math.cos(a-origin))
export const drift=(t,s)=>centre+.021*Math.sin(t*.042)+.009*Math.sin(t*.109)-.085*(s?.pull||0)
export const cloudsAlpha=s=>s?ease(1.05,4.02,s.t)*(.74+.18*s.pull):.74

export function starlight(){
  const w=4096,h=768,img=canvas(w,h),c=img.getContext('2d'),random=rand(747)
  const x=a=>(.5+a/tau)*w,y=e=>h-e*h/skyHeight
  c.fillStyle=gradient(c,0,h,[[0,'#040c20'],[.32,'#09152e'],[.56,'#102846'],
    [.7,'#274765'],[.795,'#657c92'],[.86,'#c69a87'],[.908,'#f9bf88'],[1,'#7e939e']])
  c.fillRect(0,0,w,h)
  // The sun is below the upper bank, on the same side as the illuminated limb.
  halo(c,x(-1.29),y(.277),420,'#ff9562',.86,.47)
  halo(c,x(-1.28),y(.244),236,'#ffc583',.77,.62)
  halo(c,x(-1.27),y(.208),126,'#fff1be',.84,.58)
  halo(c,x(-.25),y(.32),348,'#5973a6',.27,.68)
  c.globalCompositeOperation='screen'
  for(let k=0;k<2800;k++){
    const a=random()*3-2.3,b=.71+.36*(a+.56)+.085*Math.sin(a*8)
    const jitter=(random()+random()+random()-1.5)*.154
    const strength=.004+random()*.024
    halo(c,x(a),y(b+jitter),3+random()**2*51,k%3?'#6293c1':'#e8b394',strength,.74)
  }
  // Sparse pin points with a small number of bright stars. They are
  // fixed to the sky, never to screen pixels or to the moving planet.
  for(let k=0;k<9000;k++){
    const a=random()*tau-Math.PI,b=random()*1.14
    const p=x(a),q=y(b),power=random()**6,alpha=(.1+.83*power)*ease(.24,.73,b)
    if(alpha<=0)continue
    const color=k%5===0?'#ffddb9':k%3?'#badbff':'#ecf6ff'
    const r=.4+.79*power
    c.globalAlpha=alpha
    c.fillStyle=color;c.fillRect(p,q,r,r)
    if(power>.92&&k%3===0)halo(c,p+.4,q+.4,r*3.4,color,.43)
  }
  c.globalAlpha=1;c.globalCompositeOperation='destination-in'
  c.fillStyle=gradient(c,y(.129),y(.043),[[0,'#000'],[1,'#0000']])
  c.fillRect(0,0,w,h)
  return img
}

// Keep a padded view of each atmospheric layer. A breeze offsets a cached
// strip by a few pixels between reprojections. Panning still follows the
// same angle as the GPU, even when the camera crosses +/- pi.
const strips=new WeakMap()
export function skyStrip(v,map,center,width,height,alpha,stride=0){
  if(!map||alpha<=0||v.cy<=0)return
  const h=v.cy
  const angle=longitude(v.yaw,center)
  const scale=Math.min(v.economy?.72:1,1620/v.w)
  const cols=Math.ceil(scale*v.w),rows=Math.ceil(scale*Math.min(v.h,h))
  const pad=12
  let rec=strips.get(map)
  if(!rec){
    const view=canvas(cols+2*pad,rows)
    rec={view,c:view.getContext('2d'),angle:0}
    strips.set(map,rec)
  }
  const key=[cols,rows,Math.round(h*scale),Math.round(v.f*scale)].join()
  let dx=longitude(angle,rec.angle)*v.f*scale
  if(key!==rec.key||Math.abs(dx)>(width===tau?1.25:pad*.63)){
    rec.angle=angle;rec.key=key;dx=0
    const {view,c}=rec
    if(view.width!==cols+2*pad||view.height!==rows){
      view.width=cols+2*pad;view.height=rows
    }else c.clearRect(0,0,view.width,rows)
    const inc=stride||(v.economy?5:4)
    const F=scale*v.f
    for(let i=0;i<view.width;i+=inc){
      const slope=(i-pad+.5*inc-.5*cols)/F
      const a=longitude(angle+Math.atan(slope),0)
      if(Math.abs(a)>width*.5)continue
      const x=(.5+a/width)*map.width
      const source=inc*map.width/(width*F*(1+slope*slope))
      const size=F*Math.sqrt(1+slope*slope)*height
      const start=h*scale-size
      if(start>0&&width===tau)c.drawImage(map,x,0,source,1,i,0,inc,start+1)
      if(start<rows)c.drawImage(map,x-source*.5,0,source,map.height,i,start,inc,size)
    }
  }
  const c=v.c
  c.save()
  c.globalAlpha=alpha
  c.drawImage(rec.view,pad+dx,0,cols,rows,0,0,v.w,Math.min(v.h,h))
  c.restore()
}
