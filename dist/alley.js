import {partyWall,roof,upperWall,storiesFor} from './workshop.js'
import {shop} from './weathering.js'
import {tau,rand} from './horizon.js'
const colors=['#ff6942','#61d6ff','#ffac58','#fc527c','#74fddd','#ffc765','#76a4ff','#ff9a7c']
function line(v,a,b,sag,sway=0){
  let prev=a
  for(let k=1;k<=10;k++){
    let f=k*.1
    const p=a.map((x,i)=>x+(b[i]-x)*f-(i===1?4*sag*f*(1-f):0))
    p[0]+=sway*4*f*(1-f);p[2]+=sway*2*f*(1-f);p[1]+=sway*1.4*f*(1-f)
    v.tube(prev,p,.034,'#090e1a');prev=p
  }
}
function vent(v,x,y,z){
  const grey='#44505c',navy='#0e1925'
  v.panel(x,y,y+.61,z,z+1,grey)
  v.tube([x,y,z],[x,y+.61,z],.083,navy)
  for(let i=0;i<8;i++)v.tube([x,y+.04+i*.07,z+.13],[x,y+.04+i*.07,z+.89],.03,navy)
}
export function alley(s,t){
  const {v,on,era}=s
  let blue=era===2
  for(let side of [-1,1]){
    const end=v.fold?v.z+10+v.turnDistance:v.z+360
    v.slab(.02,side*3.1,side*4.55,v.z-110,end,'#16283a')
    v.slab(.026,side*3.09,side*3.13,v.z-110,end,'#9c754d')
  }
  if(v.fold)for(let z=Math.floor(v.z)+86;z>=v.z+8;z--){
    const height=.052,depth=Math.max(0,z-v.z-10-v.turnDistance)
    if(depth<=0)continue
    const idx=Math.floor(z)
    v.slab(height,-4.5,4.5,z-1.035,z,'#172c3d')
    if(depth>1){
      // Sample contiguous metre-wide strips of a single tiled road. Patterns
      // stay on the asphalt as the camera advances and the bend travels.
      const row=(8-idx%8)%8
      const pic=s.map('bend'+row,()=>{
        const tile=document.createElement('canvas');tile.width=512;tile.height=64
        const c=tile.getContext('2d')
        c.drawImage(s.assets.road,0,row*s.assets.road.height/8,s.assets.road.width,s.assets.road.height/8,0,0,512,64)
        c.fillStyle='#0d24388a';c.fillRect(0,0,512,64)
        const r=rand(76541+row)
        c.globalCompositeOperation='screen'
        for(let side of [-1,1]){
          for(let j=0;j<460;j++){
            const width=r()**4
            c.fillStyle=side<0?'#ff6b3d':'#48c9ff'
            c.globalAlpha=.04+.32*width
            const x=256+side*(134+(r()+r()-1)*99)
            c.fillRect(x,r()*64,.45+width,.75+4.6*width)
          }
        }
        return tile
      })
      v.tex(pic,[-3.1,.058,z],[3.1,.058,z],[-3.1,.058,z-1])
    }
    if(idx%4===0)v.slab(.079,-.041,.041,z-.92,z,'#ffd198')
    for(let side of [-1,1]){
      const x=side*2.98
      v.slab(.071,x,x+.051,z-1,z,'#76c5d2')
      v.slab(.065,x,x+side*.83,z-1,z,'#274052')
      if(idx%6===0){
        v.slab(.081,x*.79,x*.91,z-.53,z-.04,'#0b1823')
        for(let j=0;j<5;j++)v.slab(.083,x*.79,x*.91,z-.11*j-.064,z-.11*j-.042,'#63808b')
      }
      if(idx%7===0){
        const hue=side<0?'#fa6b42':'#5ccbe3'
        v.glow(2.46*side,.13,z,2.84,hue,.39,1.3)
      }
    }
  }
  for(let j of s.order(6.6,2.85,v.fold?78:58)){
    const z=2.85+6.6*j
    const wave=v.fold&&!s.gentle?Math.min(1,Math.max(0,(z-v.z-v.turnDistance-4)/12)):0
    const lead=s.gentle?0:(s.omen||0)
    const pulse=lead*Math.exp(-Math.abs((z-v.z)*.25+1.1-lead*8)*1.35)
    const sway=wave*Math.sin(1.9*t-z*.59)*.21+pulse*.21
    for(let side of [-1,1]){
      const k=shop(j,side)
      const x=side*(4.21+(k%3)*.15),r=rand(k*1203+45+Math.floor(j/8)*713)
      const h=blue?6.95+r()*4:6+r()*5.85
      let col=colors[k]
      // Irregular roof line, deep party walls, lit workroom windows.
      if(blue){
        const far=x+side*(3.1+.71*(k%4))
        // On the inner radius the roof faces the viewer. Close the block
        // between its two end walls so no strip of sky cuts through the room.
        const edge=v.z+10+v.turnDistance
        if(v.fold&&z+6.6>edge){
          const end=z+6.61
          v.tex(roof(s,k),[x,h,z],[far,h,z],[x,h,end],2,4)
          for(const u of [x,far])for(let n=0;n<3;n++){
            const start=z+n*2.2
            v.tube([u,h+.08,start],[u,h+.08,start+2.2],.118,'#172636')
            v.tube([u,h+.14,start],[u,h+.14,start+2.2],.028,'#8b9ba8')
          }
        }
        v.tex(partyWall(s,k),[x,h,z],[far,h,z],[x,0,z],2,3)
        v.tube([x,h,z],[far,h,z],.064,'#527581')
        if(k%3===0){
          v.tube([far-side*.4,h,z],[far-side*.4,h+.78,z],.041,'#2d4354')
          v.glow(far-side*.4,h+.78,z,.65,'#ff6c4c',.52)
          v.disk(far-side*.4,h+.78,z,.034,'#ffad79')
        }
      }else v.poly([[x,0,z],[x,h,z],[side*16,h,z],[side*16,0,z]],'#101623')
      v.panel(x,3.56,h,z,z+6.61,k%2?'#192a39':'#1f2636')
      const rise=h-3.79,floors=storiesFor(rise),rooms=upperWall(s,k,floors)
      if(rooms){
        s.vertical(x,z,6.6,rise,rooms,3.79)
        if(Math.abs(z-v.z)<30)for(let f=0;f<floors;f++){
          const sill=3.79+(f+.21)*rise/floors
          v.tube([x-side*.09,sill,z+.58],[x-side*.09,sill,z+6.02],.074,'#182334')
          v.tube([x-side*.15,sill+.04,z+.58],[x-side*.15,sill+.04,z+6.02],.022,'#6c7679')
        }
      }else if(Math.abs(z-v.z)<36||blue&&z>v.z&&z<v.z+70){
        const texture=s.map('stucco',()=>{
          const wall=document.createElement('canvas');wall.width=wall.height=256
          const c=wall.getContext('2d')
          c.drawImage(s.assets.concrete,0,0,256,256)
          c.fillStyle='#0e1b32c4';c.fillRect(0,0,256,256)
          return wall
        })
        s.vertical(x,z,6.59,h-3.79,texture,3.79)
      }
      if(!rooms)for(let y=4.28;y<h-1.43;y+=2.67){
        v.tube([x,y+1.86,z],[x,y+1.86,z+6.6],.12,'#0e1926')
        for(let u=z+.21;u<z+6;u+=1.49){
          v.panel(x,y,y+1.58,u,u+1.34,'#0b1424')
          let lit=on&&r()>.61
          v.panel(x,y+.12,y+1.48,u+.11,u+1.23,lit?(blue?(k%3===0?'#da8f53':'#52a2b8'):r()>.5?'#b17455':'#e4a46a'):'#1e3649')
          v.tube([x,y+.13,u+.68],[x,y+1.49,u+.68],.056,'#0c1722')
          v.tube([x,y+1.07,u+.1],[x,y+1.07,u+1.21],.044,'#0d1722')
          if(lit){
            for(let d=0;d<6;d++)v.tube([x,y+1.45-d*.108,u+.12],[x,y+1.45-d*.108,u+1.24],.046,'#25233688')
            v.glow(x,y+.81,u+.68,2.24,col,.24)
          }
        }
      }
      s.vertical(x,z,6.6,3.79,s.store(k),0,[0,.217,.36,.64,1])
      v.tube([x,0,z],[x,h,z],.145,'#0b1320')
      v.tube([x-side*.08,0,z+.14],[x-side*.08,h,z+.14],.079,'#48505b')
      v.tube([x,4.03,z],[x,4.03,z+6.6],.083,'#0c1725')
      if(!rooms&&k%2===0)vent(v,x-side*.16,4.05,z+1.14)
      if(Math.abs(z-v.z)<21){
        for(let sy=.32;sy<4;sy+=.92)v.tube([x-side*.08,sy,z+.14],[x-side*.08,sy+.062,z+.14],.135,'#8a7870')
        v.panel(x-side*.19,1.1,1.58,z+.31,z+.77,'#4f5051')
        v.panel(x-side*.205,1.37,1.5,z+.4,z+.68,'#1b263a')
        v.tube([x-side*.19,1.58,z+.55],[x-side*.19,2.87,z+.55],.031,'#63604d')
      }
      const ledge=x-side*.93
      v.poly([[x,3.04,z],[x,3.04,z+6.6],[ledge,2.69,z+6.6],[ledge,2.69,z]],k%2?'#182032':'#42202c')
      v.panel(ledge,2.49,2.71,z,z+6.6,k%2?'#1a3747':'#5f2731')
      if(on){
        v.tube([ledge,2.49,z+.35],[ledge,2.49,z+6.2],.049,col)
        v.glow(ledge,2.5,z+3.2,2.9,col,.24,1.08)
      }
      if(k%3===0){
        for(let b=0;b<3;b++)line(v,[x,6.98+b*.19,z+.13],[-x,6.3+b*.4,z+4.3+2*b],1.68,1.9*sway)
      }
      const u=z+1.45,ax=x-1.04*side,y=2.96+(k%3)*.42
      for(let d of [.27,3.02])v.tube([x,y+d,u],[ax,y+d,u],.091,'#0a1524')
      const sign=s.sign(k)
      if(wave||pulse)v.tex(sign,[ax-.49,y+3.63,u],[ax+.49,y+3.63,u],[ax-.49+sway,y,u+sway*.4],2,3)
      else s.billboard(ax,u,y,.99,3.63,sign)
      if(on){
        const ballast=s.gentle?0:Math.max(0,Math.cos(3.7*t+j*1.42))**14
        let light=.4-(k===1?.16:.047)*ballast+.42*pulse
        if(pulse>.05)v.glow(ax,5.55,u,2.28,'#77eeff',.49*pulse,1.76)
        v.glow(ax,y+1.75,u,1.67,col,light,2.32)
        v.glow(ax*.73,.03,u,2.74,col,.27,.21)
      }
      if(k%2){
        let px=3.53*side
        v.tube([px,0,z],[px,7.63,z],.128,'#101c29')
        v.tube([px,4.47,z],[px*.58,4.57,z],.067,'#0e1624')
        v.disk(px*.6,4.54,z,.29,on?s.tint:'#213341',.21)
        if(on)v.glow(px*.6,4.53,z,1.49,s.tint,.59)
        for(let b=0;b<3;b++)line(v,[px,7.32+b*.13,z],[px,7.32+b*.13,z+13.2],.73+b*.12,sway)
      }
    }
    if(j%4===2){
      for(let k=0;k<14;k++){
        let phase=(k/14+t*.35)%1
        v.glow(-3.2+Math.sin(k*tau/5+phase*3)*.38,phase*1.82,z+.14*k,.32+phase*.69,'#c6d6eb',.11*(1-phase))
      }
    }
  }
}
