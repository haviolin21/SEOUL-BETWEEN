import * as T from './vendor/three.module.min.js'
import {halo,rand,tau} from './horizon.js'

// Deflect a captured frame around a dark core. A tilted accretion disc, two lensed
// images of its far edge and free-falling star trails stay visible during the cut.
const lens=`
  varying vec2 vUv;
  uniform sampler2D frame;
  uniform vec2 aspect;
  uniform vec3 tint;
  uniform float progress, angle;
  float hash(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
    a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
  }
  float grain(vec2 p){
    vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(k),hash(k+vec2(1,0)),f.x),mix(hash(k+vec2(0,1)),hash(k+1.),f.x),f.y);
  }
  float flow(vec2 q){
    float g=grain(q)*.52;
    g+=grain(q*2.23)*.28;g+=grain(q*6.43)*.14;g+=grain(q*15.09)*.06;
    return g;
  }
  float disk(float r,float az,float t) {
    float m=1.-smoothstep(1.32,5.4,r);
    float spiral=az*3.4+7.*log(r+.02)-t*15./(r+.3);
    float f=flow(vec2(spiral,r*26.+grain(vec2(spiral*.85,r*8.))));
    float b=grain(vec2(az*5.-t*22.,r*114.));
    return m*m*(.24+2.14*f*f+.42*b)*smoothstep(1.01,1.36,r);
  }
  float dust(vec2 q,float t,float speed){
    vec2 cell=floor(q);
    float seed=hash(cell);
    vec2 z=fract(q)-.5;
    z.x+=.72*(hash(cell+19.)-.5);
    float s=length(z*vec2(1.,1./speed));
    return smoothstep(.87,1.,seed)*(1.-smoothstep(0.,.085,s))*(.6+.4*sin(seed*132.+t*7.));
  }
  void main(){
    float t=progress;
    float open=smoothstep(0.,.34,t);
    float plunge=smoothstep(.5,.929,t);
    float fade=1.-smoothstep(.77,.988,t);
    vec2 p=(vUv-.5)*aspect;
    float r=length(p)+.00001;
    float rad=.004+.159*open+.088*t*t+pow(plunge,3.)*length(aspect)*.67;
    float d=r/rad;
    float a=angle+.034*sin(t*5.);
    vec2 u=mat2(cos(a),-sin(a),sin(a),cos(a))*p/rad;
    float az=atan(u.y,u.x);
    float pull=smoothstep(.0,.35,t);
    float bend=pull*.72/(.42+d*d);
    vec2 dir=mat2(cos(bend),-sin(bend),sin(bend),cos(bend))*p;
    vec2 uv=.5+dir*(1.-.83*pull/(.24+d*d))/aspect;
    vec3 street=texture2D(frame,clamp(uv,.002,.998)).rgb;
    float sinking=smoothstep(.02,.43,t);
    vec2 dustUV=vec2(az,log(r+.06)-t*.62-plunge*1.15+.11*bend);
    float streak=1.+6.*sin(3.14159*plunge);
    float stars=dust(dustUV*vec2(85.,18.),t,streak)+dust(dustUV*vec2(177.,37.)-t*.32,t,streak)*.72;
    float cloud=flow(dir*6.+vec2(.09*t,bend*1.74));
    float light=exp(-abs(u.y+.21*sin(u.x))*.49);
    vec3 space=vec3(.006,.011,.028)+vec3(.09,.18,.36)*cloud*cloud*1.39+stars*vec3(.76,.88,1.2);
    space+=tint*pow(cloud,3.)*light*.76;
    vec3 color=mix(street,space,sinking);
    // Near side of the disc occludes the lower part of the event horizon.
    float rho=length(u*vec2(1.,5.9));
    float width=.028+.067*max(0.,d-1.);
    float h=abs(u.y);
    float arc=abs(length(vec2(u.x,u.y*(u.y>0.?.87:1.09)))-1.15);
    float band=disk(rho,atan(u.y*5.9,u.x),t);
    band*=u.y<0.?1.:smoothstep(.76,1.55,abs(u.x));
    float lensing=disk(arc*8.9+1.23,az,t)*(.43+.81*abs(sin(az)))*(u.y>0.?1.:.46);
    float rim=abs(d-1.0);
    float glow=exp(-rim*8.)*.43+exp(-rim*61.)*1.5+exp(-rim*298.)*2.84;
    float core=1.-smoothstep(.98,1.,d);
    color*=1.-core*open;
    float beam=exp(-h/(width+.071))*exp(-.42*abs(u.x))*(1.-core);
    float power=(band*2.18+lensing+glow+beam)*(.9-.39*cos(az));
    power+=.31*exp(-h*1.94)*exp(-d*.53)*(1.-core);
    vec3 fire=power*tint+vec3(.89,.94,1.)*pow(max(0.,power-.92),1.42)*.57;
    color+=fire*open*fade;
    if(t>=.5){
      vec2 inside=.5+p/aspect*(1.-.44*fade);
      vec3 other=texture2D(frame,inside).rgb;
      float reveal=(1.-smoothstep(.59,1.014,d))*smoothstep(.50,.757,t);
      color=mix(color,other,max(reveal,1.-fade));
      color+=tint*.39*exp(-abs(t-.79)*21.);
    }
    gl_FragColor=vec4(color+(hash(gl_FragCoord.xy)-.5)*.012,1.);
  }
`


