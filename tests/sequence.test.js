import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CARS,CAR,OPENING,FOLLOWING,duration,ROUTE,cover,trainOrigin,busClock,firstTrain,shot,destinations,orderFrom,stops} from '../dist/sequence.js'

test('Every starting place gets a seven-second opening, with all four places in 52 seconds',()=>{
  for(let i=0;i<4;i++){
    const order=orderFrom(i)
    assert.equal(order[0],i)
    assert.equal(order.reduce((sum,id,index)=>sum+(index?FOLLOWING:OPENING).length,0),duration)
    assert.equal(duration,52)
    assert.deepEqual([...order].sort(),[0,1,2,3])
    assert.ok(destinations[i]!==1&&destinations[i]>=0&&destinations[i]<4)
  }
  assert.equal(OPENING.cut,7)
  assert.ok(OPENING.crossing>FOLLOWING.crossing)
  for(const pace of [OPENING,FOLLOWING])assert.ok(pace.length-pace.cut-pace.crossing>=4)
})
test('The train eases in from the title, then clears the stationary viewer before time shifts',()=>{
  for(const pace of [OPENING,FOLLOWING])for(const d of [16,24,37]){
    assert.equal(firstTrain(d,0,pace),d)
    assert.equal(firstTrain(d,.3,pace),d)
    assert.ok(firstTrain(d,pace.cut-.32,pace)+CARS*CAR<0)
    assert.ok(firstTrain(d,pace.cut/2,pace)>firstTrain(d,pace.cut,pace))
    for(let t=.05;t<=pace.cut;t+=.05){
      assert.ok(firstTrain(d,t,pace)<=firstTrain(d,t-.05,pace))
    }
  }
  assert.ok(firstTrain(16,2,OPENING)>0)
  assert.ok(firstTrain(37,2,OPENING)>0)
})
test('No camera cut at start or when the black hole clears',()=>{
  for(const aspect of [.45,.8,1.6,2.15])for(const pace of [OPENING,FOLLOWING]){
    for(const id of orderFrom(0))for(const reduced of [false,true]){
      const start=cover(id,aspect),frame=shot(id,0,aspect,reduced,pace)
      for(const key in start)assert.ok(Math.abs(frame[key]-start[key])<1e-6)
      for(let t=0;t<=pace.length;t+=.05){
        const camera=shot(id,t,aspect,reduced,pace)
        assert.ok(Object.values(camera).every(Number.isFinite))
        assert.ok(camera.z>=0&&camera.z<=ROUTE&&camera.x>=-3.04&&camera.x<=1.97)
      }
    }
    const captured=shot(0,pace.cut+pace.crossing*.5,aspect,false,pace)
    const returned=shot(0,pace.cut+pace.crossing,aspect,false,pace)
    assert.deepEqual(captured,returned)
    assert.equal(busClock(0,pace),0)
    assert.ok(Math.abs(busClock(pace.cut,pace)-3.45)<1e-6)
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
  for(const aspect of [.46,2.1])for(const pace of [OPENING,FOLLOWING]){
    for(let t of [pace.length-1.65,pace.length-.55]){
      const eye=shot(0,t,aspect,false,pace)
      assert.ok(Math.abs(eye.yaw+.922)<.08)
    }
  }
})

import {readFileSync} from 'node:fs'
test('Displayed film length matches the timeline and settings copy',()=>{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
  assert.ok(html.includes('<small>'+duration+'초</small>'))
  assert.ok(html.includes(OPENING.length+'초, 이어지는 세 장소에서 '+FOLLOWING.length+'초'))
})

test('The cab clears the Jamsil sign and the edge of the frame on phones and desktops',()=>{
  const view=new View()
  for(let i=40;i<=260;i++){
    const a=i/100, start=cover(0,a), z=trainOrigin(a)-.1
    view.aim(0,1.62,0,start.yaw,start.tilt,1000*a,1000)
    const [right]=view.point(6.94,5.36,z)
    const [left,top]=view.point(3.78,5.36,z)
    const [end,bottom]=view.point(2.39-1.65+.98,3.41,10.59)
    assert.ok(left>0&&right<1000*a,'Train cut off at '+a)
    assert.ok(top>bottom||left>end,'Sign across the windshield at '+a)
  }
})
