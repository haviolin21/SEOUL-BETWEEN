import {CAR,CARS} from './sequence.js'
import * as T from './vendor/three.module.min.js'
import {Batch,Stage} from './mesh.js'
import {canvas,rand,tau} from './horizon.js'
import {spray} from './grove.js'
const L=-3.55,R=2.55
const steel='#5a646c',black='#222932',silver='#afb6b6',cream='#ded4bb'

function label(type,old){
  let a=type===0?canvas(768,288):canvas(368,210),c=a.getContext('2d'),w=a.width,h=a.height
  const text=(s,x,y,size,col,bold=true)=>{
    c.font=(bold?'700 ':'400 ')+size+'px Arial, sans-serif'
    c.fillStyle=col;c.fillText(s,x,y)
  }
  c.fillStyle='#d3d3c6';c.fillRect(0,0,w,h)
  if(!type){
    c.fillStyle='#125752';c.fillRect(8,8,w-16,h-16)
    c.strokeStyle='#e6ead8';c.lineWidth=4;c.strokeRect(17,17,w-34,h-34)
    c.textAlign='center'
    text('잠 실 철 교',385,143,110,'#fffcef')
    text('Jamsil Railway Bridge',384,212,48,'#fffcef',false)
    c.fillStyle='#e3ecda';c.fillRect(55,237,w-110,2)
    text('한 강     ·     H A N G A N G',384,265,20,'#d8ebc6')
  }else if(type===1){
    c.fillStyle='#c04224';c.fillRect(0,0,w,63)
    text('추 락 주 의',94,46,40,'#fffde4')
    c.fillStyle='#1c2433';c.beginPath();c.moveTo(19,169);c.lineTo(65,83);c.lineTo(111,169);c.fill()
    text('!',56,155,50,'#ffdf4d')
    text('난간에 기대거나',126,114,30,'#151e29')
    text('올라가지 마세요',126,154,30,'#151e29')
    text('서울특별시  ·  한강',126,191,18,'#243745')
  }else{
    c.fillStyle='#20486c';c.fillRect(6,6,356,198)
    text('한강  ·  잠실철교',20,46,29,'#dfe8dd')
    text('구조 위치',22,94,34,'#ffd271')
    text('광진  17',20,175,75,'#fffcec')
  }
  for(let x of [12,w-12])for(let y of [12,h-12]){
    c.fillStyle='#363b38';c.beginPath();c.arc(x,y,5,0,tau);c.fill()
  }
  if(old){
    const r=rand(type+1)
    for(let i=0;i<4600;i++){
      c.fillStyle=r()<.5?'#43342669':'#97916278';c.fillRect(w*r(),h*r(),1+8*r(),1+21*r()**3)
    }
  }
  return a
}
function lamps(b,z,s,tag){
  const x=2.39,y=5.06,metal=s.wild?'#746956':'#707578'
  b.box(x,.105,z,.32,.19,.38,black)
  b.rod([x,.15,z],[x,1.02,z],.12,metal,1,10,.088)
  b.rod([x,1,z],[x,y,z],.077,metal,1,10,.055)
  for(let k of [.21,.25,.86,1,2.31,2.72,4.81,4.94])b.rod([x,k,z],[x,k+.035,z],k<1?.127:.083,silver,1,8)
  b.box(x-.04,.51,z-.114,.12,.31,.027,steel)
  b.box(x-.04,.56,z-.132,.087,.068,.009,'#dcb25f')
  b.rod([x,y,z],[x-.46,y+.29,z],.056,steel)
  b.rod([x-.44,y+.29,z],[x-1.45,y+.29,z],.055,steel)
  b.rod([x,y-.42,z],[x-.75,y+.29,z],.021,silver)
  b.box(x-1.17,y+.23,z,.79,.14,.35,metal)
  b.box(x-1.17,y+.15,z,.73,.045,.27,black)
  b.box(x-1.17,y+.115,z,.67,.031,.22,s.wild?'#384344':'#ffe5b0',s.wild?0:5)
  if(!s.wild)s.lamps.push([x-1.17,y+.084,z])
  if(tag){
    for(let k of [3.53,4.04])b.box(x-1.42,k,z,2.95,.055,.055,metal)
    b.box(x-1.65,3.78,z-.065,1.96,.77,.08,black)
    b.sign(s.labels[0],x-1.65,3.41,z-.109,1.93,.735,2)
    b.sign(s.labels[0],x-1.65,3.41,z-.021,1.93,.735,2,true)
  }
}
function wires(b,z,s){
  const x=3.08,h=7.62
  for(let x of [3.08,9.48]){
    b.box(x,4.32,z,.145,6.64,.23,steel,1)
    for(let a of [-.12,.12])b.box(x,4.32,z+a,.232,6.63,.032,silver,1)
    b.box(x,1.45,z,.36,.76,.46,steel)
    for(let y of [1.24,1.57,5.91,6.71,7.22,7.55])b.box(x,y,z,.27,.055,.29,black)
  }
  for(let y of [7.18,h])b.box(6.3,y,z,6.79,.09,.18,steel,1)
  for(let j=0;j<12;j++)b.rod([x+j*.54,7.18+(j%2)*.44,z],[x+(j+1)*.54,7.62-(j%2)*.44,z],.031,steel,0,4)
  b.rod([x,5.98,z],[x+1.66,7.2,z],.066,steel,1,5)
  for(let X of [5.35,8.56]){
    b.rod([X,7.19,z],[X,6.24,z],.032,black)
    for(let j=0;j<6;j++){
      b.rod([X,7.12-.077*j,z],[X,7.08-.077*j,z],.11,'#594e48',1,8,.062)
    }
    b.rod([X,6.23,z],[X,6.23,z+18],.014,black,0,4)
    for(let j=0;j<6;j++){
      let y=6.83-.36*Math.sin(j*Math.PI/6),Y=6.83-.36*Math.sin((j+1)*Math.PI/6),a=z+j*3
      b.rod([X,y,a],[X,Y,a+3],.012,black,0,4)
      b.rod([X,y,a],[X,6.23,a],.009,black,0,3)
    }
  }
  for(let j=0;j<3;j++)b.rod([x,7.79+j*.15,z],[x,7.79+j*.15,z+18],.014,black,0,4)
  b.box(x,7.83,z,.065,.76,.064,steel)
}
function fence(b,z,s){
  const old=s.wild
  for(let x of [L,R]){
    const left=x<0,D=left?1:-1,H=left?1.19:1.46
    const post=old?'#685a4b':'#77858b'
    b.box(x,.103,z+9,.34,.23,18,'#868583')
    b.box(x+D*.164,.072,z+9,.04,.122,18,'#4d4c4a')
    for(let i=0;i<9;i++){
      let a=z+2*i
      b.box(x,.72,a,.106,H-.13,.142,post,1)
      b.box(x,.27,a,.22,.15,.265,steel,1)
      b.box(x,H-.058,a,.165,.09,.18,black,1)
      b.box(x+D*.061,.92,a,.021,.128,.075,cream)
      for(let k of [-1,1])b.box(x+D*.079,.35,a+.091*k,.042,.061,.047,black)
      if(left){
        for(let j=1;j<8;j++)b.box(x,.65,a+j*.25,.029,.79,.029,steel,1)
      }else{
        b.box(x-.072,.455,a,.032,.12,.115,i%2?'#e7b45e':'#eae1cc',2)
      }
      if(i%3===1){
        const img=s.labels[left?1:2],X=x+D*.088
        b.box(x+D*.064,.764,a,.042,.402,.735,black)
        b.side(img,X,.576,a-.348,.694,.382,1,!left)
      }
    }
    b.rod([x,H,z],[x,H,z+18],.068,old?'#8d8069':'#bac0bd',1,10)
    for(let y of (left?[.31,1.05]:[.38,.69,1.03,1.27]))b.rod([x,y,z],[x,y,z+18],.028,post)
    for(let k=0;k<18;k+=6){
      b.box(x,.209,z+k,.348,.017,.032,black)
      b.rod([x,H,z+k],[x,H,z+k+.092],.077,steel)
    }
  }
}
function grasses(b,x,z,h,w,k){
  for(let j=0;j<2;j++){
    const theta=k+j*1.47,a=Math.cos(theta)*w/2,d=Math.sin(theta)*w/2
    b.quad([x-a,h,z-d],[x+a,h,z+d],[x+a,-.02,z+d],[x-a,-.02,z-d],'#ecf0c6',3,spray(j,'grass'))
  }
}
export function grow(b,z,r){
  for(let j=0;j<59;j++){
    let side=j%2?1:-1,x=(side>0?2.47:-3.45)-side*r()**2*1.62
    let h=.13+r()**1.6*.87
    grasses(b,x,z+r()*18,h,h*1.47+.25,r()*tau)
  }
  for(let j=0;j<9;j++){
    const x=j%2?2.42:-3.46,a=z+2*j
    b.side(spray(j%2,'vine'),x,.22,a,1.61,1.07,3)
  }
  b.sign(spray(0,'vine'),2.04,2.01,z+10.54,1,1.39,3)
}
export function tree(b,x,z,h,r){
  const lean=(x>0?-1:1)*(.04+r()*.22)
  const p=t=>[x+h*(t*lean+.045*Math.sin(t*6)),t*h,z+.18*Math.sin(t*5)]
  for(let i=0;i<6;i++)b.rod(p(i/8-.014),p((i+1)/8+.014),(.038-.005*i)*h,'#47372b',0,8,(.033-.005*i)*h)
  for(let j=0;j<7;j++){
    let a=tau*j/7+.47
    b.rod([x,.35,z],[x+.75*Math.cos(a),0,z+.67*Math.sin(a)],.138,'#463c2c',0,5,.025)
  }
  for(let i=0;i<18;i++){
    let angle=i*2.39,spread=h*(.18+r()*.2)*(1-i/34),t=.32+i*.022
    let start=p(t),X=start[0]+Math.cos(angle)*spread,Y=h*(t+.16+r()*.12),Z=z+Math.sin(angle)*spread
    let joint=[(start[0]+X)*.5,Y-.13*h,(start[2]+Z)*.5]
    b.rod(start,joint,h*.012,'#554437',0,5,.035)
    b.rod(joint,[X,Y,Z],.037,'#463a30',0,4,.012)
    for(let k=0;k<4;k++){
      let d=angle+k*1.62,w=h*(.21+r()*.18),dx=Math.cos(d)*w*.52,dz=Math.sin(d)*w*.52
      let xx=X+.12*h*(r()-.5),yy=Y+.14*h*(r()-.5),zz=Z+.1*h*(r()-.5)
      let off=k%2?.36*w:-.4*w
      b.quad([xx-dx,yy+w*.5,zz-dz+off],[xx+dx,yy+w*.5,zz+dz+off],[xx+dx,yy-w*.48,zz+dz],[xx-dx,yy-w*.48,zz-dz],'#fffed9',3,spray((i+k)%3,'canopy'))
    }
  }
}
function segment(s,tag,variant){
  const group=new T.Group(),b=new Batch(s,group)
  const z=0,r=rand(3341+variant*991)
  b.box(6.28,.55,9,6.56,1.35,18,'#565756')
  b.box(2.92,.61,9,.32,1.24,18,'#9a9994')
  for(let i=0;i<6;i++){
    let a=i*3
    b.box(2.747,.61,a,.035,1.2,.058,black)
    b.box(2.731,1.12,a,.033,.059,2.57,'#e2d7bd')
  }
  for(let i=0;i<24;i++)b.box(6.36,1.28,i*.75,6,.125,.23,'#474242')
  for(let x of [4.57,6.07,7.81,9.31]){
    b.box(x,1.39,9,.094,.16,18,'#57473d')
    b.box(x,1.478,9,.132,.04,18,silver,1)
  }
  fence(b,z,s);wires(b,z+6,s)
  lamps(b,z+10.7,s,tag)
  // Service cabinet, hinges, cables and yellow reflectors.
  b.box(2.34,.65,5.21,.335,1.21,.79,'#9ba29d')
  b.box(2.34,1.29,5.21,.41,.076,.88,steel,1)
  b.box(2.162,.66,5.21,.03,1.12,.73,'#838d90')
  b.box(2.134,.67,5.45,.044,.139,.025,black)
  for(let i=0;i<5;i++)b.box(2.14,.27+i*.041,5.19,.02,.018,.37,steel)
  for(let i=0;i<4;i++)b.box(2.35,.52+.109*i,4.806,.26,.046,.022,i%2?black:'#efb843')
  if(s.wild){
    grow(b,z,r)
    if(variant!==3)tree(b,3.23,8.85+r()*2,5.3+r()*3.49,r)
    if(variant!==2&&variant!==5)tree(b,2.95,2.37+r()*2.3,3.1+r()*2.56,r)
    // Low riverbank plants leave the sky clear along the entire 32 m walk.
    for(let j=0;j<5;j++)b.sign(spray(j%2,'vine'),3.38+j*.48,5.12+r(),6.11,1.49,1.9,3)
  }
  b.finish()
  return group
}

