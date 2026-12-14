import {weather,shop,parkLamp,stallType,stallNames,platformBoard} from './weathering.js'
import {ascent,cabinPosition,rideVisibility,tentSite} from './discovery.js'
import {chassis,partyWall,roof,upperWall,storiesFor,rearShell} from './workshop.js'
import {headlight} from './depths.js'
import {detail} from './details.js'
import {firelight} from './reveals.js'
import {offsetNear} from './route.js'
import * as T from './vendor/three.module.min.js'
import {Batch,Stage} from './mesh.js'
import {grow,tree} from './viaduct.js'
import {canvas,tau,rand} from './horizon.js'
import {spray} from './grove.js'

const dark='#20242e',iron='#47515b',metal='#949897',gold='#f7bc6b',tube='#fff3c5',red='#ba493b'
const neon=['#ff7656','#62d4ed','#ffa949','#f5899f','#59e6ce','#ffcf70','#94baf6','#ff8e6a']
const wrap=(v,n)=>(v%n+n)%n
function cable(b,x,z,l,y,drop){
  let point=k=>[x,y-drop*Math.sin(Math.PI*k/10),z+l*k/10]
  for(let i=0;i<10;i++)b.rod(point(i),point(i+1),.023,dark,6,4)
}
export function coachSide(s,index){
  if(s.assets.coach)return s.map('express',()=>{
    const pic=canvas(2172,724),c=pic.getContext('2d')
    c.scale(pic.width/1620,pic.height/540)
    c.drawImage(s.assets.coach,0,0,1620,540)
    // Reflected platform edge, dirt kicked up around each wheel well,
    // then the polished return at the bottom of each luggage hatch.
    const r=rand(1713)
    if(s.era===0||s.era===2){
      c.fillStyle=s.era===0?'#c6823930':'#215ce433';c.fillRect(0,0,1620,540)
    }
    for(const a of [267,1269]){
      const g=c.createRadialGradient(a,493,24,a,493,132)
      g.addColorStop(0,'#030612');g.addColorStop(.68,'#030714dc')
      g.addColorStop(.72,'#61718574');g.addColorStop(.77,'#07162788');g.addColorStop(1,'#04071200')
      c.fillStyle=g;c.fillRect(a-134,347,268,193)
    }
    for(let i=0;i<3200;i++){
      c.fillStyle=i%3?'#eeb88f27':'#03050953'
      c.fillRect(r()*1620,540-r()**3*154,1+2*r(),r()*3)
    }
    c.fillStyle='#060f1c9c';c.fillRect(0,247,1620,4)
    c.fillStyle='#d2ecfcc9';c.fillRect(0,252,1620,1)
    c.fillStyle='#afcee66b';c.fillRect(0,529,1620,1)
    // On the near side, the front of the coach projects to screen right.
    c.translate(1620,0);c.scale(-1,1)
    c.fillStyle='#142d57';c.font='bold 33px sans-serif'
    c.textAlign='center';c.fillText('동 서 울     ·     D O N G   S E O U L',740,328)
    return pic
  })
  return s.map('coach'+index,()=>{
    const pic=canvas(1330,394),c=pic.getContext('2d')
    const a=s.assets.cabins?'#203e74':['#973334','#225689','#25645f','#8e4567','#b15833'][index]
    c.fillStyle=a;c.fillRect(0,0,1330,394)
    c.fillStyle='#152131';c.fillRect(0,12,1330,194)
    for(let i=0;i<9;i++){
      let x=i*145+13
      let g=c.createLinearGradient(x,19,x+55,188)
      g.addColorStop(0,'#14243c');g.addColorStop(.5,s.on?'#ac8151':'#314250');g.addColorStop(1,'#232835')
      c.fillStyle=g;c.fillRect(x,24,135,156)
      c.fillStyle='#0a1420';c.fillRect(x,66,135,5)
      c.fillStyle='#ddd6bb44';c.fillRect(x+10,28,22,147)
      c.fillStyle=s.on?'#f0bd7d':'#283645';c.fillRect(x+5,34,125,3)
      c.fillStyle='#1d222c';c.fillRect(x+2,125,108,55)
      c.fillStyle='#17212e';c.fillRect(x,275,3,107)
      c.fillStyle='#ccc39e';c.fillRect(x+55,287,23,6)
    }
    c.fillStyle='#ddd4c2';c.fillRect(0,235,1330,36)
    c.save();c.translate(1330,0);c.scale(-1,1)
    c.fillStyle='#efdfc7';c.font='bold 22px sans-serif';c.fillText('동 서 울     ·     D O N G   S E O U L',422,229);c.restore()
    for(let k=0;k<9;k++){c.fillStyle='#171a24';c.fillRect(1160,282+10*k,158,6)}
    return pic
  })
}
function bus(s,b,x,z,k){
  b.box(x,1.84,z+5.54,2.94,3.31,10.84,iron)
  b.box(x,3.57,z+5.45,2.71,.18,10.64,metal,1)
  b.box(x,3.73,z+4.52,2.29,.21,4.58,iron)
  b.sign(s.coach(k),x,.025,z,3.09,3.65,-4)
  const rear=rearShell(s,k),side=coachSide(s,k)
  if(rear)b.sign(rear,x,.04,z+11.034,3.09,3.63,-5,true)
  b.side(side,x-1.51,.28,z+.07,10.9,3.28,-3)
  // The inside flank comes into view as the empty coach banks overhead.
  if(s.era===3)b.side(side,x+1.51,.28,z+.07,10.9,3.28,-3)
  if(s.assets.coach){
    for(const edge of [1.14,3.62,6.13,8.49]){
      b.box(x-1.516,2.83,z+edge,.031,1.43,.036,dark,1)
    }
    for(const h of [.33,2.04,3.54])b.box(x-1.522,h,z+5.52,.046,.024,10.79,iron,1)
    for(const end of [.078,10.971])b.rod([x-1.47,.26,z+end],[x-1.47,3.46,z+end],.073,iron,1)
  }
  // The chassis becomes visible when the depot is underwater.
  if(s.era===3){
    b.box(x,.23,z+5.4,2.35,.35,9.96,dark)
    b.quad([x-1.43,.052,z+.16],[x+1.43,.052,z+.16],[x+1.43,.052,z+10.82],[x-1.43,.052,z+10.82],'#ffffff',2,chassis(s))
    for(let d of [-.84,.84])b.box(x+d,.14,z+5.1,.17,.17,9.07,iron,1)
    for(let i=0;i<7;i++)b.box(x,.076,z+1.63+i*1.28,2.49,.109,.18,iron)
    b.box(x,.022,z+5.81,1.91,.155,2.54,metal)
  }
  if(!rear)for(let x0 of [x-1.1,x+1.1]){
    b.box(x0,1.42,z+10.99,.3,.64,.05,red,2)
  }
  for(let a of [z+1.87,z+8.61]){
    b.rod([x-1.68,.53,a],[x-1.35,.53,a],.54,'#101016',0,16)
    const tyre=detail(s,'tyre')
    b.rod([x+1.35,.53,a],[x+1.68,.53,a],.54,'#101016',0,16)
    b.rod([x-1.55,.43,a],[x+1.55,.43,a],.134,dark,1,8)
    if(tyre){
      for(let sign of [-1,1])b.side(tyre,x+1.692*sign,-.005,a-.555,1.11,1.125,2)
      continue
    }
    for(let i=0;i<3;i++){
      let radius=[.51,.34,.16][i]
      b.side(s.map('tyre'+i,()=>{
        let p=canvas(120,120),c=p.getContext('2d')
        c.fillStyle=[dark,metal,iron][i];c.beginPath();c.arc(60,60,59,0,tau);c.fill()
        if(i===1)for(let j=0;j<9;j++){c.fillStyle='#0d1520';c.beginPath();c.arc(60+Math.cos(j*tau/9)*45,60+Math.sin(j*tau/9)*45,7,0,tau);c.fill()}
        return p
      }),x-1.684-i*.003,.53-radius,a-radius,2*radius,2*radius,1)
    }
  }
  for(let sign of [-1,1]){
    let X=x+sign*1.66
    b.rod([x+sign*1.31,2.86,z+.48],[X,2.82,z-.34],.048,dark)
    b.box(X,2.59,z-.31,.175,.51,.21,dark)
    if(s.assets.cabins)continue
    b.rod([x+sign*.19,1.25,z-.024],[x+sign*1.1,1.78,z-.024],.016,iron)
    b.box(x+sign*.9,.72,z-.03,.52,.115,.046,tube,5)
  }
}
function terminal(s,b,z,j){
  const k=wrap(j,6),x=2.44
  b.box(-5.24,2.65,z+3.5,.47,5.3,7,iron)
  b.side(s.store((k+1)%6),-4.99,0,z,7,4.33,-1)
  // Recess the glazing behind the jambs, sill and canopy return.
  for(const at of [.08,6.91])b.box(-4.952,2.17,z+at,.115,4.36,.088,iron,1)
  b.box(-4.91,.067,z+3.5,.23,.135,7,iron,1)
  b.box(-4.9,4.39,z+3.5,.26,.115,7,metal,1)
  b.box(-1.78,5.57,z+3.5,10.2,.43,7,'#414550')
  b.box(16,2.88,z+3.5,1.3,5.76,7,'#3f5158')
  const depot=upperWall(s,k%2?3:1,2)
  if(depot)b.side(depot,15.33,0,z,7,5.76,-2.2,true)
  else for(let w=0;w<5;w++){
    b.box(15.32,3.7,z+.73+w*1.4,.14,1.28,1.19,k===1&&s.on?'#947958':'#324055',1)
    b.box(15.27,3.7,z+.71+w*1.4,.19,.063,1.26,iron)
  }
  for(let x of [-4.7,-2.4,-1.9,1.7]){
    b.rod([x,5.14,z],[x,5.14,z+7],.07,metal,1)
    b.rod([x,5.14,z],[x,5.14,z+.22],.102,iron)
  }
  for(let k=0;k<7;k++)b.box(-.93,5.26,z+k,8.8,.075,.055,metal)
  b.box(-1.14,5.03,z,9.33,.32,.21,iron)
  for(let x of [-3.2,.9]){
    b.box(x,4.97,z+2.9,.41,.12,3.86,dark)
    for(let a of [-.09,.09])b.box(x+a,4.894,z+2.9,.073,.061,3.73,tube,5)
    if(s.on)s.fx.push([x,4.87,z+2.9,1.29,'#ffe6a8',.27,.51])
  }
  const broken=s.era===3&&j%3===0
  for(let side of [x,-4.81]){
    if(broken&&side===x){
      b.box(x,.52,z,.41,1.04,.41,dark)
      for(let i=0;i<4;i++)b.rod([x-.09+i*.06,1,z],[x-.12+i*.074,1.2+.09*Math.cos(i*5),z+.06],.014,iron)
      continue
    }
    b.box(side,2.62,z,.39,5.24,.41,'#899391',1)
    b.box(side,.48,z,.47,.96,.46,dark)
    for(let a of [.41,.63,.85])b.box(side,a,z,.48,.112,.476,'#e6a746',2)
    b.box(side,4.82,z,.57,.54,.56,iron)
    for(const sign of [-1,1])b.sign(s.pillar(),side,0,z+sign*.246,.403,5.24,2,sign>0)
  }
  if(!broken)b.rod([x,3.96,z],[x-1.31,5.13,z],.09,iron)
  const bay=s.bay(1+wrap(j-1,28))
  if(!broken){
    b.box(x,3.11,z-.28,.97,.9,.12,dark)
    b.sign(bay,x,2.71,z-.35,.89,.807,2)
  }
  if(k===1){
    for(let x of [-2.76,1.32])b.rod([x,5.3,z-.6],[x,4.45,z-.6],.033,dark)
    b.box(-.72,3.64,z-.55,5.07,1.69,.256,dark)
    const terminal=s.banner('동서울종합터미널','#184453','#ffe6bd',56)
    const led=s.banner(s.on?(j===1?'23:50    속초   막차    1번':'대합실    ·    타는 곳'):platformBoard(j),'#0b1423','#ffb95d',39)
    for(let back of [false,true]){
      let zz=z-(back?.418:.688)
      b.sign(terminal,-.72,3.53,zz,4.96,.89,2,back)
      b.sign(led,-.72,2.89,zz,4.96,.6,2,back)
    }
  }
  if(k%2===0){
    for(let i=0;i<4;i++){
      let u=z+1.13+i*.84
      b.box(-4.11,.494,u,.61,.083,.8,'#985438',1)
      b.box(-4.39,.78,u,.085,.48,.8,'#aa6338',1)
      b.box(-4.1,.22,u,.11,.51,.11,iron)
      b.box(-4.1,.06,u,.71,.056,.15,metal)
      b.box(-4.1,.63,u-.38,.5,.045,.06,metal,1)
    }
  }
  b.box(2.91,.113,z+3.5,.31,.22,7,metal)
}
function alley(s,b,z,j){
  for(let side of [-1,1]){
    let i=shop(j,side),n=rand(676+i*137+Math.floor(j/8)*713),x=side*(4.22+(i%3)*.17)
    let h=s.era===2?6.95+n()*4:7.2+n()*5
    const col=neon[i]
    const depth=s.era===2?3.1+.71*(i%4):6.5
    if(s.era===2){
      const mat=partyWall(s,i),far=x+side*depth
      b.quad([x,h+.02,z],[far,h+.02,z],[far,h+.02,z+6.6],[x,h+.02,z+6.6],'#ffffff',2,roof(s,i))
      for(const u of [x,far]){
        b.box(u,h+.077,z+3.3,.13,.16,6.6,iron,1)
        b.box(u,h+.17,z+3.3,.14,.025,6.6,metal,1)
      }
      for(const d of [-.012,6.612])b.sign(mat,x+side*.5*depth,0,z+d,depth,h,2,side<0)
    }
    b.box(x+side*.5*depth,h/2,z+3.3,depth,h,6.6,i%2?'#535760':'#726562')
    b.side(s.store(i),x-side*.02,.15,z,6.59,3.77,i===2||i===4?-1.3:-1,side>0)
    const rise=h-3.92,floors=storiesFor(rise),rooms=upperWall(s,i,floors)
    if(rooms){
      b.side(rooms,x-side*.018,3.92,z,6.6,rise,-2-.1*floors,side>0)
      for(let f=0;f<floors;f++){
        const sill=3.92+(f+.21)*rise/floors
        b.box(x-side*.079,sill,z+3.3,.18,.079,5.46,iron)
        b.box(x-side*.155,sill+.038,z+3.3,.038,.022,5.52,metal,1)
      }
      b.box(x-side*.09,3.957,z+3.3,.204,.093,6.6,iron)
      b.box(x-side*.077,h-.037,z+3.3,.162,.087,6.6,iron,1)
    }else for(let y=4.37;y<h-1.65;y+=2.67){
      b.box(x-side*.065,y+1.77,z+3.3,.2,.145,6.6,iron)
      for(let t=.12;t<6.1;t+=1.62){
        const lit=n()>.57
        b.box(x-side*.092,y+.8,z+t+.7,.1,1.54,1.41,dark)
        b.box(x-side*.153,y+.81,z+t+.7,.05,1.37,1.28,lit&&s.on?(s.era===2&&i%3?'#59aecd':'#be8659'):'#273340',lit&&s.on?2:1)
        b.box(x-side*.18,y+.8,z+t+.71,.061,1.39,.052,iron)
        b.box(x-side*.18,y+1.21,z+t+.71,.061,.055,1.34,iron)
        if(lit)for(let k=0;k<5;k++)b.box(x-side*.195,y+1.06+.083*k,z+t+.71,.06,.038,1.35,iron)
      }
    }
    b.rod([x-side*.16,0,z+.13],[x-side*.16,h,z+.13],.097,metal)
    // Tied downspouts, elbow joints and a switch box cast thin shadows
    // against the near edge of each storefront.
    for(let sy=.32;sy<4;sy+=.92)b.box(x-side*.17,sy,z+.13,.28,.057,.252,iron,1)
    b.box(x-side*.171,1.34,z+.54,.239,.48,.455,'#666762',1)
    b.box(x-side*.299,1.39,z+.54,.018,.14,.176,'#20252e')
    b.box(x-side*.309,1.22,z+.54,.017,.032,.23,'#d49955',2)
    b.rod([x-side*.19,1.59,z+.55],[x-side*.19,2.87,z+.55],.031,iron)
    b.box(x-side*.63,2.821,z+3.3,1.31,.149,6.45,i%2?iron:'#834537')
    b.box(x-side*1.21,2.66,z+3.3,.11,.23,6.46,i%2?'#253849':'#753530')
    b.box(x-side*1.21,2.53,z+3.3,.057,.039,5.97,col,5)
    if(i%2===1){
      let px=side*3.69
      b.rod([px,0,z],[px,7.82,z],.112,'#81827e')
      for(let k=0;k<6;k++)b.box(px,7+k*.15,z,.34,.05,.21,iron)
      for(let i=0;i<4;i++)cable(b,px,z,13.2,7.07+i*.19,.77+i*.115)
    }
    if(i%3===0)for(let k=0;k<3;k++){
      let point=t=>[x-2*x*t,7.47-2.04*Math.sin(t*Math.PI)+.19*k,z+.7+t*(3+2*k)]
      for(let l=0;l<10;l++)b.rod(point(l*.1),point(l*.1+.1),.022,dark,6,4)
    }
    if(!rooms&&i%3===1){
      b.box(x-side*.32,4.52,z+1.11,.51,.79,1.22,metal)
      for(let k=0;k<8;k++)b.box(x-side*.59,4.25+k*.075,z+1.13,.055,.041,1.08,iron)
    }
    let X=x-side*1.34,Z=z+1.45,Y=3.2+(i%3)*.42
    for(let y of [Y+.3,Y+2.91])b.box(x-side*.74,y,Z,1.55,.087,.087,metal,1)
    b.box(X,Y+1.67,Z,1.05,3.43,.29,iron,1)
    for(let k of [-1,1])b.sign(s.sign(i),X,Y,Z+.151*k,1.032,3.35,7,k===1)
    if(s.on){
      s.fx.push([X,Y+1.63,Z,1.63,col,.32,1.89])
      s.fx.push([side*2.9,2.51,z+3.3,2.18,col,.17,.87])
    }
    b.box(side*3.98,.09,z+3.3,1.22,.17,6.6,'#60626b')
    if(i%2===0){
      for(let l=0;l<3;l++){
        b.box(side*3.73,.37+l*.41,z+3.1,.58,.4,.92,'#796049')
        b.box(side*3.73,.573+l*.41,z+3.1,.61,.031,.96,'#bd9767')
        b.box(side*3.421,.41+l*.41,z+3.16,.022,.14,.29,'#d0cab8')
      }
    }
  }
}
function park(s,b,z,j){
  for(let side of [-1,1]){
    let x=side*4.08
    b.rod([x,0,z],[x,4.21,z],.075,iron,1,8,.052)
    b.rod([x,.05,z],[x,.64,z],.157,dark)
    b.rod([x,3.29,z],[x*.86,3.29,z],.059,metal)
    b.rod([x*.86,2.81,z],[x*.86,3.26,z],.143,tube,5,10,.19)
    b.rod([x*.86,3.25,z],[x*.86,3.37,z],.26,iron,1,10,.07)
    for(let k=0;k<5;k++){
      b.rod([x*.86,2.85+.08*k,z],[x*.86,2.86+.08*k,z],.18,dark)
      let a=z+k*2.2
      b.box(x,.43,a,.124,.86,.13,'#826554')
      b.box(x,.74,a+1.1,.14,.113,2.23,'#a47051')
      b.rod([x,.35,a],[x,.35,a+2.2],.02,metal)
    }
    if(s.on)s.fx.push([x*.86,3,z,1.41,s.tint,.58,1.17])
    if(wrap(j,3)===(side===1?2:0))tree(b,side*(5.76+.67*Math.sin(j*19)),z+.7,5.9+1.09*Math.cos(j*5),rand(j+873))
    else for(let k=0;k<5;k++)b.sign(spray(k%3,'canopy',true),side*(6+k*2),.16,z+8+k,6+k,6.8+k,3)
    for(let k=0;k<3;k++)b.sign(spray(k%3,'canopy',true),side*(16+k*3),-.29,z+3*k,10,9.8,3)
    for(let k=0;k<10;k++)b.sign(spray(k%2,'grass'),side*(3.89+.17*Math.cos(j+k)),0,z+k,1.15,.41,3)
  }
  if(parkLamp(j)){
    let point=k=>[(k-10)*.41,3.81+.005*(k-10)**2,z]
    for(let k=0;k<20;k++){
      b.rod(point(k),point(k+1),.014,dark,0,4)
      let [x,y]=point(k),col=k%3?tube:'#ff663b'
      b.box(x,y-.085,z,.079,.131,.079,col,5)
      if(s.on)s.fx.push([x,y-.07,z,.37,col,.65,1.25])
    }
  }
  if(wrap(j,6)===1){
    const kind=stallType(j)
    if(kind===1||kind===4){
      for(const side of [-1,1]){
        for(let k=0;k<4;k++)b.box(side*(3.63-.114*k),.49,z,.107,.067,2.28,'#9c6d44')
        for(let k=0;k<3;k++)b.box(side*3.73,.63+k*.138,z,.091,.12,2.28,'#854934')
        for(const end of [-.81,.81])b.box(side*3.48,.24,z+end,.47,.48,.097,iron)
      }
      return
    }
    b.box(-5.94,1.44,z,3.6,2.86,3.23,'#973f3b')
    const shopfront=s.store(kind===0?2:kind===2?0:1)
    b.sign(shopfront,-5.94,.044,z-1.624,3.51,1.97,-1)
    b.side(shopfront,-4.126,.044,z-1.59,3.18,1.97,-1)
    for(const end of [-1.59,1.59])b.box(-4.1,1.4,z+end,.098,2.8,.096,'#533831',1)
    b.box(-4.02,.48,z,.32,.086,3.25,'#815137',1)
    b.box(-4.11,2.04,z,.23,.094,3.42,iron,1)
    b.sign(s.banner(stallNames[kind],'#783231','#ffe5b1',62),-5.94,2.06,z-1.629,3.61,.78,2)
    b.box(-5.94,2.89,z,3.93,.23,3.71,iron)
    if(s.era===0&&!kind)b.sign(s.banner('2000. 05. 05    어린이날','#802624','#ffeebe',44),-5.94,.16,z-1.66,2.98,.55,2)
  }
}
// Each ride has one shared coverage value for its frame, cabins, glazing
// and mirrored pass. Reuse the same textures and shader program.
function rideCoverage(stage,group){
  const coverage={value:1},variants=new Map()
  group.traverse(m=>{
    if(!m.isMesh)return
    const source=m.material
    if(!variants.has(source)){
      const mat=new T.ShaderMaterial({side:source.side,vertexShader:source.vertexShader,
        fragmentShader:source.fragmentShader,uniforms:{...source.uniforms,coverage}})
      variants.set(source,mat)
      stage.materials.set(mat,mat)
    }
    m.material=variants.get(source)
  })
  return coverage
}
function rides(stage,b,z,s){
  const x=-10.8,H=9.2,R=7.8
  for(let side of [-1,1])for(let depth of [-1.44,1.44]){
    b.rod([x+4.12*side,0,z+depth],[x,H,z+depth],.213,metal)
    b.rod([x+4.12*side,0,z+depth],[x,H,z+depth],.221,red,0,4)
  }
  const hub=new T.Group()
  hub.position.set(x,H,-z);b.parent.add(hub)
  const wheel=new Batch(stage,hub)
  let point=(n,r,d)=>[Math.cos(n*tau/96)*r,Math.sin(n*tau/96)*r,d]
  for(let i=0;i<96;i++){
    for(let D of [-.69,.69]){
      wheel.rod(point(i,R,D),point(i+1,R,D),.083,'#f2724c',2,4)
      wheel.rod(point(i,R-.52,D),point(i+1,R-.52,D),.046,metal,1,4)
      wheel.rod(point(i,R,D),point(i+1,R-.52,D),.033,metal,1,3)
      if(i%3===0)wheel.rod([0,0,D],point(i,R,D),.041,i%2?cream:red,1,4)
      let [px,py]=point(i,R,D)
      wheel.box(px,py,D,.112,.112,.18,tube,5)
    }
    if(i%6===0){
      let [px,py]=point(i,R,0)
      const gondola=new T.Group()
      gondola.position.set(px,py,0);hub.add(gondola)
      let box=new Batch(stage,gondola),c=[red,'#31628c','#388276',gold][i/6%4]
      box.box(0,-.94,0,1.06,.52,1.15,c,2)
      box.box(0,-.484,0,.95,.48,1.04,'#ffa746',5)
      box.box(0,-.23,0,1.16,.14,1.21,c,2)
      for(let j of [-1,0,1])box.box(j*.46,-.49,0,.053,.52,1.09,iron)
      box.rod([0,0,-.76],[0,0,.76],.072,metal)
      box.box(0,-.137,0,.1,.27,.15,dark)
      const cabin=detail(s,'cabin')
      if(cabin)for(let k of [-1,1])box.sign(cabin,0,-1.46,k*.611,1.31,1.58,2,k===1)
      box.finish()
    }
  }
  wheel.rod([0,0,-1.75],[0,0,1.75],.67,red,2,16)
  for(let i of [-1,1])wheel.box(0,0,i*1.78,.77,.77,.12,gold,5)
  wheel.finish()
  const tent=new T.Group(),site=tentSite(Math.round((z-34)/65),true)
  tent.position.set(site.x,0,-site.z)
  tent.scale.setScalar(site.scale)
  b.finish()
  const rim=rideCoverage(stage,b.parent)
  b.parent.add(tent)
  const spin=new Batch(stage,tent)
  const polar=(i,r,y)=>[Math.cos(i*tau/28)*r,y,Math.sin(i*tau/28)*r]
  spin.rod([0,0,0],[0,5.71,0],.77,red,1,14)
  for(let i=0;i<28;i++){
    const a=polar(i,4.39,3.74),d=polar(i+1,4.39,3.74)
    spin.quad(a,d,polar(i+1,.29,5.81),polar(i,.29,5.81),i%2?'#df5a39':'#ffdfae',2)
    spin.quad(a,d,polar(i+1,4.39,3.17),polar(i,4.39,3.17),red,2)
    spin.quad(polar(i,4.24,.4),polar(i+1,4.24,.4),polar(i+1,4.24,0),polar(i,4.24,0),i%2?cream:red,2)
    for(let h of [.38,3.21,3.68])spin.rod(polar(i,4.42,h),polar(i+1,4.42,h),.038,gold,5,4)
    spin.rod(polar(i,4.42,3.45),polar(i,4.52,3.45),.108,gold,1,10,.085)
    spin.rod(polar(i,4.52,3.45),polar(i,4.56,3.45),.073,tube,5,9,.041)
    for(let k=1;k<5;k++){
      spin.rod(polar(i+k/5,4.411,3.31),polar(i+k/5,4.46,3.31),.028,gold,5,5)
    }
    const crest=detail(s,'crown')
    if(crest)spin.quad(polar(i,4.54,3.98),polar(i+1,4.54,3.98),polar(i+1,4.54,3.17),polar(i,4.54,3.17),'#fff5e9',2,crest)
    if(i%2)continue
    const horse=(n,y,offset=0)=>polar(i+n,3.61+offset,y)
    spin.rod(horse(0,.4),horse(0,3.66),.037,gold,2)
    const h=1.41+.13*Math.cos(i),body=i%3?cream:'#c4855d'
    const stallion=detail(s,'horse')
    if(stallion){
      // Texture each side of the carved body while keeping the sculpted pole, legs and saddle.
      for(const k of [-1,1]){
        const pt=(a,y)=>horse(a,y,k*.218+.099)
        spin.quad(pt(-1.04,h+.729),pt(.93,h+.729),pt(.93,h-.57),pt(-1.04,h-.57),'#fff5e5',2,stallion)
      }
      spin.rod(horse(-.59,h),horse(.32,h),.162,body,1,10)
      spin.rod(horse(.26,h),horse(.47,h+.454),.15,body,1,9,.089)
      continue
    }
    const mane=i%3?'#805139':'#ebc898'
    const saddle=i%4?'#942d23':'#19506a'
    spin.rod(horse(-.56,h),horse(.29,h),.204,body,1,9,.19)
    spin.rod(horse(-.68,h-.04),horse(-.48,h),.127,body,1,8,.211)
    spin.rod(horse(.16,h),horse(.44,h+.465),.192,body,1,8,.11)
    spin.rod(horse(.04,h+.15),horse(.395,h+.536),.08,mane,1,7,.054)
    spin.rod(horse(.38,h+.485),horse(.758,h+.315),.126,body,1,8,.08)
    spin.rod(horse(.59,h+.39),horse(.63,h+.373),.114,red,2,8,.111)
    spin.rod(horse(-.63,h+.035),horse(-.86,h-.38),.078,mane,1,6,.051)
    spin.rod(horse(-.86,h-.38),horse(-.97,h-.49),.053,mane,1,6,.013)
    for(let k of [-1,1]){
      const side=k*.105
      spin.rod(horse(.41,h+.52,side*.58),horse(.392,h+.704,side*.89),.044,body,1,6,.008)
      spin.box(...horse(.526,h+.503,side),.045,.045,.045,dark)
      // Offset the knee and hoof positions on each side of a carved horse.
      for(let leg of [-1,1]){
        const hip=horse(leg>0?.24:-.46,h-.035,side)
        const knee=horse(leg>0?.5+.09*k:-.53-.13*k,h-.31+leg*k*.09,side)
        const hoof=horse(leg>0?.47+.22*k:-.62-.24*k,h-.58+leg*k*.105,side)
        spin.rod(hip,knee,.096,body,1,6,.055)
        spin.rod(knee,hoof,.054,body,1,6,.034)
        spin.rod(hoof,[hoof[0],hoof[1]-.084,hoof[2]],.046,mane,1,6,.068)
      }
      spin.rod(horse(-.22,h+.09,k*.198),horse(.055,h+.09,k*.198),.086,saddle,2,6)
    }
    spin.rod(horse(-.24,h+.17),horse(.064,h+.17),.116,saddle,1,8)
    spin.rod(horse(0,h+.21),horse(0,h+.34),.059,gold,1,7,.027)
  }
  spin.finish()
  return {hub,tent,z,rim,canopy:rideCoverage(stage,tent)}
}
const cream='#efd8b8'

