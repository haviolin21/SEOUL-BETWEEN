import {offsetNear} from './route.js'
import * as T from './vendor/three.module.min.js'
import {vertex,fragment,nocturne} from './light.js'

const blank={},rgb=new Map()
function color(s){
  if(!rgb.has(s)){
    const i=parseInt(s.slice(1),16)
    rgb.set(s,[(i>>16)/255,(i>>8&255)/255,(i&255)/255])
  }
  return rgb.get(s)
}
export const vector=([x,y,z])=>new T.Vector3(x,y,-z)
// World coordinates in metres, +z along the walk. Group faces by map and by span.
export class Batch{
  constructor(stage,parent=stage.scene){
    this.stage=stage;this.parent=parent;this.trays=new Map()
  }
  quad(a,b,c,d,col,style=0,img=blank,U=1,V=1){
    let tray=this.trays.get(img)
    if(!tray){tray={position:[],normal:[],tint:[],finish:[],uv:[],index:[]};this.trays.set(img,tray)}
    let i=tray.finish.length
    const A=vector(a),B=vector(b),C=vector(c),D=vector(d),t=color(col)
    const n=B.clone().sub(A).cross(D.clone().sub(A)).normalize()
    for(const p of [A,B,C,D]){
      tray.position.push(p.x,p.y,p.z);tray.normal.push(n.x,n.y,n.z)
      tray.tint.push(...t);tray.finish.push(style)
    }
    tray.uv.push(0,V,U,V,U,0,0,0)
    tray.index.push(i,i+1,i+2,i,i+2,i+3)
  }
  box(x,y,z,w,h,l,c,style=0){
    const a=x-w/2,b=x+w/2,u=y+h/2,v=y-h/2,m=z-l/2,n=z+l/2
    const A=[a,u,m],B=[b,u,m],C=[b,v,m],D=[a,v,m],E=[a,u,n],F=[b,u,n],G=[b,v,n],H=[a,v,n]
    this.quad(A,B,C,D,c,style);this.quad(F,E,H,G,c,style)
    this.quad(E,A,D,H,c,style);this.quad(B,F,G,C,c,style)
    this.quad(E,F,B,A,c,style);this.quad(D,C,G,H,c,style)
  }
  rod(a,b,r,c,style=1,segments=6,end=r){
    const p=new T.Vector3(...a),q=new T.Vector3(...b)
    const d=q.clone().sub(p).normalize()
    const u=d.clone().cross(Math.abs(d.y)>.96?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
    const v=d.clone().cross(u)
    let A,B
    for(let i=0;i<=segments;i++){
      let t=i*2*Math.PI/segments
      const radial=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t))
      let C=p.clone().addScaledVector(radial,r).toArray(),D=q.clone().addScaledVector(radial,end).toArray()
      if(i)this.quad(A,B,D,C,c,style)
      A=C;B=D
    }
  }
  sign(img,x,y,z,w,h,style=0,reverse=false){
    let a=x-w*.5,b=x+w*.5
    if(reverse)[a,b]=[b,a]
    this.quad([a,y+h,z],[b,y+h,z],[b,y,z],[a,y,z],'#ffffff',style,img)
  }
  side(img,x,y,z,w,h,style=0,reverse=false){
    let a=z,b=z+w
    if(reverse)[a,b]=[b,a]
    this.quad([x,y+h,a],[x,y+h,b],[x,y,b],[x,y,a],'#ffffff',style,img)
  }
  finish(){
    for(const [img,tray] of this.trays){
      const g=new T.BufferGeometry()
      for(let [key,n] of Object.entries({position:3,normal:3,tint:3,finish:1,uv:2})){
        g.setAttribute(key,new T.Float32BufferAttribute(tray[key],n))
      }
      g.setIndex(tray.index)
      const mesh=new T.Mesh(g,this.stage.material(img===blank?null:img))
      this.parent.add(mesh)
    }
    this.trays.clear()
  }
}

