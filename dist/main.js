import {Bridge} from './bridge.js'
import {years,clamp,tau} from './horizon.js'
import {Soundscape} from './sound.js'
import {Night} from './night.js'
import {places} from './stories.js'
if(location.hostname.endsWith('.chatgpt.site'))document.body.classList.add('editor-preview')
const fromHash=()=>Math.max(0,places.findIndex(item=>item.slug===location.hash.slice(1)))
let chapter=fromHash(),night,cued=false
const info=()=>places[chapter]
const $=id=>document.getElementById(id)
const world=$('world'),c=world.getContext('2d',{alpha:false})
const load=async file=>{const img=new Image();img.src='assets/'+file+'.webp';await img.decode();return img}
const uiYears=[...document.querySelectorAll('[data-era]')]
const p={x:0,y:1.62,z:0,w:innerWidth,h:innerHeight,yaw:-.27,tilt:.005}
const sound=new Soundscape(),keys=new Set()
let active=false,auto=false,run=false,first=true,year=1,bridge,time=0,train=20,step=0,count=0
let travel=null,prev=0,drag=null,pad=null,jx=0,jy=0,direction=1,nextNote=null,elapsed=0
let limit=1.38,oldMetres=-1,ended=false,looked=false
const motion=matchMedia('(prefers-reduced-motion: reduce)').matches
$('bob').checked=!motion
const coarse=matchMedia('(pointer:coarse),(max-width:760px)').matches
const notices=new Map()
function notify(text,ms=3300,id='notice'){
  const el=$(id)
  el.textContent=text;el.classList.add('show')
  clearTimeout(notices.get(id));notices.set(id,setTimeout(()=>{el.classList.remove('show');el.textContent=''},ms))
}
function render(markers){
  if(chapter)night.render(p,time,markers,active?elapsed:0)
  else bridge.render(p,time,train,markers)
}
function setupPlace(){
  chapter=fromHash()
  const place=info()
  document.title='SEOUL, BETWEEN · '+place.title
  world.setAttribute('aria-label',place.place+'의 산책로')
  document.querySelector('h1').textContent=place.title
  $('choose').querySelector('span').textContent='CHAPTER 0'+(chapter+1)
  $('choose').querySelector('b').textContent=place.place
  $('area').textContent='서울, '+place.area
  $('clock').textContent=place.clock
  $('guide').textContent=place.guide+' 아래 연도를 눌러 언제든 시간을 바꿀 수 있어요.'
  $('nextPlace').textContent='다음 장소 · '+places[(chapter+1)%places.length].place
  for(let [i,button] of [...$('choices').children].entries()){
    if(chapter===i)button.setAttribute('aria-current','location')
    else button.removeAttribute('aria-current')
  }
  if(!chapter)night.release()
  home()
}
function layout(){
  p.w=innerWidth;p.h=innerHeight
  let q=$('quality').value
  let d=q==='low'?.73:Math.min(devicePixelRatio,q==='auto'?limit:2,Math.sqrt(3900000/(p.w*p.h)))
  p.economy=d<.85
  document.body.classList.toggle('economy',p.economy)
  world.width=Math.round(p.w*d);world.height=Math.round(p.h*d)
  c.setTransform(world.width/p.w,0,0,world.height/p.h,0,0)
  if(!active)frameCover()
  frames=0
}
function frameCover(){
  let a=p.w/p.h
  p.yaw=-clamp(a*.186,.168,.345);p.tilt=a<.9?-.043:.003
  if(chapter){
    p.yaw=chapter===1?(a<.9?.235:.027):chapter===2?(a<.9?-.188:-.061):-.038
    p.tilt=chapter===1?.062:chapter===2?.084:.077
  }
  train=Math.max(16,Math.min(37,30/a))
}
function yearNow(i){
  if(chapter&&bridge.structure){bridge.structure.dispose();bridge.structure=null}
  if(bridge.era!==i)bridge.setYear(i)
  if(chapter&&(night.id!==chapter||night.era!==i))night.set(chapter,i)
  year=i
  uiYears.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===i)))
}
function jump(i,manual=true){
  if(manual&&(active||i!==1))first=false
  if(!active&&i===1)first=true
  if(travel) {travel=null;$('veil').style.opacity='0'}
  if(year===i)return
  travel={to:i,age:0,changed:false,manual}
  sound.shift()
}
function shifting(dt){
  if(!travel)return
  travel.age+=dt/(motion?.22:1.32)
  const v=travel.age
  $('veil').style.opacity=String(Math.sin(Math.PI*Math.min(v,1))**2*(motion?.22:.88))
  if(v>=.5&&!travel.changed){
    travel.changed=true
    yearNow(travel.to)
    if(!active)frameCover()
    else if(year===3)train=p.z+19
    else if(travel.manual)train=p.z+52
    if(active)notify(years[year],2150,'eraCue')
  }
  if(v>=1){travel=null;$('veil').style.opacity=0}
}
function walk(on){
  auto=on
  if(on){
    direction=p.z>=179.9?-1:p.z<=.1?1:Math.cos(p.yaw)>=0?1:-1
    if(direction===-1&&p.z>179){p.yaw=-Math.PI+.22;p.tilt=0;looked=false}
    else if(direction===1&&p.z<.1&&Math.cos(p.yaw)<0){p.yaw=-.22;p.tilt=0;looked=false}
  }
  $('walk').classList.toggle('active',on)
  $('walk').querySelector('span').textContent=on?'걷기 멈춤':'자동 산책'
}
function resetPad(){
  pad=null;jx=jy=0;$('touchpad').firstElementChild.style.transform=''
}
function release(){keys.clear();resetPad();drag=null}
function reset(){
  frames=0;first=true;travel=null;cued=false;nextNote=null;$('nextPlace').hidden=true;
  oldMetres=0;$('distance').textContent='0 / 180 m';time=elapsed=count=step=0;ended=looked=false;run=false
  p.x=p.z=0;p.y=1.62;frameCover()
  $('veil').style.opacity=0;$('rush').classList.remove('active');$('read').hidden=true
  $('notice').classList.remove('show');$('eraCue').classList.remove('show')
  yearNow(1);walk(false);release()
}
function home(){
  active=false;frames=0;document.body.classList.remove('playing');reset()
}
function start(guided){
  if(!active){
    active=true
    document.body.classList.add('playing')
    if(!sound.muted)sound.start().then(icon)
    if(year!==1)first=false
    elapsed=0
    notify(guided?'자동으로 걸어갑니다. 화면을 드래그해 주변을 둘러보세요.':coarse?'왼쪽 원으로 이동하고 화면을 끌어 둘러보세요.':'W A S D 로 이동하고 화면을 드래그해 둘러보세요.',4400)
  }
  walk(guided)
}
function icon(){
  $('sound').querySelector('use').setAttribute('href',sound.muted?'#off':'#audio')
  $('sound').title=sound.muted?'소리 켜기 (M)':'소리 끄기 (M)'
  $('sound').setAttribute('aria-label',sound.muted?'소리 켜기':'소리 끄기')
}
async function audio(){
  sound.muted=!sound.muted
  if(!sound.muted)await sound.start()
  sound.volume();icon()
  notify(sound.muted?'소리를 껐습니다.':'소리를 켰습니다.',1600)
}
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
    else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen()
    else notify('이 브라우저는 전체 화면을 지원하지 않습니다.')
  }catch{notify('이 창에서는 전체 화면으로 전환할 수 없습니다.')}
}
function show(id){release();$(id).showModal()}
function read(){
  const n=nextNote
  if(!n){notify('산책로 왼쪽의 금빛 표식에 다가가 보세요.');return}
  const d=$('memory')
  d.querySelector('small').textContent=years[year]+' · '+info().place+' '+n.at+' m'
  d.querySelector('h2').textContent=n.name
  d.querySelector('p').textContent=n.text[year];show('memory')
}
function photograph(){
  if(!active||document.querySelector('dialog[open]'))return
  const d=$('photo'),save=d.querySelector('a'),now=years[year]
  // Only capture the scenery. Dialog dismissal and export have independent lifetimes.
  render(false)
  try{
    const photo=world.toDataURL('image/jpeg',.95)
    if(photo.length<30)throw new Error('empty photo')
    d.querySelector('img').src=save.href=photo;save.download='Seoul-Between-'+info().slug+'-'+now+'-'+Math.round(p.z)+'m.jpg'
    show('photo')
  }catch{notify('사진을 만들 수 없습니다. 그래픽 품질을 낮춰 보세요.')}
}
function action(id,fn){$(id).addEventListener('click',e=>{e.currentTarget.blur();fn()})}
action('choose',()=>show('placesBox'))
action('nextPlace',()=>{location.hash=places[(chapter+1)%places.length].slug})
places.forEach((item,i)=>{
  const button=document.createElement('button')
  button.innerHTML='<small>0'+(i+1)+'</small><span>'+item.place+'<em>'+item.title+'</em></span><time>'+item.clock+'</time>'
  button.onclick=()=>{
    $('placesBox').close()
    if(i!==chapter)location.hash=item.slug
  }
  $('choices').append(button)
})
action('begin',()=>start(false));action('tour',()=>start(true))
action('walk',()=>walk(!auto));action('homeBtn',home)
action('rush',()=>{$('rush').classList.toggle('active',run=!run)})
action('how',()=>show('helpBox'));action('expand',fullscreen);action('sound',audio)
action('read',read);action('snap',photograph)
$('quality').onchange=layout
for(let d of document.querySelectorAll('dialog')){
  d.onclick=e=>{if(e.target.closest('.done,.close'))d.close()}
  d.onclose=()=>{release();prev=performance.now();document.activeElement?.blur()}
}
uiYears.forEach((btn,i)=>btn.onclick=()=>{btn.blur();jump(i)})
addEventListener('keydown',e=>{
  if(e.target.closest('input,textarea,[contenteditable=true]'))return
  if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||!bridge)return
  if((e.code==='Enter'||e.code==='Space')&&e.target.closest('button,a,select,input'))return
  const code=e.code
  if(code==='Space'||code.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  if(code==='KeyH'||code==='Escape'&&active){show('helpBox');return}
  if(code==='KeyF'){fullscreen();return}
  if(code==='KeyM'){audio();return}
  if(code==='KeyT'){jump(((travel?.to??year)+1)%4);return}
  if(code==='KeyR'){reset();return}
  if(code==='Space'){if(active)walk(!auto);else start(true);return}
  if(!active&&(code==='Enter'||code==='KeyW'||code==='ArrowUp'))start(false)
  if(!active)return
  if(code==='KeyC'){p.yaw=0;p.tilt=0;looked=true}
  if(code==='KeyE'){read();return}
  if(code==='KeyP'){photograph();return}
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))walk(false)
  keys.add(code)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',release)
