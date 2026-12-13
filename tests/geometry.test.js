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

import {places} from '../dist/stories.js'
import {Soundscape} from '../dist/sound.js'
test('Four chapters link to 12 stops with 48 distinct memories',()=>{
  assert.deepEqual(places.map(place=>place.slug),['jamsil','terminal','park','euljiro'])
  for(let place of places){
    assert.deepEqual(place.notes.map(n=>n.at),[5,16,27])
    assert.ok(place.notes.every(n=>n.text.length===4&&n.text.every(Boolean)))
  }
  assert.equal(new Set(places.flatMap(p=>p.notes.flatMap(n=>n.text))).size,48)
})
test('Every sound source starts before its stop time is scheduled',()=>{
  const param={setValueAtTime(){},exponentialRampToValueAtTime(){}}
  function node(){
    let at
    return {
      connect(dest){return dest},disconnect(){},frequency:param,gain:param,
      start(t){at=t},stop(t){assert.ok(t>at)}
    }
  }
  const sound=new Soundscape()
  sound.a={currentTime:23,createOscillator:node,createGain:node,createBufferSource:node,createBiquadFilter:node}
  sound.out=node()
  sound.step(false,0);sound.step(true,4);sound.shift()
  for(let chapter of [1,2,3]){sound.cue(chapter);sound.shift(2.55,chapter)}
})
