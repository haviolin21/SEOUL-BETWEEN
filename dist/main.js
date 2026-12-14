import {approach,brake,bridgeEye,bridgeAim,returnToPath,bridgeShot,tidePace,retime,tideState,fall,seconds as tideSeconds} from './tide.js'
import {crossings,backdrops,nightAim} from './nightsight.js'
import {Discovery} from './discovery.js'
import {cueProgress,rideRate} from './precursors.js'
import {distanceLabel,guidedSpeed,stepAlong,walkingView,wheelAhead} from './route.js'
import {Journal,initImmersion} from './walk.js'
import {flood,carnival,press} from './reveals.js'
import {WalkTimer,advance,remap,preferences,tours} from './tempo.js'
import {OPENING,FOLLOWING,ROUTE,ease,cover,trainOrigin,orderFrom,destinations,firstTrain,busClock,shot,revealAge} from './sequence.js'
import {Passage} from './singularity.js'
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
let film=null,lens,origin=20,arrival=0
let pace=OPENING,railSpeed=0,course=null,following=false
const discovery=new Discovery()
let idle=0
function newWalk(){
  discovery.reset(p.z);idle=0
  p.discovery=null;p.velocity=0
  $('finish').hidden=$('read').hidden=true
}
const timer=new WalkTimer(),journal=new Journal(),immersion=initImmersion()
const preferenceKey='seoul-between.tempo.v1'
let settings=preferences()
try{settings=preferences(JSON.parse(localStorage.getItem(preferenceKey)))}catch{}
function viewingPace(){
  const tour=tours[settings.tour]
  const slot=film.index===0?tour.opening:tour.following
  return !chapter&&!$('gentle').checked?tidePace(slot):slot
}
function refreshTempo(){
  const {walk,tour,next}=settings
  document.querySelector('input[name="walkDelay"][value="'+walk+'"]').checked=true
  document.querySelector('input[name="tourTime"][value="'+tour+'"]').checked=true
  $('autoNext').checked=next
  $('film').querySelector('small').textContent=next?tour+'초':'한 장면씩'
  $('walkHint').textContent=walk
    ?'2026년에서 산책을 시작하면 '+walk+'초 뒤에 시간 이동이 시작됩니다. 시간이 바뀌는 동안에도 계속 걸을 수 있어요.'
    :'산책 중에는 연도가 저절로 바뀌지 않습니다. 화면 하단에서 원하는 연도를 고르세요.'
  const {opening,following}=tours[tour]
  $('tourHint').textContent='첫 장소는 '+opening.length+'초, 이후는 각 '+following.length+'초입니다. '+
    (next?'첫 시간 이동은 '+opening.cut+'초 뒤에 시작됩니다.':'‘다음 장면’을 눌러야 장소가 바뀝니다.')
}
function scheduleWalk(delay){
  timer.reset(delay)
  $('stay').hidden=true
  $('upcoming').textContent='잠시 후 '+years[destinations[chapter]]+'년으로 이동'
}
function updateTempo(){
  const walk=Number(document.querySelector('input[name="walkDelay"]:checked').value)
  const tour=Number(document.querySelector('input[name="tourTime"]:checked').value)
  const next=$('autoNext').checked
  if(settings.walk!==walk&&active&&!film&&!travel&&year===1)scheduleWalk(walk)
  settings=preferences({walk,tour,next})
  if(film&&!chapter&&!$('gentle').checked){
    const updated=viewingPace()
    elapsed=retime(elapsed,pace,updated)
    pace=updated
    if(travel?.tide)travel.duration=pace.crossing
  }
  try{localStorage.setItem(preferenceKey,JSON.stringify(settings))}catch{}
  refreshTempo()
}
$('tempoBox').addEventListener('change',updateTempo)
refreshTempo()
let limit=1.38,oldMetres=-1,collected=false,looked=false,arrivalZ=0
const motion=matchMedia('(prefers-reduced-motion: reduce)').matches
$('bob').checked=!motion
$('gentle').checked=motion
const coarse=matchMedia('(pointer:coarse),(max-width:760px)').matches
const notices=new Map()
function notify(text,ms=3300,id='notice'){
  const el=$(id)
  el.textContent=text;el.classList.add('show')
  clearTimeout(notices.get(id));notices.set(id,setTimeout(()=>{el.classList.remove('show');el.textContent=''},ms))
}
function render(markers){
  p.since=time-arrival
  // Use the same animation keyframes at 52, 72 and 92 seconds. A faster
  // tour must still reach the underside of the bus and release the ticket.
  if(film&&(chapter===1||chapter===2)&&year===destinations[chapter]){
    const held=elapsed>=pace.length?Math.max(0,time-(film.holdAt??=time)):0
    p.since=revealAge(chapter,elapsed,pace,held)
  }
  p.gentle=$('gentle').checked
  p.story=!!film
  p.crossing=!!travel
  p.walking=active&&!film
  p.discovery=p.walking&&!p.gentle&&!travel&&year===destinations[chapter]?discovery:null
  if(chapter){
    p.fold=1
    if(chapter===3&&travel&&!travel.gentle){
      // The bend begins at the vanishing point and continues across the year change.
      if(travel.to===2)p.fold=clamp((travel.age-.09)/.91,0,1)
      else if(year===2)p.fold=1-clamp(travel.age*2,0,1)
    }
    night.render(p,time,markers,active?busClock(elapsed,pace):0)
  }
  else bridge.render(bridgeEye(p,p.tide,$('bob').checked),time,train,markers)
}
function setupPlace(index=fromHash()){
  chapter=index
  bridge.preload(chapter)
  const place=info()
  document.title='SEOUL, BETWEEN · '+place.title
  world.setAttribute('aria-label',place.place+'의 산책로')
  document.querySelector('h1').textContent=place.title
  $('choose').querySelector('span').textContent='CHAPTER 0'+(chapter+1)
  $('choose').querySelector('b').textContent=place.place
  $('area').textContent='서울, '+place.area
  $('clock').textContent=place.clock
  $('guide').textContent=chapter?place.guide+' ‘직접 걷기’를 누르고 '+years[destinations[chapter]]+'년을 선택하면 바로 볼 수 있어요.':
    '잠실철교에서 ‘직접 걷기’를 누른 뒤 2126년을 고르면 바로 시작합니다. 앞으로 걸으면 시선이 한강을 향했다가 산책로로 돌아옵니다. 화면을 끌면 직접 둘러볼 수 있어요.'
  $('nextPlace').textContent='다음 장소 · '+places[(chapter+1)%places.length].place
  for(let [i,button] of [...$('locations').children].entries()){
    if(chapter===i)button.setAttribute('aria-current','location')
    else button.removeAttribute('aria-current')
  }
  if(!chapter)night.release()
  reset()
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
  if(film?.paused){pose();drawScene()}
  frames=0
}
function frameCover(){
  let a=p.w/p.h
  Object.assign(p,cover(chapter,a))
  if(year===3&&!chapter){p.yaw=a<.9?-.94:-.75;p.tilt=.135}
  if(year===2&&chapter===3)p.tilt=a<.9?.76:.58
  if(year===3&&chapter===1){p.yaw=.64;p.tilt=.38;p.z=3.41;p.x=.51}
  if(year===0&&chapter===2)p.tilt=.17
  origin=train=trainOrigin(a)
}
function yearNow(i,carry=false){
  if(chapter&&bridge.structure){bridge.structure.dispose();bridge.structure=null}
  if(bridge.era!==i)bridge.setYear(i,carry?train:null)
  if(chapter&&(night.id!==chapter||night.era!==i))night.set(chapter,i)
  following=false
  if(!carry)course=null
  year=i;arrival=time;arrivalZ=p.z
  discovery.reset(p.z);idle=0
  uiYears.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===i)))
}
function updatePrelude(dt){
  let seconds=Infinity
  if(active&&year===1&&!$('gentle').checked&&(!travel||travel.wait>0)){
    if(travel)seconds=travel.wait
    else if(film){
      const view=viewingPace()
      seconds=view.cut-remap(elapsed,pace,view)
    }else seconds=timer.remaining
  }
  const progress=travel?(travel.wait>0?1-travel.wait/1.4:travel.omen):cueProgress(seconds)
  const target=p.tide?p.tide.still:year===1?progress:0
  p.omen=target>=p.omen||travel||!active?target:Math.max(target,p.omen-dt*2.9)
  p.rideTime+=dt*rideRate(p.omen)
  return seconds
}
function clearPassage(){
  if(travel?.tide){
    if(year!==3)course=null
    bridge.releasePast()
    p.tide=null;p.omen=0
    sound.channel()
  }
  travel=null
  document.body.classList.remove('crossing')
  $('veil').style.opacity='0'
}
function jump(i,manual=true){
  scheduleWalk(0)
  if(manual&&(!active||i!==year))first=!active&&i===1
  if(travel?.to===i)return
  if(travel)clearPassage()
  if(year===i){frames=0;return}
  const gentle=$('gentle').checked
  const featured=active&&year===1&&i===destinations[chapter]&&!gentle
  const tide=featured&&chapter===0
  const nightPass=featured&&!tide
  const duration=gentle?.82:tide?(film?pace.crossing:tideSeconds):nightPass&&!film?crossings[chapter]:manual?1.75:pace.crossing
  if(chapter){
    following=nightPass&&!film&&!looked
    if(following)course=0
    else course=null
  }
  const wait=featured&&manual&&!tide?1.4*(1-p.omen):0
  travel={to:i,nightPass,age:0,changed:false,manual,gentle,duration,wait,omen:featured?1:0}
  if(tide){
    first=false
    if(!film&&!auto&&!looked)course=0
    const speed=film?(origin+12)*2.58/pace.cut:Math.max(railSpeed,elapsed<1?4.6:0)
    Object.assign(travel,{tide:true,anchor:p.z,head:train,speed,lead:p.omen})
    p.tide=tideState(0,p.z)
    p.tide.still=p.omen
    $('read').hidden=$('finish').hidden=true
    document.body.classList.add('crossing')
    sound.channel(true)
    return
  }
  if(!wait)beginCrossing()
}
function beginCrossing(){
  const {duration,gentle}=travel
  p.omen=travel.omen
  if(!gentle){
    if(chapter===0){render(false);lens.capture(world)}
    document.body.classList.add('crossing')
  }
  if(active&&!gentle)sound.shift(duration,chapter)
  else sound.channel()
}
function shifting(dt){
  if(!travel)return
  if(travel.wait>0){
    travel.wait=Math.max(0,travel.wait-dt)
    if(!travel.wait)beginCrossing()
    return
  }
  // The automatic cut is tied to the same clock as the camera and train.
  const phase=film&&!travel.manual?(elapsed-pace.cut)/travel.duration:travel.age+dt/travel.duration
  const v=travel.age=clamp(phase,0,1)
  if(travel.tide){
    const s=p.tide=tideState(v,travel.anchor)
    s.still=Math.max(travel.lead*(1-ease(1.4,3,s.t)),s.still)
    train=brake(travel.head,travel.speed,s.t)
    sound.tide(s)
    if(!travel.changed&&s.t>=fall){
      travel.changed=true
      yearNow(3,true)
    }
  }
  if(travel.gentle)$('veil').style.opacity=String(Math.sin(Math.PI*v)**2)
  if(!travel.tide&&v>=.5&&!travel.changed){
    travel.changed=true
    const keepAim=following
    yearNow(travel.to)
    if(travel.nightPass&&keepAim&&!looked){
      following=true;course=0
    }
    if(!film&&(chapter===3&&year!==2||chapter===1&&year!==3))p.tilt=clamp(p.tilt,-.42,.34)
    if(film)pose()
    else if(!active)frameCover()
    else if(year===3)train=p.z+19
    else if(travel.manual)train=p.z+52
    if(!travel.gentle&&chapter===0){render(false);lens.capture(world)}
  }
  if(v>=1)completePassage()
}
function completePassage(){
  if(travel.tide){
    arrival=time;arrivalZ=p.z
    discovery.reset(p.z)
  }
  clearPassage()
  if(!film&&active){
    // Restore touch controls at arrival, including when immersion hid them.
    immersion.wake()
    $('finish').hidden=true
    $('read').hidden=true
  }
  if(film){
    caption();$('cinema').classList.add('arrived')
    film.dateAt=time
    $('eraCue').textContent=years[year]
  }
  else if(active)notify(years[year],1850,'eraCue')
}
function drawScene(){
  if(!travel||travel.tide||travel.wait>0||travel.gentle){render(active&&!film&&!travel);return}
  const t=travel.age
  if(chapter===0)lens.draw(c,p.w,p.h,t)
  else if(chapter===1){
    render(false);lens.capture(world)
    flood(c,p.w,p.h,lens.frame,t)
  }
  else{
    render(false)
    if(chapter===2)carnival(c,p.w,p.h,t,bridge.v.point(-10.8,9.2,wheelAhead(p.z)))
    else press(c,p.w,p.h,t)
  }
}
function syncURL(i){
  if(location.hash!=='#'+places[i].slug)history.replaceState(null,'','#'+places[i].slug)
}
function changeLocation(i){
  if(film){sceneAt(film.order.indexOf(i));return}
  if(chapter===i)return
  const moving=auto
  pace=OPENING;syncURL(i);setupPlace(i)
  if(active)walk(moving)
  drawScene();prev=performance.now()
}
function caption(){
  $('placeLabel').textContent=info().place
  $('yearLabel').textContent=years[year]
  $('timeLabel').textContent=info().clock
}
function pose(){
  // With reduced motion the swap takes place under a shorter, unanimated fade.
  const gentle=$('gentle').checked
  const point=gentle?(year===1?0:pace.length):elapsed
  Object.assign(p,!chapter&&!gentle?bridgeShot(point,p.w/p.h,pace):shot(chapter,point,p.w/p.h,gentle,pace))
}
function pauseFilm(paused){
  film.paused=paused
  const name=paused?'계속 보기':'일시정지'
  $('pause').title=name;$('pause').setAttribute('aria-label',name)
  $('transport').setAttribute('d',paused?'M7 5v14l11-7Z':'M8 5v14M16 5v14')
  sound.pause(paused);prev=performance.now()
}
function sceneAt(i,continuous=false){
  const id=film.order[i]
  pace=i===0?OPENING:FOLLOWING
  const clock=id===chapter&&!travel&&year===1?time:0
  syncURL(id)
  film.index=i
  if(!id&&!$('gentle').checked)pace=tidePace(i===0?tours[settings.tour].opening:tours[settings.tour].following)
  film.done=false;film.fade=0;film.dateAt=Infinity;film.holdAt=null
  immersion.wake()
  setupPlace(id)
  time=arrival=clock;p.rideTime=clock
  film.fadeIn=continuous
  if(continuous)$('veil').style.opacity=1
  $('cinema').classList.remove('arrived')
  $('pause').hidden=false
  $('skip').firstChild.nodeValue=i===film.order.length-1?'결말 보기 ':'다음 장면 '
  pauseFilm(false);caption();pose()
  $('locations').style.setProperty('--progress',0)
  render(false)
  prev=performance.now()
}
function beginFilm(id=chapter){
  active=true
  film={order:orderFrom(id)}
  $('cinema').hidden=false
  document.body.classList.add('playing','filming')
  if(!sound.muted)sound.start().then(icon)
  sceneAt(0)
}
function finishFilm(){
  immersion.wake()
  film.done=true
  $('eraCue').classList.remove('show')
  pauseFilm(true)
  $('pause').hidden=true
  $('skip').firstChild.nodeValue='다시 보기 '
  $('locations').style.setProperty('--progress',1)
  $('veil').style.opacity=0
}
function skip(){
  if(film.done)sceneAt(0)
  else if(film.index<film.order.length-1)sceneAt(film.index+1)
  else{
    if(travel)clearPassage()
    yearNow(destinations[chapter]);elapsed=pace.length;arrival=time-2.04;pose();caption();render(false)
    finishFilm()
  }
}
function leaveFilm(keep=false){
  if(!film)return
  film=null
  $('eraCue').classList.remove('show')
  immersion.wake()
  if(!keep)sound.channel()
  sound.pause(false)
  $('cinema').hidden=true
  document.body.classList.remove('filming')
  $('locations').style.removeProperty('--progress')
  if(!keep)clearPassage()
}
function explore(){
  const keep=!!(travel?.tide||travel?.nightPass)
  if(travel&&!keep)yearNow(travel.to)
  else if(chapter===1||chapter===2)arrival=time-p.since
  leaveFilm(keep);release();newWalk();first=!keep&&year===1;looked=true
  if(travel?.tide)travel.duration=tideSeconds
  if(chapter&&!$('gentle').checked&&(travel?.nightPass||year===destinations[chapter])){
    looked=false;course=0;following=true;arrivalZ=p.z
    if(travel)travel.duration=crossings[chapter]
  }
  // Taking over during the shot should not strand the view on the water.
  if(!chapter&&!$('gentle').checked){
    looked=false
    if(keep||year===3){course=0;arrivalZ=p.z}
  }
  p.y=1.62;p.tilt=clamp(p.tilt,-.32,chapter===3&&year===2?1.45:chapter===1&&year===3?.88:.54)
  if(chapter===1&&year!==3&&!keep)p.yaw=.19
  scheduleWalk(first?settings.walk:0)
  walk(false);prev=performance.now()
  notify(coarse?'왼쪽 원으로 걷고 화면을 끌어 둘러보세요.':'W A S D 로 걷고 화면을 끌어 둘러보세요.',2300)
}
function storyBeat(){
  if(!first)return
  if(chapter===0){
    if(!$('gentle').checked&&(film||timer.pending)){
      const u=film?elapsed/pace.cut:1-timer.remaining/settings.walk
      const target=approach(origin,u)
      train=Math.min(train,target)
      if(!film)return
    }else train=Math.min(train,firstTrain(origin,elapsed,pace))
  }
  else if(!cued&&elapsed>=pace.cut*.18){
    cued=true;sound.cue(chapter,(film?viewingPace():pace).cut*.82)
    if(!film)notify(info().event,2200)
  }
  if(elapsed>=pace.cut){
    first=false
    if(film)jump(destinations[chapter],false)
  }
}
function playShot(dt){
  const view=viewingPace()
  elapsed=advance(elapsed,dt,pace,view)
  const seconds=remap(elapsed,pace,view)
  pose()
  $('locations').style.setProperty('--progress',Math.min(1,seconds/view.length))
  storyBeat()
  const last=film.index===film.order.length-1
  const held=time-film.dateAt
  $('eraCue').classList.toggle('show',held>=.25&&held<2.45&&!travel)
  if(elapsed>=pace.length&&last){render(false);finishFilm();return true}
  // A held view keeps the water, rain, rides and soundscape alive. A manual
  // pause still suspends everything. Re-enabling auto advance fades from here.
  if(!travel){
    const fading=settings.next&&!last&&seconds>=view.length-.68
    film.fade=fading?Math.min(.68,film.fade+dt):0
    const inside=film.fadeIn?1-ease(0,.75,seconds):0
    $('veil').style.opacity=String(Math.max(ease(0,.68,film.fade),inside))
    if(elapsed>=pace.length&&film.fade>=.68){
      sceneAt(film.index+1,true)
      return true
    }
  }
  return false
}
function walk(on){
  auto=on
  if(on){
    direction=p.z<=.1||!looked||Math.cos(p.yaw)>=0?1:-1
    if(direction===1&&p.z<.1&&Math.cos(p.yaw)<0){p.yaw=-.22;p.tilt=0;looked=false}
  }
  $('walk').classList.toggle('active',on)
  $('walk').setAttribute('aria-pressed',String(on))
  $('walk').querySelector('span').textContent=on?'걷기 멈춤':'자동 산책'
}
function resetPad(){
  pad=null;jx=jy=0;$('touchpad').firstElementChild.style.transform=''
}
function release(){keys.clear();resetPad();drag=null}
function reset(){
  sound.channel();clearPassage();frames=0;first=true;cued=false;nextNote=null;$('finish').hidden=true
  railSpeed=0;journal.reset();immersion.wake();p.omen=0;p.rideTime=0
  newWalk();oldMetres=0;$('distance').textContent=distanceLabel(0);time=elapsed=count=step=0;collected=looked=false;run=false
  p.x=p.z=0;p.y=1.62;yearNow(1);frameCover()
  $('rush').classList.remove('active');$('rush').setAttribute('aria-pressed','false')
  scheduleWalk(active&&!film?settings.walk:0)
  $('veil').style.opacity=0;$('read').hidden=true
  $('notice').classList.remove('show');$('eraCue').classList.remove('show')
  walk(false);release()
}
function home(){
  leaveFilm();pace=OPENING;active=false;frames=0;document.body.classList.remove('playing');reset()
}
function start(guided){
  if(!active){
    if(travel){yearNow(travel.to);clearPassage();frameCover()}
    prev=performance.now();pace=OPENING;active=true
    document.body.classList.add('playing')
    if(!sound.muted)sound.start().then(icon)
    newWalk()
    if(year!==1)first=false
    scheduleWalk(year===1?settings.walk:0)
    elapsed=0
    notify(guided?'자동으로 걸어갑니다. 화면을 드래그해 주변을 둘러보세요.':coarse?'왼쪽 원으로 이동하고 화면을 끌어 둘러보세요.':'W A S D 로 이동하고 화면을 드래그해 둘러보세요.',2300)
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
  if(!sound.muted){await sound.start();if(film?.paused)sound.pause(true)}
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
function show(id){release();sound.pause(true);$(id).showModal()}
function read(){
  if(travel)return
  const notes=info().notes
  const recap=collected&&!nextNote
  const current=recap?journal.firstUnread(notes):nextNote
  if(!current){notify('산책로 왼쪽의 금빛 표식에 다가가 보세요.');return}
  const pages=$('pages')
  pages.replaceChildren()
  pages.hidden=!recap
  function page(n){
    const when=recap?journal.dates.get(n)??year:year
    journal.remember(n,when)
    $('noteMeta').textContent=info().place+'  ·  '+years[when]+'년  ·  '+n.at+' m'
    $('noteTitle').textContent=n.name
    $('noteText').textContent=n.text[when]
    Array.from(pages.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(notes[i]===n)))
  }
  if(recap)for(const n of notes){
    const button=document.createElement('button')
    const at=document.createElement('span'),date=document.createElement('span')
    at.textContent=n.at+' m'
    date.textContent=years[journal.dates.get(n)??year]+'년'
    button.append(at,n.name,date);button.onclick=()=>page(n)
    pages.append(button)
  }
  page(current);show('memory')
  $('memory').scrollTop=0
}
function photograph(){
  if(!active||film||document.querySelector('dialog[open]'))return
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
action('film',()=>beginFilm())
action('pause',()=>pauseFilm(!film.paused))
action('skip',skip);action('explore',explore)
action('nextPlace',()=>changeLocation((chapter+1)%places.length))
places.forEach((item,i)=>{
  const button=document.createElement('button')
  button.textContent=item.place
  button.onclick=()=>{button.blur();changeLocation(i)}
  $('locations').append(button)
})
action('begin',()=>start(false))
action('walk',()=>walk(!auto));action('homeBtn',home)
action('rush',()=>{
  $('rush').classList.toggle('active',run=!run)
  $('rush').setAttribute('aria-pressed',String(run))
})
action('tempo',()=>show('tempoBox'))
action('stay',()=>{
  scheduleWalk(0)
  notify('이번 산책은 '+years[year]+'년에 머뭅니다.',2100)
})
action('how',()=>show('helpBox'));action('expand',fullscreen);action('sound',audio)
action('read',read);action('recap',read);action('snap',photograph)
$('quality').onchange=layout
$('gentle').onchange=()=>{
  if(!active)return
  if(chapter){
    if($('gentle').checked){
      following=false;course=null
      if(travel?.nightPass){
        travel.nightPass=false;travel.gentle=true
        travel.wait=0;travel.duration=.82
      }
    }
    return
  }
  // A change of motion preference must not restart the camera or interrupt
  // an active walk. Settle the wave behind the open settings dialog.
  const settle=$('gentle').checked&&travel?.tide
  if(film){
    const next=viewingPace()
    elapsed=settle?next.cut+next.crossing:retime(elapsed,pace,next)
    pace=next
  }
  if(settle){
    if(!travel.changed)yearNow(travel.to,true)
    completePassage()
  }
  if(film)pose()
  drawScene()
}
for(let d of document.querySelectorAll('dialog')){
  d.onclick=e=>{if(e.target.closest('.done,.close'))d.close()}
  d.onclose=()=>{
    release()
    if(timer.ready)timer.giveSpace()
    sound.pause(!!film?.paused);prev=performance.now();document.activeElement?.blur()
  }
}
uiYears.forEach((btn,i)=>btn.onclick=()=>{btn.blur();jump(i)})
addEventListener('keydown',e=>{
  if(e.target.closest('input,textarea,[contenteditable=true]'))return
  if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||!bridge)return
  if((e.code==='Enter'||e.code==='Space')&&e.target.closest('button,a,select,input'))return
  const code=e.code
  if(code==='Space'||code.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  if(film&&code==='Escape'){home();return}
  if(code==='KeyH'||code==='Escape'&&active){show('helpBox');return}
  if(code==='KeyF'){fullscreen();return}
  if(code==='KeyM'){audio();return}
  if(film){
    if(code==='Space')film.done?sceneAt(0):pauseFilm(!film.paused)
    if(code==='ArrowRight')skip()
    if(code==='ArrowLeft')sceneAt(Math.max(0,film.index-1))
    if(code==='KeyR')sceneAt(0)
    return
  }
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
document.addEventListener('visibilitychange',()=>{
  release();sound.volume()
  sound.pause(document.hidden||!!film?.paused||!!document.querySelector('dialog[open]'))
  prev=performance.now()
})
world.onpointerdown=e=>{
  if(!active||film||drag)return
  world.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
world.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  let s=1.28/Math.min(p.w,p.h)
  p.yaw-=(e.clientX-drag.x)*s;p.tilt=clamp(p.tilt+(e.clientY-drag.y)*s*.72,-.42,chapter===3&&year===2?1.45:chapter===1&&year===3?.94:.54)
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
  const age=time-arrival
  const guided=!p.tide&&auto&&direction===1&&!looked&&year===destinations[chapter]&&!$('gentle').checked
  const speed=guidedSpeed(age,run||down('ShiftLeft','ShiftRight'),guided)
  const oldX=p.x,oldZ=p.z
  if(looked||Math.abs(s)>.12||f<0||$('gentle').checked||auto&&direction<0){
    following=false;course=null
  }
  if(auto&&!following)course=null
  const viewYaw=p.yaw
  if(course!==null)p.yaw=course
  stepAlong(p,dt,f,s,speed,auto?direction:0)
  p.yaw=viewYaw
  if(!p.tide&&auto&&!looked&&year===1&&elapsed<pace.cut&&!p.omen&&!$('gentle').checked){
    const aim=chapter===1?.22:chapter===2?-.125:chapter===3?0:elapsed<1.4?-.012:-.082
    p.yaw+=(aim-p.yaw)*(1-Math.exp(-dt*.82*ease(.25,1.76,elapsed)))
  }
  if(p.tide){
    // A deliberate turn or strafe always takes over from the camera.
    if(!looked&&!drag&&(course!==null||auto&&direction===1||!pad&&!f&&!s)){
      const aim=bridgeAim(p.tide,p.w/p.h)
      const k=1-Math.exp(-dt*2.25)
      p.yaw+=(aim.yaw-p.yaw)*k
      p.tilt+=(aim.tilt-p.tilt)*k
    }
  }else if(following&&!drag){
    const clock=travel&&!travel.changed?(travel.age-.5)*travel.duration-travel.wait:age
    const aim=nightAim(chapter,p,clock,arrivalZ,night.immersionZ??p.z)
    const k=1-Math.exp(-dt*(chapter===1?3.7:2.6))
    p.yaw+=(aim.yaw-p.yaw)*k
    p.tilt+=(aim.tilt-p.tilt)*k
    if(aim.finished&&Math.abs(p.yaw)<.008&&Math.abs(p.tilt-.025)<.009){
      p.yaw=0;course=null;following=false
    }
  }else if(!chapter&&course!==null&&year===3&&!drag){
    const aim=returnToPath(course,Math.max(0,p.z-arrivalZ),p.w/p.h)
    const k=1-Math.exp(-dt*3.6)
    p.yaw+=(aim.yaw-p.yaw)*k
    p.tilt+=(aim.tilt-p.tilt)*k
    if(p.z-arrivalZ>=6.8&&Math.abs(p.yaw-course)<.006){
      p.yaw=course;course=null
    }
  }else if(auto){
    if(!looked&&(elapsed>=pace.cut||p.omen>0||guided)){
      let a=direction<0?-Math.PI+.23:chapter?.063-.14*Math.sin(elapsed*.31):-.24-.19*Math.sin(elapsed*.184)
      const look=guided&&!chapter&&age<14
      const focus=look?walkingView(chapter,p,age,arrivalZ):null
      if(focus)a=focus.yaw
      // Automatic walk can frame the cue. Dragging or walking directly
      // always leaves the camera in the visitor's hands.
      const guide=direction===1&&year===1?ease(.0,.58,p.omen):0
      a+=guide*([-.455,.36,-.68,0][chapter]-a)
      const aim=focus?focus.tilt:.012+guide*[-.13,-.13,.18,-.19][chapter]
      const k=1-Math.exp(-dt*(look||guide?1.62:.73))
      p.yaw+=(a-p.yaw)*k
      p.tilt+=(aim-p.tilt)*k
    }
  }
  // 32 m completes the notebook. Walking, running and the clock continue.
  if(!collected&&p.z>=ROUTE)collected=true
  if(p.z<=0&&auto&&direction===-1){walk(false);notify('출발점에 도착했습니다. R 키로 다시 시작할 수 있어요.')}
  if(p.z===0&&oldZ===0&&f<0&&!keys.has('atStart')){notify('산책로의 시작점입니다. 앞쪽으로 걸어 보세요.');keys.add('atStart')}
  if(p.z>.15)keys.delete('atStart')
  let distance=Math.hypot(p.x-oldX,p.z-oldZ)
  p.velocity=(p.z-oldZ)/dt
  if(!travel&&discovery.tick(chapter,year,p,dt,p.velocity,$('gentle').checked,night.immersionZ??discovery.origin))
    sound.discover(chapter,p.yaw)
  step+=distance/(speed>3?1.46:.88)
  if(step>=1){
    step%=1
    const wet=year===3&&(!p.tide||p.tide.local>.24)
    if(!chapter&&wet)bridge.footfall(p,time,p.x-oldX,p.z-oldZ,speed>3,count%2)
    sound.step(speed>3,count++,wet,chapter,p.z,p.x)
  }
  let y=1.62+($('bob').checked&&distance>.0001?.022*Math.sin(step*tau):0)
  p.y+=(y-p.y)*Math.min(1,dt*26)
  if(Math.floor(p.z)!==oldMetres){
    oldMetres=Math.floor(p.z);$('distance').textContent=distanceLabel(p.z)
  }
  journal.pass(info().notes,p.z,year)
  const nearby=info().notes.find(n=>Math.abs(n.at-p.z)<4.5)
  if(nearby&&nearby!==nextNote&&!travel&&!p.omen)immersion.wake()
  nextNote=nearby
  // A short stop is usually just a change of direction. Leave the view clear.
  idle=auto||f||s||pad||drag||travel||p.omen?0:idle+dt
  const busy=!!travel||p.omen>0||timer.ready
  $('finish').hidden=!collected||!!nextNote||busy||idle<1.15
  $('read').hidden=!nextNote||busy||!!drag
  if(idle>0&&idle<=dt&&collected)immersion.wake()
  elapsed+=dt
  if(travel)return
  const before=train
  if(first)storyBeat()
  else if(!timer.pending&&!chapter&&year!==3){
    train-=dt*17.5
    if(train<p.z-123)train=p.z+134
  }
  if(!chapter)railSpeed=clamp((before-train)/dt,0,19)
  if(timer.tick(dt,!!drag))jump(destinations[chapter],false)
  $('stay').hidden=!timer.ready||!!drag
}
let frames=0,slow=0
function tick(now){
  requestAnimationFrame(tick)
  if(document.hidden)return
  let modal=!!document.querySelector('dialog[open]')
  if(now-prev<(!active&&!travel?60:($('quality').value==='low'?32:14)))return
  const gap=(now-prev)/1000
  const dt=clamp(gap,.001,auto?.4:.16);prev=now
  immersion.update(now,active,modal||film?.paused||drag||pad||keys.size>Number(keys.has('atStart'))||
    document.activeElement?.matches('button:focus-visible'))
  if(modal||film?.paused)return
  if(!active&&motion&&!travel&&frames>0)return
  const delta=Math.min(gap,.35)
  time+=film?delta:dt
  const previous=travel
  if(film){if(playShot(delta))return}
  else if(active&&(!travel||travel.tide||travel.nightPass||travel.wait>0))animate(dt)
  shifting(previous===travel?delta:0)
  const remaining=updatePrelude(film?delta:dt)
  sound.tick(chapter?500:train-p.z,year,p.yaw,active&&(!travel||travel.tide||travel.nightPass||travel.wait>0),chapter,travel?.age??0,p,remaining)
  drawScene()
  frames++
  if(active&&$('quality').value==='auto'&&frames>2&&limit>.78){
    slow=gap>.052?slow+(gap>.12?3:1):Math.max(0,slow-1)
    if(slow>=9){
      slow=0;limit=gap>.12?.78:Math.max(.78,Math.min(limit,devicePixelRatio)-.22);layout();drawScene()
    }
  }
}
async function init(){
  // The new photographic maps are optional. A failed download leaves the original materials intact.
  const materials={}
  // Only the scenes that use these maps wait for them on a direct link.
  const preloadMaterial=async (name,ids)=>{
    const image=await load(name).catch(()=>null)
    if(!image)return
    materials[name]=image
    if(!bridge)return
    bridge.assets[name]=image
    if(ids.includes(chapter)){
      night.model?.dispose()
      night.model=null
      night.maps.clear()
      frames=0
    }
  }
  const [sky,road,concrete,daybreak,carriage,cabins,windows,coach,fair,belts,clouds]=await Promise.all([
    ...['sky','asphalt','concrete'].map(load),
    ...['daybreak','carriage','cabins','windows','coach','fair','belts','clouds'].map(file=>load(file).catch(()=>null)),
    ...[['workrooms',[1,3]],['motorpool',[1]]].map(([name,ids])=>{
      const pending=preloadMaterial(name,ids)
      if(ids.includes(chapter))return pending
    })
  ])
  bridge=new Bridge(c,{sky,road,concrete,daybreak,carriage,cabins,windows,coach,fair,belts,clouds,...materials})
  // Only the selected location needs a panorama. Never block entry or
  // navigation on an optional download.
  const pending=new Set()
  function preload(id){
    if(!id||pending.has(id))return
    const [file]=backdrops[id]
    pending.add(id)
    load(file).then(img=>{bridge.assets[file]=img;frames=0}).catch(()=>pending.delete(id))
  }
  bridge.preload=preload
  lens=new Passage(bridge.sky)
  night=new Night(bridge)
  setupPlace();layout()
  addEventListener('hashchange',()=>{
    document.querySelector('dialog[open]')?.close()
    leaveFilm();pace=OPENING;active=false;document.body.classList.remove("playing");setupPlace();render(false)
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
