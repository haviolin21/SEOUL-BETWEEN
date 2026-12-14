import {canvas,rand,gradient,halo} from './skyfield.js'

// Rectified upper floors. Each quadrant contains two different workrooms.
// Reuse the same window locations for the physical sills and the glass shader.
export const storiesFor=height=>Math.max(1,Math.min(3,Math.round(height/2.75)))
export function upperWall(s,k,stories){
  if(!s.assets.workrooms)return null
  const tile=[0,2,3,1,2,0,1,3][k%8]
  return s.map('workroom'+tile+'-'+stories,()=>{
    const w=768,row=196,h=row*stories
    const tex=canvas(w,h),c=tex.getContext('2d')
    const photo=s.assets.workrooms,tw=photo.width/2,th=photo.height/4
    for(let floor=0;floor<stories;floor++){
      const source=2*(tile>>1)+(floor===0?1:0),top=h-(floor+1)*row
      c.save()
      if(floor===2){c.translate(w,0);c.scale(-1,1)}
      c.drawImage(photo,(tile%2)*tw+3,source*th+2,tw-6,th-4,0,top,w,row)
      c.restore()
      c.fillStyle=gradient(c,top,top+row,[[0,'#070e246d'],[.17,'#08122a07'],[.65,'#080f2000'],[1,'#130b1b48']])
      c.fillRect(0,top,w,row)
    }
    // Sodium lamps at street level, cooler sky toward the parapet.
    c.fillStyle=gradient(c,0,h,[[0,'#0a143548'],[.72,'#060c201e'],[1,s.era===2?'#0f679856':'#a13f2726']])
    c.fillRect(0,0,w,h)
    if(s.era===3){c.fillStyle='#011629b4';c.fillRect(0,0,w,h)}
    return tex
  })
}

// End walls become visible across the sky as each block rolls over. Use the
// same workroom panes, vents, cable runs and masonry in both drawing paths.
export function partyWall(s,k){
  return s.map('return'+k%4,()=>{
    const tile=canvas(432,768),c=tile.getContext('2d'),r=rand(3829+615*(k%4))
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
    const rooms=upperWall(s,k+1,3)
    if(rooms){
      // A narrow slice of the adjoining workshops, exposed by the bend.
      c.drawImage(rooms,k%2?59:270,0,392,rooms.height,0,0,432,656)
      c.drawImage(s.assets.concrete,0,656,432,112)
      box(0,0,432,768,gradient(c,0,768,[[0,'#09142a4c'],[.79,'#0c143247'],[.86,'#071225bb'],[1,'#060e19fa']]))
      for(const x of [9,406]){
        box(x+4,0,12,768,'#0811238f')
        box(x,0,7,768,'#374759')
        box(x+1,0,2,768,'#697d8b')
      }
      return tile
    }
    c.drawImage(s.assets.concrete,0,0,432,768)
    box(0,0,432,768,gradient(c,0,768,[[0,'#122034bb'],[.35,'#111c30dd'],[1,'#040c19fb']]))
    for(let j=0;j<96;j++){
      const y=j*8
      box(0,y,432,.94,'#080d1761')
      for(let i=0;i<21;i++){
        const x=i*22-j%2*11
        box(x,y,1,8,'#080d1748')
        c.globalAlpha=r()*.09
        box(x+1,y+1,21,7,r()<.4?'#9c8484':'#14171b')
        c.globalAlpha=1
      }
    }
    for(let j=0;j<3;j++){
      const y=63+j*208
      for(let i=0;i<3;i++){
        const x=23+i*131
        const light=r()>.62
        const warm=r()>.48
        box(x-6,y-7,117,121,'#07101dee')
        if(s.assets.windows){
          c.drawImage(s.assets.windows,warm?794:155,warm?51:435,530,258,x,y,104,102)
          box(x,y,104,102,light?(warm?'#ffab6031':'#44d1fb34'):'#0a1727cc')
        }
        for(let l=0;l<3;l++)box(x+33*l,y,4,102,'#091328')
        box(x,y+36,107,4,'#0a1423')
        for(let t=0;t<9;t++)box(x,y+4*t,105,1.5,'#060a1873')
        box(x-6,y+104,118,6,'#445666')
        if(light)halo(c,x+48,y+54,118,warm?'#ff984d':'#6fdbff',.17,.92)
        if(r()<.48){
          box(x+36,y+116,71,42,'#0c1422')
          box(x+34,y+112,71,42,'#475466')
          for(let z=0;z<11;z++)box(x+39,y+118+z*2.8,51,1.7,'#152639')
          box(x+95,y+117,6,32,'#82969e')
        }
      }
    }
    for(const x of [139,271,413]){
      box(x+5,0,10,768,'#0a1121ba')
      box(x,0,7,768,'#263442');box(x+1,0,1.6,768,'#5a7483')
      for(let y=25;y<768;y+=84)box(x-2,y,11,4,'#4e6470')
    }
    box(0,0,432,15,'#162439');box(0,0,432,3,'#849d9f')
    box(0,530,432,238,gradient(c,530,768,[[0,'#0c112100'],[1,'#0a1323b9']]))
    return tile
  })
}