export class Passage{
  constructor(sky){
    this.sky=sky
    this.frame=document.createElement('canvas')
    this.texture=new T.CanvasTexture(this.frame)
    this.texture.generateMipmaps=false
    this.texture.minFilter=T.LinearFilter
    this.scene=new T.Scene()
    const uniforms=this.u={frame:{value:this.texture},aspect:{value:new T.Vector2()},tint:{value:new T.Vector3()},progress:{value:0},angle:{value:0}}
    this.scene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:lens,depthTest:false,depthWrite:false
    })))
  }
  capture(canvas){
    const f=this.frame
    if(f.width!==canvas.width||f.height!==canvas.height){f.width=canvas.width;f.height=canvas.height}
    f.getContext('2d').drawImage(canvas,0,0)
    this.texture.needsUpdate=true
    this.color="#ff9c45"
    this.u.angle.value=.217
    this.u.tint.value.fromArray(this.color.slice(1).match(/../g).map(s=>parseInt(s,16)/255))
  }
  draw(c,w,h,t){
    let gl=this.sky.gl
    if(gl){
      const scale=Math.min(1,Math.sqrt(1730000/(w*h)),c.canvas.width/w)
      const W=Math.round(w*scale),H=Math.round(h*scale)
      if(gl.domElement.width!==W||gl.domElement.height!==H)gl.setSize(W,H,false)
      this.u.aspect.value.set(w,h).divideScalar(Math.min(w,h))
      this.u.progress.value=t
      gl.render(this.scene,this.sky.cam)
      if(this.sky.gl){c.drawImage(gl.domElement,0,0,w,h);return}
    }
    this.canvasPass(c,w,h,t)
  }
  canvasPass(c,w,h,t){
    const m=Math.min(w,h),span=Math.hypot(w,h),random=rand(684)
    const r=m*(.01+.19*Math.min(1,t*3)) + span*Math.max(0,t-.54)**2*4.4
    c.save();c.fillStyle='#020510';c.fillRect(0,0,w,h)
    if(t<.5){c.globalAlpha=Math.max(0,1-t*3);c.drawImage(this.frame,0,0,w,h);c.globalAlpha=1}
    c.translate(w/2,h/2);c.rotate(-this.u.angle.value)
    for(let i=0;i<620;i++){
      const a=random()*tau,d=span*(random()+t*.17)%span
      c.fillStyle=i%3?'#fffaff':'#9bd5ff';c.globalAlpha=Math.min(1,t*4)*random()
      c.fillRect(d*Math.cos(a),d*Math.sin(a),1.35,1.35)
    }
    halo(c,0,0,4*r,this.color,Math.min(1,4*t),.27)
    c.globalAlpha=Math.min(1,5*t)
    c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle='#000';c.fill()
    c.shadowColor=this.color;c.shadowBlur=13
    for(let i=0;i<94;i++){
      const a=random(),q=random()*6.28+t*7
      c.beginPath();c.strokeStyle=i%4?this.color:'#fffbda';c.globalAlpha=(1-a)*Math.min(1,t*4)
      c.lineWidth=1.2+random()*2
      if(i%2)c.ellipse(0,0,r*(1+a*.38),r*(1+a*.31),0,q,q+2.4)
      else c.ellipse(0,0,r*(1.3+a*2.3),r*(.12+a*.26),0,0,Math.PI)
      c.stroke()
    }
    c.restore()
    if(t>=.5){
      c.save();c.beginPath();c.arc(w/2,h/2,r*.979,0,tau);c.clip()
      c.globalAlpha=Math.min(1,(t-.5)*4);c.drawImage(this.frame,0,0,w,h);c.restore()
    }
  }
}
