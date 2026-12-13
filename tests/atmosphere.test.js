import test from 'node:test'
import assert from 'node:assert/strict'
import {Journal,initImmersion} from '../dist/walk.js'
import {places} from '../dist/stories.js'
import {cueProgress,rideRate,relightPark,risingRain,stillness} from '../dist/precursors.js'
import {acousticScene,Soundscape} from '../dist/sound.js'
import {View} from '../dist/space.js'
import {shot,OPENING,FOLLOWING} from '../dist/sequence.js'
import {WalkTimer} from '../dist/tempo.js'

test('Returning to a marker or jumping years preserves the original date and first unread stop',()=>{
  for(const {notes} of places){
    const j=new Journal()
    j.pass(notes,0,1)
    assert.equal(j.dates.size,0)
    j.pass(notes,14.5,1);j.remember(notes[0],1)
    j.pass(notes,25,2);j.pass(notes,32,3)
    assert.deepEqual(Array.from(j.dates.values()),[1,2,3])
    assert.equal(j.firstUnread(notes),notes[1])
    j.remember(notes[1],0)
    assert.equal(j.firstUnread(notes),notes[1])
    j.remember(notes[1],2)
    assert.equal(j.firstUnread(notes),notes[2])
    j.pass(notes,32,0);j.remember(notes[2],3)
    assert.equal(j.firstUnread(notes),notes[0])
    assert.equal(j.dates.get(notes[1]),2)
    j.reset();assert.equal(j.read.size+j.dates.size,0)
  }
})

test('Running to the end before the 15s cut retains three 2026 memories even after the cut',()=>{
  const j=new Journal(),timer=new WalkTimer(),{notes}=places[0]
  timer.reset(15)
  let year=1
  for(let i=1;i<=60*22;i++){
    j.pass(notes,Math.min(32,4.75*i/60),year)
    if(timer.tick(1/60))year=3
  }
  assert.equal(year,3)
  assert.deepEqual(Array.from(j.dates.values()),[1,1,1])
})

test('Immersion only hides idle in-scene controls and wakes on pointer, keyboard, focus and pause',()=>{
  const classes=new Set(),events={},control={checked:true}
  globalThis.document={
    body:{classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}},
    addEventListener:(type,handler)=>events[type]=handler,
    getElementById:()=>control
  }
  try{
    const mode=initImmersion(),later=()=>mode.update(performance.now()+5100,true,false)
    mode.update(performance.now()+6600,false,false);assert.equal(classes.size,0)
    for(const action of ['pointerdown','pointermove','keydown','focusin','visibilitychange']){
      mode.update(performance.now()+4000,true,false);assert.equal(classes.size,0)
      later();assert.ok(classes.has('immersed'))
      events[action]();assert.equal(classes.size,0)
    }
    later();mode.update(performance.now()+6100,true,true);assert.equal(classes.size,0)
    control.checked=false;control.onchange()
    later();assert.equal(classes.size,0)
  }finally{delete globalThis.document}
})

test('Every featured cut starts with a quiet interval, directional sound and terminal low pass',()=>{
  for(let id=0;id<4;id++){
    const a=acousticScene(id,0,0,0,0,2),b=acousticScene(id,Math.PI,0,0,1,.07)
    assert.ok(Math.abs(a.pan+b.pan)<1e-6)
    assert.ok(a.highs>b.highs&&a.volume>b.volume)
    assert.ok(Math.abs(a.pan)<=1&&a.bed===1&&b.bed===0)
    assert.equal(b.cutoff<600,id===1)
    assert.equal(acousticScene(id,0,0,0,0,Infinity).bed,1)
    assert.equal(acousticScene(id,0,0,0,0,Infinity,false).bed,0)
  }
})

test('A new year fades the ambience separately from the impact and restores it on arrival',async()=>{
  const param=()=>({value:0,setTargetAtTime(value){assert.ok(Number.isFinite(value));this.value=value},
    setValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){}})
  const node=()=>({connect(dest){this.dest=dest;return dest},disconnect(){},start(){},stop(){},frequency:param(),pan:param(),gain:param(),Q:param(),delayTime:param()})
  globalThis.AudioContext=class{
    currentTime=0;sampleRate=48000;destination=node();createBuffer(){return {getChannelData:()=>new Float32Array(200)}}
    createDelay=node;createGain=node;createStereoPanner=node;createDynamicsCompressor=node
    createOscillator=node;createBiquadFilter=node;createBufferSource=node
  }
  globalThis.document={hidden:false}
  try{
    const s=new Soundscape()
    await s.start()
    assert.equal(s.muted,false)
    for(let i=0;i<4;i++){
      s.channel();assert.equal(s.events.dest,s.local)
      s.tick(87,1,0,true,i,0,{x:0,z:2,omen:1},.05)
      assert.equal(s.bed.gain.value,0)
      s.shift(3,i);assert.equal(s.events.dest,s.out)
      s.tick(87,3,0,true,i)
      assert.equal(s.bed.gain.value,1)
    }
  }finally{delete globalThis.AudioContext;delete globalThis.document}
})

test('The final seconds settle the river and stop then reverse the carousel without triggering in manual mode',()=>{
  assert.equal(cueProgress(Infinity),0)
  assert.equal(cueProgress(4),0)
  assert.equal(cueProgress(0),1)
  assert.equal(stillness(cueProgress(.45)),1)
  assert.ok(rideRate(0)>0)
  assert.equal(rideRate(.38),0)
  assert.ok(rideRate(.98)<0)
})

test('Reflected ring, reversing lights and suspended drops are in shot on narrow and wide screens',()=>{
  for(const [w,h] of [[375,812],[1440,820]])for(const pace of [OPENING,FOLLOWING]){
    const calls={}
    const context=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??((...a)=>{
      for(let v of a)if(typeof v==='number')assert.ok(Number.isFinite(v))
      calls[k]=(calls[k]||0)+1
      return {addColorStop(){}}
    })})
    const v=new View(context)
    for(const id of [0,1,2]){
      const p=shot(id,pace.cut*.95,w/h,false,pace)
      v.aim(p.x,p.y,p.z,p.yaw,p.tilt,w,h)
      if(id===0){
        const center=v.point(v.x+100*Math.sin(-.922),v.y-16.2,v.z+100*Math.cos(-.922))
        assert.ok(Math.abs(center[0]-.5*w)<.08*w&&center[1]>v.cy&&center[1]<.9*h)
      }
      if(id===1){
        risingRain(v,.84,true)
        assert.ok(calls.arc>12)
      }
      if(id===2){
        const before=calls.arc
        relightPark(v,.95,3.8,false);relightPark(v,.95,3.8,true)
        assert.ok(calls.arc>before+42)
      }
    }
  }
})