function ground(s){
  const pic=canvas(768,1024),c=pic.getContext('2d')
  c.drawImage(s.assets.road,0,0,768,1024)
  if(s.id!==3){
    let r=rand(68),m=s.id===1?64:32
    for(let j=0;j<1024;j+=m)for(let i=-m;i<768;i+=2*m){
      let x=i+(j%(m*2)?m:0)
      c.fillStyle=s.id===1?'rgba(185,182,167,'+(.36+r()*.18)+')':'rgba(161,107,85,'+(.26+r()*.22)+')'
      c.fillRect(x,j,2*m-1,m-1)
      c.strokeStyle='#242b345e';c.strokeRect(x,j,2*m-1,m-1)
    }
  }
  if(s.id===1){
    c.fillStyle='#c58e39';c.fillRect(530,0,29,1024)
    for(let x=532;x<557;x+=6){
      c.fillStyle='#fed886';c.fillRect(x,0,3,1024)
      c.fillStyle='#826339';c.fillRect(x+3,0,1,1024)
    }
    c.fillStyle='#fff2d0';c.fillRect(584,0,4,1024)
  }
  for(let y of [104,616])for(let x of [92,640]){
    c.fillStyle='#212832';c.fillRect(x,y,37,69)
    for(let j=0;j<10;j++){c.fillStyle='#82817d';c.fillRect(x+2,y+3+j*6,33,2)}
  }
  weather(c,768,1024,s.id)
  return pic
}