document.addEventListener('visibilitychange',()=>{release();sound.volume();prev=performance.now()})
world.onpointerdown=e=>{
  if(!active||drag)return
  world.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
world.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  let s=1.28/Math.min(p.w,p.h)
  p.yaw-=(e.clientX-drag.x)*s;p.tilt=clamp(p.tilt+(e.clientY-drag.y)*s*.72,-.42,.42)
  drag.x=e.clientX;drag.y=e.clientY;looked=true
}
world.onlostpointercapture=()=>drag=null
$('touchpad').onpointerdown=e=>{
  const el=$('touchpad');pad=e.pointerId;el.setPointerCapture(pad);walk(false);el.onpointermove(e)
}
$('touchpad').onpointermove=e=>{
  if(e.pointerId!==pad)return
  let b=$('touchpad').getBoundingClientRect()
  const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
  let l=Math.max(b.width*.31,Math.hypot(x,y))
  jx=x/l;jy=-y/l
  $('touchpad').firstElementChild.style.transform='translate('+jx*b.width*.31+'px,'+(-jy*b.height*.31)+'px)'
}
$('touchpad').onlostpointercapture=resetPad
function animate(dt){
  const down=(a,b)=>+(keys.has(a)||keys.has(b))
  const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+jy
  const s=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+jx
  const speed=run||down('ShiftLeft','ShiftRight')?4.75:1.82
  const oldX=p.x,oldZ=p.z
  if(!looked&&elapsed<3.9){
    const aim=chapter===1?.22:chapter===2?-.125:chapter===3?0:elapsed<1.4?-.012:-.082
    p.yaw+=(aim-p.yaw)*(1-Math.exp(-dt*1.55))
  }
  if(auto){
    p.z+=dt*direction*speed
    p.x+=(-1.02-p.x)*(1-Math.exp(-dt*.63))
    if(!looked&&elapsed>=3.9){
      let a=direction<0?-Math.PI+.23:chapter?.063-.14*Math.sin(elapsed*.31):-.24-.19*Math.sin(elapsed*.184)
      p.yaw+=(a-p.yaw)*(1-Math.exp(-dt*.47))
    }
  }else{
    const d=dt*speed/Math.max(1,Math.hypot(f,s))
    p.x+=d*(f*Math.sin(p.yaw)+s*Math.cos(p.yaw))
    p.z+=d*(f*Math.cos(p.yaw)-s*Math.sin(p.yaw))
  }
  p.x=clamp(p.x,-3.04,1.97)
  if(p.z>=180&&!ended){
    p.z=180;walk(false);ended=true
    notify('180 m 산책을 마쳤습니다. 자동 산책을 누르면 돌아갑니다.',4900)
  }else if(p.z<179)ended=false
  if(p.z<=0&&auto&&direction===-1){walk(false);notify('출발점에 도착했습니다. R 키로 다시 시작할 수 있어요.')}
  if(p.z<0&&oldZ===0&&f<0&&!keys.has('atStart')){notify('산책로의 시작점입니다. 앞쪽으로 걸어 보세요.');keys.add('atStart')}
  if(p.z>.15)keys.delete('atStart')
  p.z=clamp(p.z,0,180)
  let distance=Math.hypot(p.x-oldX,p.z-oldZ)
  step+=distance/(speed>3?1.46:.88)
  if(step>=1){step%=1;sound.step(speed>3,count++,year===3)}
  let y=1.62+($('bob').checked&&distance>.0001?.022*Math.sin(step*tau):0)
  p.y+=(y-p.y)*Math.min(1,dt*26)
  if(Math.round(p.z)!==oldMetres){
    oldMetres=Math.round(p.z);$('distance').textContent=oldMetres+' / 180 m'
  }
  $('nextPlace').hidden=!ended
  nextNote=info().notes.find(n=>Math.abs(n.at-p.z)<5.4)
  $('read').hidden=!nextNote
  elapsed+=dt
  if(chapter){
    if(first&&!cued&&elapsed>1.32){
      cued=true
      sound.cue(chapter)
      notify(info().event,3100)
    }
    if(first&&elapsed>7.2){first=false;jump(chapter===3?2:0,false)}
  }else if(year!==3){
    train-=dt*(7.7+Math.min(1,elapsed/2)*8.1)
    if(first&&train-p.z<-189){first=false;jump(3,false)}
    if(train<p.z-343)train=p.z+204
  }
}
let frames=0,slow=0
function tick(now){
  requestAnimationFrame(tick)
  if(document.hidden)return
  let modal=!!document.querySelector('dialog[open]')
  if(now-prev<(!active&&!travel?60:($('quality').value==='low'?32:14)))return
  const gap=(now-prev)/1000
  const dt=clamp(gap,.001,auto?.4:.16);prev=now
  if(modal){sound.tick(0,year,p.yaw,false);return}
  if(!active&&motion&&!travel&&frames>0)return
  time+=dt
  if(active)animate(dt)
  shifting(Math.min(gap,.38))
  sound.tick(chapter?500:train-p.z,year,p.yaw,active,chapter)
  render(active)
  frames++
  if(active&&$('quality').value==='auto'&&frames>2&&limit>.78){
    slow=gap>.052?slow+(gap>.12?3:1):Math.max(0,slow-1)
    if(slow>=9){
      slow=0;limit=gap>.12?.78:Math.max(.78,Math.min(limit,devicePixelRatio)-.22);layout()
    }
  }
}
async function init(){
  const [sky,road,concrete]=await Promise.all(['sky','asphalt','concrete'].map(load))
  bridge=new Bridge(c,{sky,road,concrete})
  night=new Night(bridge)
  setupPlace();layout()
  addEventListener('hashchange',()=>{
    document.querySelector('dialog[open]')?.close()
    setupPlace();render(false)
  })
  addEventListener('resize',layout)
  render(false)
  $('loading').remove();prev=performance.now();requestAnimationFrame(tick)
}
init().catch(error=>{
  console.error(error)
  $('loading').textContent='풍경을 불러오지 못했습니다. 여기를 눌러 다시 시도하세요.'
  $('loading').onclick=()=>location.reload()
})
