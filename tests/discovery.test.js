import test from 'node:test'
import assert from 'node:assert/strict'
import {Discovery,rideVisibility,tentSite,ascent,cabinPosition,penumbra,lastLight,sweep,updraft,railLight,lengths} from '../dist/discovery.js'
import {launchSite,fireworks} from '../dist/reveals.js'
import {View} from '../dist/space.js'
import {destinations,cover} from '../dist/sequence.js'
import {Soundscape} from '../dist/sound.js'
import {parkLamp,shop,stallType} from '../dist/weathering.js'

const sizes=[[320,568],[390,844],[820,1180],[1363,936],[1920,860]]
test('One later event per arrival, also for visitors who stay in place',()=>{
  for(let i=0;i<4;i++)for(const z of [0,27,95,523])for(const speed of [0,1.82,4.75]){
    const d=new Discovery(),p={z,rideTime:8}
    d.reset(z)
    for(let frame=0;frame<900;frame++)d.tick(i,1,p,1/30,speed,false)
    assert.equal(d.age,-1)
    let calls=0,peak=0,when
    for(let frame=1;frame<=1350;frame++){
      p.z+=speed/30;p.rideTime+=1/30
      if(d.tick(i,destinations[i],p,1/30,speed,false)){
        calls++;when=frame/30
        const z1=d.firstBay*13+9
        assert.ok(z1>=p.z+11)
        assert.ok(d.wheel-p.z>=13)
      }
      peak=Math.max(peak,d.level)
      assert.ok(d.level>=0&&d.level<=1)
    }
    assert.equal(peak,1);assert.equal(calls,1)
    assert.ok(when>=9&&when<17.1&&(!speed?when>=14:when<9.1))
    assert.ok(d.age>lengths[i]&&d.level===0)
    d.reset(0)
    for(let j=0;j<500;j++)d.tick(i,destinations[i],p,.1,speed,true)
    assert.equal(d.level,0);assert.equal(d.age,-1);assert.equal(d.anchor,null)
  }
})

test('Buses leave three fixed bays in succession and settle without looping',()=>{
  const d=new Discovery()
  d.tick(1,3,{z:53,rideTime:6},17,1.82,false,30)
  const z=9+13*d.firstBay
  d.level=1;d.age=2.2
  assert.ok(ascent(d,z)>ascent(d,z+13)&&ascent(d,z+13)>0)
  assert.equal(ascent(d,z+26),0)
  d.age=6
  assert.ok([0,1,2].every(i=>ascent(d,z+13*i)>.5))
  assert.equal(ascent(d,z+39),0)
  d.age=13
  assert.equal(ascent(d,z+26),0)
})

test('A single lit cabin stays on the rim and in forward view in both orientations',()=>{
  for(const [w,h] of sizes)for(const z of [0,15,18,32,67,219,517])for(const speed of [0,1.82,4.75]){
    const d=new Discovery(),v=new View()
    d.tick(2,0,{z,rideTime:27},18,speed,false)
    const [x,y,hub]=cabinPosition(d,30)
    assert.ok(Math.abs(Math.hypot(x+10.8,y-8.58)-7.8)<1e-6)
    const start=cover(2,w/h)
    v.aim(0,1.62,z+speed*3,start.yaw,start.tilt,w,h)
    const q=v.point(x,y,hub)
    assert.ok(q&&q[0]>.05*w&&q[0]<.95*w&&q[1]>.06*h&&q[1]<.95*h)
  }
})

test('Only one wheel and carousel per sightline; the last light keeps its own distant frame',()=>{
  for(const sign of [-1,1])for(let z=0;z<710;z+=.5){
    const base=Math.floor((z-34)/65)
    const sections=[base-1,base,base+1,base+2]
    const inView=(list,tent)=>list.filter(a=>(a-z)*sign>0&&rideVisibility(a,z,null,tent)>0)
    assert.ok(inView(sections.map(i=>34+65*i),false).length<=1)
    assert.ok(inView(sections.map(i=>tentSite(i,true).z),true).length<=1)
  }
  assert.equal(rideVisibility(34,21),1)
  assert.equal(rideVisibility(99,21),0)
  assert.equal(rideVisibility(99,21,{wheel:99,age:3,level:1}),1)
  assert.ok(rideVisibility(99,45)>0&&rideVisibility(99,45)<1)
})

test('Walking fireworks keep the bloom and trails together and clear the top edge',()=>{
  for(const [w,h] of sizes){
    const v=new View(),p=cover(2,w/h)
    v.aim(-1.3,1.62,59,p.yaw,p.tilt,w,h)
    for(const args of [[-10,24,50,14],[-27,29,57,16],[-7,25,48,12]]){
      const {x,y,z,size}=launchSite(v,...args,true)
      const center=v.point(x,y,z),top=v.point(x,y+size,z)
      assert.ok(center[0]>.05*w&&center[0]<.95*w&&center[1]>.09*h&&center[1]<.55*h)
      assert.ok(top[1]>0)
    }
  }
})
const context=()=>new Proxy({globalAlpha:1,createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{
 get:(o,k)=>o[k]??((...args)=>{for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),String(k))})})
test('Light, rain and shadow remain finite when the visitor turns around',()=>{
  const v=new View(context()),d=new Discovery(),p={z:54,rideTime:18,since:4,discovery:d}
  d.tick(2,0,p,18,1.82,false)
  d.age=4;d.level=1
  for(const [w,h] of sizes)for(const a of [-Math.PI,-1.2,.1,1.69,Math.PI]){
    v.aim(0,1.62,54,a,.16,w,h)
    sweep(v,p);lastLight(v,p,false);railLight(v,1);penumbra(v,p);updraft(v,p)
  }
  v.aim(0,1.62,36,0,0,390,844)
  fireworks(v,.34,false,true)
  const first=v.burstSites.get(0)
  v.aim(0,1.62,43,0,0,390,844)
  fireworks(v,1.93,false,true)
  assert.equal(v.burstSites.get(0),first)
  fireworks(v,6.13,false,true)
  assert.notEqual(v.burstSites.get(0),first)
})

test('Park stalls and strings of bulbs vary, shop sides stay consistent on a return walk',()=>{
  assert.notEqual(stallType(1),stallType(7))
  assert.notEqual(parkLamp(5),parkLamp(1))
  for(const side of [-1,1]){
    const indices=Array.from({length:24},(_,j)=>shop(j,side))
    assert.equal(new Set(indices.slice(0,8)).size,8)
    assert.notDeepEqual(indices.slice(0,8),indices.slice(8,16))
    for(let j=23;j>=0;j--)assert.equal(shop(j,side),indices[j])
  }
})

test('Distinct footsteps, underwater damping and mute work for all four paths',()=>{
  const audio=new Soundscape(),notes=[]
  audio.a={currentTime:0}
  audio.tone=(f,g,t,delay)=>notes.push(['tone',Math.round(f),t,delay])
  audio.air=(f,g,bus,t,delay)=>notes.push(['air',Math.round(f),t,delay])
  const signatures=new Set()
  for(let i=0;i<4;i++){
    notes.length=0;audio.step(false,2,false,i,1,0)
    signatures.add(JSON.stringify(notes.map(a=>[a[0],a[2]])))
    notes.length=0;audio.discover(i,0)
    assert.ok(notes.length>=2)
  }
  assert.equal(signatures.size,4)
  notes.length=0;audio.step(true,0,true,1)
  assert.equal(notes[0][1],520)
  audio.muted=true;notes.length=0
  for(let i=0;i<4;i++){audio.discover(i,0);audio.step(true,0,false,i)}
  assert.equal(notes.length,0)
})
