import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CARS,CAR,CUT,CROSSING,ROUTE,SHOT,firstTrain,shot,destinations,orderFrom,stops} from '../dist/sequence.js'

test('Whichever scene is selected, all four play in 40 seconds with no distance gate',()=>{
  for(let i=0;i<4;i++){
    const order=orderFrom(i)
    assert.equal(order[0],i)
    assert.equal(order.length*SHOT,40)
    assert.deepEqual([...order].sort(),[0,1,2,3])
    assert.ok(destinations[i]!==1&&destinations[i]>=0&&destinations[i]<4)
  }
  assert.ok(SHOT-CUT-CROSSING>=4)
})
test('A stationary viewer sees the full train before the crossing',()=>{
  for(const d of [16,24,37]){
    assert.equal(firstTrain(d,0),d)
    assert.ok(firstTrain(d,CUT)+CARS*CAR<0)
    assert.ok(firstTrain(d,CUT/2)>firstTrain(d,CUT))
  }
})
test('Every camera remains finite and inside the walk in portrait and landscape',()=>{
  for(const reduced of [true,false])for(const portrait of [true,false])for(const i of orderFrom(0)){
    for(let t=0;t<=SHOT;t+=.05){
      const camera=shot(i,t,portrait,reduced)
      assert.ok(Object.values(camera).every(Number.isFinite))
      assert.ok(camera.z>=0&&camera.z<=ROUTE&&camera.x>=-3.04&&camera.x<=1.97)
    }
  }
  assert.ok(ROUTE/1.82<18)
  assert.ok(stops.every(x=>x>4.5&&x+4.5<ROUTE))
})

import {flood,carnival,press,fireworks} from '../dist/reveals.js'
import {View} from '../dist/space.js'
test('Night transitions produce distinct drawing operations in both orientations',()=>{
  for(const [w,h] of [[390,844],[1440,800]]){
    const calls=new Set()
    const c=new Proxy({canvas:{width:w,height:h}},{
      get:(o,k)=>o[k]??((...args)=>{
        calls.add(k)
        for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a))
        return {addColorStop(){}}
      })
    })
    for(let t of [.01,.31,.5,.79,.98]){
      calls.clear();flood(c,w,h,c.canvas,t);assert.ok(calls.has('ellipse'))
      calls.clear();carnival(c,w,h,t);assert.ok(calls.has('createRadialGradient'))
      calls.clear();press(c,w,h,t);assert.ok(!calls.has('ellipse'))
      const v=new View(c)
      v.aim(-1,6,7,-.3,.21,w,h)
      calls.clear();fireworks(v,t*4);assert.ok(calls.has('stroke'))
    }
  }
})

test('The ringed planet stays in the final frame even in portrait',()=>{
  for(const portrait of [true,false]){
    for(let t of [8,9.45]){
      const eye=shot(0,t,portrait,false)
      assert.ok(Math.abs(eye.yaw+.922)<.08)
    }
  }
})
