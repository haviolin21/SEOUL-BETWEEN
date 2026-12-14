import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Night} from '../dist/night.js'
import {AfterDark} from '../dist/afterdark.js'
import {Viaduct} from '../dist/viaduct.js'
import {Discovery} from '../dist/discovery.js'
import {destinations} from '../dist/sequence.js'
import {View} from '../dist/space.js'
import {Soundscape} from '../dist/sound.js'

// Real Three.js geometry and camera, with stand-ins for the canvas drawing API and GPU.
test('All four walks build finite geometry at all four dates and restore the display pass',()=>{
  const noop=()=>{}
  const ctx=new Proxy({globalAlpha:1,createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),canvas:{width:390,height:844}},
    {get:(o,k)=>o[k]??noop})
  const make=()=>({width:128,height:128,getContext:()=>ctx})
  globalThis.document={createElement:make}
  const target=[]
  const gl={capabilities:{getMaxAnisotropy:()=>8},setSize:noop,clear:noop,domElement:make(),
    setRenderTarget:t=>target.push(t),render:noop}
  const sky={gl,uniforms:Object.fromEntries(['yaw','focal','elapsed','level','res','district'].map(k=>[k,{}]))}
  const v=new View(ctx)
  const base={assets:{road:make(),concrete:make(),carriage:make(),cabins:make(),windows:make(),coach:make(),daybreak:make(),fair:make(),workrooms:make(),motorpool:make()},sky,v,side:make(),front:make(),deck:make()}
  try{
    for(let era=0;era<4;era++)for(let i=0;i<4;i++){
      base.era=era
      const n=new Night(base)
      if(i)n.set(i,era)
      const scene=i?new AfterDark(n):new Viaduct(base)
      if(i===3||i===1)assert.ok([...n.maps.keys()].some(key=>key.startsWith('workroom')))
      if(i===1){
        assert.equal(n.maps.get('tailgate0').width,660)
        if(era===3)assert.ok(n.maps.has('underframe'))
      }
      const childCount=scene.scene.children.length
      const geometries=new Set()
      scene.scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry)})
      assert.ok(geometries.size>3)
      for(const g of geometries){
        g.computeBoundingSphere()
        assert.ok(Number.isFinite(g.boundingSphere.radius))
        assert.equal(g.attributes.position.count,g.attributes.normal.count)
        assert.equal(g.attributes.position.count,g.attributes.uv.count)
        assert.equal(g.index.count%3,0)
      }
      for(let z of [0,31.99,32.01,81,180,370,1048,5020,0]){
        v.aim(-.8,1.62,z,z===180?Math.PI:0,.04,390,844)
        scene.draw(sky,v,z,8-z,false)
        assert.equal(target.at(-1),null)
        assert.equal(scene.deck.visible,true)
        const spans=scene.blocks.filter(s=>s.period&&s.group.visible)
        assert.ok(spans.length>6)
        const centers=spans.map(s=>s.z+(s.base??0)-s.group.position.z)
        assert.ok(centers.some(c=>c<z-55)&&centers.some(c=>c>z+55))
        assert.ok(Math.abs(-scene.deck.position.z-z)<17)
        assert.equal(scene.scene.children.length,childCount)
        if(!i&&era===3)assert.equal(scene.train.position.z,-22)
      }
      if(!i&&era===3){
        const past=new Viaduct({...base,era:1})
        v.aim(-.75,1.62,11,-.73,.12,390,844)
        scene.render({...base,relic:-9},v,8,-9,true,{radius:23,shock:.1,sun:1,pull:.12,flare:.13},past)
        for(const layer of [past,scene]){
          assert.equal(layer.uniforms.front.value,23)
          assert.equal(layer.uniforms.pass.value,0)
          assert.equal(layer.deck.visible,true)
          assert.equal(layer.train.position.z,9)
          assert.equal(layer.uniforms.river.value,scene.mirror.texture)
        }
        scene.render({...base,relic:-9},v,14,-9,false)
        assert.equal(scene.uniforms.front.value,0)
        assert.equal(scene.uniforms.tide.value.length(),0)
        past.dispose()
      }
      if(i&&era===destinations[i]){
        const p={z:38,rideTime:9,since:15,discovery:new Discovery(),fold:1}
        p.discovery.tick(i,era,p,18,1.82,false)
        n.immersionZ=0;n.hero={x:4,z:4,lift:5}
        for(const age of [0,3.6,5.5,14]){
          p.discovery.tick(i,era,p,age-p.discovery.age,1.82,false)
          v.aim(0,1.62,p.z,0,0,390,844)
          scene.render(n,v,age,age,p)
          assert.equal(scene.scene.children.length,childCount)
          if(i===2){
            assert.equal(scene.uniforms.blackout.value,p.discovery.level)
            const rides=scene.rides.filter(({hub})=>hub.visible&&-hub.position.z-hub.parent.position.z>p.z)
            assert.equal(rides.length,1)
            const {hub,rim,tent,canopy}=rides[0]
            assert.equal(hub.parent.visible,true)
            hub.traverse(o=>{if(o.isMesh)assert.equal(o.material.uniforms.coverage,rim)})
            tent.traverse(o=>{if(o.isMesh)assert.equal(o.material.uniforms.coverage,canopy)})
            assert.equal(scene.uniforms.coverage.value,1)
          }
          if(i===1&&age===5.5)assert.equal(scene.coaches.filter(({coach})=>coach.position.y>5.5).length,3)
        }
      }
      scene.dispose()
    }
  }finally{delete globalThis.document}
})
test('No train rumble in other places, in the distant future or while paused',()=>{
  const track=new Soundscape()
  const levels=[],value={setTargetAtTime:g=>levels.push(g)}
  track.a={currentTime:0};track.rail={gain:value};track.pan={pan:value};track.wind={gain:value}
  for(let [era,playing,place] of [[1,true,1],[1,true,2],[2,true,3],[3,true,0],[1,false,0]]){
    levels.length=0;track.tick(0,era,0,playing,place)
    assert.equal(levels[0],0)
  }
})

test('The Canvas terminal uses the empty coach side in the depot and underwater',()=>{
  const noop=()=>{}, side={},motorpool={},drawn=[]
  const c=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
    drawImage:img=>drawn.push(img)}, {get:(o,k)=>o[k]??noop})
  const make=()=>({getContext:()=>c})
  const v=new Proxy({z:0,tex:img=>drawn.push(img)},{get:(o,k)=>o[k]??noop})
  globalThis.document={createElement:make}
  try{
    const n=new Night({v,assets:{concrete:make(),road:make(),cabins:make(),coach:side,motorpool}})
    for(const age of [1,3]){
      n.set(1,age);drawn.length=0
      n.terminal(0,3)
      assert.equal(drawn.filter(x=>x===side).length,1)
      assert.ok(drawn.includes(n.maps.get('express')))
      assert.ok(drawn.includes(motorpool))
      assert.ok(drawn.includes(n.maps.get('tailgate4'))||drawn.includes(n.maps.get('tailgate3')))
    }
  }finally{delete globalThis.document}
})
