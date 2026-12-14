import {rand,tau} from './horizon.js'

// Draw once into the pavement maps. Branches taper as they leave the main
// fracture, and each lip catches light on only one side.
export function weather(c,w,h,id){
  const r=rand(2153+id*71),park=id===2
  c.save()
  c.scale(w/768,h/1024)
  c.lineCap=c.lineJoin='round'
  function crack(x,y,dir,steps,width){
    const points=[[x,y]]
    for(let i=0;i<steps;i++){
      dir+=r()*1.5-.75
      x+=Math.cos(dir)*(3+r()*7);y+=Math.sin(dir)*(3+r()*9)
      if(x<9||x>759||y<12||y>1012)break
      points.push([x,y])
      if(width>1.4&&r()>.82)crack(x,y,dir-1+r()*2,4+8*r(),width*.45)
    }
    for(const offset of [1,0]){
      c.beginPath()
      for(const [x,y] of points)c.lineTo(x+offset,y+offset)
      c.strokeStyle=offset?'#d5cdb633':'#060c1c99'
      c.lineWidth=offset?width*1.35:width
      c.stroke()
    }
  }
  for(let i=0;i<(park?7:14);i++)crack(45+r()*678,50+r()*924,tau*r(),6+r()*23,.67+r()*1.86)
  for(let n=0;n<16;n++){
    const x=97+r()*574,y=98+r()*831
    const rx=17+r()*79,ry=23+r()*69,phase=tau*r()
    c.beginPath()
    for(let j=0;j<=54;j++){
      const a=tau*j/54
      const amp=.7+.16*Math.sin(3*a+phase)+.095*Math.cos(a*7)+.1*r()
      c.lineTo(x+rx*amp*Math.cos(a),y+ry*amp*Math.sin(a))
    }
    c.closePath();c.fillStyle=park?'#131b2730':'#04112836';c.fill()
    c.strokeStyle='#cee8ff1c';c.lineWidth=1.1;c.stroke()
  }
  for(let j=0;j<5200;j++){
    const x=768*r(),y=1024*r()
    c.fillStyle=r()<.56?'#14111936':'#fff4d625'
    c.fillRect(x,y,.4+r()*1.67,.6+r()*2.5)
  }
  if(park)for(let i=0;i<188;i++){
    const x=384+(r()<.5?-1:1)*(48+246*Math.sqrt(r())),y=12+r()*1000
    const angle=r()*tau,sz=1.45+r()*3.33
    for(const shift of [2,0]){
      c.fillStyle=shift?'#110d16aa':r()<.5?'#cd763197':'#ffd88889'
      c.beginPath();c.ellipse(x+shift,y+shift,sz,sz*.4,angle,0,tau);c.fill()
    }
    c.strokeStyle='#331e2366';c.lineWidth=.65;c.beginPath();c.moveTo(x,y);c.lineTo(x+sz*Math.cos(angle),y+sz*Math.sin(angle));c.stroke()
  }
  c.restore()
}

// Stable imperfections in the enamel face, including the four mounting bolts.
export function patina(c,w,h,seed){
  const r=rand(seed)
  c.save()
  for(let i=0;i<122;i++){
    const x=4+r()*(w-8),y=r()*h
    const len=2+r()**3*h*.28
    c.fillStyle=r()>.5?'#0d101a18':'#7e3c151f'
    c.fillRect(x,y,.3+r()*1.9,len)
  }
  for(const x of [17,w-17])for(const y of [17,h-17]){
    c.fillStyle='#893e255c';c.fillRect(x-2,y,5,7+34*r())
    for(const [offset,col] of [[1,'#060711'],[-1,'#aaa895']]){
      c.beginPath();c.arc(x,y+offset,3.5,0,tau);c.fillStyle=col;c.fill()
    }
  }
  c.restore()
}

// Change the rhythm of the street after the first row without changing
// the identities of the shops in the opening shot.
export function shop(j,side){
  const block=Math.floor(j/8)
  const phase=block===0?0:Math.floor(rand(367+block*49823+side*5712)()*7)+1
  return ((j+(side>0?1:7)+phase)%8+8)%8
}
export const stallType=j=>((Math.floor((j-1)/6)%5)+5)%5
export const stallNames=['어린이대공원','기념사진','솜사탕','분실물 보관소','안내소']
export const parkLamp=j=>j<=3?j%2!==0:[0,3,5,6,9].includes((j-4)%10)
export const platformBoard=j=>['운 행 종 료','마 지 막   승 차','분 실 물   보 관 소','대 합 실'][((Math.floor(j/6)%4)+4)%4]

