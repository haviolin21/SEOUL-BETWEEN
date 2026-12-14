import {test} from 'node:test'
import assert from 'node:assert/strict'
import {OPENING,FOLLOWING,ROUTE,shot,revealAge,arrivalView} from '../dist/sequence.js'
import {defaults,tours,preferences,remap} from '../dist/tempo.js'
import {View} from '../dist/space.js'
import {submerged} from '../dist/depths.js'

const screens=[[390,844],[810,1080],[1440,900],[2048,920]]
const visible=(v,q)=>q&&q[0]>0&&q[0]<v.w&&q[1]>0&&q[1]<v.h
function camera(scene,pace,t,w,h){
  const p=shot(scene,t,w/h,false,pace)
  const v=new View()
  const pitch=scene===3?Math.max(0,p.tilt-.15):scene===1?Math.max(0,p.tilt-.19):0
  v.aim(p.x,p.y,p.z,p.yaw,p.tilt-pitch,w,h,pitch)
  return v
}

test('The default cut keeps at least ten seconds to look around on every arrival',()=>{
  assert.equal(defaults.tour,92)
  const {opening,following}=tours[defaults.tour]
  assert.equal(opening.cut,10)
  assert.equal(opening.length+3*following.length,92)
  for(const p of [opening,following])assert.ok(p.length-p.cut-p.crossing>=10)
  for(const tour of [52,72,92])assert.deepEqual(preferences({tour,walk:0,next:false}),{tour,walk:0,next:false})
})

test('Each speed includes the carousel, the dated ticket and the full reveal before fading',()=>{
  for(const {opening,following} of Object.values(tours)){
    for(const [pace,view] of [[OPENING,opening],[FOLLOWING,following]]){
      const beforeFade=remap(view.length-.68,view,pace)
      assert.ok(revealAge(2,beforeFade,pace)>9.1)
      assert.ok(revealAge(1,beforeFade,pace)>8.8)
      assert.equal(revealAge(2,pace.length,pace,5),17)
      for(const [w,h] of screens){
        const v=camera(2,pace,pace.cut*.4,w,h)
        assert.ok(visible(v,v.point(8.65,1.55,16)))
      }
    }
  }
})

test('The submerged coach approaches, rises and stays in frame in portrait and landscape',()=>{
  const initial=submerged(0,0),over=submerged(0,10)
  assert.ok(initial.z>15&&over.z<0&&over.z+10.8>0&&over.lift>5)
  assert.deepEqual(submerged(3,0,true),submerged(3,20,true))
  for(const start of [0,27.3,ROUTE])assert.ok(Math.abs(submerged(start,14).z-over.z-start)<1e-10)
  for(const [w,h] of screens)for(const pace of [OPENING,FOLLOWING]){
    for(let i=0;i<=20;i++){
      const t=pace.cut+pace.crossing+(pace.length-pace.cut-pace.crossing)*i/20
      const v=camera(1,pace,t,w,h)
      const {x,z,lift}=submerged(v.z,revealAge(1,t,pace))
      const points=[0,2.7,5.4,8.1,10.8].map(dz=>v.point(x,lift+1.4,z+dz))
      assert.ok(points.some(q=>visible(v,q)),[w,h,t].join(', '))
      if(revealAge(1,t,pace)<8.5){
        const [cx,cy]=points[0]
        assert.ok(cx>.22*w&&cx<.78*w&&cy>.26*h&&cy<.74*h,'The front must stay in the middle of the shot')
      }
    }
  }
})

test('The folded street is continuous at both tangents and its ceiling is visible',()=>{
  for(const [w,h] of screens)for(const pace of [OPENING,FOLLOWING]){
    const v=camera(3,pace,pace.length,w,h)
    v.fold=true
    const edge=v.z+10,top=edge+Math.PI*15
    assert.ok(visible(v,v.point(0,0,top)))
    for(const z of [edge,top]){
      const [x,y]=v.vertex(0,0,z)
      for(const d of [-.0001,.0001]){
        const [a,b]=v.vertex(0,0,z+d)
        assert.ok(Math.hypot(a-x,b-y)<.001)
      }
    }
    const pt=v.point(0,0,top)
    v.fold=false
    const ref=v.point(0,30,edge)
    assert.ok(Math.hypot(pt[0]-ref[0],pt[1]-ref[1])<.001)
  }
})

test('The end of the 32 m walk frames the planet, rising coach, wheel and folded roof',()=>{
  for(const [w,h] of screens)for(let id=0;id<4;id++){
    const {yaw,tilt}=arrivalView(id,ROUTE,11)
    const v=new View()
    const pitch=id===3?tilt-.15:id===1?tilt-.19:0
    v.aim(-1.02,1.62,ROUTE,yaw,tilt-pitch,w,h,pitch)
    const bus=submerged(27.3,11)
    v.fold=id===3
    const centers=[
      [v.x+100*Math.sin(-.922),v.y+25.4,v.z+100*Math.cos(-.922)],
      [bus.x,bus.lift+1,bus.z+8.1],
      [-10.3,9.35,34],[0,0,v.z+10+15*Math.PI]
    ]
    assert.ok(visible(v,v.point(...centers[id])),[w,h,id].join(', '))
  }
})