export class Stage{
  constructor(renderer,assets,era,district=0){
    this.district=district
    this.gl=renderer
    this.maps=new Map();this.materials=new Map()
    this.scene=new T.Scene()
    this.era=era
    this.lamps=[]
    this.wild=era===3
    this.shaft=new T.Vector3(-.626,this.wild?.35:.141,-.781).normalize()
    if(!district&&era===1&&assets.daybreak)this.shaft.set(-.664,.124,-.748).normalize()
    this.uniforms={
      tide:{value:new T.Vector4()},front:{value:0},
      skyMap:{value:null},coverage:{value:1},
      carLight:{value:new T.Vector3()},candle:{value:0},blackout:{value:0},omen:{value:0},fire:{value:0},sway:{value:1},fold:{value:1},district:{value:district},sun:{value:this.shaft},clock:{value:0},head:{value:0},age:{value:era},pass:{value:0},
      road:{value:this.map(assets.road)},grain:{value:this.map(assets.concrete)},
      toLight:{value:new T.Matrix4()},depthAtlas:{value:null},river:{value:null},dims:{value:new T.Vector2()},level:{value:.5},
      mist:{value:this.wild?new T.Vector3(.63,.8,.82):new T.Vector3(.87,.76,.68)},
      sunlight:{value:[new T.Vector3(1.37,.79,.46),new T.Vector3(1.36,.97,.61),new T.Vector3(1.24,.79,.79),new T.Vector3(1.02,1.01,.75)][era]}
    }
    if(!district)this.shadow=new T.WebGLRenderTarget(2048,2048,{depthTexture:new T.DepthTexture(2048,2048)})
    this.mirror=new T.WebGLRenderTarget(2,2)
    this.lightCam=new T.OrthographicCamera(-19,19,14,-14,.1,109)
    this.refCam=new T.PerspectiveCamera()
    this.center=-1000
  }
  map(img){
    if(!this.maps.has(img)){
      let t=img?new T.CanvasTexture(img):new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
      if(img){
        t.anisotropy=Math.min(8,this.gl.capabilities.getMaxAnisotropy())
        t.wrapS=t.wrapT=T.RepeatWrapping
      }
      t.needsUpdate=true;this.maps.set(img,t)
    }
    return this.maps.get(img)
  }
  material(img){
    if(!this.materials.has(img)){
      const mat=new T.ShaderMaterial({uniforms:{...this.uniforms,atlas:{value:this.map(img)}},
        side:T.DoubleSide,vertexShader:vertex,fragmentShader:this.district?nocturne:fragment})
      this.materials.set(img,mat)
    }
    return this.materials.get(img)
  }
  illuminate(v){
    const z=Math.round((v.z+8*Math.cos(v.yaw))/10)*10
    if(this.center===z)return
    this.center=z
    const gl=this.gl,L=this.lightCam,u=this.uniforms
    L.position.set(0,2,-z).addScaledVector(this.shaft,54)
    L.lookAt(0,2,-z);L.updateMatrixWorld()
    u.toLight.value.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse)
    u.pass.value=2;u.depthAtlas.value=null
    gl.setRenderTarget(this.shadow);gl.clear();gl.render(this.scene,L)
    u.depthAtlas.value=this.shadow.depthTexture
  }
  prepare(sky,v,t,head,economy){
    const gl=this.gl,u=this.uniforms
    let w=v.c.canvas.width,h=v.c.canvas.height
    if(gl.domElement.width!==w||gl.domElement.height!==h)gl.setSize(w,h,false)
    const a=sky.uniforms
    u.skyMap.value=sky.tex
    a.district.value=this.district;a.yaw.value=v.yaw;a.focal.value=v.f;a.level.value=v.cy;a.elapsed.value=t;a.res.value=new T.Vector2(v.w,v.h)
    u.clock.value=t;u.head.value=head;u.dims.value.set(w,h);u.level.value=1-v.cy/v.h
    if(this.train&&!this.wild)this.train.position.z=-head
    // Move spans only while they are beyond the fog on both sides. A
    // full road texture period keeps the paving fixed under the visitor.
    const tile=this.district===3?12:this.district?504/38:510/31.35
    const base=Math.floor(v.z/tile)*tile
    this.deck.position.z=-base
    if(this.remote)this.remote.position.z=-base
    for(const s of this.blocks){
      const shift=s.period?offsetNear(s.z,v.z,s.period):0
      s.group.position.z=(s.base??0)-shift
      s.group.visible=s.moving||Math.abs(s.z+shift-v.z)<(s.group.userData.range??(economy?72:96))
    }
    gl.autoClear=false
    this.deck.visible=false
    if(!this.district)this.illuminate(v)
  }
  draw(sky,v,t,head,economy=false,past=null){
    const gl=this.gl,r=this.refCam
    this.prepare(sky,v,t,head,economy)
    // Only during the travelling boundary. Both dates use the very same
    // view, depth buffer, reflection plane and sunlight clock.
    if(past)past.prepare(sky,v,t,head,economy)
    const layers=past?[this,past]:[this]
    const w=v.c.canvas.width,h=v.c.canvas.height
    let scale=economy?.25:this.wild?.6:.38
    this.mirror.setSize(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)))
    r.copy(v.camera);r.position.y=-v.y;r.updateMatrixWorld()
    gl.setRenderTarget(this.mirror);gl.clear()
    gl.render(sky.scene,sky.cam)
    for(const layer of layers){
      layer.uniforms.pass.value=1;layer.uniforms.river.value=null
      gl.render(layer.scene,r)
    }
    gl.setRenderTarget(null);gl.clear()
    gl.render(sky.scene,sky.cam)
    for(const layer of layers){
      layer.deck.visible=true
      layer.uniforms.river.value=this.mirror.texture
      layer.uniforms.pass.value=0
      gl.render(layer.scene,v.camera)
    }
    gl.autoClear=true
    v.c.drawImage(gl.domElement,0,0,v.w,v.h)
  }
  dispose(){
    const geo=new Set()
    this.scene.traverse(m=>{if(m.geometry)geo.add(m.geometry)})
    for(const g of geo)g.dispose()
    for(const m of this.materials.values())m.dispose()
    for(const t of this.maps.values())t.dispose()
    this.shadow?.dispose();this.mirror.dispose()
  }
}
