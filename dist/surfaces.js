import {weather} from './weathering.js'
import {canvas,gradient,rand,halo,years} from './horizon.js'
function rounded(c,x,y,w,h,d,col){
  c.beginPath();c.roundRect(x,y,w,h,d);c.fillStyle=col;c.fill()
}
function body(c,w,h,era){
  const stripe=['#148673','#149066','#69dfea','#466960'][era]
  let g=gradient(c,0,h,[[0,'#545c6c'],[.05,'#edcdc0'],[.14,'#a39b9e'],[.27,'#727887'],[.48,'#b9adab'],[.66,'#958b8f'],[.67,'#e4cfc0'],[.68,stripe],[.79,stripe],[.8,'#a3a1a4'],[.92,'#62677a'],[1,'#283443']])
  c.fillStyle=g;c.fillRect(0,0,w,h)
  if(era===2){c.fillStyle='#232542';c.fillRect(0,h*.12,w,h*.52)}
}
// Fine abrasion and runoff are baked once, never regenerated on a camera move.
function rollingFinish(c,w,h,seed,cab=false){
  const r=rand(seed)
  c.save()
  c.globalCompositeOperation='source-atop'
  c.fillStyle=gradient(c,0,h,[[0,'#0d1c3692'],[.05,'#0b122000'],[.51,'#15254109'],[.79,'#21344b22'],[1,'#0912269a']])
  c.fillRect(0,0,w,h)
  for(let i=0;i<w*2;i++){
    const x=r()*w,y=(i%3===0?.033:(cab?.68:.56))*h
    c.fillStyle=i%4?'#37291b19':'#f9dbb419'
    c.fillRect(x,y+r()*8,.25+r()**3*1.7,r()**4*h*(i%3===0?.085:.29))
    c.fillStyle=i%3?'#08183332':'#ffedb931'
    c.fillRect(x,h*(1-.18*r()**3),r()*3,r()*2)
  }
  if(!cab)for(let i=0;i<4;i++){
    const x=768*i
    c.fillStyle=['#17244326','#d285310a','#070e282f','#29445a16'][i]
    c.fillRect(x+382,57,352,213)
    c.fillStyle='#0b121a9c';c.fillRect(x+175,21,4,475)
    c.fillStyle='#ffe7c682';c.fillRect(x+179,31,1,450)
    for(const k of [0,1]){
      const a=x+66+k*155
      c.fillStyle='#1e2127';c.fillRect(a,272,68,4)
      c.fillStyle='#ffe1b9';c.fillRect(a,276,68,1)
      c.fillStyle='#dbcaaa';c.fillRect(a+13,286,41,16)
      c.fillStyle='#652722';c.fillRect(a+13,286,41,5)
      c.fillStyle='#423637';c.fillRect(a+16,294,35,2);c.fillRect(a+19,298,28,1)
    }
    c.fillStyle='#f5e6bfce';c.font='bold 20px sans-serif'
    c.fillText('2–'+(i+1),x+23,364)
    c.fillStyle='#162030a8';c.fillRect(x,507,768,5)
    c.fillStyle='#f3be8cb0';c.fillRect(x,505,768,2)
  }
  c.restore()
}
export function sideTexture(era,carriage){
  if(carriage&&era!==3){
    const pic=canvas(3072,512),c=pic.getContext('2d')
    for(let i=0;i<4;i++)c.drawImage(carriage,i*768,0,768,512)
    if(era!==1){
      c.fillStyle=era===0?'#9d581c2b':'#2066be3f';c.fillRect(0,0,3072,512)
      c.fillStyle=era===0?'#07453688':'#17dbe6b5';c.fillRect(0,323,3072,57)
    }
    rollingFinish(c,3072,512,715)
    return pic
  }
  const pic=canvas(1920,360),c=pic.getContext('2d'),r=rand(71)
  body(c,1920,360,era)
  for(let i=0;i<360;i++){
    c.fillStyle=i%2?'#161a3014':'#ffead817';c.fillRect(0,i,1920,1)
  }
  function pane(x,y,w,h,door){
    rounded(c,x-4,y-4,w+8,h+8,12,'#ccd0cc')
    rounded(c,x-2,y-2,w+4,h+4,10,'#0e1a2a')
    c.save();c.beginPath();c.roundRect(x+3,y+3,w-6,h-6,8);c.clip()
    c.fillStyle=gradient(c,y,y+h,[[0,'#795942'],[.13,'#fff5c2'],[.42,era===2?'#96e6f1':'#ffd690'],[1,'#966963']]);c.fillRect(x,y,w,h)
    c.fillStyle='#fffde6';c.fillRect(x+6,y+12,w-13,7)
    c.fillStyle='#554949aa';c.fillRect(x+16,y+48,w*.7,68)
    c.fillStyle='#ffdaa4';c.fillRect(x+19,y+50,w*.67,3)
    for(let i=17;i<w;i+=35){
      c.fillStyle='#372e3588';c.fillRect(x+i,y,2,34);c.fillRect(x+i-6,y+33,14,3)
    }
    // Empty carriage. Backlit overhead straps, seat seams and the opposite doors.
    c.fillStyle=era===2?'#295461':'#6d544e';c.fillRect(x+3,y+h-31,w-6,29)
    c.fillStyle='#352e37';c.fillRect(x+4,y+h-8,w-8,7)
    for(let i=7;i<w-6;i+=31){
      c.fillStyle='#382e3933';c.fillRect(x+i,y+h-31,2,23)
      c.fillStyle='#ffeacf80';c.fillRect(x+i+2,y+h-31,1,23)
    }
    for(let i=30;i<w;i+=84){
      c.fillStyle='#eee0c6';c.fillRect(x+i,y+17,3,h-18)
      c.fillStyle='#453d39';c.fillRect(x+i+3,y+17,2,h-18)
    }
    c.fillStyle='#423b3f';c.fillRect(x+w*.54,y,door?1:5,h)
    c.fillStyle='#fff7db30';c.fillRect(x+6,y,w*.23,h)
    if(era===3){c.fillStyle='#182d34ee';c.fillRect(x,y,w,h)}
    c.restore()
    if(era!==3)halo(c,x+w*.5,y+h*.45,w,'#ffbc59',.22,.79)
  }
  for(let i=0;i<4;i++){
    let x=107+i*475
    rounded(c,x-6,44,160,300,7,'#293544')
    rounded(c,x-3,46,154,297,7,'#8a8992')
    c.fillStyle=era===2?'#82ffec':'#0e765c';c.fillRect(x-3,244,154,40)
    c.fillStyle='#303745';c.fillRect(x+73,46,3,297)
    pane(x+7,81,57,126,true);pane(x+85,81,54,126,true)
    if(i!==3)pane(x+182,75,256,139,false)
    c.fillStyle='#192639';c.fillRect(x+19,15,104,20)
    c.fillStyle='#ff9362';c.font='14px sans-serif';c.fillText(['성 내','잠실나루','JAMSIL',''][era],x+42,31)
  }
  pane(14,78,64,120,true);pane(1710,75,185,135,false)
  for(let i=294;i<347;i+=7){c.fillStyle='#43465477';c.fillRect(0,i,1920,1)}
  return pic
}
export function frontTexture(era,cabins){
  if(cabins&&era!==3){
    const pic=canvas(800,950),c=pic.getContext('2d')
    c.beginPath();c.roundRect(2,3,796,940,[145,145,82,82]);c.clip()
    c.drawImage(cabins,4,15,796,949,0,0,800,950)
    if(era!==1){
      c.fillStyle=era===0?'#8b421220':'#1166c134';c.fillRect(0,0,800,950)
    }
    rollingFinish(c,800,950,27,true)
    c.fillStyle='#ffac54';c.shadowColor='#ff8431';c.shadowBlur=13
    c.textAlign='center';c.font='bold 56px sans-serif';c.fillText(['성 내','잠실나루','JAMSIL'][era],400,165)
    c.shadowBlur=0;c.fillStyle='#1a1e2552'
    for(let y=111;y<179;y+=4)c.fillRect(217,y,370,1)
    return pic
  }
  let pic=canvas(410,492),c=pic.getContext('2d')
  c.beginPath();c.roundRect(4,8,402,476,[65,65,24,24]);c.clip()
  body(c,410,490,era)
  let stripe=['#118468','#10916b','#86eeff','#376058'][era]
  rounded(c,8,14,394,379,52,stripe)
  rounded(c,24,29,362,292,45,'#192637')
  rounded(c,32,40,346,268,39,'#0e1727')
  for(let x of [42,213]){
    rounded(c,x,99,155,190,18,gradient(c,99,289,[[0,'#23344b'],[.54,'#596478'],[.81,'#2c3746'],[1,'#192538']]))
    c.fillStyle='#f9c2a051';c.beginPath();c.moveTo(x,230);c.lineTo(x+152,130);c.lineTo(x+152,150);c.lineTo(x,239);c.fill()
    c.strokeStyle='#09121c';c.lineWidth=5;c.beginPath();c.moveTo(x+22,291);c.lineTo(x+83,191);c.lineTo(x+119,145);c.stroke()
  }
  c.textAlign='center';c.font='bold 32px sans-serif';c.fillStyle='#ffac64'
  c.fillText(['성 내','잠실나루','JAMSIL','운행종료'][era],205,83)
  c.fillStyle='#fcffda';c.font='bold 21px sans-serif';c.fillText('2  ·  '+years[era],205,381)
  for(let x of [67,343]){
    rounded(c,x-38,325,76,50,21,'#132c34')
    rounded(c,x-29,333,58,33,14,era===3?'#30494b':'#ffffec')
  }
  rounded(c,138,407,134,86,11,'#202636')
  rounded(c,159,417,92,64,9,'#38404d')
  rounded(c,174,428,62,42,5,'#111d2c')
  return pic
}
export function deckMap(assets,era){
  const p=canvas(768,2048),c=p.getContext('2d')
  let r=rand(419)
  for(let y=0;y<2048;y+=768)c.drawImage(assets.road,0,y,768,768)
  c.fillStyle=['#302e44b8','#534c4763','#181432bf','#375b489e'][era];c.fillRect(0,0,768,2048)
  c.globalCompositeOperation='multiply'
  let g=c.createLinearGradient(0,0,768,0)
  ;[[0,'#526280'],[.08,'#b8c6dc'],[.3,'#effbff'],[.76,'#a6afbf'],[1,'#384a67']].forEach(([a,b])=>g.addColorStop(a,b))
  c.fillStyle=g;c.fillRect(0,0,768,2048);c.globalCompositeOperation='source-over'
  c.fillStyle='#b9cad010';c.fillRect(23,0,318,2048)
  for(let i=0;i<300;i++){
    c.fillStyle='#0c17340c';c.fillRect(Math.floor(r()*768),0,1+r()*4,2048)
  }
  for(let j=0;j<21000;j++){
    c.fillStyle=r()>.6?'#171e3063':'#dae8e622';c.fillRect(r()*768,r()*2048,1+r()*3,1+r()*3)
  }
  // Stencils for bicycle and pedestrian sides
  c.strokeStyle='#e5e1d096';c.lineWidth=6;c.lineJoin='round'
  function line(...a){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
  for(let x of [407,494]){c.beginPath();c.arc(x,924,28,0,Math.PI*2);c.stroke()}
  line(407,924,437,877,453,925,407,924,478,880,494,924);line(453,925,478,880,473,868,484,867);line(425,875,448,875)
  line(150,906,167,876,195,892,216,879);line(178,884,167,927,144,964);line(167,927,196,935,209,966)
  c.fillStyle=c.strokeStyle;c.beginPath();c.arc(184,856,12,0,Math.PI*2);c.fill()
  c.fillStyle='#111f32';c.fillRect(0,0,768,4);c.fillStyle='#9ba9af99';c.fillRect(0,5,768,3)
  c.fillStyle='#e4a440'
  c.fillRect(343,0,9,2048)
  c.fillStyle='#e0dbcb'
  for(let a of [24,37,732])c.fillRect(a,0,5,2048)
  for(let y=0;y<2048;y+=512)c.fillRect(539,y,6,242)
  for(let y=0;y<2048;y+=1024){
    c.fillStyle='#363837';c.fillRect(0,y,768,13)
    for(let x=0;x<768;x+=12){
      c.fillStyle='#85858a';c.fillRect(x,y,7,7);c.fillRect(x+4,y+6,7,7)
    }
    for(let x of [55,655]){
      c.fillStyle='#393b3b';c.fillRect(x,y+160,62,117)
      for(let j=0;j<14;j++){c.fillStyle='#787474';c.fillRect(x+5,y+166+7*j,52,3)}
    }
  }
  for(let j=0;j<24500;j++){
    let x=r()*768,y=r()*2048
    c.fillStyle=r()<.6?'#16161646':'#42382928'
    c.fillRect(x,y,r()*4+1,r()*7+1)
  }
  weather(c,768,2048,0)
  return p
}
