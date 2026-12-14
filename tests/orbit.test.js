import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sampleSphere,opticalDepth} from '../dist/orbit.js'
import {longitude,skyStrip,drift,cloudsAlpha,skyHeight} from '../dist/skyfield.js'
import {tideState} from '../dist/tide.js'

test('The air deck and belts are complete WebP materials, less than 1 MiB combined',()=>{
  let size=0
  for(const name of ['belts','clouds']){
    const data=readFileSync(new URL('../dist/assets/'+name+'.webp',import.meta.url))
    assert.equal(data.toString('ascii',0,4),'RIFF')
    assert.equal(data.toString('ascii',8,12),'WEBP')
    assert.equal(data.readUInt32LE(4)+8,data.length)
    size+=data.length
  }
  assert.ok(size>0&&size<1024*1024)
})
test('Spherical coordinates, projected illumination and ring shadows remain bounded',()=>{
  assert.equal(sampleSphere(1,1),null)
  let shadowed=0,lit=0,dark=0
  for(let i=-64;i<=64;i++)for(let j=-64;j<=64;j++){
    const p=sampleSphere(i/64,j/64)
    if(!p)continue
    for(const k of ['u','v','z','shadow'])assert.ok(p[k]>=0&&p[k]<=1)
    if(p.shadow>.5&&p.mu>0)shadowed++
    if(p.mu>.5)lit++
    if(p.mu<0)dark++
  }
  assert.ok(shadowed&&lit&&dark)
  assert.ok(sampleSphere(-.5,0).mu>sampleSphere(.5,0).mu)
  assert.ok(opticalDepth(1.87)<.1&&opticalDepth(1.7)>.9&&opticalDepth(2.075)>.9)
  assert.equal(opticalDepth(2.6),0)
})
test('Neither the end of the tide nor a complete turn jumps the cloud layer',()=>{
  const end=tideState(1)
  assert.equal(cloudsAlpha(tideState(0)),0)
  assert.equal(cloudsAlpha(end),cloudsAlpha(null))
  for(let t=0;t<180;t+=.3){
    const a=drift(t,end)
    assert.equal(a,drift(t,null))
    assert.ok(Math.abs(longitude(a+2*Math.PI,a))<1e-8)
  }
})
test('The light renderer reuses the sky when stationary, updating on rotation and resize',()=>{
  let segments=0,frames=0
  const ctx={clearRect(){},drawImage(){segments++}}
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  try{
    const map={width:4096,height:768}
    const v={w:390,h:844,f:470,cy:505,yaw:-.91,c:{save(){},restore(){},drawImage(){frames++}}}
    const draw=()=>skyStrip(v,map,0,2*Math.PI,skyHeight,1)
    draw()
    let old=segments
    assert.ok(old>0)
    for(let i=0;i<15;i++)draw()
    assert.equal(segments,old)
    v.yaw+=.27;draw()
    assert.ok(segments>old)
    old=segments
    Object.assign(v,{w:1290,h:680,cy:315,f:636,economy:true})
    draw()
    assert.ok(segments>old)
    assert.equal(frames,18)
  }finally{delete globalThis.document}
})
