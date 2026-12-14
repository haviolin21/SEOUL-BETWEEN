import {satellites} from './orbit.js'
import {centre,starlight,canvas,gradient,halo,rand,tau} from './skyfield.js'
import * as T from './vendor/three.module.min.js'
export const years=[2000,2026,2050,2126]
export {canvas,gradient,halo,rand,tau,clamp} from './skyfield.js'
const W=8192,H=1240,F=W/tau
const palettes=[
 ['#161a39','#394468','#aa8291','#ffa96d','#f08e63','#ffc37a'],
 ['#243e66','#69859c','#dfb99e','#ffd19a','#ffbe80','#ffb076'],
 ['#111630','#342e67','#9167ad','#fd968e','#ff8492','#66eaff'],
 ['#1a628c','#55a8ca','#b3d9df','#ffe3b5','#ecd4a6','#ddffc2']
]
// The skyline is a cylindrical environment in angular coordinates. Near objects use real metres.
// Register the dawn plate on the cylindrical horizon, matching the crown
// to the same bearing as the other years. The river is rendered separately.
function dawn(c,image){
  const scale=1.23,bank=759,spire=1092,margin=526
  const w=Math.round(image.width*scale),h=Math.round(bank*scale)
  const plate=canvas(w+2*margin,h),layer=plate.getContext('2d')
  layer.drawImage(image,0,0,image.width,bank,margin,0,w,h)
  // Continue the peripheral buildings until they dissolve into the full 360° sky.
  layer.save();layer.scale(-1,1)
  layer.drawImage(image,0,0,margin/scale,bank,-margin,0,margin,h)
  layer.drawImage(image,image.width-margin/scale,0,margin/scale,bank,-plate.width,0,margin,h)
  layer.restore()
  layer.globalCompositeOperation='destination-in'
  const fade=layer.createLinearGradient(0,0,plate.width,0)
  for(const [x,a] of [[0,0],[margin*.86,1],[w+margin*1.26,1],[plate.width,0]]){
    fade.addColorStop(x/plate.width,'rgba(0,0,0,'+a+')')
  }
  layer.fillStyle=fade;layer.fillRect(0,0,plate.width,h)
  layer.fillStyle=gradient(layer,0,h,[[0,'#0000'],[.17,'#000'],[1,'#000']])
  layer.fillRect(0,0,plate.width,h)
  c.drawImage(plate,Math.round(W/2-F*.314-spire*scale-margin),H-h)
}
export function horizon(era,asset,daybreak){
  let pic=canvas(W,H),c=pic.getContext('2d',{alpha:false}),r=rand(19471),p=palettes[era]
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const sky=gradient(c,H-1130,H,[[0,p[0]],[.48,p[1]],[.77,p[2]],[.93,p[3]],[1,p[4]]])
  rect(0,0,W,H,sky)
  const sun=W*.5-F*.675,sy=H-(era===3?449:191)
  halo(c,sun,H-82,1170,'#ffac72',era===3?.29:.7,.58)
  halo(c,sun,sy,570,'#ffcd8f',.83,.76)
  c.globalCompositeOperation='soft-light';c.globalAlpha=.85
  const start=Math.round(sun-.605*W)
  for(let i=-1;i<=1;i++)c.drawImage(asset,start+W*i,H-1700,W,1700)
  c.globalCompositeOperation='source-over';c.globalAlpha=1
  // Long wind-swept cloud filaments.
  for(let j=0;j<185;j++){
    let x=r()*W,y=H-50-r()**1.5*490,s=48+r()*425
    for(let k=0;k<20;k++){
      halo(c,x+r()*s,y+r()*16,16+s*r()*.55,j%2?'#21294c':'#ffd2bd',.006+r()*.047,.024+r()*.065)
    }
  }
  halo(c,sun,sy,208,'#ffe0a1',.74);halo(c,sun,sy,65,'#ffedb1',.96)
  c.fillStyle='#fff8d7';c.beginPath();c.arc(sun,sy,14,0,tau);c.fill()
  for(let i=0;i<1600;i++){
    let x=r()*W,y=H-240-r()*800
    rect(x,y,1+r(),1+r(),'rgba(255,250,244,'+(r()*Math.min(1,(H-y-240)/720))+')')
  }
  function land(base,h,col,step,rough){
    c.beginPath();c.moveTo(0,H)
    for(let x=0;x<=W+step;x+=step){
      let z=(Math.sin(x*.006+base)+.6*Math.cos(x*.012)+.28*Math.sin(.023*x)+.14*Math.cos(.063*x))*.42
      c.lineTo(x,H-base-h*(.5+z)-rough*r())
    }
    c.lineTo(W,H);c.fillStyle=col;c.fill()
  }
  land(45,82,'#866f87a8',3,3);land(26,62,era===3?'#465d63b0':'#505779b0',2,4)
  function light(x,y,s,col,a){
    halo(c,x,y,s*5,col,a);rect(x-s/2,y-s/2,s,s,'#fff2c6')
  }
  function tower(x,y,h){
    c.save();c.translate(x,y);c.scale(h/400,h/400)
    const half=t=>39-30*t**1.85
    const path=new Path2D()
    for(let i=0;i<=100;i++)path.lineTo(-half(i/100),-i*4)
    path.lineTo(-2,-379);path.lineTo(8,-397)
    for(let i=99;i>=0;i--)path.lineTo(half(i/100),-i*4)
    c.save();c.clip(path)
    let g=c.createLinearGradient(-40,0,40,0)
    ;['#eb9783','#986e7c','#695870','#455877','#344364','#263555','#5b6076'].forEach((v,i)=>g.addColorStop(i/6,v))
    rect(-43,-402,86,410,g)
    for(let j=0;j<124;j++){
      let t=j/124,w=half(t),y=-j*3.16
      rect(-w,y,w*2,.8,'#1a223e91')
      for(let i=-w+1;i<w;i+=2.9)if(r()>.71&&era!==3)rect(i,y,1.8,1.18,r()>.48?'#ffd993ab':'#b2ddffc9')
    }
    for(let k=-9;k<=9;k++){
      c.beginPath()
      for(let i=0;i<=60;i++)c.lineTo(k/9*half(i/60),-400*i/60)
      c.strokeStyle=k===-9?'#ffdfb8':'#cfe6ff55';c.lineWidth=.84;c.stroke()
    }
    if(era!==3){
      for(let y of [-361,-284,-207,-134,-127]){
        rect(-40,y,80,1.1,'#fff4cc');rect(-40,y-2,80,1.4,'#333651')
      }
      rect(-34,-400,68,62,gradient(c,-400,-338,[[0,'#ffd9d9'],[.35,era===2?'#3af3ff':'#f29eab'],[1,'#e770aa00']]))
      rect(-8,-399,1,53,'#ffebc9');rect(7,-398,1,53,'#ffebc9')
    }
    c.restore()
    if(era!==3){light(-9,-399,2.5,'#ff5544',1);light(9,-396,2,'#ff5544',1);halo(c,0,-369,32,'#ffb3a4',.2)}
    c.restore()
  }
  function district(depth){
    let x=-10
    while(x<W){
      let w=10+r()*32,h=(19+r()**2*87)*[1,.87,.61][depth]
      if(era===0)h*=.62
      if(era===2&&r()<.16)h+=60+r()*142
      if(era===3)h*=.82
      const y=H-h-9+depth,glass=r()<.3
      const col=[['#67576c','#735d71','#665974'],['#3a435e','#554e67','#49516c'],['#25364c','#34425a','#2d3a54']][depth][Math.floor(r()*3)]
      rect(x,y,w,h,col);rect(x,y,w*.25,h,'#141e3855')
      rect(x+w*.87,y,w*.13,h,'#f0a38035')
      rect(x+w*.03,y-r()*5,w*.77,6,col)
      if(h>65){
        rect(x+w*.55,y-11,1,14,col)
        if(era!==3&&r()<.72)halo(c,x+w*.55,y-11,3,'#ff7859')
      }
      if(era===2&&h>120){
        rect(x,y,1.6,h,'#9ffbff');rect(x,y,w,2,'#ffbce8')
        halo(c,x,y,20,'#9aefff',.56)
      }
      for(let j=4;j<h;j+=3.8){
        if(glass)rect(x+1,y+j,w-1,.7,'#16193340')
        for(let i=2;i<w-1;i+=4.5){
          if(r()<(era===3?.012:.26)){
            let hue=['#ffc47c','#ffe2aa','#c0dcff','#adc7f5','#ffbc73'][Math.floor(r()*5)]
            c.globalAlpha=.34+r()*.65
            rect(x+i,y+j,1+r()*1.55,1.5,hue)
            c.globalAlpha=1
          }
        }
      }
      x+=w*(.89+r()*.65)
    }
  }
  district(0)
  if(era!==0)tower(W*.5-F*.314,H-5,era===3?326:380)
  district(1)
  if(era===2){
    for(let j=0;j<2;j++){
      let y=H-144+j*35
      rect(0,y,W,5,'#292f51');rect(0,y,W,1,'#9cffff')
      for(let x=0;x<W;x+=173)rect(x+j*70,y,3,144,'#343550')
    }
  }
  district(2)
  if(era===3){land(21,37,'#20464b',1,8);land(14,15,'#183e3f',1,12)}
  else land(8,6,'#192c41',1,6)
  rect(0,H-5,W,5,'#283042')
  if(era!==3)for(let x=3;x<W;x+=6+r()*22){
    let y=H-6-r()*5
    light(x,y,.75+r()*2.5,r()<.8?p[5]:'#a6daff',.72);rect(x,y,1,H-y,'#ffc5765c')
  }
  halo(c,sun,H,630,'#ffaf7a',.24,.34)
  const haze=era===3?'#a4dacc':era===1?'#ffdbab':'#ffd0c4'
  rect(0,H-370,W,370,gradient(c,H-370,H,[[0,haze+'00'],[.77,haze+(era===3?'55':'20')],[1,haze+'46']]))
  halo(c,sun,sy,660,'#ffdeb4',.45)
  halo(c,sun,sy,289,'#fff4ce',.67)
  c.fillStyle='#fffef1';c.beginPath();c.arc(sun,sy,15,0,tau);c.fill()
  if(era===1&&daybreak)dawn(c,daybreak)
  return pic
}
// Screen-space rays hit a cylindrical sky and reflect off a moving river surface.
const fragmentShader=`
  uniform sampler2D picture, shore, nightField;
  uniform vec2 fieldInfo;
  uniform sampler2D sparkMap;
  uniform float haveBank;
  uniform float yaw, focal, level, elapsed, district, era, still;
  uniform vec4 body, eclipse;
  uniform vec2 res;
  varying vec2 vUv;
  float noise(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
  float wave(vec2 p){
    vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(noise(i),noise(i+vec2(1,0)),f.x),mix(noise(i+vec2(0,1)),noise(i+vec2(1)),f.x),f.y);
  }
  ${satellites}
  void main(){
    vec2 d=(vUv*res-vec2(.5*res.x,res.y-level))/focal;
    float a=yaw+atan(d.x), y=d.y*inversesqrt(1.+d.x*d.x);
    float s=a/6.2831853+.5, v=y*1.05145;
    vec3 col;
    if(y>=0.){
      col=texture2D(picture,vec2(s,v)).rgb;
    }else{
      float z=-y;
      vec2 q=vec2(a*55.,log(.003+z)*78.);
      float n=wave(q+vec2(elapsed*.68,elapsed*1.5))-.5;
      n+=.65*(wave(q*2.21-vec2(elapsed*.4,elapsed*1.2))-.5);
      float b=wave(q*vec2(6.,10.)+elapsed)-.5;
      n*=1.-still*.97;b*=1.-still*.97;
      float scale=.18*sqrt(z)+.018;
      vec2 ref=vec2(s+n*.006*sqrt(z),abs(v*1.15+(n*2.+b*.41)*scale));
      col=texture2D(picture,ref,0.).rgb;
      vec3 lights=texture2D(picture,vec2(ref.x,.006)).rgb;
      col+=max(lights-.37,vec3(0.))*max(n+b*.48,0.)*1.9*exp(-z*9.);
      col=mix(col*vec3(.8,.87,.94),vec3(.025,.119,.194),.21+min(.69,z*1.33));
      col+=vec3((n*.13+b*.08)*(.45+z));
      // The sun's reflected path broadens toward the viewer as waves diverge.
      if(district<.5 && abs(era-1.)<.1){
        float across=sin(.5*(a+.726))*2.;
        float track=exp(-abs(across+n*.016)/(.009+.086*z));
        float glint=smoothstep(.15,.62,b+.57*n);
        col+=vec3(1.,.53,.17)*track*(.15+1.35*glint)*exp(-z*2.47)*(1.-still*.88);
        if(still>.01){
          float rip=wave(vec2(a*31.,z*287.+elapsed*1.37))-.5;
          vec2 pos=vec2(sin(a+.922),z*1.56-.254*cos(a+.922)+.038*rip)/.281;
          vec2 arc=mat2(.944,-.33,.33,.944)*pos;
          float r=length(arc*vec2(1.,5.33));
          float crescent=smoothstep(1.34,1.6,r)*(1.-smoothstep(2.18,2.34,r))*(1.-smoothstep(-.07,.02,arc.y));
          float grit=.39+.61*wave(vec2(r*91.,z*461.+elapsed));
          col+=vec3(1.,.85,.58)*crescent*grit*still*.77*smoothstep(.012,.052,z)*max(0.,cos(a+.922));
        }
      }
    }
    if(district>.5){
      bool park=abs(district-2.)<.2;
      vec3 twilight=park?vec3(.256,.129,.185):vec3(.038,.071,.148);
      float h=max(0.,y);
      vec3 sky=mix(twilight,vec3(.008,.02,.059),smoothstep(.0,.64,h));
      col=col*vec3(.147,.152,.204)+sky;
      vec2 m=vec2(sin(a-.072),h-.284);
      if(cos(a-.072)>0. && !(park&&era<.5)){
        col+=vec3(1.,.85,.58)*(.24*exp(-18.*length(m))+1.-smoothstep(.017,.018,length(m)));
      }
      float star=step(.99923,noise(floor(vec2(a,h)*570.)));
      col+=star*vec3(.55,.57,.51)*smoothstep(.08,.46,h);
      vec3 mist=era>2.5?vec3(.13,.24,.286):park?vec3(.245,.173,.25):vec3(.12,.167,.235);
      col=mix(mist,col,smoothstep(-.014,.041,y));
      if(district<1.5&&era>2.5){
        float caustic=wave(vec2(a*9.,4.*h+elapsed*.24));
        col=mix(vec3(.03,.105,.158),vec3(.084,.39,.424),smoothstep(.01,.74,h)*(.38+.62*caustic));
      }
      if(fieldInfo.x>0. && y>=0.){
        vec2 ray=vec2(s-fieldInfo.y/6.2831853,h/fieldInfo.x);
        col=texture2D(nightField,ray).rgb;
      }
      if(park && era<.5){
        vec4 ink=texture2D(sparkMap,vUv);
        col+=(1.-col)*ink.rgb*ink.a;
      }
    }else{
      vec3 haze=era>2.5?vec3(.63,.8,.82):vec3(.87,.76,.68);
      float distanceHaze=(1.-smoothstep(.012,.136,abs(sin(a))))*(1.-smoothstep(.012,.103,abs(y)));
      if(abs(era-1.)<.1)haze=vec3(.32,.35,.43);
      col=mix(col,haze,distanceHaze*(abs(era-1.)<.1?.72:.92));
    }
    if(district<.5 && eclipse.x>0.){
      float lastLight=exp(-abs(y-.077)*18.)*max(0.,cos(a+.68));
      vec3 night=col*vec3(.12,.22,.36)+vec3(.024,.046,.093);
      night+=vec3(.43,.183,.065)*lastLight*lastLight;
      col=mix(col,night,eclipse.x);
    }
    if(body.x>0. && district<.5){
      if(y>=0.)col=orbit(col,a,y);
      else{
        float wobble=wave(vec2(a*77.,y*242.+elapsed*1.7))-.5;
        float wake=wave(vec2(27.*a+elapsed*.19,73.*y-elapsed*1.01))-.5;
        col=mix(col,orbit(col,a+wobble*.013,-y+.037*wobble+.016*wake),.48+.19*wobble);
        float spill=exp(-abs(a+.79+.28*y+wake*.09)*5.6);
        col+=vec3(.97,.58,.31)*spill*(.075+.27*smoothstep(.16,.41,wake+.33*wobble));
      }
    }

    if(district<.5&&eclipse.x>0.&&cloudOpacity<.6){
      // Wisps break to either side of the planet. The same bearing controls
      // the opening in the water, scaled by the viewing angle.
      vec2 p=vec2(sin(a-body.y),abs(y)-body.z*cos(a-body.y));
      float split=.043+.322*body.x;
      float drift=abs(p.x)*1.71+.15*eclipse.w;
      vec2 uv=vec2(7.*p.x-sign(p.x)*1.6*body.x,17.*p.y+drift);
      float f=terrain(uv)+.1*wave(uv*13.);
      float seam=length(p*vec2(.89,1.3))-split-.137*(f-.5);
      float cloud=smoothstep(.22,.69,f)*smoothstep(-.018,.039,seam)*(1.-smoothstep(.05,.36,seam));
      float haze=smoothstep(.012,.101,abs(y))*max(0.,cos(a-body.y));
      float silver=exp(-abs(seam)*27.);
      vec3 bank=mix(vec3(.026,.054,.12),vec3(.26,.42,.56),f);
      col=mix(col,bank,haze*cloud*eclipse.x*(y<0.?.19:.87)*(1.-smoothstep(0.,.6,cloudOpacity)));
      col+=vec3(1.,.59,.28)*silver*f*haze*eclipse.z*.93*(1.-smoothstep(0.,.6,cloudOpacity));
    }
    if(district<.5)col+=vec3(.58,.80,1.)*eclipse.y*(.13+.83*exp(-abs(y-.1)*4.1));
    if(district<.5&&cloudOpacity>0.){
      float rip=y<0.?.034*(wave(vec2(a*83.,y*541.+elapsed))-.5):0.;
      col=lowCloud(col,a,y+rip);
    }
    // Register the far shore in front of the planet and behind the
    // bridge. Apply the same angular projection to the reflected view.
    if(district<.5&&haveBank>.5&&body.x>0.&&abs(y)<.388){
      float az=atan(sin(a+.314),cos(a+.314));
      float depth=abs(y);
      float b=0.;
      if(y<0.){
        b=(wave(vec2(a*82.,y*530.+elapsed*.89))-.5)*(1.-still*.97);
        az+=.012*b;
        depth*=1.04+.22*b;
      }
      vec2 uv=(vec2(1092.,0.)+1059.99*vec2(az,depth))/vec2(1983.,400.);
      vec4 town=texture2D(shore,uv);
      float light=smoothstep(5.04,9.04,eclipse.w);
      float glow=sin(3.14159*light);
      vec2 spot=vec2(1085.-17.*light,369.-236.*light);
      vec2 delta=uv*vec2(1983.,400.)-spot;
      vec3 lantern=vec3(1.,.66,.31)*(.12+.85*glow);
      vec3 wall=town.rgb*(1.-.52*eclipse.x);
      wall+=lantern*exp(-length(delta*vec2(.13,.057)));
      wall+=vec3(.32,.5,.68)*eclipse.y;
      col=mix(col,wall,town.a*body.x*(y<0.?.43+.19*b:1.));
      col+=lantern*exp(-length(delta*vec2(.012,.5)))*glow*.44;
    }
    gl_FragColor=vec4(col+(noise(gl_FragCoord.xy)-.5)*.012,1.);
  }`