// One rear shell per depot. Place the plate in the recess beneath the grille.
export function rearShell(s,index){
  if(!s.assets.motorpool)return null
  return s.map('tailgate'+index,()=>{
    const img=canvas(660,800),c=img.getContext('2d')
    c.beginPath();c.roundRect(1,1,658,796,[72,72,29,29]);c.clip()
    c.drawImage(s.assets.motorpool,5,5,938,1234,0,0,660,800)
    c.fillStyle='#142d57';c.font='bold 24px sans-serif';c.textAlign='center'
    c.fillText('동 서 울     ·     D O N G   S E O U L',330,416)
    c.fillStyle='#af812e';c.fillRect(266,716,121,48)
    c.fillStyle='#171e2c';c.font='bold 21px sans-serif';c.fillText('서울',326,736)
    c.font='bold 26px sans-serif';c.fillText(String(7316+index),326,761)
    if(!s.on){c.fillStyle='#03263c75';c.fillRect(0,0,660,800)}
    return img
  })
}

// Narrow panels follow the chassis in world space. The axle, rails and
// rivets stay in relief above this material as the bus passes overhead.
export function chassis(s){
  return s.map('underframe',()=>{
    const tile=canvas(416,1456),c=tile.getContext('2d'),r=rand(9319)
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
    if(s.assets.motorpool){
      c.drawImage(s.assets.motorpool,951,4,299,1245,0,0,416,1456)
      box(0,0,416,1456,gradient(c,0,1456,[[0,'#020b16c0'],[.27,'#00224123'],[.75,'#04162629'],[1,'#01070db2']]))
      return tile
    }
    c.drawImage(s.assets.road,0,0,416,1456)
    box(0,0,416,1456,'#020c16dd')
    for(let j=0;j<15;j++)for(let i=0;i<3;i++){
      const x=9+134*i,y=4+97*j
      box(x,y,127,91,'#142431');box(x,y,127,2,'#4a6570')
      box(x,y+1,2,89,'#4d6473')
      box(x+4,y+5,118,83,'#0b1b25')
      for(let k=0;k<8;k++)box(x+12,y+k*9+12,104,3,r()<.5?'#273b46':'#192d3b')
      for(let a of [5,121])for(let b of [5,85])box(x+a,y+b,3,3,'#83989e')
    }
    for(let i=0;i<16;i++){
      const x=44+r()*323,y=50+r()*1090
      box(x,y,14,164,'#0d1422');box(x+1,y,4,164,'#5b716f')
      for(let k=0;k<4;k++)box(x-3,y+14+38*k,20,5,'#435d66')
    }
    c.globalAlpha=.18;c.drawImage(s.assets.concrete,0,0,416,1456)
    return tile
  })
}

// Roofs come into view only on the inside of the fold. Drains, painted seams,
// slats, vents and long shadows give a scale reference above the signs.
export function roof(s,k){
  return s.map('tar'+k%4,()=>{
    const tile=canvas(352,512),c=tile.getContext('2d'),r=rand(19181+37*(k%4))
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
    c.drawImage(s.assets.concrete,0,0,352,512)
    box(0,0,352,512,gradient(c,0,512,[[0,'#253646bf'],[.28,'#22344c9f'],[1,'#09101be7']]))
    for(let i=0;i<352;i+=24){
      box(i,0,3,512,'#05112062')
      box(i+3,0,1,512,'#9ab0b562')
    }
    for(let i=0;i<30;i++){
      const x=r()*352,y=r()*512
      halo(c,x,y,r()*65+6,'#070b18',r()*.6,.8)
    }
    for(let i=0;i<3;i++){
      const x=53+78*i,y=r()*278+48
      box(x+7,y+17,62,115,'#080e19bc')
      box(x,y,62,103,'#546573');box(x+6,y+8,49,87,'#172a38')
      for(let j=0;j<13;j++)box(x+7,y+10+6.6*j,47,2,'#546471')
      box(x,y,62,2,'#94a2a7')
    }
    for(let x of [12,25,284,303]){
      box(x,0,9,512,'#101723');box(x,0,3,512,'#566371')
      for(let y=32;y<512;y+=70)box(x-2,y,12,3,'#657580')
    }
    for(let x of [0,343])box(x,0,9,512,'#0d1827')
    for(let y of [0,500])box(0,y,352,12,'#0d1827')
    return tile
  })
}
