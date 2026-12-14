import {ageCoach,buildShore,lastSun,projectShore,suspendedWater,deckWeather} from './jamsil.js'
import {dusk,splitSky,surfaceWave,edgeLight} from './riverlight.js'
import {ease} from './sequence.js'
import {penumbra,railLight} from './discovery.js'
import {stillness} from './precursors.js'
import {planet2d,warmOrbit} from './orbit.js'
import {skyStrip,drift,cloudsAlpha} from './skyfield.js'
import {CAR,CARS,stops} from './sequence.js'
import {Viaduct} from './viaduct.js'
import {reclaim,waterFilm} from './grove.js'
import {View} from './space.js'
import {Atmosphere,canvas,clamp,gradient,halo,rand,tau,years} from './horizon.js'
import {deckMap,sideTexture,frontTexture} from './surfaces.js'
const L=-3.55,R=2.55
const steel='#152333',shade='#0d1927',glint='#a48779'
export const notes=[
  {at:stops[0],name:'강변의 아침',text:['삐삐에 남은 번호를 수첩에 옮겨 적었다. 공중전화 앞에서 한참을 서 있었다.','처음 10km를 달린 날도 이런 하늘이었다. 다리가 풀릴 때까지 강을 봤다.','첫 수상버스가 떠났다. 물결이 잠잠해진 뒤에도 창문이 지나간 자리에 빛이 남았다.','녹슨 난간에 새 발자국이 있다. 이 다리의 첫 손님은 이제 사람이 아니다.']},
  {at:stops[1],name:'철교 한가운데',text:['카세트테이프를 뒤집었다. 처음 듣는 노래인데도 후렴을 따라 부를 수 있었다.','전철과 나란히 달린 몇 초. 불 켜진 빈 객차마다 내 모습이 비쳤다.','전철이 소리 없이 지나간다. 어릴 적 이곳에서 들은 쇳소리가 문득 그립다.','선로에 뿌리내린 나무가 철길 양쪽을 잇는다. 해마다 새 둥지가 늘었다.']},
  {at:stops[2],name:'건너편의 불빛',text:['성내역으로 향하던 첫차가 멀어진다. 주머니에는 어제 산 종이 승차권 한 장.','강 건너 불이 하나씩 꺼진다. 잠들지 못한 사람과 일찍 일어난 사람이 서로를 스쳐 간다.','강 위의 작은 불빛들이 골목처럼 이어져 있다. 돌아갈 길이 하나 더 생겼다.','갈대 사이에서 오래된 표지판을 찾았다. 손으로 이끼를 닦으니 잠실이라는 두 글자가 남았다.']}
]
export class Bridge {
  constructor(context,assets){
    this.v=new View(context);this.sky=new Atmosphere(assets.sky,assets.daybreak,assets.belts,assets.clouds);this.assets=assets
    if(!this.sky.gl&&assets.belts){
      const warm=()=>warmOrbit(assets.belts)
      if(typeof requestIdleCallback==='function')requestIdleCallback(warm,{timeout:2300})
      else setTimeout(warm,40)
    }
    this.setYear(1)
  }
  releasePast(){
    this.past?.structure?.dispose()
    this.past=null
  }
  setYear(i,stopped=null){
    this.releasePast()
    if(stopped!=null){
      this.past={structure:this.structure,deck:this.deck,side:this.side,front:this.front}
    }else this.structure?.dispose()
    this.steps=[]
    this.relic=stopped
    this.structure=null
    this.era=i;this.sky.set(i)
    if(i===3){
      this.prepareFuture(4)
      Object.assign(this,this.future)
      this.future=null
    }else{
      this.deck=deckMap(this.assets,i);this.side=sideTexture(i,this.assets.carriage);this.front=frontTexture(i,this.assets.cabins)
      this.future=null
    }
    this.lit=i===2?'#83fcff':'#ffad58'
    let tag=canvas(500,158),c=tag.getContext('2d')
    c.fillStyle=i===2?'#344574':'#12566a';c.fillRect(0,0,500,158)
    c.lineWidth=4;c.strokeStyle='#dce8df';c.strokeRect(6,6,488,146)
    c.textAlign='center';c.fillStyle='#e0eee4';c.font='bold 65px sans-serif';c.fillText('잠 실 철 교',250,83)
    c.font='27px sans-serif';c.fillText('JAMSIL RAILWAY BRIDGE',250,126);this.tag=tag
  }
  footfall(p,t,dx,dz,running,left){
    if(this.era!==3||p.gentle)return
    const d=Math.hypot(dx,dz)
    if(!d)return
    const lead=running?.77:.48,side=left?.115:-.115
    const x=clamp(p.x+(lead*dx+side*dz)/d,L+.22,R-.26)
    const z=p.z+(lead*dz-side*dx)/d
    this.steps.push({x,z,time:t,strength:running?1:.73})
    if(this.steps.length>7)this.steps.shift()
  }
  // Spread texture creation over the quiet lead-in, before the flash.
  prepareFuture(stage){
    const {daybreak,carriage,cabins}=this.assets
    if(!this.sky.bank&&daybreak){
      const bank=buildShore(daybreak)
      if(bank)this.sky.setBank(bank)
    }
    const frame=this.future??={}
    if(stage>=2)frame.side??=carriage?ageCoach(sideTexture(1,carriage)):sideTexture(3)
    if(stage>=3)frame.front??=cabins?ageCoach(frontTexture(1,cabins),true):frontTexture(3)
    if(stage>=4)frame.deck??=deckMap(this.assets,3)
  }
  // Integrate the slowdown. Subtracting a scaled shot time makes
  // the birds fly backwards and then jump as the shot releases.
  riverTime(t,still){
    if(this.riverTick==null||t<this.riverTick)this.riverClock=t
    else this.riverClock+=(t-this.riverTick)*(1-still)
    this.riverTick=t
    return this.riverClock
  }
  river(t){
    let v=this.v
    // A distant crossing, traffic and reflections on the far bank
    for(let x=-1080;x<300;x+=40){
      let z=v.z+525
      v.tube([x,-9,z],[x,1,z],5,'#343f55')
      v.tube([x,1,z],[x+40,1,z],3,'#32394f');v.tube([x,2,z],[x,9,z],.36,'#44465c')
      if(this.era!==3){
        v.glow(x,9,z,6,this.lit,.77);v.disk(x,9,z,.54,'#fff3c7')
        v.glow(x,-10,z,1.8,this.lit,.58,6)
      }
    }
    if(this.era!==3)for(let i=0;i<36;i++){
      let x=-1040+((i*91+t*16)%1220)
      v.tube([x,3.4,v.z+525],[x+4,3.4,v.z+525],1.6,'#374053')
      v.glow(x,3.5,v.z+525,2,i%2?'#ff604e':'#ffddba',.85)
    }
    if(this.era===2){
      // A low-slung ferry, cabin, windows and white wake
      for(let i=0;i<3;i++){
        let z=85+i*54,x=-270+(t*5+i*145)%258
        v.poly([[x,-5,z],[x+12,-5,z],[x+15,-3.8,z],[x,-3.8,z]],'#27354e')
        v.tube([x+1,-3.4,z],[x+12.5,-3.4,z],1.35,'#53657f')
        v.tube([x+3,-2.5,z],[x+10,-2.5,z],.46,'#d3d8dd')
        v.tube([x-9,-5.08,z],[x+12,-5.08,z],.18,'#e7eff68a')
        for(let j=1.4;j<12;j+=1.22)v.tube([x+j,-3.28,z],[x+j,-3.86,z],.24,'#ffe4b6')
        v.tube([x,-3,z],[x+14,-3,z],.6,'#86edff')
        v.glow(x+6,-6,z,6,'#4eeffd',.3,.6)
      }
    }
    for(let i=0;i<8;i++){
      const x=-100+Math.sin(t*.018+i*.065)*51+i*3,z=v.z+146+i*8,y=27+Math.cos(i*1.87)*5+i*.7
      let a=Math.cos(t*4.2+i)*.6
      v.tube([x-1,y+a,z],[x,y,z],.18,'#27344b');v.tube([x,y,z],[x+1,y+a*.7,z],.16,'#27344b')
    }
  }
  floor(){
    const v=this.v,A=v.z-442,B=v.z+610
    v.slab(0,L-.15,R+.1,A,B,'#41495a')
    const len=(R-L)*2048/768,origin=Math.floor(v.z/len)
    for(let k=-7;k<=7;k++){
      let z=(origin+k)*len,dist=Math.abs(z+len/2-v.z)
      const a=dist<15?8:dist<36?3:1, b=dist<15?19:dist<36?7:2
      v.tex(this.deck,[L,0,z+len],[R,0,z+len],[L,0,z],a,b)
    }
    if(this.past&&this.event?.radius>0){
      // Reproject the original paving inside the retreating boundary.
      const radius=this.event.radius
      const near=Math.floor((v.z-radius)/len),far=Math.floor((v.z+radius)/len)
      for(let k=near;k<=far;k++){
        const a=Math.max(k*len,v.z-radius),b=Math.min((k+1)*len,v.z+radius)
        if(a>=b)continue
        const points=[[L,0,a],[R,0,a],[R,0,b],[L,0,b]]
        const poly=v.clip(points.map(p=>v.vertex(...p)))
        if(!poly.length)continue
        const c=v.c
        c.save();c.beginPath();for(const q of poly)c.lineTo(q[0],q[1]);c.closePath();c.clip()
        const z=k*len
        v.tex(this.past.deck,[L,0,z+len],[R,0,z+len],[L,0,z],6,13)
        c.restore()
      }
    }
    // Faint specular ribbons on damp asphalt, and the shadows cast by rail uprights
    for(let h of [.21,.55,.89,1.1]){
      v.slab(.003,L+h*4.25,L+h*4.25+.14,A,B,'#1520394d')
    }
    for(let z=Math.floor(v.z/18)*18-96;z<v.z+155;z+=18){
      if(this.era!==3){
        v.glow(1.82,.02,z+4,1.34,this.lit,.19,.27)
        v.glow(1.89,.02,z+4,.28,this.lit,.32,1.6)
      }
      for(let j=0;j<30;j++){
        let a=z+.6*j
        v.poly([[L,0,a],[L+.05,0,a+.027],[2.6,0,a-7.56],[2.6,0,a-7.64]],j%5?'#040d2236':'#040d226e')
      }
    }
    for(let x of [L,R]){
      let d=x<0?1:-1
      v.panel(x,0,.14,A,B,shade)
      v.slab(.14,x,x-.26*d,A,B,'#7a7780')
      v.tube([x,.13,A],[x,.13,B],.022,glint)
    }
    v.panel(R+.32,-1,1.17,A,B,'#283548')
    // Mottled concrete parapet
    const x=R+.31
    for(let a=Math.floor(v.z/5)*5-85;a<v.z+120;a+=5){
      let n=Math.abs(a-v.z)<12?8:2
      v.c.globalAlpha=.31
      v.tex(this.assets.concrete,[x,1.16,a],[x,1.16,a+5],[x,0,a],n,1)
      v.c.globalAlpha=1
      v.tube([x,.05,a],[x,1.17,a],.024,'#0f1d30')
      v.tube([x,.15,a],[x,.15,a+5],.17,'#091126a1')
    }
  }
  electric(){
    const v=this.v,A=v.z-442,B=v.z+610
    for(let z=Math.floor(v.z/24)*24-138;z<v.z+245;z+=24){
      const x=3.18
      // The near support is drawn after the train, the overhead span behind it.
      v.tube([x,7.86,z],[10,7.86,z],.14,steel);v.tube([x,6.4,z],[6.5,7.86,z],.085,steel)
      v.tube([5.32,7.86,z],[5.32,6.76,z],.06,steel)
      for(let i=0;i<4;i++)v.tube([5.22,7.63-i*.12,z],[5.42,7.63-i*.12,z],.07,'#202a33')
      for(let j=0;j<4;j++){
        let a=z+j*6,y=7.69-.48*Math.sin(j*Math.PI/4),y2=7.69-.48*Math.sin((j+1)*Math.PI/4)
        if(this.event){
          const s=this.event
          const bow=(.38*s.pull+.22*s.shock)*Math.sin(j*Math.PI/4)
          y+=bow;y2+=(.38*s.pull+.22*s.shock)*Math.sin((j+1)*Math.PI/4)
        }
        v.tube([5.32,y,a],[5.32,y2,a+6],.022,'#1f263b')
        v.tube([5.32,y,a],[5.32,6.78,a],.016,'#303548')
      }
    }
    for(let [x,y] of [[5.32,6.78],[3.3,8],[3.26,7.77],[9,6.78]])v.tube([x,y,A],[x,y,B],.027,steel)
  }
  train(head){
    const v=this.v,A=v.z-442,B=v.z+610,car=CAR,x=3.9,base=1.97,top=5.25
    // The deck continues under both tracks. Without the slab the Han
    // shows between the wheels when viewed from the right rail.
    v.slab(1.27,3.32,8.52,A,B,'#262d36')
    v.panel(3.38,.36,1.42,A,B,'#26323e')
    v.slab(1.42,3.24,3.64,A,B,'#565661')
    for(let z=Math.floor(v.z/.71)*.71-35;z<v.z+36;z+=.71){
      v.slab(1.32,3.73,6.83,z,z+.23,'#3b3d43')
      for(let x of [4.17,5.87])v.slab(1.36,x-.19,x+.19,z,z+.22,'#171f2a')
    }
    for(let x of [4.17,5.87]){
      v.panel(x,1.31,1.407,A,B,'#393138')
      v.slab(1.405,x-.06,x+.06,A,B,'#958374')
      v.tube([x,1.4,A],[x,1.4,B],.034,'#bbb3a3')
    }
    v.slab(1.416,3.77,6.8,head,head+CARS*car,'#0c1624a6')
    let list=Array.from({length:CARS},(_,i)=>head+i*car)
    list.sort((a,b)=>Math.abs(v.z-b-car/2)-Math.abs(v.z-a-car/2))
    for(let z of list){
      if(Math.abs(v.z-z)>260)continue
      let a=z+.12,b=z+car-.13
      let n=clamp(Math.ceil(185/(Math.abs(a+9-v.z)+1)),3,36)
      v.panel(x+.12,1.55,5.04,z,z+car,'#1b2432')
      v.panel(x+.52,5.15,5.53,a+2,a+6,'#474956')
      v.panel(x+.52,5.15,5.53,b-6,b-2,'#474956')
      v.tube([x+.55,5.47,a+2],[x+.55,5.47,a+6],.09,'#c0a49b')
      for(let i of [2.2,4.35,car-4.35,car-2.2]){
        const u=z+i
        v.panel(x+.16,1.58,2.04,u-.67,u+.67,'#111827')
        const q=v.point(x+.27,1.739,u)
        if(!q||q[0]<-185||q[0]>v.w+185)continue
        const w=v.f/q[2],axle=clamp((x+.27-v.x)/Math.hypot(x+.27-v.x,u-v.z),.22,1)
        for(let k=0;k<5;k++){
          const r=w*[.336,.31,.261,.143,.088][k]
          v.c.fillStyle=['#68625c','#101620','#2d313c','#101522','#635d58'][k]
          v.c.beginPath();v.c.ellipse(q[0],q[1],r*axle,r,0,0,tau);v.c.fill()
        }
        v.tube([x+.19,1.721,u-.42],[x+.19,1.721,u+.4],.086,'#151b24')
        for(let side of [-1,1])v.tube([x+.17,1.72,u],[x+.17,1.98,u+.42*side],.072,'#343743')
        v.disk(x+.14,1.723,u,.073,'#77716b',.89)
        if(axle>.4)for(let a=0;a<tau;a+=tau/6)v.disk(x+.13,1.73+.105*Math.sin(a),u+.105*Math.cos(a),.017,'#998d7c')
      }
      const rows=this.assets.carriage?[0,.11,.552,.63,.742,1]:null
      v.tex(this.side,[x,top,a],[x,top,b],[x,base,a],n,2,rows)
      if(this.past&&this.event){
        const f=this.event.radius
        const left=Math.max(a,v.z-f),right=Math.min(b,v.z+f)
        if(right>left){
          const c=v.c,pts=[[x,top,left],[x,top,right],[x,base,right],[x,base,left]]
          const poly=v.clip(pts.map(p=>v.vertex(...p)))
          if(poly.length){
            c.save();c.beginPath();for(const q of poly)c.lineTo(q[0],q[1]);c.closePath();c.clip()
            v.tex(this.past.side,[x,top,a],[x,top,b],[x,base,a],n,2,rows)
            c.restore()
          }
        }
      }
      if(rows&&Math.abs(a-v.z)<28){
        v.tube([x,3.182,a],[x,3.182,b],.014,'#fff1bb84')
        v.tube([x,2.812,a],[x,2.812,b],.018,'#1725318c')
        if(this.era!==3&&v.x<x){
          // Intersect the sightline to each virtual lamp with the glazing.
          const f=(x-v.x)/(2*x-1.22-v.x),y=v.y+(5.17-v.y)*f
          const index=Math.round(((a+9-v.z)/f+v.z-10.7)/18)
          for(let i=index-2;i<=index+2;i++){
            const u=v.z+f*(10.7+18*i-v.z)
            if(u<a||u>b)continue
            v.tube([x,2.14,u],[x,5.18,u],.095,'#0a192b45')
            v.tube([x,y,u-.32],[x,y,u+.32],.073,'#ffd08f85')
            v.glow(x,y,u,.58,'#ffcb81',.25,.48)
          }
        }
      }
      v.tube([x,top,a],[x,top,b],.051,'#f2beb0')
      v.tube([x,1.94,a],[x,1.94,b],.14,'#131a27')
      if(z===head&&v.z<z){
        v.tex(this.past&&Math.abs(z-v.z)<this.event?.radius?this.past.front:this.front,[x-.03,top+.07,z],[x+3.08,top+.07,z],[x-.03,1.58,z],5,3)
        const beam=this.assets.cabins?2.86:2.62
        if(this.era!==3)for(let j of [.46,2.57]){
          v.glow(x+j,beam,z-.04,2.12,'#ffba60',.5)
          v.glow(x+j,beam,z-.04,.9,'#ffe0a4',1)
          v.glow(x+j,beam,z-.04,1.78,'#fff8dd',.65,.042)
          v.disk(x+j,beam,z-.04,.126,'#ffffee')
        }
      }
      if(z>head+(CARS-1.5)*car&&v.z>b)v.tex(this.front,[x+3,top,b],[x,top,b],[x+3,1.6,b],4,3)
    }
  }
  railings(){
    const v=this.v,A=v.z-442,B=v.z+610
    for(let x of [L,R]){
      const l=x===L,h=l?1.04:1.44
      if(!l)v.panel(x,.19,1.14,A,B,'#0c17283d')
      for(let z=Math.floor(v.z/3)*3-132;z<v.z+132;z+=3){
        if(Math.abs(z-v.z)>130)continue
        v.tube([x,.13,z],[x,h,z],.095,steel)
        v.tube([x-.038,.16,z+.04],[x-.038,h,z+.04],.014,'#ba937b')
        v.tube([x,.13,z],[x,.26,z],.16,'#1f2a3a')
        if(Math.abs(z-v.z)<36){
          v.tube([x,.1,z],[x+(l?.07:-.07),.67,z],.033,'#4c515e')
          v.disk(x,.92,z,.026,'#d6ac89')
          if(Math.abs(z-v.z)<14){
            const rust=rand(z*53+913)
            for(let k=0;k<6;k++){
              const a=h*.55+rust()*.44,b=z+rust()*2.83
              v.tube([x,a,z],[x,a+.025+rust()*.11,z],.099,'#9f592d78')
              v.tube([x,h,b],[x,h,b+.027+rust()*.124],.098,'#774421b3')
            }
          }
          if(l)for(let j=1;j<6;j++)v.tube([x,.2,z+j*.5],[x,.9,z+j*.5],.025,'#233246')
        }
      }
      for(let y of (l?[.24,.54,.86,h]:[.23,.58,.94,1.23,h])){
        let size=y===h?.091:.041
        const point=z=>{
          const dy=this.event?.shock||0
          return [x+.052*dy*Math.sin(z*1.12),y+.031*dy*Math.sin(z*1.43),z]
        }
        const span=(a,b)=>{
          const p=point(a),q=point(b)
          v.tube(p,q,size,shade)
          p[1]+=.42*size;q[1]+=.42*size
          v.tube(p,q,size*.22,l?'#ada096':'#d3a684')
        }
        if(Math.abs(this.event?.shock||0)>.009){
          const k=Math.floor(v.z)
          span(A,k-26)
          for(let i=k-26;i<k+26;i++)span(i,i+1)
          span(k+26,B)
        }else span(A,B)
      }
    }
  }
  lamps(){
    const v=this.v
    for(let i=15;i>=0;i--)for(let dir of [-1,1]){
      let z=4+18*(Math.floor((v.z-4)/18)+(dir===1?1+i:-i)),x=2.38
      let top=5.32
      v.tube([x,0,z],[x,top,z],.094,'#101d2b')
      v.tube([x-.045,0,z],[x-.045,top,z],.017,'#ad9281')
      v.tube([x,0,z],[x,.87,z],.184,'#192736')
      v.tube([x,0,z],[x,.18,z],.26,'#1d2a36')
      v.tube([x,top-.05,z],[x-.46,top+.27,z],.095,'#182436')
      v.tube([x-.43,top+.27,z],[x-1.34,top+.27,z],.11,'#111d2b')
      v.tube([x-.05,top-.38,z],[x-.75,top+.26,z],.03,'#22273b')
      v.tube([x-.81,top+.26,z],[x-1.39,top+.26,z],.16,'#202836')
      if(this.era!==3){
        v.glow(x-1.12,top+.18,z,1.94,this.lit,.38)
        v.glow(x-1.12,top+.18,z,.76,this.lit,.82)
        v.tube([x-.86,top+.18,z],[x-1.34,top+.18,z],.067,'#fff3c9')
        v.glow(x-1.12,top+.18,z,1.28,'#ffca72',.32,.058)
        v.glow(x-1.12,top+.18,z,.37,'#fff3d5',.77)
      }
      if((z-22)%90===0){
        v.tube([x,3.6,z],[x-2.5,3.6,z],.072,steel)
        v.tex(this.tag,[x-2.59,4.08,z],[x-.63,4.08,z],[x-2.59,3.46,z],3,1)
      }
    }
  }
  trace(t,list=notes){
    const v=this.v
    for(let {at} of list){
      v.tube([L+.18,0,at],[L+.18,1.32,at],.083,shade)
      v.tube([L+.18,.87,at],[L+.18,1.38,at],.136,'#876b55')
      v.glow(L+.18,1.4,at,.92,'#ffbe61',.5+.24*Math.sin(t*2))
      v.disk(L+.18,1.4,at,.095,'#ffe792')
      let p=v.point(L+.18,1.87,at)
      if(p&&p[2]<22&&p[2]>1.3){
        const c=v.c;c.save();c.translate(p[0],p[1]+Math.sin(t*2)*2)
        c.strokeStyle='#ffdfa1';c.lineWidth=1.3;c.rotate(.785);c.strokeRect(-6,-6,12,12)
        c.fillStyle='#ffeac8';c.fillRect(-2,-2,4,4);c.restore()
      }
    }
  }
  wild(t,night=false){reclaim(this.v,t,night,night?0:this.event?.radius||0)}
  render(p,t,train,active){
    const v=this.v,c=v.c
    v.economy=p.economy
    v.aim(p.x,p.y,p.z,p.yaw,p.tilt,p.w,p.h)
    const s=this.event=p.tide
    const clouds=this.sky.clouds&&(s||this.era===3)?cloudsAlpha(s):0
    const clock=p.gentle?0:t
    if(s&&this.era===1&&s.t>.68)this.prepareFuture(Math.min(4,Math.floor(s.t/.68)))
    if(this.past&&(!s||s.radius<=0))this.releasePast()
    const still=this.sky.still=s?.still??(this.era===1?stillness(p.omen||0):0)
    const reflected=s?Math.max(s.still*.72,s.pull):this.era===3&&this.relic==null?1-clamp(((p.since??8)-4)/4,0,1):still
    if(this.sky.gl){
      const u=this.sky.uniforms
      u.still.value=still
      u.cloudAngle.value=drift(clock,s)
      u.cloudOpacity.value=clouds
      u.rotation.value=clock*.0039
      u.body.value.set(s?.open??(this.era===3?1:0),s?.bearing??-.922,s?.height??.254,s?.planet??1)
      u.eclipse.value.set(s?.sun||0,s?.flare||0,s?.pull||0,s?.t||0)
      try{
        this.structure??=new Viaduct(this)
        this.structure.uniforms.sway.value=p.gentle?0:1
        this.structure.uniforms.omen.value=p.gentle?0:reflected
        this.structure.render(this,v,t,train,p.economy,s,this.past?.structure)
      }catch(err){
        console.warn('Switching to 2D renderer',err)
        this.sky.gl=null
      }
    }
    if(!this.sky.gl){
      this.sky.render(c,v,t)
      if(s?.sun)dusk(v,s)
      if(s?.open)planet2d(v,t,0,s,this.sky)
      else if(still>0||this.era===3)planet2d(v,t,still,null,this.sky)
      if(clouds)skyStrip(v,this.sky.clouds,drift(clock,s),2.72,1.02,clouds)
      else if(s&&!this.sky.clouds)splitSky(v,s)
      if(s)edgeLight(v,s)
      if(s?.open||this.era===3){
        projectShore(v,this.sky,t,s)
        if(this.sky.bank)lastSun(v,t,s)
      }
      this.river(this.riverTime(t,still))
      this.floor();this.electric();this.train(this.era===3?this.relic??22:train)
      for(let z=Math.floor(v.z/24)*24-138;z<v.z+245;z+=24){
        v.tube([3.18,1,z],[3.18,8.05,z],.17,steel)
        v.tube([3.1,1,z],[3.1,8.05,z],.025,'#8c7b76')
      }
      this.railings();this.lamps()
      if(this.era===3){
        this.wild(t)
        waterFilm(v,t,L,R,.59,s?.radius,true)
      }
      if(s?.sun){
        const shade=c.createLinearGradient(0,v.cy-v.f*.31,0,v.cy+v.f*.26)
        shade.addColorStop(0,'#01102b00');shade.addColorStop(.58,'#03122e44');shade.addColorStop(1,'#03122ebf')
        c.save();c.globalAlpha=s.sun;c.fillStyle=shade;c.fillRect(0,0,v.w,v.h);c.restore()
      }
    }
    if(s){
      surfaceWave(v,s)
      suspendedWater(v,s)
    }
    if(this.era===3)deckWeather(v,p,t,this.steps)
    if(this.era===3){
      // The umbra sweeps from the opposite bank to the camera, then settles.
      const age=s?ease(7.7,11.86,s.t):p.gentle||this.relic!=null?1:clamp(((p.since??8)-1)/6,0,1)
      const line=v.cy+v.h*(age*.72-.24)
      const shade=c.createLinearGradient(0,line-v.h*.13,0,line+v.h*.13)
      shade.addColorStop(0,'#03183442');shade.addColorStop(1,'#05233b00')
      const shore=v.cy-v.f*.052,edge=Math.min(shore,line-v.h*.13)
      const blend=c.createLinearGradient(0,edge-.12*v.f,0,edge)
      blend.addColorStop(0,'#03183400');blend.addColorStop(1,'#03183442')
      c.fillStyle=blend;c.fillRect(0,edge-.12*v.f,v.w,.12*v.f)
      c.fillStyle=shade;c.fillRect(0,edge,v.w,v.h)
    }
    if(!p.gentle){
      const reflection=reflected
      if(reflection)railLight(v,reflection,this.sky.gl?1.21:1.06)
      if(p.discovery?.level)penumbra(v,p)
    }
    if(active)this.trace(t)
    let g=c.createRadialGradient(v.w*.47,v.h*.45,v.h*.14,v.w*.5,v.h*.5,Math.max(v.w*.69,v.h*.78))
    g.addColorStop(0,'#09132800');g.addColorStop(1,'#01091372')
    c.fillStyle=g;c.fillRect(0,0,v.w,v.h)
  }
}