export class Atmosphere{
  constructor(asset,daybreak,belts=null,clouds=null){
    this.daybreak=daybreak
    this.belts=belts;this.clouds=clouds
    this.zenith=starlight()
    this.asset=asset;this.frame=canvas(1,1);this.frame2D=this.frame.getContext('2d',{alpha:false})
    const target=canvas(1,1),gl=target.getContext('webgl2',{antialias:false,alpha:false})
    if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<8192)return
    try{
      const g=new T.WebGLRenderer({canvas:target,context:gl})
      this.uniforms=Object.fromEntries(['picture','yaw','level','elapsed','focal','res','district','era','still'].map(k=>[k,{value:0}]))
      const u=this.uniforms
      const imageMap=(img,repeat)=>{
        if(!img)return null
        const tex=new T.Texture(img)
        if(repeat)tex.wrapS=T.RepeatWrapping
        tex.needsUpdate=true
        return tex
      }
      u.nightField={value:null}
      u.sparkMap={value:null}
      u.fieldInfo={value:new T.Vector2()}
      u.zenith={value:imageMap(this.zenith,true)}
      u.vapor={value:imageMap(clouds,false)}
      u.winds={value:imageMap(belts,true)}
      u.hasWinds={value:belts?1:0}
      u.cloudAngle={value:centre}
      u.cloudOpacity={value:0}
      u.rotation={value:0}
      this.uniforms.shore={value:null}
      this.uniforms.haveBank={value:0}
      this.uniforms.body={value:new T.Vector4(0,-.922,.254,1)}
      this.uniforms.eclipse={value:new T.Vector4()}
      this.scene=new T.Scene();this.cam=new T.Camera()
      this.scene.add(new T.Mesh(new T.PlaneGeometry(2,2), new T.ShaderMaterial({
        depthWrite:false,depthTest:false,uniforms:this.uniforms,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader
      })))
      this.gl=g
      g.debug.onShaderError=()=>{this.gl=null}
      target.addEventListener('webglcontextlost',()=>this.gl=null)
    }catch{this.gl=null}
  }
  useField(image,height,drift,layer){
    if(!this.gl)return
    const {nightField,fieldInfo,sparkMap}=this.uniforms
    if(layer!==(sparkMap.value?.image??null)){
      sparkMap.value?.dispose()
      sparkMap.value=layer?new T.CanvasTexture(layer):null
      if(layer){
        sparkMap.value.generateMipmaps=false
        sparkMap.value.minFilter=T.LinearFilter
      }
    }
    if(layer)sparkMap.value.needsUpdate=true
    if(image!==nightField.value?.image){
      nightField.value?.dispose()
      nightField.value=null
      if(image){
        const tex=nightField.value=new T.Texture(image)
        tex.wrapS=T.RepeatWrapping;tex.needsUpdate=true
      }
    }
    fieldInfo.value.set(image?height:0,drift)
  }
  setBank(bank){
    this.bank=bank
    if(this.gl){
      this.uniforms.shore.value=new T.CanvasTexture(bank)
      this.uniforms.haveBank.value=1
    }
  }
  set(era){
    if(this.gl){
      this.uniforms.cloudOpacity.value=0
      this.uniforms.era.value=era
      this.uniforms.eclipse.value.set(0,0,0,0)
      this.uniforms.body.value.set(era===3?1:0,-.922,.254,1)
    }
    this.bearing=era===1&&this.daybreak?-.726:-.675
    this.image=horizon(era,this.asset,this.daybreak);this.old=''
    if(this.gl){
      this.tex?.dispose()
      this.tex=new T.CanvasTexture(this.image);this.tex.wrapS=T.RepeatWrapping
      this.tex.generateMipmaps=false;this.tex.minFilter=T.LinearFilter
      this.uniforms.picture.value=this.tex
    }
  }
  render(c,{yaw,f,cy,w,h},time,water=true){
    if(this.gl){
      const gl=this.gl
      const rw=Math.ceil(w),rh=Math.ceil(h)
      if(gl.domElement.width!==rw||gl.domElement.height!==rh)gl.setSize(rw,rh,false)
      const u=this.uniforms
      u.still.value=this.still||0;u.district.value=0;u.yaw.value=yaw;u.focal.value=f;u.level.value=cy;u.elapsed.value=time;u.res.value=new T.Vector2(w,h)
      gl.render(this.scene,this.cam)
      if(this.gl){c.drawImage(gl.domElement,0,0,w,h);return}
    }
    let k=[Math.round(yaw*f*3),f,Math.round(cy*3),w,h].join()
    if(k!==this.old){
      this.old=k
      const off=this.frame2D
      const scale=Math.min(1.5,devicePixelRatio)
      this.frame.width=Math.ceil(w*scale)+44; this.frame.height=Math.ceil(h*scale)
      off.fillStyle='#182b43';off.fillRect(0,0,this.frame.width,this.frame.height)
      for(let x=0;x<this.frame.width;x+=4){
        const d=((x+2-22)/scale-w/2)/f
        let a=yaw+Math.atan(d),u=((.5+a/tau)%1+1)%1*W
        const dw=4*F/(f*(1+d*d)*scale)
        let height=H*f*Math.sqrt(1+d*d)/F*scale
        const top=cy*scale-height
        // Extend the zenith of the panorama above a tall, tilted lens.
        if(top>0)off.drawImage(this.image,u-dw/2,0,dw,2,x,0,4.05,top+1)
        off.drawImage(this.image,u-dw/2,0,dw,H,x,top,4.05,height+.5)
      }
    }
    const s=Math.min(1.5,devicePixelRatio)
    c.drawImage(this.frame,22,0,w*s,h*s,0,0,w,h)
    if(!water)return
    const surface=Math.max(0,Math.floor(cy))
    c.fillStyle='#09223a';c.fillRect(0,surface,w,h-surface)
    c.globalAlpha=.72
    for(let y=surface;y<h;y++){
      let d=(y-cy)/f, t=time*.93, a=Math.sin(y*11.12+t)*Math.sin(7.017*y-.72*t)+Math.cos(y*.39+t)*.4
      a*=1-(this.still||0)*.97
      const sy=cy-f*Math.abs(d*1.14+.053*Math.sqrt(Math.abs(d)+.003)*a)-1
      if(sy>0)c.drawImage(this.frame,22+3.4*a,sy*s,w*s,s,0,y,w,1.15)
    }
    c.globalAlpha=1
    c.fillStyle=gradient(c,cy,cy+f*.42,[[0,'#12335325'],[1,'#011932ed']]);c.fillRect(0,surface,w,h-surface)
    const r=rand(92)
    let sunAngle=Math.atan2(Math.sin(this.bearing-yaw),Math.cos(this.bearing-yaw))
    if(Math.abs(sunAngle)<1.25){
      const sx=w/2+Math.tan(sunAngle)*f
      for(let i=0;i<340;i++){
        const d=r()**1.7, x=sx+(r()+r()+r()-1.5)*f*(.074+d*.17)
        c.globalAlpha=(1-d)*.47*r()*(1-(this.still||0))
        c.fillStyle=i%2?'#ffb577':'#ffd393'
        c.fillRect(x+Math.sin(time*1.3+i)*3,cy+d*f*.27,1+r()*(5+d*22),.65+r()*.95)
      }
      c.globalAlpha=1
    }
    c.save();c.globalAlpha=1-(this.still||0)*.93
    for(let i=0;i<2600;i++){
      let d=r()**2,x=r()*w+Math.sin(time*.83+i)*4
      c.fillStyle=i%3?'#142e4926':'#fff1d625'
      c.fillRect(x,cy+d*f*.52,2+r()*28*(d+.2),.4+d*1.1)
    }
    c.restore()
  }
}
