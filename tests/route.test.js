import test from 'node:test'
import assert from 'node:assert/strict'
import {distanceLabel,offsetNear,stepAlong,walkingView,guidedSpeed} from '../dist/route.js'
import {WalkTimer} from '../dist/tempo.js'
import {Journal} from '../dist/walk.js'
import {destinations,ROUTE} from '../dist/sequence.js'
import {places} from '../dist/stories.js'
import {acousticScene} from '../dist/sound.js'
import {Discovery} from '../dist/discovery.js'
import {Bridge} from '../dist/bridge.js'
import {Night} from '../dist/night.js'
import {View} from '../dist/space.js'

test('Manual, held joystick, walking and running cross the old limit before or after the clock',()=>{
  for(const [id,place] of places.entries())for(const delay of [7,15,30]){
    for(const [auto,run,axis] of [[false,false,1],[false,true,1],[false,false,.77],[true,false,1],[true,true,1]]){
      const p={x:0,z:0,yaw:0},timer=new WalkTimer(),journal=new Journal()
      timer.reset(delay)
      let at=null,year=1,age=0
      for(let frame=0;frame<(delay+36)*30;frame++){
        const dt=1/30,old=p.z
        stepAlong(p,dt,axis,0,guidedSpeed(age,run,auto&&year!==1),auto?1:0)
        assert.ok(p.z>old)
        journal.pass(place.notes,p.z,year)
        if(timer.tick(dt)){at=p.z;year=destinations[id];age=0}
        if(auto&&at!==null){
          const a=walkingView(id,p,age,at)
          assert.ok(Number.isFinite(a.yaw)&&Number.isFinite(a.tilt))
          p.yaw=a.yaw
        }
        age+=dt
      }
      assert.ok(Math.abs(at-delay*axis*(run?4.75:1.82))<1e-6)
      assert.ok(p.z>ROUTE&&p.z>at+30)
      assert.equal(journal.dates.size,3)
      for(const note of place.notes)assert.equal(journal.dates.get(note),note.at<=at?1:year)
    }
  }
})

test('Pausing, reversing and crossing the same marker again do not teleport the walker',()=>{
  const p={x:-1,z:31.9,yaw:0}
  stepAlong(p,.2,1,0,1.82)
  assert.equal(distanceLabel(p.z),'자유 산책 · 32 m')
  const here={...p}
  stepAlong(p,.5,0,0,4.75)
  assert.deepEqual(p,here)
  stepAlong(p,.2,-1,0,1.82)
  assert.ok(Math.abs(p.z-31.9)<1e-6)
  assert.equal(distanceLabel(p.z),'31 / 32 m')
  stepAlong(p,20,0,0,1.82,-1)
  assert.equal(p.z,0)
})

test('Looking sideways while walking follows the rail, with full manual speed',()=>{
  for(const [yaw,x] of [[-.922,-3.04],[1.03,1.97],[-1.32,-3.04]]){
    const p={x,yaw,z:32}
    stepAlong(p,1,1,0,guidedSpeed(1,false,false))
    assert.ok(Math.abs(p.z-33.82)<1e-6)
    assert.equal(p.yaw,yaw)
    assert.equal(p.x,x)
  }
})

test('Long walks keep local sounds and recycle only spans beyond the visible distance',()=>{
  for(let z=0;z<4500;z+=3.73){
    const offset=offsetNear(90,z,330)
    assert.ok(Math.abs(z-90-offset)<=165)
    if(offset!==offsetNear(90,z-1,330))assert.ok(Math.abs(z-90-offset)>96)
    for(let id=0;id<4;id++){
      const scene=acousticScene(id,.3,0,z,0,Infinity)
      assert.ok(scene.volume>.2&&Math.abs(scene.pan)<1)
    }
  }
})

test('Software renderer draws each destination far beyond the last marker and back',()=>{
  const gradient=()=>({addColorStop(){}})
  const draw=()=>{}
  const ctx=new Proxy({canvas:{width:390,height:844},createRadialGradient:gradient,createLinearGradient:gradient,
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??draw})
  const make=()=>({width:512,height:512,getContext:()=>ctx})
  globalThis.document={createElement:make}
  try{
    const assets=Object.fromEntries(['road','concrete','daybreak','carriage','cabins','coach','windows','fair'].map(k=>[k,make()]))
    const bridge=Object.assign(Object.create(Bridge.prototype),{assets,v:new View(ctx),sky:{gl:null,set:draw,render:draw}})
    const night=new Night(bridge)
    for(const [id,year] of destinations.entries()){
      bridge.setYear(year)
      if(id)night.set(id,year)
      for(const z of [27,32.4,71,370,1053,4537,2]){
        const p={x:-1,y:1.62,z,w:390,h:844,yaw:id===0?-.92:0,tilt:.12,walking:true,since:14,rideTime:20,economy:true}
        p.discovery=new Discovery()
        p.discovery.tick(id,year,p,18,1.82,false)
        p.discovery.tick(id,year,p,4,1.82,false)
        if(id)night.render(p,22,true,0)
        else bridge.render(p,22,0,true)
        assert.equal(bridge.v.z,z)
        assert.ok(night.maps.size<100)
      }
    }
  }finally{delete globalThis.document}
})
