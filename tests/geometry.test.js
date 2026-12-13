import {test} from 'node:test'
import assert from 'node:assert/strict'
import {View} from '../dist/space.js'
import {years} from '../dist/horizon.js'
import {notes} from '../dist/bridge.js'

test('Camera has a continuous projection at the horizon, including behind the start',()=>{
  const view=new View()
  for(const yaw of [-Math.PI,-.67,0,.4,Math.PI]){
    view.aim(.25,1.62,80,yaw,.04,1363,936)
    let [x,y]=view.point(.25+Math.sin(yaw)*18,1.62,80+Math.cos(yaw)*18)
    assert.ok(Math.abs(x-681.5)<.001)
    assert.ok(Math.abs(y-view.cy)<.001)
    assert.equal(view.point(.25-Math.sin(yaw)*18,1.62,80-Math.cos(yaw)*18),null)
  }
})
test('Near clipping keeps texture coordinates finite',()=>{
  let view=new View()
  view.aim(0,1.6,0,0,0,390,844)
  let verts=view.clip([[-1,0,-1,0,0],[1,0,-1,1,0],[1,1,3,1,1],[-1,1,3,0,1]])
  assert.equal(verts.length,4)
  assert.ok(verts.flat().every(Number.isFinite))
})
test('Each marker has a different memory for each year',()=>{
  assert.equal(years.length,4)
  assert.equal(new Set(notes.flatMap(n=>n.text)).size,notes.length*years.length)
})
