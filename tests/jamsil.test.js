import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Bridge} from '../dist/bridge.js'
import {beadAt,shorePoint,shoreU,crown,bearing,wake} from '../dist/jamsil.js'
import {bridgeAim,returnToPath,tideState,seconds} from '../dist/tide.js'
import {View} from '../dist/space.js'
import {collapse,waterHeight} from '../dist/riverlight.js'

test('Tall and shallow crests use their own impact times and return to the surface continuously',()=>{
  const hits=[]
  for(let i=0;i<14;i++){
    const {impact,release,top}=collapse(i)
    assert.ok(Math.abs(waterHeight(release,i)-top)<1e-8)
    assert.ok(waterHeight(impact-.01,i)>0)
    assert.ok(waterHeight(impact,i)<1e-8)
    assert.equal(waterHeight(impact+.1,i),0)
    assert.ok(tideState(impact/seconds).current>0)
    hits.push(impact)
  }
  assert.ok(Math.max(...hits)-Math.min(...hits)>1.7)
})
test('The shore, crown and city reflection stay registered when the camera turns or moves',()=>{
  const v=new View()
  for(const w of [390,1363,2080]){
    for(const yaw of [-.84,-.25,.05]){
      for(const z of [0,78.9,460]){
        v.aim(.6,1.62,z,yaw,.15,w,925)
        const q=shorePoint(v,1092,382),h=shorePoint(v,1092,759)
        assert.ok(Math.abs(q[0]-h[0])<1e-6)
        assert.ok(Math.abs(h[1]-v.cy)<1e-6)
        assert.ok(Math.abs(q[0]-w/2-v.f*Math.tan(bearing-yaw))<1e-6)
        assert.ok(Math.abs((h[1]-q[1])/v.f-crown/Math.cos(bearing-yaw))<1e-6)
        assert.ok(Math.abs(shoreU(yaw+Math.atan((q[0]-w/2)/v.f))-1092)<1e-6)
      }
    }
  }
})
test('Suspended water and the resulting wet mark stay in the same coordinates on a long walk',()=>{
  for(let i=-1;i<24;i++){
    const b=beadAt(i,{t:6,anchor:113})
    const a=beadAt(i,{t:b.hit,anchor:113})
    const c=beadAt(i,{t:b.hit+.5,anchor:113})
    assert.ok(b.y>1&&b.radius>0)
    assert.ok(Math.abs(a.y)<1e-8)
    assert.ok(c.y<0)
    assert.equal(a.x,c.x)
    assert.equal(a.z,c.z)
    assert.ok(Math.abs(beadAt(i,{t:b.hit,anchor:0}).z+113-a.z)<1e-8)
  }
})
test('Forward travel releases the river view back onto the original path at all aspect ratios',()=>{
  for(const ratio of [.45,1.14,1.65,2.3]){
    const end=bridgeAim(tideState(1),ratio)
    for(const course of [0,-.31]){
      const idle=returnToPath(course,0,ratio)
      assert.deepEqual(idle,end)
      assert.ok(Math.abs(returnToPath(course,8,ratio).yaw-course)<1e-8)
      let prev=idle.yaw
      for(let i=1;i<70;i++){
        const a=returnToPath(course,i*.1,ratio)
        assert.ok(a.yaw>=prev-1e-8&&a.yaw-prev<.023)
        prev=a.yaw
      }
    }
  }
})
test('Distant birds pause, then resume at a natural speed on any playback clock',()=>{
  for(const rate of [.45,1,1.7]){
    const b=Object.create(Bridge.prototype)
    let last=b.riverTime(80,0)
    for(let i=1;i<=150;i++){
      const s=tideState(i/136)
      const next=b.riverTime(80+i*.1*rate,s.still)
      assert.ok(next>=last&&next-last<=.1*rate+1e-9)
      if(s.still===1)assert.equal(next,last)
      last=next
    }
    assert.equal(b.riverTime(0,0),0)
  }
})
test('Wet footsteps stay bounded on the walkway and do not persist beyond their lifetime',()=>{
  const b=Object.assign(Object.create(Bridge.prototype),{era:3,steps:[]})
  const p={x:1.97,z:1}
  for(let i=0;i<150;i++){
    p.z+=1
    b.footfall(p,i,.1,.01,true,i%2)
  }
  assert.equal(b.steps.length,7)
  assert.ok(b.steps.every(x=>x.x<2.55&&x.z>143))
  const v=new View({})
  v.aim(0,1.62,0,0,0,980,640)
  assert.doesNotThrow(()=>wake(v,0,4,1.6,1))
  b.footfall({...p,gentle:true},223,0,1,true,true)
  assert.equal(b.steps.at(-1).time,149)
})
