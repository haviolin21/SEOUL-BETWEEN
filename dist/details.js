import {canvas,rand,tau} from './horizon.js'
import {ease} from './sequence.js'

// Original high resolution cutouts. A single atlas and per-place cache keep
// identical components on the same GPU texture across the rotating assemblies.
const parts={
  horse:[0,67,734,517], cabin:[742,0,505,624],
  crown:[0,693,681,466], tyre:[684,639,570,615]
}
export function detail(s,key){
  if(!s.assets.fair)return null
  return s.map(key,()=>{
    const [x,y,w,h]=parts[key]
    const tile=canvas(w,h),c=tile.getContext('2d')
    c.drawImage(s.assets.fair,x,y,w,h,0,0,w,h)
    c.globalCompositeOperation='source-atop'
    c.fillStyle=s.era===3?'#0a293e94':s.era===0?'#62200619':'#07183439'
    c.fillRect(0,0,w,h)
    return tile
  })
}
export function ticket(s){
  return s.map('paper',()=>{
    const paper=canvas(780,328),c=paper.getContext('2d'),r=rand(3107)
    c.fillStyle='#f9d798';c.fillRect(0,0,780,328)
    c.globalAlpha=.24;c.drawImage(s.assets.concrete,0,0,780,328);c.globalAlpha=1
    c.fillStyle='#792922';c.fillRect(18,18,744,75)
    c.lineWidth=3;c.strokeStyle='#792922';c.strokeRect(18,18,744,292)
    c.fillStyle='#fff3cf';c.font='bold 43px sans-serif';c.textAlign='center'
    c.fillText('어 린 이 대 공 원',302,72)
    c.fillStyle='#632924';c.font='bold 57px serif';c.fillText('2000. 05. 05',302,182)
    c.font='bold 38px sans-serif';c.fillText('놀이동산    자유이용권',302,264)
    c.save();c.translate(678,185);c.rotate(-.17)
    c.lineWidth=6;c.strokeStyle='#a64235';c.beginPath();c.arc(0,0,62,0,tau);c.stroke()
    c.font='bold 35px sans-serif';c.fillStyle='#a64235';c.fillText('입장',0,12);c.restore()
    c.font='24px monospace';c.fillText('Nº 0517',675,287)
    c.globalCompositeOperation='destination-out'
    for(let y=0;y<=328;y+=17)for(let x of [0,581,780]){
      c.beginPath();c.arc(x,y,x===581?4:6,0,tau);c.fill()
    }
    for(let j=0;j<2600;j++)c.fillRect(780*r(),328*r(),1.9,.88)
    return paper
  })
}

// A single paper ticket tumbles out from the ticket window. Its position,
// foreshortening and dimensions change with the viewer's line of sight.
export function driftTicket(s,p){
  const v=s.v,c=v.c,age=p.since
  if(p.gentle||age<2.25||age>9.1)return
  const u=ease(2.25,5.35,age),drop=ease(7.3,9.1,age)
  const source=p.walking&&v.z>12?[-.13*v.w,.91*v.h,2]:v.point(-5.7,1.24,16.82)
  const w=Math.min(v.w*.48,v.h*.39,318)
  if(!source||source[2]<1||p.walking&&Math.cos(v.yaw)<0)return
  const x=source[0]*(1-u)+v.w*(.39+.012*Math.sin(age*2)+drop*.24)*u
  const y=source[1]*(1-u)+v.h*(.713+.022*Math.sin(age*2.1)+.47*drop)*u
  const size=w*(.08+u*.92)
  c.save();c.translate(x,y);c.rotate((1-u)*3.93-.11+.04*Math.sin(age*2)+drop*2)
  c.scale(1,.98-.62*Math.sin(6*u+4*drop)**2)
  c.globalAlpha=ease(2.25,2.76,age)*(1-drop)
  c.shadowColor='#070414a9';c.shadowBlur=21;c.shadowOffsetY=9
  c.drawImage(ticket(s),-size/2,-size*.21,size,size*.42)
  c.restore()
}

export function petals(v,t,rewind,amount){
  const rng=rand(511),c=v.c
  c.save()
  for(let i=0;i<124;i++){
    const speed=.43+.8*rng(),h=(30+rng()*8+speed*t)%8
    const d=rewind?h:8-h
    const a=t*1.6+i*3.6
    const x=rng()*12-6+.84*Math.cos(a*.5),origin=rng()*38+1
    const z=origin+38*Math.round((v.z+5-origin)/38)
    const q=v.point(x,.09+d,z)
    if(!q||q[2]<.67||q[0]<-25||q[0]>v.w+25||q[1]<-20||q[1]>v.h+20)continue
    const size=Math.min(17,.031*v.f/q[2])
    c.globalAlpha=amount*(.54+.38*Math.cos(a)**2)*Math.min(1,d,8-d)
    c.fillStyle=i%3?'#ffe0bc':'#ffb9a9'
    c.beginPath();c.ellipse(q[0],q[1],size,Math.max(.37,size*.67*Math.abs(Math.sin(a))),a,0,tau);c.fill()
  }
  c.restore()
}
