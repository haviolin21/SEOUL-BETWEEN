import {ease} from './sequence.js'
import {skyStrip,skyHeight} from './skyfield.js'

// Tangent rays and the reflected view share a sphere, its inclined ring
// plane and a distant atmosphere. No lighting is baked into the wind map.
export const satellites=`
  uniform sampler2D winds, vapor, zenith;
  uniform float hasWinds, cloudAngle, cloudOpacity, rotation;
  float terrain(vec2 q){
    return .50*wave(q)+.27*wave(q*2.17)+.14*wave(q*5.11)+.07*wave(q*13.7)+.02*wave(q*43.1);
  }
  const vec3 sunDir=vec3(-.912,.321,.256);
  const vec3 pole=vec3(0.,.9817,.1904);
  const vec3 ivory=vec3(1.,.853,.642);
  float dustBands(float r){
    float belt=smoothstep(1.24,1.52,r)*(1.-smoothstep(2.25,2.437,r));
    float gap=smoothstep(1.818,1.839,r)*(1.-smoothstep(1.917,1.929,r));
    float notch=smoothstep(2.186,2.193,r)*(1.-smoothstep(2.222,2.23,r));
    return belt*(1.-.91*gap)*(1.-.81*notch);
  }
  vec3 orbit(vec3 sky,float a,float y){
    float da=a-body.y;
    vec4 canopy=texture2D(zenith,vec2(.5+a/6.2831853,min(.9999,y/1.16)));
    vec3 col=mix(sky,canopy.rgb*(1.-eclipse.x*vec3(.31,.34,.34)),canopy.a);
    vec2 p=vec2(sin(da),y-body.z*cos(da))/(.281*body.w);
    if(cos(da)>.21){
      float r=length(p);
      vec2 q=mat2(.944,-.33,.33,.944)*p;
      float east=clamp(.55-.5*p.x,0.,1.);
      float outer=max(0.,r-1.);
      vec3 halo=mix(vec3(.2,.47,.79),ivory,east);
      col+=halo*(.07+.29*east)*(.55*exp(-outer*5.)+.45*exp(-outer*43.));
      if(r<1.003){
        // Orthographic limit of a distant sphere. Rotate into its equatorial
        // basis, then sample latitude and longitude, including the far limb.
        vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));
        float h=dot(n,pole);
        float longitude=atan(n.x,dot(n,vec3(0.,-.1904,.9817)));
        float latitude=asin(clamp(h,-1.,1.));
        float u=.5+(longitude+rotation*(1.-.28*h*h))/6.2831853;
        vec3 pigment=texture2D(winds,vec2(u,.5+latitude/3.14159265)).rgb;
        if(hasWinds<.5){
          float lace=terrain(vec2(longitude*6.,h*23.));
          pigment=mix(vec3(.17,.38,.61),vec3(.98,.84,.68),
            .5+.25*sin(36.*h+2.*lace)+.6*(lace-.5));
        }
        float mu=dot(n,sunDir);
        float lit=smoothstep(-.158,.23,mu);
        float ringHit=-h/dot(sunDir,pole);
        float shade=dustBands(length(n+sunDir*ringHit))*step(0.,ringHit);
        vec3 base=mix(pigment,vec3(.61,.716,.805),.237);
        float back=exp(-abs(h)*6.);
        vec3 dark=vec3(.016,.046,.098)+base*vec3(.08,.117,.163);
        dark+=vec3(.101,.083,.063)*back;
        vec3 light=base*vec3(1.16,1.068,.963)*(.19+.92*pow(max(.0,mu),.63))*(1.-.47*shade);
        vec3 face=mix(dark,light,lit);
        face+=vec3(.17,.26,.32)*pow(1.-n.z,2.);
        face+=halo*(.15+.58*east)*exp(-max(0.,1.-r)*99.);
        face=mix(face,vec3(.557,.594,.657),.38*(1.-smoothstep(.06,.3,y)));
        col=mix(col,face,1.-smoothstep(.998,1.003,r));
      }
      // Intersect the viewing ray with the ring plane. A second ray
      // from that point to the sun gives the planet's penumbra on the dust.
      vec3 rock=vec3(q,-q.y*5.15599);
      float ring=length(rock);
      if((q.y<0.||r>.999)&&ring<2.45&&ring>1.24){
        float along=max(.0,-dot(rock,sunDir));
        float distanceToSun=length(rock+along*sunDir);
        float shade=smoothstep(.915,1.08,distanceToSun);
        // Attenuate detail below one projected pixel, especially in
        // the foreshortened arcs and in the reflected view.
        float pixel=length(vec2(q.x,27.58*q.y))/max(.001,ring*.281*body.w*focal);
        float grains=mix(wave(vec2(ring*191.,3.)),.5,smoothstep(.0016,.007,pixel));
        float lane=mix(wave(vec2(ring*32.,0.)),.5,smoothstep(.013,.04,pixel));
        float bands=.47+.22*lane+.22*grains+.062*sin(97.*ring)*(1.-smoothstep(.013,.03,pixel));
        float ice=.42+.53*east;
        vec3 dust=mix(vec3(.51,.625,.755),vec3(1.1,.939,.742),smoothstep(1.31,1.68,ring));
        dust*=.71+.27*ice+.18*grains;
        dust=mix(dust,vec3(.45,.52,.67),smoothstep(.17,.34,q.y)*smoothstep(-.2,1.27,q.x)*.8);
        dust=mix(vec3(.149,.213,.292),dust,shade);
        float rings=(dustBands(ring-.31*pixel)+2.*dustBands(ring)+dustBands(ring+.31*pixel))*.25;
        col=mix(col,dust,rings*bands*(.71+.29*east));
      }
      float sunrise=exp(-abs(r-1.)*48.)*max(.04,-p.x)*eclipse.z;
      col+=vec3(.87,.48,.195)*sunrise;
      vec2 limb=p-vec2(-.967,.253);
      float leak=smoothstep(4.45,6.94,eclipse.w)*(1.-smoothstep(7.08,8.77,eclipse.w));
      col+=vec3(1.,.61,.32)*leak*(.46*exp(-length(limb)*4.1)+exp(-length(limb*vec2(2.1,54.))));
      col=mix(sky,col,smoothstep(.034,.131,y));
    }
    return mix(sky,col,body.x);
  }
  vec3 lowCloud(vec3 col,float a,float y){
    float x=atan(sin(a-cloudAngle),cos(a-cloudAngle));
    if(abs(x)>=1.36||abs(y)>1.02)return col;
    vec4 bank=texture2D(vapor,vec2(.5+x/2.72,abs(y)/1.02));
    float glint=exp(-length(vec2(x+.34,abs(y)-.34))*5.);
    vec3 silver=bank.rgb+vec3(.33,.19,.12)*glint*eclipse.z;
    return mix(col,silver,bank.a*cloudOpacity*(y<0.?.25:1.));
  }
`