function rollingStock(s,source){
  const b=new Batch(s,s.train),car=CAR
  let x=3.82,center=5.36
  b.box(center,3.6,9.34,2.94,3.035,18.61,'#747e82',1)
  b.box(center,2,9.34,2.8,.45,18.49,black)
  b.box(center,5.17,9.34,2.8,.235,18.47,'#a3a6a3',1)
  b.side(source.side,x,1.97,.1,18.49,3.22,2)
  const real=source.assets.carriage
  for(let i=0;i<4;i++){
    let z=real?.27+i*4.6225:1.1+i*4.575
    if(real){
      const width=1.86
      for(const edge of [z,z+width])b.box(x-.009,3.55,edge,.021,3.04,.021,steel,1)
      b.box(x-.017,2.05,z+.93,.084,.042,width,silver,1)
      b.box(x-.016,5.11,z+.93,.04,.021,width,steel,1)
      b.box(x-.01,3.54,z+.897,.024,2.93,.019,black)
      // Recessed gasket and a polished return under the large pane.
      b.box(x-.013,3.431,z+3.2,.034,.046,2.08,black)
      b.box(x-.028,3.408,z+3.2,.052,.016,2.12,silver,1)
      continue
    }
    for(let q of [z,z+1.5])b.box(x-.009,3.42,q,.025,2.9,.022,steel,1)
    b.box(x-.019,1.99,z+.77,.115,.063,1.45,silver,1)
    b.box(x-.01,4.86,z+.78,.044,.04,1.48,cream,1)
  }
  for(let y of [1.91,2,5.14,5.19])b.box(x+.018,y,9.33,.085,.045,18.44,silver,1)
  for(let z of [3.5,15.21]){
    b.box(center,5.45,z,2.18,.31,3.78,'#697077')
    for(let l=0;l<7;l++)b.box(4.25,5.48,z-1.47+l*.43,.05,.135,.35,black)
    b.box(center,1.82,z,2.79,.37,3.22,black)
    for(let u of [z-1.05,z+1.05]){
      b.rod([4.03,1.826,u],[4.64,1.826,u],.367,black,0,12)
      for(let r of [.33,.17,.07])b.rod([4,1.826,u],[4.08,1.826,u],r,steel,1,10)
      b.box(3.983,1.81,u,.1,.239,.258,steel,1)
    }
    b.box(3.985,1.94,z,.125,.102,2.89,'#3a3d40')
  }
  for(let j=0;j<4;j++)b.box(4.42,1.812,6+j*2.1,.86,.432,1.77,j%2?steel:'#3b4145')
  b.box(center,3.61,car-.1,2.73,2.86,.33,'#242a2d')
  b.rod([4.2,5.28,8],[4.2,5.81,9.65],.043,steel)
  b.rod([4.2,5.81,9.65],[4.2,6.21,8.65],.037,black)
  b.rod([4,6.21,8.65],[6.7,6.21,8.65],.025,black)
  b.finish()
  const cars=[...s.train.children]
  for(let i=1;i<CARS;i++)for(let m of cars){
    const n=m.clone();n.position.z=-i*car;s.train.add(n)
  }
  for(let rear of [false,true]){
    const z=rear?CARS*car+.1:0,D=rear?1:-1
    b.sign(source.front,center,1.57,z+D*.1,3.16,3.79,2,rear)
    b.box(center,1.79,z+D*.12,2.18,.072,.21,black)
    b.box(center,1.98,z+D*.28,.47,.24,.43,'#3f3c3b')
    b.box(center,1.96,z+D*.51,.32,.15,.06,black)
    for(let off of [-1,1]){
      if(source.assets.cabins){
        if(rear&&!s.wild)b.box(center+off*1.12,2.87,z+D*.119,.26,.19,.032,'#e02615',5)
      }else b.box(center+off*1.05,2.66,z+D*.112,.315,.138,.038,s.wild?'#373e44':rear?'#ff3932':'#ffeecc',s.wild?0:5)
      b.box(center+off*.54,1.92,z+D*.14,.15,.185,.21,'#515458')
      b.rod([center+off*.54,2.08,z],[center+off*.34,1.71,z+D*.3],.05,black)
    }
  }
  b.finish()
}
export class Viaduct extends Stage{
  constructor(bridge){
    super(bridge.sky.gl,bridge.assets,bridge.era)
    this.ferries=[]
    if(bridge.era===2)for(let i=0;i<3;i++){
      const hull=new T.Group(),boat=new Batch(this,hull)
      boat.box(0,-5.18,0,15,.86,4.61,'#1b3b56',6)
      boat.box(0,-4.58,0,13.2,.46,4.1,'#cbcacf',6)
      boat.box(-.36,-3.86,0,11.4,1.21,3.66,'#364c65',6)
      boat.box(-.36,-3.14,0,11.86,.24,3.91,'#d0dbd7',6)
      boat.box(-.36,-4.63,0,13.6,.16,4.3,'#56ffff',6)
      for(let k=0;k<10;k++)boat.box(k*1.08-5.42,-3.85,0,.93,.76,3.73,'#ffe1ab',6)
      boat.quad([-26,-5.42,-3.56],[-6,-5.42,-1.45],[-6,-5.42,-2.23],[-26,-5.42,-3.79],'#f2e0de',6)
      boat.finish()
      this.scene.add(hull);this.ferries.push(hull)
    }
    this.labels=[0,1,2].map(k=>label(k,this.wild))
    this.blocks=[]
    this.deck=new T.Group();this.scene.add(this.deck)
    const floor=new Batch(this,this.deck)
    floor.quad([L,0,350],[R,0,350],[R,0,-160],[L,0,-160],'#ffffff',4,bridge.deck,1,31.35)
    floor.finish()
    const spans=Array.from({length:this.wild?6:3},(_,k)=>segment(this,k===0,k))
    for(let i=-6;i<=15;i++){
      const k=this.wild?[0,2,1,3,5,1,4,2,5,0,3][(i+11)%11]:(i+30)%5===0?0:1+Math.abs(i%2)
      const grp=spans[k].clone()
      grp.position.z=-18*i;this.scene.add(grp);this.blocks.push({group:grp,z:18*i+9,base:-18*i,period:22*18})
    }
    // Far spans continue into the haze beyond the detailed close meshes.
    this.remote=new T.Group();this.scene.add(this.remote)
    let remote=new Batch(this,this.remote)
    for(const x of [L,R])remote.box(x,.16,80,.22,.18,498,'#727771')
    remote.box(5.7,.5,80,5.3,1.32,498,'#68686a')
    remote.finish()
    this.train=new T.Group()
    this.scene.add(this.train);rollingStock(this,bridge)
    if(this.wild){this.train.position.z=-22;this.train.rotation.z=.034}
  }
  render(bridge,v,t,head,economy,event=null,past=null){
    if(this.wild)this.train.position.z=-(bridge.relic??22)
    for(const layer of past?[this,past]:[this]){
      const u=layer.uniforms
      u.tide.value.set(event?.sun||0,event?.shock||0,event?.pull||0,event?.flare||0)
      u.front.value=past?Math.max(.001,event.radius):0
    }
    this.ferries.forEach((h,i)=>h.position.set(-246+(t*4.1+i*82+156)%225,.07*Math.sin(t+i),-98-i*62))
    this.draw(bridge.sky,v,t,head,economy,past)
    if(this.wild){
      for(let i=Math.floor(v.z/1.54)-12;i<=Math.floor(v.z/1.54)+12;i++){
        const z=i*1.54
        if(Math.abs(z-v.z)<18)
          v.glow(2.88*Math.sin(74*i)+.25*Math.cos(t*.57+i),1.63+1.41*Math.sin(138*i+t*.28),z,.047,'#fff4bc',.64)
      }
      return
    }
    const lit=bridge.lit
    v.c.save();v.c.globalAlpha*=1-.89*(event?.sun||0)
    for(let i=Math.floor(v.z/18)-5;i<=Math.floor(v.z/18)+5;i++){
      let z=10.7+i*18
      if(Math.abs(z-v.z)>66)continue
      v.glow(1.22,5.17,z,1.1,lit,.35)
      v.glow(1.22,5.17,z,.49,'#ffdf95',.59)
    }
    const morning=bridge.assets.cabins
    const beam=morning?2.87:2.66
    if(v.z<head-.25)for(let x of morning?[4.24,6.48]:[4.31,6.41]){
      v.glow(x,beam,head-.13,1.89,'#ffb456',.45)
      v.glow(x,beam,head-.13,.57,'#fff2c4',.95)
      v.glow(x,beam,head-.13,1.81,'#ffde95',.64,.038)
    }
    v.c.restore()
  }
}
