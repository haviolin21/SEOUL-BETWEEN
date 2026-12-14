import {canvas,rand,gradient,halo} from './skyfield.js'

// End walls become visible across the sky as each block rolls over. Use the
// same workroom panes, vents, cable runs and masonry in both drawing paths.
export function partyWall(s,k){
  return s.map('return'+k%4,()=>{
    const tile=canvas(432,768),c=tile.getContext('2d'),r=rand(3829+615*(k%4))
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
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

// Narrow panels follow the chassis in world space. The axle, rails and
// rivets stay in relief above this material as the bus passes overhead.
export function chassis(s){
  return s.map('underframe',()=>{
    const tile=canvas(416,1456),c=tile.getContext('2d'),r=rand(9319)
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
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