// For devices without WebGL, integrate the same light and viewing angles
// once. Reuse the projected material for the reflection and the sky.
const R=418,W=2100,H=1140
let globe,ringsOnly,mask
const saturate=x=>Math.min(1,Math.max(0,x))
export function opticalDepth(r){
  const dust=ease(1.24,1.52,r)*(1-ease(2.25,2.437,r))
  const gap=ease(1.818,1.839,r)*(1-ease(1.917,1.929,r))
  const notch=ease(2.186,2.193,r)*(1-ease(2.222,2.23,r))
  return dust*(1-.91*gap)*(1-.81*notch)
}
function plate(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
}
export function sampleSphere(x,y){
  const d=1-x*x-y*y
  if(d<0)return null
  const z=Math.sqrt(d),north=.9817*y+.1904*z
  const lon=Math.atan2(x,.9817*z-.1904*y)
  const mu=-.912*x+.321*y+.256*z
  const distance=-north/.3638661
  const shadow=distance>0?opticalDepth(Math.sqrt(1+distance*(2*mu+distance))):0
  return {u:.5+lon/(2*Math.PI),v:.5-Math.asin(Math.min(1,Math.max(-1,north)))/Math.PI,z,north,mu,shadow}
}
function disk(belts){
  const face=plate(R*2,R*2),c=face.getContext('2d')
  const pixels=c.createImageData(R*2,R*2),out=pixels.data
  let source=null
  if(belts){
    const ctx=plate(belts.width,belts.height).getContext('2d')
    ctx.drawImage(belts,0,0)
    source=ctx.getImageData(0,0,belts.width,belts.height).data
  }
  for(let j=0;j<R*2;j++)for(let i=0;i<R*2;i++){
    const x=(i+.5)/R-1,y=1-(j+.5)/R
    const n=sampleSphere(x,y)
    if(!n)continue
    const {z,north,mu,shadow}=n
    const thermal=ease(-.158,.23,mu)
    const sun=(.19+.92*Math.pow(Math.max(0,mu),.63))*(1-.47*shadow)
    const ice=(1-z)**2,back=Math.exp(-Math.abs(north)*6)
    const east=saturate(.55-.5*(.944*x-.33*y))
    const k=(.15+.58*east)*Math.exp(-z*z*50)
    const off=4*(j*R*2+i)
    let red,green,blue
    if(source){
      const pos=4*(Math.min(belts.height-1,Math.floor(n.v*belts.height))*belts.width+
        Math.floor(n.u*belts.width)%belts.width)
      red=source[pos];green=source[pos+1];blue=source[pos+2]
    }else{
      const lace=.5+.25*Math.sin(north*36+Math.sin(n.u*51))+.17*Math.sin(north*89+Math.sin(n.u*95))
      red=43+206*lace;green=97+117*lace;blue=155+19*lace
    }
    red=.763*red+37;green=.763*green+43;blue=.763*blue+49
    out[off]=(4+.08*red+26*back)*(1-thermal)+1.16*red*sun*thermal+43*ice+(51+204*east)*k
    out[off+1]=(12+.117*green+21*back)*(1-thermal)+1.068*green*sun*thermal+66*ice+(120+98*east)*k
    out[off+2]=(25+.163*blue+16*back)*(1-thermal)+.963*blue*sun*thermal+82*ice+(201-37*east)*k
    out[off+3]=255*saturate(z*z*R*.85)
  }
  c.putImageData(pixels,0,0)
  return face
}
function makePlanet(shell,belts){
  const map=plate(W,H),c=map.getContext('2d')
  c.translate(W/2,H/2);c.rotate(-.336)
  let seed=31288
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  function bands(front){
    // At this inclination the sphere eclipses a short section of the
    // receding arc. Preserve the sky in both gaps between the main rings.
    const tint=c.createLinearGradient(-2.4*R,0,2.4*R,0)
    const colors=front?[[0,'#dabda4'],[.25,'#fff2d4'],[.51,'#ffdfb4'],[.72,'#c1b9b5'],[1,'#8b9bab']]:
      [[0,'#ffce94'],[.29,'#fff6e2'],[.64,'#eacdbe'],[.72,'#556080'],[.82,'#536382'],[1,'#b9b6b3']]
    for(const [k,col] of colors)tint.addColorStop(k,col)
    c.strokeStyle=tint
    for(let i=0;i<603;i++){
      const radius=1.24+i*.002
      const d=radius*R
      c.globalAlpha=opticalDepth(radius)*(.158+.45*rand()+.084*Math.sin(117*radius)+.046*Math.cos(61*radius))
      c.lineWidth=.6+rand()*.64
      c.beginPath();c.ellipse(0,0,d,d*.1904,0,front?0:Math.PI,front?Math.PI:2*Math.PI);c.stroke()
    }
    c.globalAlpha=1
  }
  if(!shell){
    bands(false)
    const face=disk(belts)
    c.shadowBlur=33;c.shadowColor='#99cdff9a';c.drawImage(face,-R,-R);c.shadowBlur=0
  }
  bands(true)
  return map
}
export function warmOrbit(belts){
  if(!globe||globe.belts!==belts){
    globe=makePlanet(false,belts)
    globe.belts=belts
    mask=null
  }
}
export function planet2d(v,t,still,event=null,sky={}){
  const angle=event?.bearing??-.922
  const q=v.point(v.x+100*Math.sin(angle),v.y+100*(event?.height??.254),v.z+100*Math.cos(angle))
  const power=event?.open??1
  const c=v.c
  if(!still)skyStrip(v,sky.zenith,0,Math.PI*2,skyHeight,power)
  if(!q||q[2]<39)return
  if(!still)warmOrbit(sky.belts)
  const scale=v.f*28.1*(event?.planet??1)/q[2]/R
  const x=q[0]-.5*W*scale,top=q[1]-.5*H*scale
  const map=still?(ringsOnly??=makePlanet(true)) :globe
  c.save()
  if(!still){
    c.globalAlpha=power
    c.globalCompositeOperation='screen'
    const r=scale*R
    const glow=c.createRadialGradient(q[0],q[1],.95*r,q[0],q[1],1.68*r)
    glow.addColorStop(0,'#ffd19776');glow.addColorStop(.26,'#ef99552b');glow.addColorStop(1,'#ffc98200')
    c.fillStyle=glow;c.fillRect(0,0,v.w,Math.max(0,v.cy))
    c.globalCompositeOperation='source-over'
    // An optical-depth ramp replaces the visible horizontal strip boundaries.
    mask??=plate(W,H)
    const layer=mask.getContext('2d')
    const cut=Math.round((v.cy-top)/scale),at=Math.round(cut-.243*v.f/scale)
    const key=at+'/'+cut
    if(key!==mask.key){
      mask.key=key
      layer.globalCompositeOperation='copy'
      layer.drawImage(map,0,0)
      layer.globalCompositeOperation='destination-in'
      const gradient=layer.createLinearGradient(0,at,0,cut)
      gradient.addColorStop(0,'#000');gradient.addColorStop(.42,'#000e')
      gradient.addColorStop(.85,'#0000')
      layer.fillStyle=gradient;layer.fillRect(0,0,W,H)
      layer.globalCompositeOperation='source-over'
    }
    c.globalAlpha=.967*power
    c.drawImage(mask,x,top,W*scale,H*scale)
  }
  const stretch=still?.69:.93
  for(let j=1;j<v.h-v.cy;j+=2){
    const n=.5+.5*Math.sin(j*17.19+t*1.2)*Math.cos(j*.326+t)
    const sy=(v.cy-top-j/stretch)/scale+6*Math.sin(j*.3+t*2)+n*13
    if(sy<0||sy>H-2)continue
    c.globalAlpha=(still?.77*still:(.45+.23*(event?.pull||0))*power)*(.33+.67*n)*Math.min(1,j/28)
    c.drawImage(map,0,sy,W,2/scale,x+(n-.5)*.038*v.f,v.cy+j,W*scale,2.1)
  }
  c.restore()
}
