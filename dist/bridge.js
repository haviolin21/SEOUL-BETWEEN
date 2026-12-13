import {View} from './space.js'
import {Atmosphere,canvas,clamp,gradient,halo,rand,tau,years} from './horizon.js'
import {deckMap,sideTexture,frontTexture} from './surfaces.js'
const L=-3.55,R=2.55,A=-442,B=610
const steel='#152333',shade='#0d1927',glint='#a48779'
export const notes=[
  {at:8,name:'강변의 아침',text:['삐삐에 남은 번호를 수첩에 옮겨 적었다. 공중전화 앞에서 한참을 서 있었다.','처음 10km를 달린 날도 이런 하늘이었다. 다리가 풀릴 때까지 강을 봤다.','첫 수상버스가 떠났다. 물결이 잠잠해진 뒤에도 창문이 지나간 자리에 빛이 남았다.','녹슨 난간에 새 발자국이 있다. 이 다리의 첫 손님은 이제 사람이 아니다.']},
  {at:81,name:'철교 한가운데',text:['카세트테이프를 뒤집었다. 처음 듣는 노래인데도 후렴을 따라 부를 수 있었다.','전철과 나란히 달린 몇 초. 창가에 앉아 있던 누군가가 고개를 돌렸다.','전철이 소리 없이 지나간다. 어릴 적 이곳에서 들은 쇳소리가 문득 그립다.','선로에 뿌리내린 나무가 철길 양쪽을 잇는다. 해마다 새 둥지가 늘었다.']},
  {at:167,name:'건너편의 불빛',text:['성내역으로 향하던 첫차가 멀어진다. 주머니에는 어제 산 종이 승차권 한 장.','강 건너 불이 하나씩 꺼진다. 잠들지 못한 사람과 일찍 일어난 사람이 서로를 스쳐 간다.','강 위의 작은 불빛들이 골목처럼 이어져 있다. 돌아갈 길이 하나 더 생겼다.','갈대 사이에서 오래된 표지판을 찾았다. 손으로 이끼를 닦으니 잠실이라는 두 글자가 남았다.']}
]
export class Bridge {
  constructor(context,assets){
    this.v=new View(context);this.sky=new Atmosphere(assets.sky);this.assets=assets
    this.setYear(1)
  }
  setYear(i){
    this.era=i;this.sky.set(i)
    this.deck=deckMap(this.assets,i);this.side=sideTexture(i);this.front=frontTexture(i)
    this.lit=i===2?'#83fcff':'#ffad58'
    let tag=canvas(500,158),c=tag.getContext('2d')
    c.fillStyle=i===2?'#344574':'#12566a';c.fillRect(0,0,500,158)
    c.lineWidth=4;c.strokeStyle='#dce8df';c.strokeRect(6,6,488,146)
    c.textAlign='center';c.fillStyle='#e0eee4';c.font='bold 65px sans-serif';c.fillText('잠 실 철 교',250,83)
    c.font='27px sans-serif';c.fillText('JAMSIL RAILWAY BRIDGE',250,126);this.tag=tag
  }
  river(t){
    let v=this.v
    // A distant crossing, traffic and reflections on the far bank
    for(let x=-1080;x<300;x+=40){
      let z=525
      v.tube([x,-9,z],[x,1,z],5,'#343f55')
      v.tube([x,1,z],[x+40,1,z],3,'#32394f');v.tube([x,2,z],[x,9,z],.36,'#44465c')
      if(this.era!==3){
        v.glow(x,9,z,6,this.lit,.77);v.disk(x,9,z,.54,'#fff3c7')
        v.glow(x,-10,z,1.8,this.lit,.58,6)
      }
    }
    if(this.era!==3)for(let i=0;i<36;i++){
      let x=-1040+((i*91+t*16)%1220)
      v.tube([x,3.4,525],[x+4,3.4,525],1.6,'#374053')
      v.glow(x,3.5,525,2,i%2?'#ff604e':'#ffddba',.85)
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
      const x=-100+Math.sin(t*.018+i*.065)*51+i*3,z=146+i*8,y=27+Math.cos(i*1.87)*5+i*.7
      let a=Math.cos(t*4.2+i)*.6
      v.tube([x-1,y+a,z],[x,y,z],.18,'#27344b');v.tube([x,y,z],[x+1,y+a*.7,z],.16,'#27344b')
    }
  }
  floor(){
    const v=this.v
    v.slab(0,L-.15,R+.1,A,B,'#41495a')
    const len=(R-L)*2048/768,origin=Math.floor(v.z/len)
    for(let k=-7;k<=7;k++){
      let z=(origin+k)*len,dist=Math.abs(z+len/2-v.z)
      const a=dist<15?8:dist<36?3:1, b=dist<15?19:dist<36?7:2
      v.tex(this.deck,[L,0,z+len],[R,0,z+len],[L,0,z],a,b)
    }
    for(let x of [22,36,344,730]){
      let l=L+x/768*(R-L)
      v.slab(.01,l,l+(x===344?.075:.046),A,B,x===344?'#e1a051bc':'#d9e5dc88')
    }
    for(let z=-108;z<333;z+=4)v.slab(.01,.706,.749,z,z+1.83,'#cedad59c')
    // Faint specular ribbons on damp asphalt, and the shadows cast by rail uprights
    for(let z=-60;z<280;z+=18){
      if(this.era!==3){
        v.glow(1.82,.02,z+4,1.34,this.lit,.19,.27)
        v.glow(1.89,.02,z+4,.28,this.lit,.32,1.6)
      }
      for(let j=0;j<6;j++){
        let a=z+3*j
        v.poly([[L,0,a],[L+.04,0,a+.09],[2.6,0,a-4.56],[2.6,0,a-4.77]],'#040d222d')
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
    for(let a=-55;a<265;a+=5){
      let n=Math.abs(a-v.z)<12?8:2
      v.c.globalAlpha=.31
      v.tex(this.assets.concrete,[x,1.16,a],[x,1.16,a+5],[x,0,a],n,1)
      v.c.globalAlpha=1
      v.tube([x,.05,a],[x,1.17,a],.024,'#0f1d30')
      v.tube([x,.15,a],[x,.15,a+5],.17,'#091126a1')
    }
  }
  electric(){
    const v=this.v
    for(let z=-114;z<352;z+=24){
      const x=3.18
      v.tube([x,1,z],[x,8.05,z],.17,steel);v.tube([x-.08,1,z],[x-.08,8.05,z],.025,'#8c7b76')
      v.tube([x,7.86,z],[10,7.86,z],.14,steel);v.tube([x,6.4,z],[6.5,7.86,z],.085,steel)
      v.tube([5.32,7.86,z],[5.32,6.76,z],.06,steel)
      for(let i=0;i<4;i++)v.tube([5.22,7.63-i*.12,z],[5.42,7.63-i*.12,z],.07,'#202a33')
      for(let j=0;j<4;j++){
        let a=z+j*6,y=7.69-.48*Math.sin(j*Math.PI/4),y2=7.69-.48*Math.sin((j+1)*Math.PI/4)
        v.tube([5.32,y,a],[5.32,y2,a+6],.022,'#1f263b')
        v.tube([5.32,y,a],[5.32,6.78,a],.016,'#303548')
      }
    }
    for(let [x,y] of [[5.32,6.78],[3.3,8],[3.26,7.77],[9,6.78]])v.tube([x,y,A],[x,y,B],.027,steel)
  }
  train(head){
    const v=this.v,car=18.7,x=3.9,base=1.97,top=5.25
    v.panel(3.38,1,1.42,A,B,'#26323e')
    for(let i of [0,1])v.tube([4.46+i*1.55,1.45,A],[4.46+i*1.55,1.45,B],.12,'#504b52')
    let list=Array.from({length:9},(_,i)=>head+i*car)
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
        v.disk(x+.27,1.71,z+i,.4,'#0c1424')
        v.disk(x+.25,1.71,z+i,.2,'#424351')
      }
      v.tex(this.side,[x,top,a],[x,top,b],[x,base,a],n,2)
      v.tube([x,top,a],[x,top,b],.051,'#f2beb0')
      v.tube([x,1.94,a],[x,1.94,b],.14,'#131a27')
      if(z===head&&v.z<z){
        v.tex(this.front,[x-.03,top+.07,z],[x+3.08,top+.07,z],[x-.03,1.58,z],5,3)
        if(this.era!==3)for(let j of [.46,2.57]){
          v.glow(x+j,2.62,z-.04,2.12,'#ffba60',.5)
          v.glow(x+j,2.62,z-.04,.9,'#ffe0a4',1)
          v.glow(x+j,2.62,z-.04,1.78,'#fff8dd',.65,.042)
          v.disk(x+j,2.62,z-.04,.126,'#ffffee')
        }
      }
      if(z>head+7.9*car&&v.z>b)v.tex(this.front,[x+3,top,b],[x,top,b],[x+3,1.6,b],4,3)
    }
  }
  railings(){
    let v=this.v
    for(let x of [L,R]){
      const l=x===L,h=l?1.04:1.44
      if(!l)v.panel(x,.19,1.14,A,B,'#0c17283d')
      for(let z=-105;z<293;z+=3){
        if(Math.abs(z-v.z)>130)continue
        v.tube([x,.13,z],[x,h,z],.095,steel)
        v.tube([x-.038,.16,z+.04],[x-.038,h,z+.04],.014,'#ba937b')
        v.tube([x,.13,z],[x,.26,z],.16,'#1f2a3a')
        if(Math.abs(z-v.z)<36){
          v.tube([x,.1,z],[x+(l?.07:-.07),.67,z],.033,'#4c515e')
          v.disk(x,.92,z,.026,'#d6ac89')
          if(l)for(let j=1;j<6;j++)v.tube([x,.2,z+j*.5],[x,.9,z+j*.5],.025,'#233246')
        }
      }
      for(let y of (l?[.24,.54,.86,h]:[.23,.58,.94,1.23,h])){
        let size=y===h?.091:.041
        v.tube([x,y,A],[x,y,B],size,shade)
        v.tube([x,y+.42*size,A],[x,y+.42*size,B],size*.22,l?'#ada096':'#d3a684')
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
      if(z===22||z===112){
        v.tube([x,2.65,z],[x-1.2,2.65,z],.095,steel)
        v.tex(this.tag,[x-1.47,3.03,z],[x+.06,3.03,z],[x-1.47,2.55,z],3,1)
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
  wild(t){
    const v=this.v,r=rand(912)
    for(let i=0;i<350;i++){
      const z=Math.floor(v.z/45)*45-46+i*.42,x=i%3?L+.35:R-.11
      let a=x+(i%3?1:-1)*r()*.66,h=.3+r()*1.15
      if(!v.point(a,0,z)||Math.abs(z-v.z)>45)continue
      for(let k=0;k<7;k++){
        let q=Math.sin(17*k)*.27+Math.sin(t+z)*.044
        let y=h*(.5+.5*Math.cos(i+5*k)**2)
        v.poly([[a-.036,0,z],[a+.03,0,z],[a+q,y,z+.04]],['#415344','#243f34','#7e804d','#73704d'][k%4])
        if(k%4===0)v.tube([a+q*.79,y*.81,z],[a+q,y,z+.04],.04,'#ccb57e')
      }
    }
  }
  runner(z,x,t,col,dir){
    const v=this.v
    if(!v.point(x,1,z))return
    const dist=Math.hypot(z-v.z,x-v.x)
    if(dist<.85)return
    let f=t*8.3+dir,y=.92+.047*Math.abs(Math.sin(f)),s=dir
    let ctx=v.c
    ctx.save()
    ctx.globalAlpha=clamp((dist-.85)/1.6,0,1)
    v.disk(x,.01,z,.42,'#0b142a77',.145)
    const skin='#9a6653',dark='#152031'
    function joint(a,b,d,color){
      v.tube(a,b,d,color);v.disk(...a,d*.5,color);v.disk(...b,d*.49,color)
    }
    joint([x,y+.43,z],[x,y+.61,z+s*.105],.116,skin)
    for(let k of [-1,1]){
      let cycle=f+(k<0?Math.PI:0),m=Math.sin(cycle),a=x+k*.092
      let knee=[a,y-.41+Math.max(0,m)*.14,z+s*m*.28]
      let foot=[a,.078+.38*Math.max(0,Math.cos(cycle)),z+s*(m*.38-.14*Math.cos(cycle)-.1)]
      joint([a,y,z],knee,.123,dark)
      joint(knee,foot,.085,'#1f2a39')
      joint(foot,[a,foot[1]-.021,foot[2]+s*.145],.089,'#c9c3b9')
      let elbow=[x+.211*k,y+.22,z-s*m*.235]
      joint([x+k*.16,y+.46,z+s*.09],elbow,.095,col)
      joint(elbow,[x+k*.172,y+.36+.115*-m,z+s*(.206-m*.235)],.069,skin)
    }
    joint([x-.074,y+.05,z],[x+.074,y+.05,z],.159,dark)
    joint([x,y+.133,z],[x,y+.37,z+s*.061],.292,col)
    joint([x-.107,y+.437,z+s*.08],[x+.107,y+.437,z+s*.08],.155,col)
    v.tube([x-.107,y+.347,z+s*.08],[x+.107,y+.347,z+s*.08],.016,'#cecaba')
    v.disk(x,y+.665,z+s*.119,.097,s*(z-v.z)>0?'#241d26':skin,1.22)
    v.disk(x,y+.729,z+s*.115,.105,'#1d1e27',.66)
    v.tube([x-.097,y+.71,z+s*.2],[x+.097,y+.71,z+s*.2],.025,dark)
    ctx.restore()
  }
  render(p,t,train,active){
    const v=this.v,c=v.c
    v.aim(p.x,p.y,p.z,p.yaw,p.tilt,p.w,p.h)
    this.sky.render(c,v,t);this.river(t);this.floor();this.train(train);this.electric()
    this.railings();this.lamps()
    if(this.era===3)this.wild(t)
    if(this.era===1||this.era===2){
      this.runner((t*2.61+79)%270-36,-1.68,t,'#a04836',1)
      this.runner(206-(t*3+94)%267,-2.32,t*.96,'#264650',-1)
    }
    if(active)this.trace(t)
    let g=c.createRadialGradient(v.w*.47,v.h*.45,v.h*.14,v.w*.5,v.h*.5,Math.max(v.w*.69,v.h*.78))
    g.addColorStop(0,'#09132800');g.addColorStop(1,'#01091372')
    c.fillStyle=g;c.fillRect(0,0,v.w,v.h)
  }
}
