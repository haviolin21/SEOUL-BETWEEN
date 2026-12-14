import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {View} from '../dist/space.js'
import {submerged} from '../dist/depths.js'
import {nightAim,backdrops,crossings} from '../dist/nightsight.js'
import {printLift} from '../dist/pressroom.js'
import {fireworks} from '../dist/reveals.js'

const screens=[[320,568],[390,844],[960,720],[1440,810],[1920,820]]
function landing(id,w,h,age,speed=0){
  const p={x:0,y:1.62,z:47+age*speed,w,h}
  const {yaw,tilt}=nightAim(id,p,age,47,47+speed*4.1)
  const pitch=id===2?0:Math.max(0,tilt-(id===1?.19:.15))
  const v=new View()
  v.aim(p.x,p.y,p.z,yaw,tilt-pitch,w,h,pitch)
  return v
}

test('Three distinct panoramas have valid WebP headers and optional loading paths',()=>{
  const names=new Set()
  for(const [file,height] of backdrops.slice(1)){
    const data=readFileSync(new URL('../dist/assets/'+file+'.webp',import.meta.url))
    assert.equal(data.toString('ascii',8,12),'WEBP')
    assert.ok(data.length<800000&&height>=1.2)
    names.add(file)
  }
  assert.equal(names.size,3)
})
test('The coach is framed after a long approach on foot, at a run or from a stop',()=>{
  for(const [w,h] of screens)for(const speed of [0,1.82,4.75]){
    for(const age of [1.4,2.5,3.5,4.6,5.3]){
      const v=landing(1,w,h,age,speed)
      const coach=submerged(47+speed*4.1,age)
      const [x,y]=v.point(coach.x,coach.lift+1.8,coach.z+2.3)
      assert.ok(x>w*.12&&x<w*.88&&y>h*.14&&y<h*.85)
    }
  }
})
test('The lens can turn while the route continues and hands forward control back',()=>{
  for(let id=1;id<=3;id++){
    const p={w:1280,h:720,x:-1,y:1.62,z:130}
    assert.ok(crossings[id]>3.4)
    assert.equal(nightAim(id,p,-.44,0).finished,false)
    assert.equal(nightAim(id,p,6,130).finished,false)
    const end=nightAim(id,p,16,100)
    assert.ok(end.finished&&Math.abs(end.tilt)<.05&&end.yaw===0)
  }
})
test('The first park shell opens to the right of the rim and high above the path',()=>{
  for(const [w,h] of screens){
    const v=landing(2,w,h,1.1)
    v.c=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))})
    fireworks(v,1,false,true)
    const site=v.burstSites.get(0)
    const [x,y]=v.point(site.x,site.y,site.z)
    const rim=v.point(-3,9.2,v.z+34)
    assert.ok(x>rim[0]&&x<w*.8&&y>h*.1&&y<h*.49)
    assert.ok(site.size*v.f/(site.z-v.z)>.19*Math.min(w,h))
  }
})
test('The inverted roadway enters the frame without a manual tilt, including at running speed',()=>{
  for(const [w,h] of screens)for(const speed of [0,1.82,4.75]){
    const v=landing(3,w,h,4.6,speed)
    v.fold=true
    const [x,y]=v.point(0,.1,v.z+58)
    assert.ok(Math.abs(x-w*.5)<1&&y>.04*h&&y<h*.96)
    v.fold=false
    const actions=new Set()
    v.c=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??((...args)=>{
      actions.add(k)
      for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n))
      return {addColorStop(){}}
    })})
    printLift(v,{since:4.6,fold:1},12)
    assert.equal(v.fold,false)
    assert.ok(actions.has('fill'))
  }
})

test('The fireworks layer preserves the main draw context on rotation and scene changes',async()=>{
  const {Night}=await import('../dist/night.js')
  const main={},v=landing(2,390,844,1)
  v.c=main
  const calls=[]
  const ctx=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??((...args)=>{
    if(k==='stroke'||k==='clearRect')calls.push(k)
    return {addColorStop(){}}
  })})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  try{
    const n=new Night({v,assets:{}})
    n.id=2;n.era=0
    const layer=n.skyEffects({walking:true,since:1})
    assert.equal(v.c,main)
    assert.equal(layer.width,390)
    assert.ok(calls.includes('stroke'))
    v.aim(0,1.62,0,0,.25,1920,1080)
    assert.equal(n.skyEffects({walking:true,since:2,economy:true}),layer)
    assert.equal(layer.width,940)
    assert.equal(v.c,main)
    calls.length=0
    n.skyEffects({walking:true,since:4,discovery:{level:1}})
    assert.deepEqual(calls,['clearRect'])
    n.era=1
    assert.equal(n.skyEffects({}),null)
  }finally{delete globalThis.document}
})