export class AfterDark extends Stage{
  constructor(s){
    super(s.base.sky.gl,s.assets,s.era,s.id)
    this.deck=new T.Group();this.scene.add(this.deck)
    const floor=new Batch(this,this.deck),pic=ground(s)
    if(s.id===3){
      // Subdivide the road so it follows the same arc as the buildings.
      for(let z=-108;z<180;z+=3){
        floor.quad([-5,0,z+3],[5,0,z+3],[5,0,z],[-5,0,z],'#ffffff',4,pic,1,.25)
        const uv=floor.trays.get(pic).uv
        for(let k=uv.length-7;k<uv.length;k+=2)uv[k]+=z/12
        if(s.era===2)for(let x of [-2.62,2.62])floor.box(x,.025,z+1.5,.042,.02,2.98,'#7affff',5)
      }
    }else floor.quad([-5,0,348],[5,0,348],[5,0,-156],[-5,0,-156],'#ffffff',4,pic,1,38)
    for(let side of [-1,1])floor.box(side*24,-.074,95,38,.09,500,'#253135')
    floor.finish()
    this.fx=s.fx=[];this.rides=[];this.blocks=[];this.coaches=[]
    let l=[0,7,11,6.6][s.id],offset=[0,2,6,2.85][s.id]
    // Keep one bounded pool per type, including the light sprites attached
    // to each building. Never clone or allocate geometry during a walk.
    const sections=[0,56,30,48][s.id]
    this.streetPeriod=sections*l
    const build=(z,fn,period=this.streetPeriod)=>{
      const group=new T.Group(),b=new Batch(this,group)
      this.scene.add(group);this.blocks.push({z,group,period,moving:period===0})
      fn(b);b.finish()
    }
    for(let i=-11;i<sections-11;i++){
      const z=l*i+offset
      build(z+l*.5,b=>{
        if(s.id===1)terminal(s,b,z,i)
        else if(s.id===2)park(s,b,z,i)
        else alley(s,b,z,i)
      })
    }
    if(s.id===1){
      for(let i=-6;i<=20;i++){
        const z=9+i*13
        build(z+5,b=>{
          if(s.era===3){
            // Local pivot at axle height, so rotation does not depend on the bay number.
            const coach=new T.Group(),body=new Batch(this,coach)
            b.parent.add(coach)
            bus(s,body,0,-5.4,wrap(i,5));body.finish()
            this.coaches.push({coach,i,z})
          }else{
            if(i===0)this.bus=b.parent
            bus(s,b,i===-1?9.2:4.95,z,wrap(i,5))
          }
        },i===0?0:27*13)
      }
    }
    if(s.id===2)for(let i=-1;i<4;i++)build(34+65*i,b=>{
      b.parent.userData.range=108
      this.rides.push(rides(this,b,34+i*65,s))
    },5*65)
    if(this.wild)for(let i=-4;i<15;i++){
      let z=i*18,r=rand(842+i*67)
      build(z+9,b=>{
        grow(b,z,r)
        for(let k of [-1,1]){
          let h=s.id===1?3.65:5+r()*2.7
          if(s.id!==1||k<0)tree(b,k*3.53,z+9+k*4+r()*2,h,r)
          if(s.id!==1)b.side(spray(0,'vine'),k*3.77,1.56,z+5,3.58,2.65,3)
          else if(k<0)b.side(spray(0,'vine'),-4.82,2.47,z+4.5,4.1,2.83,3)
        }
      },19*18)
    }
    // Frustum tests in the straight street would discard the overhead blocks
    // before the vertex shader can curl them back into view.
    if(s.id===3)this.scene.traverse(o=>{if(o.isMesh)o.frustumCulled=false})
    this.motes=Array.from({length:146},(_,j)=>[3.68*Math.sin(21.62*j),.34+2.71*Math.abs(Math.sin(j*19)),j*1.42])
  }
  render(s,v,t,elapsed,p){
    const f=p.fold??1
    this.uniforms.fold.value=f
    this.uniforms.sway.value=p.gentle?0:1
    this.uniforms.omen.value=p.omen||0
    const dark=s.id===2?p.discovery?.level||0:0
    this.uniforms.blackout.value=dark
    if(dark){
      const [x,y,z]=cabinPosition(p.discovery,p.rideTime)
      this.uniforms.carLight.value.set(x,y,-z)
      this.uniforms.candle.value=Math.min(1,Math.max(0,(p.discovery.age-1.06)/1.07))
    }else this.uniforms.candle.value=0
    this.uniforms.fire.value=s.id===2&&this.era===0?firelight(p.since??0)*(1-dark):0
    const edge=v.z+10+(1-f*f*(3-2*f))*62
    for(const {coach,i,z} of this.coaches){
      if(i===0&&s.hero){
        const {x,z,lift}=s.hero
        coach.visible=Math.abs(v.z-z)<96
        coach.position.set(x,lift,-z-5.4)
        const clock=p.gentle?0:t
        coach.rotation.set(.009*Math.sin(clock),.012*Math.cos(clock*.36),-.04*Math.sin(.51*clock))
        continue
      }
      const absolute=z+offsetNear(z+5,v.z,27*13)
      const rise=ascent(p.discovery,absolute)
      coach.visible=rise>0||Math.abs((s.immersionZ??v.z)-absolute)>22
      const q=t*.52+i*3.89,progress=Math.min(1,(p.since??5)/5)
      const lift=progress*progress*(3-2*progress)
      coach.position.set(11.25+1.19*Math.sin(q*.51)-rise*5.42,.51+1.06*lift+rise*6.6+.42*Math.sin(q)+Math.abs(i%4)*.83,-z-5.4)
      coach.rotation.set(.15+.12*Math.sin(q)+.17*rise,-.13+.16*Math.cos(q),-.09+.12*Math.cos(q)+.24*rise)
    }
    if(this.bus){
      let u=this.era===1?Math.min(9,Math.max(0,elapsed-.52)*1.78):0
      this.bus.position.set(Math.min(4,u*u*.215),0,.87*u*u)
      this.bus.visible=u<8.9&&v.z<78
    }
    for(const {hub,tent,z,rim,canopy} of this.rides){
      const shift=offsetNear(z,v.z,5*65)
      rim.value=rideVisibility(z+shift,v.z,p.discovery)
      canopy.value=rideVisibility(-tent.position.z+shift,v.z,null,true)
      hub.visible=rim.value>0
      tent.visible=canopy.value>0
      const clock=p.rideTime??t
      hub.rotation.z=this.wild?0:clock*.058
      tent.rotation.y=this.wild?0:clock*.16
      for(const child of hub.children)if(child.isGroup)child.rotation.z=-hub.rotation.z
    }
    this.draw(s.base.sky,v,t,0,p.economy)
    v.c.save()
    v.c.globalAlpha*=1-dark
    for(const light of this.fx){
      const z=light[2]+offsetNear(light[2],v.z,this.streetPeriod)
      if(Math.abs(v.z-z)>=(s.id===3&&s.era===2?72:39))continue
      const f=z===light[2]?light:[light[0],light[1],z,...light.slice(3)]
      if(s.id===1&&p.omen>(.11+(6+Math.floor(v.z/7)-(z-4.9)/7)*.09))continue
      if(s.id===3&&(s.era===2||p.fold<1)&&f[2]>edge){
        const a=Math.min(Math.PI,(f[2]-edge)/15)
        v.glow(f[0],15-(15-f[1])*Math.cos(a),edge+(15-f[1])*Math.sin(a)-Math.max(0,f[2]-edge-Math.PI*15),...f.slice(3))
      }else v.glow(...f)
    }
    if(this.bus&&s.on&&v.z<9-this.bus.position.z){
      const lamps=s.assets.cabins
      for(let k of [-1,1])headlight(v,4.95+this.bus.position.x+k*(lamps?1.21:.9),lamps?.84:.72,9-this.bus.position.z,.88,false)
    }
    if(s.id===2&&this.era===0){
      for(const {hub,rim} of this.rides){
        if(!rim.value)continue
        const z=-hub.position.z-hub.parent.position.z-.69
        for(let i=0;i<96;i++){
          let a=i*tau/96+(p.rideTime??t)*.058
          v.glow(-10.8+7.8*Math.cos(a),9.2+7.8*Math.sin(a),z,.83,i%4?'#ffca6b':'#ff6659',.57*rim.value)
        }
      }
    }
    if(s.id===2||this.wild)for(let [x,y,z] of this.motes){
      z+=offsetNear(z,v.z,this.motes.length*1.42)
      if(Math.abs(z-v.z)>=22)continue
      v.glow(x+.29*Math.cos(t+z),y+.21*Math.sin(t+z),z,.097,'#ffeb98',.52+.33*Math.sin(t*.83+z))
    }
    v.c.restore()
  }
}
