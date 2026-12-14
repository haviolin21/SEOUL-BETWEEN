import test from 'node:test'
import assert from 'node:assert/strict'
import {tours} from '../dist/tempo.js'
import {cover} from '../dist/sequence.js'
import {approach,brake,bridgeEye,bridgeShot,tidePace,retime,tideState,fall,seconds} from '../dist/tide.js'
import {streamPoint,waterHeight} from '../dist/riverlight.js'
import {Bridge} from '../dist/bridge.js'
import {View} from '../dist/space.js'
import {Soundscape} from '../dist/sound.js'
import {stepAlong} from '../dist/route.js'
const state=t=>tideState(t/seconds,11)
test('Tide brakes the train in place and holds a calm before the skyline changes',()=>{
  for(const origin of [16,24,25.6]){
    let last=origin
    for(let k=0;k<=100;k++){
      const head=approach(origin,k/100)
      assert.ok(head<=last&&head>=-12.0001)
      last=head
    }
    assert.equal(brake(last,8,0),last)
    assert.equal(brake(last,8,2),brake(last,8,seconds))
  }
  assert.equal(state(1.54).still,1)
  assert.equal(state(2).open,0)
  assert.equal(state(6.2).open,1)
  assert.equal(state(fall).flare,1)
  assert.ok(state(fall).radius>130)
  let prior=Infinity
  for(let i=0;i<100;i++){
    const s=state(fall+(seconds-fall)*i/99)
    assert.ok(s.radius<=prior)
    prior=s.radius
  }
  assert.ok(prior<0)
  for(let key of ['sun','current','flare','pull','hush','still'])assert.equal(state(seconds)[key],0)
})
test('Tour timing preserves the other slots, retimes each beat and keeps the planet in view',()=>{
  for(const plan of Object.values(tours))for(const slot of ['opening','following']){
    const base=tidePace(plan[slot])
    assert.equal(base.length,plan[slot].length)
    assert.ok(base.cut+base.crossing<=base.length-1.6)
    for(const other of Object.values(tours)){
      const target=tidePace(other[slot])
      for(const q of [0,.03,.4,.81,1]){
        const t=retime(base.cut+base.crossing*q,base,target)
        assert.ok(Math.abs((t-target.cut)/target.crossing-q)<1e-6)
      }
    }
    for(const [w,h] of [[360,800],[1024,768],[1920,850]]){
      assert.deepEqual(bridgeShot(0,w/h,base),cover(0,w/h))
      const v=new View()
      for(let i=39;i<=100;i++){
        const s=tideState(i/100),p=bridgeShot(base.cut+base.crossing*i/100,w/h,base)
        v.aim(p.x,p.y,p.z,p.yaw,p.tilt,w,h)
        const q=v.point(p.x+100*Math.sin(s.bearing),p.y+100*s.height,p.z+100*Math.cos(s.bearing))
        assert.ok(q&&q[0]>w*.16&&q[0]<w*.84&&q[1]>h*.09&&q[1]<h*.6)
      }
    }
  }
})
test('Handheld motion never feeds back into walking and the camera remains steerable',()=>{
  const p={x:0,y:1.62,z:4,tilt:.15,yaw:.09}
  for(let i=0;i<816;i++){
    const s=tideState(i/816)
    p.yaw=i<430?.09:-.19
    const before={...p}
    const v=bridgeEye(p,s,true)
    assert.deepEqual(p,before)
    assert.equal(bridgeEye(p,s,false),p)
    assert.ok(Math.abs(v.yaw-p.yaw)<.012&&Math.abs(v.y-p.y)<.07)
    stepAlong(p,1/60,1,0,i<288?1.82:4.75)
    assert.ok(p.z>before.z)
  }
  assert.ok(p.z>52)
})
test('Water lifts from the river in world coordinates, breaks up and falls back',()=>{
  for(let k=0;k<14;k++){
    assert.equal(waterHeight(0,k),0)
    assert.ok(waterHeight(7,k)>.8)
    assert.equal(waterHeight(12,k),0)
    const args=[[-18,11,20,4],92,k,0,4.55,2.43,.55]
    const foot=streamPoint(...args)
    assert.equal(foot[1],-5.52)
    args[3]=.73
    const tip=streamPoint(...args)
    assert.ok(tip[1]>8)
    assert.deepEqual(streamPoint(...args),tip)
  }
})
test('The mobile renderer can turn around or run through both sides of the wave',()=>{
  const none=()=>{},ctx=new Proxy({canvas:{width:375,height:812},globalAlpha:1,
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    createRadialGradient:()=>({addColorStop:none}),createLinearGradient:()=>({addColorStop:none})},
    {get:(o,k)=>o[k]??((...a)=>{for(const n of a)if(typeof n==='number')assert.ok(Number.isFinite(n),k)})})
  const make=()=>({width:512,height:512,getContext:()=>ctx})
  globalThis.document={createElement:make}
  const assets={concrete:make(),road:make(),carriage:make(),cabins:make()}
  try{
    const b=Object.assign(Object.create(Bridge.prototype),{assets,v:new View(ctx),sky:{gl:null,set:none,render:none}})
    b.setYear(1)
    for(const t of [0,1.71,4.12,7.55,8.65,9.73,10.99,11.6,13.6]){
      if(t>=fall&&b.era===1)b.setYear(3,-16)
      for(const yaw of [-.922,0,2.88]){
        const p={x:-.4,y:1.62,z:11+t*4.75,yaw,tilt:.22,w:375,h:812,economy:true,tide:state(t)}
        b.render(p,t,-16,false)
        assert.equal(b.v.z,p.z)
      }
    }
    assert.equal(b.relic,-16)
    assert.equal(b.past,null)
    b.setYear(1);assert.equal(b.relic,null)
  }finally{delete globalThis.document}
})
test('Pausing, muting and resuming do not double a sound cue',()=>{
  const s=new Soundscape(),notes=[]
  s.a={currentTime:0}
  s.tone=(...args)=>notes.push(args)
  s.air=(...args)=>notes.push(args)
  s.tide(state(4.11))
  const n=notes.length
  assert.ok(n>6)
  s.tide(state(4.11));assert.equal(notes.length,n)
  s.muted=true;s.tide(state(8.62));assert.equal(notes.length,n)
  s.muted=false;s.tide(state(8.65));assert.equal(notes.length,n)
  s.tide(state(11.62));assert.ok(notes.length>n)
})
