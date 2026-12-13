import {tau,rand} from './horizon.js'
const colors=['#ff6942','#61d6ff','#ffac58','#fc527c','#74fddd','#ffc765','#76a4ff','#ff9a7c']
function line(v,a,b,sag){
  let prev=a
  for(let k=1;k<=10;k++){
    let f=k*.1
    const p=a.map((x,i)=>x+(b[i]-x)*f-(i===1?4*sag*f*(1-f):0))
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
    v.slab(.02,side*3.1,side*4.55,-110,360,'#16283a')
    v.slab(.026,side*3.09,side*3.13,-110,360,'#9c754d')
  }
  if(blue)for(let z=v.z+67;z>=v.z+10;z-=1){
    v.slab(.05,-4.5,4.5,z-1,z,'#173344')
    for(let x of [-2.6,2.6])v.slab(.08,x,x+.064,z-1,z,'#83f7ff')
  }
  for(let j of s.order(6.6,2.85,58)){
    const z=2.85+6.6*j
    for(let side of [-1,1]){
      const k=((j+(side>0?1:7))%8+8)%8
      const x=side*(4.21+(k%3)*.15),r=rand(k*1203+45)
      const h=blue?8+r()*4:6+r()*5.85
      let col=blue?colors[(k+3)%8]:colors[k]
      // Irregular roof line, deep party walls, lit workroom windows.
      v.poly([[x,0,z],[x,h,z],[side*16,h,z],[side*16,0,z]],'#101623')
      v.panel(x,3.56,h,z,z+6.61,k%2?'#192a39':'#1f2636')
      for(let y=4.28;y<h-1.43;y+=2.67){
        v.tube([x,y+1.86,z],[x,y+1.86,z+6.6],.12,'#0e1926')
        for(let u=z+.21;u<z+6;u+=1.49){
          v.panel(x,y,y+1.58,u,u+1.34,'#0b1424')
          let lit=on&&r()>.61
          v.panel(x,y+.12,y+1.48,u+.11,u+1.23,lit?(blue?'#51a9b6':r()>.5?'#b17455':'#e4a46a'):'#1e3649')
          v.tube([x,y+.13,u+.68],[x,y+1.49,u+.68],.056,'#0c1722')
          v.tube([x,y+1.07,u+.1],[x,y+1.07,u+1.21],.044,'#0d1722')
          if(lit)v.glow(x,y+.81,u+.68,2.24,col,.24)
        }
      }
      s.vertical(x,z,6.6,3.79,s.store(k))
      v.tube([x,0,z],[x,h,z],.145,'#0b1320')
      v.tube([x-side*.08,0,z+.14],[x-side*.08,h,z+.14],.079,'#48505b')
      v.tube([x,4.03,z],[x,4.03,z+6.6],.083,'#0c1725')
      if(k%2===0)vent(v,x-side*.16,4.05,z+1.14)
      const ledge=x-side*.93
      v.poly([[x,3.04,z],[x,3.04,z+6.6],[ledge,2.69,z+6.6],[ledge,2.69,z]],k%2?'#182032':'#42202c')
      v.panel(ledge,2.49,2.71,z,z+6.6,k%2?'#1a3747':'#5f2731')
      if(on){
        v.tube([ledge,2.49,z+.35],[ledge,2.49,z+6.2],.049,col)
        v.glow(ledge,2.5,z+3.2,2.9,col,.24,1.08)
      }
      if(k%3===0){
        for(let b=0;b<3;b++)line(v,[x,6.98+b*.19,z+.13],[-x,6.3+b*.4,z+4.3+2*b],1.68)
      }
      const u=z+1.45,ax=x-1.04*side,y=2.96+(k%3)*.42
      for(let d of [.27,3.02])v.tube([x,y+d,u],[ax,y+d,u],.091,'#0a1524')
      s.billboard(ax,u,y,.99,3.63,s.sign(blue?(k+3)%8:k))
      if(on){
        let light=k===1&&Math.sin(t*5)>.88?.07:.4
        v.glow(ax,y+1.75,u,1.67,col,light,2.32)
        v.glow(ax*.73,.03,u,2.74,col,.27,.21)
      }
      if(k%2){
        let px=3.53*side
        v.tube([px,0,z],[px,7.63,z],.128,'#101c29')
        v.tube([px,4.47,z],[px*.58,4.57,z],.067,'#0e1624')
        v.disk(px*.6,4.54,z,.29,on?s.tint:'#213341',.21)
        if(on)v.glow(px*.6,4.53,z,1.49,s.tint,.59)
        for(let b=0;b<3;b++)line(v,[px,7.32+b*.13,z],[px,7.32+b*.13,z+13.2],.73+b*.12)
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
