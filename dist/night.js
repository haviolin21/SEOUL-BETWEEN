import {chassis,upperWall,rearShell} from './workshop.js'
import {patina,weather,platformBoard} from './weathering.js'
import {ascent,lastLight,sweep,updraft} from './discovery.js'
import {submerged,brine,headlight,platform} from './depths.js'
import {driftTicket,petals,detail} from './details.js'
import {relightPark,risingRain} from './precursors.js'
import {firelight,fireworks} from './reveals.js'
import {destinations} from './sequence.js'
import {skyStrip} from './skyfield.js'
import {backdrops} from './nightsight.js'
import {AfterDark,coachSide} from './afterdark.js'
import {waterFilm} from './grove.js'
import {clamp,canvas,gradient,rand,tau} from './horizon.js'
import {places} from './stories.js'
import {park} from './park.js'
import {alley} from './alley.js'
import {printLift} from './pressroom.js'

function paint(w,h,fn){
  const texture=canvas(w,h),ctx=texture.getContext('2d')
  const text=(s,x,y,px,col='#fff4cf',align='center')=>{
    ctx.font='bold '+px+'px sans-serif';ctx.fillStyle=col;ctx.textAlign=align;ctx.fillText(s,x,y)
  }
  const box=(x,y,w,h,col,r=0)=>{
    ctx.fillStyle=col
    if(!r)ctx.fillRect(x,y,w,h)
    else{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
  }
  fn(ctx,text,box);return texture
}
const onion=['심야 우동','강변문고','승 차 권','버스 매표소','한강상회','대합실']
const boards=['을지인쇄','한빛전기','청계공업사','동일금속','세운라사','삼호상회','대광정밀','골목식당']
const colors=['#ff7851','#77d8ed','#f7bd6a','#f97395','#6be0c3','#ffad52','#87aef1','#ffad98']
function facade(i,place,era,{concrete:wall,windows}){
  const town=place===3
  return paint(870,530,(c,text,box)=>{
    const r=rand(71+i*421),glow=colors[i],w=870
    if(place===2&&windows){
      // The park sign is mounted above the striped awning.
      c.drawImage(windows,748,709,733,347,0,0,w,530)
      box(0,0,w,530,gradient(c,0,530,[[0,'#110e2444'],[.55,'#200e0d08'],[1,'#1615258e']]))
      if(era===3)box(0,0,w,530,'#0c1a23cf')
      return
    }
    const title=town?boards[i]:place===2?'매 점':onion[i%6]
    box(0,0,w,530,'#293845')
    c.globalAlpha=.31;c.drawImage(wall,0,0,w,530);c.globalAlpha=1
    const shut=(town&&i%3===0)||era===3
    const warm=town||i%2===0
    const light=warm?'#ffbe78':'#b2e6dc'
    box(12,117,846,413,'#172532')
    box(26,133,815,365,gradient(c,115,515,[[0,warm?'#ae4c23':'#336772'],[.13,light],[.26,warm?'#ffe7a6':'#defeee'],[.75,'#976145'],[1,'#342531']]))
    for(let x=70;x<800;x+=280)box(x,153,197,10,'#fffdda')
    for(let x=39;x<840;x+=88){
      if(r()<.3){
        box(x,185,79,110,'#fddc9d')
        text((town?['인쇄','명함','용지','금속','전기','제본']:['서울','버스','승차','강변','여행','우동'])[Math.floor(r()*6)],x+39,224,23,'#562d2d')
        box(x+5,246,69,40,i%2?'#cf5237':'#326980')
      }else{
        for(let y=228;y<468;y+=52){
          for(let j=0;j<6;j++)box(x+j*14,y-15-r()*26,12,32,['#c18950','#714035','#544042','#537174','#995446','#ffd496'][Math.floor(r()*6)])
          box(x,y,93,9,'#392d2a')
        }
      }
    }
    if(!town&&(i===2||i===3)){
      box(21,295,819,210,'#513d30')
      box(21,314,819,179,'#245263')
      for(let k=0;k<3;k++){
        box(50+k*270,178,210,51,'#16393d')
        text('매표  0'+(k+1),155+270*k,214,25)
        box(115+270*k,262,121,34,'#201c24')
      }
    }
    if(shut){
      box(0,114,w,410,'#162939')
      for(let y=120;y<511;y+=12)box(0,y,w,3,'#62717d77')
    }else for(let x=16;x<860;x+=137)box(x,119,13,396,'#17242e')
    for(let j=0;j<4;j++)box(180*j,110,65,392,'#fedbbb11')
    if(windows){
      // Six different window bays share one image, with the sign lettering above in Korean.
      const tile=era===3?0:place===2?5:town?[1,2,0,2,0,1,2,3][i]:[3,1,4,4,0,2][i]
      const top=[3,354,709][tile>>1],height=[340,344,347][tile>>1]
      c.drawImage(windows,tile%2?746:3,top,733,height,0,115,w,415)
      if(i===3||i===6)box(0,115,w,415,'#18324233')
      if(era===2)box(0,115,w,415,'#0a436633')
    }
    box(0,0,w,118,'#101622')
    box(11,5,848,104,era===2?'#1a2849':i%3===0?'#852e33':i%3===1?'#253a50':'#1e524e')
    c.shadowBlur=20;c.shadowColor=glow
    text(title,435,86,74,era===3?'#74837c':glow)
    c.shadowBlur=0
    box(0,114,w,6,'#0d1623')
    patina(c,w,112,235+i)
    if(windows){
      // Recessed transom shadow, grime below the glass and a thin sill.
      box(0,117,w,413,gradient(c,117,530,[[0,'#070b16c4'],[.1,'#080c1800'],[.79,'#0c182300'],[1,'#061120a6']]))
      for(const edge of [3,855]){
        box(edge,118,12,412,'#101620')
        box(edge+3,118,2,412,'#c6bcac89')
      }
      box(0,517,w,13,'#252b35')
      box(0,517,w,2,'#cbbfa077')
    }
    if(town){
      // Narrow frames, rubber seals, brushed steel kick plates and old stickers.
      for(const x of [5,268,604,850]){
        box(x,122,12,408,'#131725');box(x+1,122,2,408,'#ab987c')
        box(x+6,122,3,408,'#ffffff23')
      }
      box(4,499,853,31,'#2c3540c7');box(7,501,849,3,'#b9ad9480')
      const px=i%2?619:207
      box(px,245,49,75,'#eddfbdac')
      box(px+3,248,43,15,'#842d2a')
      text(i%2?'정기 휴무':'출장 중',px+24,259,9)
      for(let k=0;k<5;k++)box(px+6,270+k*8,14+r()*22,2,'#301f25a6')
      for(let k=0;k<75;k++)box(12+r()*830,125+r()*314,.6+r()*1.8,10+r()*72,'#a5daf41c')
    }
    if(era===3)box(0,0,w,530,'#0c1a23af')
    for(let j=0;j<8000;j++)box(r()*870,r()*530,r()*3,1,'#03041012')
  })
}
function neonSign(label,col,off){
  return paint(192,734,(c,text,box)=>{
    box(0,0,192,734,'#0b1020',12)
    box(6,6,180,722,off?'#243535':col,11)
    box(11,11,170,712,'#162034',8)
    c.shadowColor=col;c.shadowBlur=28
    for(let j=0;j<label.length;j++)text(label[j],96,45+644/label.length*(j+.5)+53,134,off?'#4c5053':col)
    c.shadowBlur=0
    for(let y=0;y<730;y+=4)box(7,y,176,1,'#00000016')
    patina(c,192,734,label.charCodeAt(0))
  })
}
function coach(i,era,cabins){
  if(cabins){
    return paint(600,715,(c,text,box)=>{
      c.beginPath();c.roundRect(1,3,598,701,[68,68,26,26]);c.clip()
      c.drawImage(cabins,809,22,797,934,0,0,600,708)
      if(era===0||era===2){
        box(0,0,600,715,era===0?'#c6823926':'#215ce433')
      }
      c.shadowColor='#ff8024';c.shadowBlur=10
      text(era===3?'회 송':['속 초','강 릉','부 산','안 동','춘 천'][i],300,103,43,era===3?'#ffd293':'#ffb953')
      c.shadowBlur=0
      box(238,629,123,38,'#d59a37',5);text('서울  '+(7316+i),300,656,21,'#242436')
      if(era===3)box(0,0,600,715,'#05283d54')
    })
  }
  return paint(450,533,(c,text,box)=>{
    const accents=['#c03938','#176184','#296965','#572d52','#ba542d']
    let a=era===2?'#32355e':accents[i]
    box(4,4,442,516,gradient(c,0,526,[[0,'#a7bcc5'],[.22,'#476273'],[.65,'#243540'],[.68,'#8398a2'],[.79,'#42566d'],[1,'#202a38']]),50)
    box(10,21,430,346,'#07121e',38)
    box(22,36,406,289,gradient(c,36,312,[[0,'#142338'],[.55,'#385364'],[1,'#141e2a']]),25)
    for(let j=0;j<6;j++){
      box(32+j*65,182,59,86,'#222f3c',6)
      box(34+j*65,182,55,17,'#647582',5)
    }
    for(let k=0;k<4;k++)box(26+95*k,134,3,132,'#050b1547')
    box(32,66,386,61,'#09131e',13)
    c.shadowColor='#ff8431';c.shadowBlur=12
    text(era===3?'회 송':['속 초','강 릉','부 산','안 동','춘 천'][i],225,111,43,era===3?'#84948c':'#ffac56')
    c.shadowBlur=0
    box(23,260,404,19,'#abc7d436')
    box(48,279,150,39,'#181f32')
    box(244,293,141,31,'#192132')
    box(11,350,428,48,a)
    text('DONG SEOUL',225,383,26,'#e3ddd6')
    for(let x of [41,319]){
      box(x-10,417,110,49,'#121924',18);box(x,425,90,25,era===3?'#55616a':'#fff5c1',12)
    }
    for(let k=0;k<5;k++)box(151,415+k*8,148,5,'#101c28')
    box(182,475,87,28,'#e99e36',3);text('서울 '+(7316+i),225,495,15,'#1d2634')
    if(era===3)box(6,6,438,505,'#273233b2',40)
  })
}
export class Night {
  constructor(bridge){
    this.base=bridge;this.v=bridge.v;this.assets=bridge.assets
    this.reflection=canvas(1,1);this.maps=new Map()
  }
  release(){
    this.model?.dispose();this.model=null;this.maps.clear()
    this.base.sky?.useField?.(null,0,0,null)
  }
  coach(i){return this.map('b'+i,()=>coach(i,this.era,this.assets.cabins))}
  pillar(){
    return this.map('pillar',()=>paint(96,1088,(c,text,box)=>{
      const r=rand(8841)
      for(let y=0;y<1088;y+=272)c.drawImage(this.assets.concrete,0,y,96,272)
      box(0,0,96,1088,gradient(c,0,1088,[[0,'#061026e3'],[.22,'#1b3047aa'],[.5,'#203349b4'],[.8,'#0d1827c6'],[1,'#040915ef']]))
      box(0,882,96,206,'#0a121cda')
      for(const line of [897,956,1015])box(0,line,96,27,'#d88c37d1')
      for(let i=0;i<1800;i++)box(r()*96,1088*r(),r()*3,r()**3*12,i%3?'#070d1a45':'#ebdda22b')
      for(const x of [8,79])for(let y=38;y<1030;y+=179){
        box(x,y,8,10,'#081021bd');box(x,y,6,5,'#9ca19987')
      }
      box(0,0,5,1088,'#b6c4c45c');box(88,0,8,1088,'#08112368')
      if(!this.on)box(0,0,96,1088,'#03203681')
    }))
  }
  bay(i){
    return this.map('bayNum'+i,()=>paint(180,170,(c,text,box)=>{
      box(0,0,180,170,'#132b47');box(6,6,168,158,'#e3aa5a')
      text(String(i).padStart(2,'0'),90,126,107,'#1a2432')
    }))
  }
  set(id,era){
    this.release()
    this.id=id;this.era=era;this.immersionZ=null;this.hero=null;this.v.burstSites=null;this.maps.clear()
    this.on=era!==3;this.tint=['#ffac5a','#ffd899','#83fafa','#849f9b'][era]
    const surface=canvas(512,512),s=surface.getContext('2d')
    s.drawImage(this.assets.road,0,0,512,512)
    s.fillStyle=id===2?'#1f172bd6':'#091727dc';s.fillRect(0,0,512,512)
    if(id===2){
      for(let y=0;y<512;y+=32)for(let x=0;x<550;x+=65){
        s.strokeStyle='#130f2280';s.strokeRect(x-(y%64?.5:32),y,65,32)
      }
    }
    weather(s,512,512,id)
    this.ground=surface
  }
  map(key,make){
    if(!this.maps.has(key))this.maps.set(key,make())
    return this.maps.get(key)
  }
  banner(label,fill='#174860',col='#ffedd2',size=52){
    return this.map(label+fill,()=>paint(620,130,(c,text,box)=>{
      box(0,0,620,130,'#090f1d')
      box(5,5,610,120,fill)
      c.shadowColor=col;c.shadowBlur=this.on?10:0
      text(label,310,84,size,this.on?col:'#5d676e')
    }))
  }
  store(i){return this.map('s'+i,()=>facade(i,this.id,this.era,this.assets))}
  sign(i){return this.map('n'+i,()=>neonSign(boards[i],colors[i],!this.on))}
  vertical(x,a,w,h,tex,base=0,rows=null){
    const v=this.v,dist=Math.abs(a+w*.5-v.z)
    let n=dist<9?25:dist<23?12:5
    let b=x<0?a:a+w,d=x<0?a+w:a
    v.tex(tex,[x,h+base,b],[x,h+base,d],[x,base,b],n,dist<12?3:2,rows)
  }
  billboard(x,z,y,w,h,tex){
    const v=this.v
    let flip=v.z<z?1:-1
    v.tex(tex,[x-w/2*flip,y+h,z],[x+w/2*flip,y+h,z],[x-w/2*flip,y,z],Math.abs(z-v.z)<10?5:2,1)
  }
  order(length,start,reach=78){
    let center=Math.floor((this.v.z-start)/length),num=Math.ceil(reach/length)
    return Array.from({length:num*2+1},(_,i)=>i+center-num).sort((a,b)=>Math.abs((b+.5)*length+start-this.v.z)-Math.abs((a+.5)*length+start-this.v.z))
  }
  defaultSky(v,c,id,p,t){
    const shift=[0,1.34,-.21,2.65][id]
    this.base.sky.render(c,{...v,yaw:p.yaw+shift},t,false)
    const dim=this.era===3?'#143238':'#040e28'
    c.fillStyle=gradient(c,v.cy-.65*v.f,v.cy,[[0,dim+'f0'],[.76,dim+(id===2?'98':'c8')],[1,id===2?'#48244aa6':dim+'97']])
    c.fillRect(0,0,v.w,v.h)
    const r=rand(117)
    for(let i=0;i<1400;i++){
      const a=r()*tau,d=120,dy=12+r()*100
      const pos=v.point(v.x+d*Math.sin(a),v.y+dy,v.z+d*Math.cos(a))
      if(pos&&pos[1]>0&&pos[1]<v.h&&Math.abs(pos[0]-v.w/2)<v.w/2){
        c.fillStyle='#fffae6a1';c.fillRect(pos[0],pos[1],.95,.95)
      }
    }
    const moon=[v.x+11,v.y+27,v.z+98]
    if(id!==2||this.era!==0){v.glow(...moon,12,'#ffeab7',.34);v.disk(...moon,1.64,'#fff7db')}
  }
  sky(p,t){
    const v=this.v,c=v.c,id=this.id
    if(this.field){
      c.fillStyle='#091827';c.fillRect(0,0,v.w,v.h)
      skyStrip(v,this.field,this.drift,tau,this.fieldHeight,1,id===3?2:0)
    }else this.defaultSky(v,c,id,p,t)
    c.fillStyle='#15212d';c.fillRect(0,v.cy,v.w,v.h)
    for(let i of this.order(8,0,52)){
      const z=i*8
      for(let x of [-12,-4,4])v.tex(this.ground,[x,0,z+8],[x+8,0,z+8],[x,0,z],2,Math.abs(z-v.z)<12?6:1)
    }
  }
  wet(t,fold=0){
    let v=this.v,c=v.c,top=Math.round(v.cy),el=this.reflection
    let w=v.w,h=v.h
    if(top<3||top>h-1)return
    if(el.width!==w||el.height!==h){el.width=w;el.height=h}
    let ctx=el.getContext('2d')
    if(fold>0){
      // Draw the folded street into the reflection only. Reuse the same sign,
      // brick and shop textures as the straight street above the waterline.
      const straight=this.straight??=canvas(1,1)
      if(straight.width!==c.canvas.width||straight.height!==c.canvas.height){
        straight.width=c.canvas.width;straight.height=c.canvas.height
      }
      straight.getContext('2d').drawImage(c.canvas,0,0)
      v.fold=true;v.turnDistance=(1-fold)*62
      alley(this,t)
      v.fold=false;v.turnDistance=0
      ctx.drawImage(c.canvas,0,0,w,h)
      c.drawImage(straight,0,0,w,h)
    }else ctx.drawImage(c.canvas,0,0,w,h)
    if(!this.ripple)this.ripple=canvas(1,1)
    const rip=this.ripple,interval=fold>0?2:3
    if(rip.width!==Math.ceil(w*.5)||rip.height!==Math.ceil((h-top)/interval)){
      rip.width=Math.ceil(w*.5);rip.height=Math.ceil((h-top)/interval)
    }
    let r=rip.getContext('2d')
    r.clearRect(0,0,rip.width,rip.height)
    c.save()
    // Only reflect the architecture within the projected path, never on a bus or wall.
    const bounds=this.id===1?[-4.8,2.43]:[-3.66,3.43]
    const road=v.clip([[bounds[0],0,v.z-70],[bounds[1],0,v.z-70],[bounds[1],0,v.z+70],[bounds[0],0,v.z+70]].map(p=>v.vertex(...p)))
    if(!road.length){c.restore();return}
    c.beginPath()
    for(let q of road)c.lineTo(q[0],q[1])
    c.closePath();c.clip()
    const amount=this.id===3?.55+.41*fold:this.id===1?.32:this.era===0?.38:.14
    const rowScale=Math.min(.86-.27*fold,(top-1)/(h-top))
    for(let j=1;j<h-top;j+=interval){
      let y=top-j*rowScale;if(y<1)break
      let a=Math.sin(j*67.1+t*.8)*Math.sin(j*1.17)*.5+.5
      r.globalAlpha=amount*(.48+a*.52)*Math.min(1,j/68)*Math.min(1,(y-1)/Math.max(4,top*.19))
      const wave=Math.sin(.058*j+t*1.37)*Math.cos(.147*j-t*.93)
      const shift=(Math.cos(j*3.+a)*a+wave*.64)*2.6+fold*rip.width*.003*Math.sin(j*.036+t*2)
      r.drawImage(el,0,y,el.width,interval,shift,(j-1)/interval,rip.width,1.08)
    }
    c.drawImage(rip,0,top,w,h-top)
    if(fold>0){
      c.globalAlpha=.39*fold;c.globalCompositeOperation='screen'
      c.drawImage(rip,0,top,w,h-top)
    }
    c.restore()
  }
  terminal(t,since){
    const v=this.v,on=this.on
    let night=this.era===3
    const deck='#0e1c2c'
    for(let x of [1.78,2.05,2.23])v.slab(.02,x,x+.07,v.z-170,v.z+370,'#e6a95195')
    v.slab(5.28,-6.55,2.92,v.z-190,v.z+380,'#142335')
    for(let j of this.order(7,2,55)){
      const z=2+7*j,k=(j%6+6)%6
      const depot=upperWall(this,k%2?3:1,2)
      if(depot)this.vertical(15.33,z,7,5.76,depot)
      this.vertical(-4.94,z,7,4.36,this.store((k+1)%6),0,[0,.217,.36,.64,1])
      v.panel(-4.94,4.35,5.34,z,z+7,'#0c1828')
      v.tube([-5.1,5.12,z],[2.99,5.12,z],.28,deck)
      for(let x of [-3.2,.9]){
        v.tube([x,4.99,z+1],[x,4.99,z+4.9],.21,deck)
        if(on){
          v.tube([x,4.87,z+1],[x,4.87,z+4.9],.09,this.era===2?'#8df2ff':'#ffefd5')
          v.glow(x,4.86,z+3,1.55,'#eaf5c5',.22,.5)
        }
      }
      if(k%2===0){
        v.tube([-4.24,.42,z],[-4.24,.42,z+3.9],.45,'#1d3241')
        for(let b=0;b<5;b++){
          v.panel(-4.38,.45,.91,z+.78*b,z+.78*b+.74,'#915036')
          v.tube([-4.17,.02,z+.78*b],[-4.17,.42,z+.78*b],.065,'#191c28')
        }
      }
    }
    if(on)platform(this,v,t,this.omen||0)
    const bays=this.order(13,9,55)
    if(night&&this.hero&&!bays.includes(0)&&Math.abs(this.hero.z-v.z)<55)bays.push(0)
    // Draw the approaching bus after the moored coaches in the distance.
    if(night&&this.hero)bays.sort((a,b)=>(a===0)-(b===0))
    for(let j of bays){
      const i=((j%5)+5)%5
      const elapsed=this.era===1&&j===0?Math.max(0,t-.52)*1.78:0
      // Keep the lane of the departing coach clear of the parked coach.
      let x=(night?10.8:j===-1?9.09:4.84)+Math.min(4,.21*elapsed*elapsed),z=9+j*13-.87*elapsed*elapsed
      const u=clamp(since/5,0,1)
      let lift=night?.51+1.06*u*u*(3-2*u)+Math.abs(j%4)*.83+.42*Math.sin(since*.52+j*3.89):0
      if(night&&this.hero){
        if(j===0){
          if(Math.abs(this.hero.z-v.z)>76)continue
          x=this.hero.x;z=this.hero.z;lift=this.hero.lift
        }else{
          const rise=ascent(this.discovery,z)
          if(Math.abs(z-this.immersionZ)<22&&!rise)continue
          lift+=rise*6.6;x-=rise*5.42
          if(rise>0)for(const k of [-1,1])v.glow(x+k*1.23,lift+.84,z-.16,1.98,'#60ecff',rise*.64)
        }
      }
      const side=coachSide(this,i),near=Math.abs(z-v.z)<22
      if(night){
        v.slab(lift+.24,x-1.47,x+1.46,z,z+10.8,'#081825')
        if(near&&lift>v.y)v.tex(chassis(this),[x-1.47,lift+.23,z],[x+1.46,lift+.23,z],[x-1.47,lift+.23,z+10.8],3,12)
        for(let dir of [-1,1]){
          v.tube([x+dir*.92,lift+.15,z+.32],[x+dir*.92,lift+.15,z+10.7],.19,'#354753')
          for(let k=0;k<3;k++)v.tube([x+dir*(.37+.119*k),lift+.12,z+.5],[x+dir*(.37+.119*k),lift+.12,z+10.3],.072,'#506371')
        }
        for(let i=0;i<10;i++){
          v.tube([x-1.24,lift+.14,z+.7+i],[x+1.24,lift+.14,z+.7+i],.096,'#192c37')
          v.tube([x-1.24,lift+.102,z+.73+i],[x+1.24,lift+.102,z+.73+i],.017,'#698d9a')
        }
        v.slab(lift+.034,x-.78,x+.78,z+4,z+6.3,'#263b45')
        for(const d of [4.13,4.23,5.92,6.02])v.tube([x-.78,lift+.005,z+d],[x+.78,lift+.005,z+d],.047,'#5a7980')
        for(let a of [z+1.92,z+8.9])v.tube([x-1.37,lift+.4,a],[x+1.37,lift+.4,a],.37,'#12212e')
      }else{
        v.slab(.012,x-1.82,x+1.78,z-.19,z+11.5,'#01050ec2')
        v.slab(.024,x-1.61,x+1.66,z,z+11,'#010713')
      }
      v.tex(side,[x-1.47,lift+3.62,z],[x-1.47,lift+3.62,z+10.8],[x-1.47,lift+.25,z],near?20:5,near?3:1,
        this.assets.coach?[0,.098,.439,.469,.682,.726,1]:null)
      if(near&&this.assets.coach){
        const X=x-1.47
        for(const y of [1.314,2.055]){
          v.tube([X,lift+y,z+1.16],[X,lift+y,z+10.8],.028,'#061328cc')
          v.tube([X,lift+y+.022,z+1.16],[X,lift+y+.022,z+10.8],.012,'#bddeee8c')
        }
        if(!night&&v.x<X)for(const lamp of [-3.2,.9]){
          const f=(X-v.x)/(2*X-lamp-v.x),y=v.y+f*(4.87-v.y)
          if(y<2.18||y>3.5)continue
          const center=Math.round(((z+5.4-v.z)/f+v.z-4.9)/7)
          for(let n=center-2;n<=center+2;n++){
            const at=v.z+f*(4.9+7*n-v.z)
            const left=Math.max(z+1.18,at-1.86*f),right=Math.min(z+10.72,at+1.86*f)
            if(right<=left)continue
            v.tube([X,y,left],[X,y,right],.088,'#ceeaff28')
            v.tube([X,y,left],[X,y,right],.021,'#ebfaff83')
          }
        }
      }
      if(night)v.panel(x-1.47,lift+.25,lift+3.62,z,z+10.8,'#09233638')
      for(const a of [z+1.92,z+8.9]){
        const tyre=detail(this,'tyre')
        if(tyre){
          v.tex(tyre,[x-1.523,lift+1.14,a-.56],[x-1.523,lift+1.14,a+.56],[x-1.523,lift,a-.56],4,3)
          continue
        }
        for(const [r,col] of [[.5,'#0b1320'],[.322,'#4b5661'],[.232,'#182630'],[.096,'#677687']]){
          v.disk(x-1.48,.51+lift,a,r*.68,col,1.47)
        }
      }
      if(v.z<z){
        const front=this.coach(i)
        v.tex(front,[x-1.56,lift+3.67,z],[x+1.56,lift+3.67,z],[x-1.56,lift+.08,z],near?10:3,near?3:1)
      }
      if(v.z>z+10.8)this.billboard(x,z+10.8,.08+lift,3.12,3.59,rearShell(this,i)??this.map('rear'+i,()=>paint(450,520,(c,text,box)=>{
        box(3,3,444,513,'#344150',35);box(15,22,420,215,'#131d29',23)
        box(15,255,420,65,'#942e30');text('DONG SEOUL',225,299,26)
        for(let x of [37,374])box(x,367,40,94,'#da5139',16)
        for(let j=0;j<6;j++)box(95,353+j*14,260,5,'#0c1723')
      })))
      for(let side of [-1,1]){
        v.tube([x+side*1.42,2.68+lift,z],[x+side*1.73,2.65+lift,z],.079,'#151b20')
        v.tube([x+side*1.7,2.76+lift,z],[x+side*1.7,2.3+lift,z],.18,'#192333')
        if(!night&&v.z<z){
          headlight(v,x+side*(this.assets.cabins?1.21:.96),this.assets.cabins?.84:.76,z,.86,false)
        }
      }
    }
    for(let j of this.order(7,2,55)){
      let z=2+j*7
      if(night&&j%3===0){
        // A broken support at the near end of the flooded platform.
        v.tube([2.27,0,z],[2.27,1.02,z],.29,'#233744')
        for(let b=0;b<4;b++)v.tube([2.2+b*.04,1,z],[2.18+b*.06,1.2+.09*Math.cos(b*5),z+.06],.016,'#927764')
        continue
      }
      v.tube([2.27,0,z],[2.27,5.3,z],.29,'#283748')
      v.tube([2.13,0,z],[2.13,5.2,z],.042,'#6d7679')
      v.tube([2.27,.04,z],[2.27,.82,z],.35,'#19212b')
      v.tube([2.27,.68,z],[2.27,.97,z],.35,'#d39247')
      if(Math.abs(z-v.z)<25)this.billboard(2.27,z,0,.35,5.28,this.pillar())
      v.tube([2.24,4.16,z],[.85,5.22,z],.175,deck)
      if(j!==0)this.billboard(2.22,z,2.59,.84,.84,this.map('bay'+(j%28),()=>paint(170,170,(c,text,box)=>{
        box(0,0,170,170,'#132b47');box(5,5,160,160,'#e3aa5a')
        text(String(((j%28+27)%28)+1).padStart(2,'0'),85,129,115,'#1a2432')
      })))
      if(j%6===1){
        for(let x of [-2.83,1.03])v.tube([x,5.15,z],[x,4.5,z],.052,'#050d16')
        this.billboard(-.86,z,3.58,4.8,1.08,this.banner('동서울종합터미널','#124553','#ffefb8',57))
        this.billboard(-.86,z,2.85,4.8,.73,this.banner(night?platformBoard(j):j!==1?'대합실   ·   타는 곳':this.era===0?'23:50    속초   출발    1번':'23:50    속초   막차    1번','#0a1420',this.tint,41))
        if(on)v.glow(-.9,3.2,z,2.99,'#ff8e45',.1,.34)
      }
    }
    if(on)v.glow(-4.68,1.98,Math.round(v.z/7)*7+5,4.5,'#ff8736',.24,1.3)
  }
  display(p){
    const v=this.v
    if(p.discovery?.level>=.985)return
    fireworks(v,p.gentle?1.46:p.since,false,p.walking&&!p.gentle,p.discovery?.level||0)
  }
  // Composite behind the real geometry in both renderers, including the
  // second camera used for pavement reflections. Only allocate in the park.
  skyEffects(p){
    const v=this.v
    if(this.id!==2||this.era!==0)return null
    const width=Math.min(v.w,p.economy?940:1536)
    const scale=Math.min(width/v.w,1450/v.h)
    const layer=this.map('shells',()=>canvas(1,1))
    const w=Math.round(scale*v.w),h=Math.round(scale*v.h)
    if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
    const main=v.c
    try{
      v.c=layer.getContext('2d')
      v.c.setTransform(w/v.w,0,0,h/v.h,0,0)
      v.c.clearRect(0,0,v.w,v.h)
      this.display(p)
    }finally{v.c=main}
    return layer
  }
  render(p,t,active,elapsed){
    const v=this.v,c=v.c
    v.economy=p.economy
    const pitch=this.id===3&&this.era===2?Math.max(0,p.tilt-.15)
      :this.id===1&&this.era===3?Math.max(0,p.tilt-.19):0
    v.aim(p.x,p.y,p.z,p.yaw,p.tilt-pitch,p.w,p.h,pitch)
    this.fold=p.fold??1
    this.gentle=!!p.gentle
    const u=this.era===1?p.omen||0:0
    this.omen=u
    if(this.id===1&&this.era===3){
      // Move the approach farther down the platform for a runner. Keep the
      // anchor fixed after immersion, so stopping or reversing never tows it.
      this.immersionZ??=v.z+(p.walking&&!p.gentle?Math.max(0,p.velocity||0)*4.1:0)
      this.hero=submerged(this.immersionZ,p.since??5,p.gentle||!p.story&&!p.walking&&!p.crossing)
    }
    const [file,height]=backdrops[this.id]
    this.field=this.era===destinations[this.id]?this.assets[file]:null
    this.fieldHeight=height
    this.drift=this.id===1&&!p.gentle?.018*Math.sin(.46*t)+.007*Math.sin(1.05*t):0
    this.discovery=p.discovery
    this.rideTime=p.rideTime
    if(this.base.sky.gl){
      try{
        this.base.sky.useField?.(this.field,height,this.drift,this.skyEffects(p))
        this.model??=new AfterDark(this)
        this.model.render(this,v,t,elapsed,p)
      }catch(err){
        console.warn('Switching to canvas scenery',err)
        this.base.sky.gl=null
      }
    }
    if(!this.base.sky.gl){
      this.sky(p,t)
      if(this.id===1)this.terminal(elapsed,p.since??0)
      else if(this.id===2){
        if(this.era===0)this.display(p)
        park(this,t)
      }
      else{
        v.fold=this.era===2||this.fold<1
        v.turnDistance=62*(1-this.fold*this.fold*(3-2*this.fold))
        alley(this,t)
        v.fold=false;v.turnDistance=0
      }
      if(this.id===3||this.id===2&&this.era===0||!p.economy)this.wet(t,this.id===3&&this.fold===1?u*u*(3-2*u):0)
      else if(this.on){
        // Keep light pools when the device cannot afford the canvas reflection pass.
        for(let j of this.order(7,2,32)){
          const z=j*7+2
          const hue=this.id===3?colors[(j%8+8)%8]:this.tint
          for(let x of [-2.76,1.92])v.glow(x,.015,z,1.5,hue,.13,.24)
        }
      }
      if(this.era===3){this.base.wild(t,true);waterFilm(v,t,-3.53,3.4,.43)}
    }
    if(this.id===1&&this.era!==3){
      const n=rand(437),k=163
      c.save();c.globalAlpha=1-clamp(4*u,0,1)
      for(let i=0;i<k;i++){
        let a=n(),x=(n()*v.w*1.6-t*24+v.w*800)%v.w,y=(n()*v.h+t*(360+a*174))%v.h
        if(x<v.w*.72)continue
        c.fillStyle='#d9ffff32';c.fillRect(x,y,.72,a*13)
      }
      c.restore()
      if(u>0)risingRain(v,u,p.economy)
    }
    if(this.id===2&&u>0)relightPark(v,u,p.rideTime??t,!!this.base.sky.gl)
    if(this.id===2&&!p.gentle&&u>0){
      petals(v,3.4*u,true,Math.min(1,u*2))
      // Start with falling embers and gather them back into the unlit sky.
      if(u>.38)fireworks(v,2.6*(1-u)/.62,true)
    }
    if(this.id===2&&this.era===0){
      if(!this.base.sky.gl&&!p.gentle){
        c.save();c.globalCompositeOperation='screen'
        c.globalAlpha=firelight(p.since)*.21*(1-(p.discovery?.level||0))
        c.fillStyle=gradient(c,0,v.h,[[0,'#ff947361'],[.61,'#ffb485'],[1,'#ff8d6242']])
        c.fillRect(0,0,v.w,v.h);c.restore()
      }
      if(!p.gentle){
        petals(v,t,false,.79)
        if(p.story||p.walking)driftTicket(this,p)
      }
    }
    if(this.id===1&&this.era===3)brine(v,t,p.gentle||!p.story&&!p.walking&&!p.crossing?6:p.since??6,this.hero,p.economy)
    if(!this.base.sky.gl){
      const mist=.5+.5*Math.cos(v.z*.083+this.id*2)
      c.save();c.globalAlpha=.062+.07*mist
      const haze=gradient(c,v.cy-.2*v.f,v.cy+.19*v.f,[[0,'#6b95b900'],[.5,this.id===2?'#d68377':'#6996bb'],[1,'#6b95b900']])
      c.fillStyle=haze;c.fillRect(0,0,v.w,v.h);c.restore()
    }
    if(!p.gentle){
      if(this.id===1&&this.era===3&&p.walking)sweep(v,p)
      if(this.id===2)lastLight(v,p,!!this.base.sky.gl)
      if(this.id===3){
        if(this.era===2)printLift(v,p,t)
        updraft(v,p)
      }
    }
    if(active)this.base.trace(t,places[this.id].notes)
    c.fillStyle=gradient(c,0,v.h,[[0,'#040c2052'],[.45,'#02071700'],[1,'#03081c6e']])
    c.fillRect(0,0,v.w,v.h)
  }
}
