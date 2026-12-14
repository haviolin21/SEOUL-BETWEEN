// A world-locked sky. The same ray function is used over the skyline and below the river.
export const satellites=`
  float terrain(vec2 q){
    return .50*wave(q)+.27*wave(q*2.17)+.14*wave(q*5.11)+.07*wave(q*13.7)+.02*wave(q*43.1);
  }
  vec3 orbit(vec3 sky,float a,float y){
    float center=body.y;
    float da=a-center;
    if(cos(da)<.24)return sky;
    vec2 p=vec2(sin(da),y-body.z*cos(da))/(.281*body.w);
    float haze=smoothstep(.027,.118,y);
    vec3 light=vec3(.95,.833,.644);
    float r=length(p);
    vec3 col=sky;
    col=mix(col,vec3(.042,.114,.206),smoothstep(.03,.69,y)*.86);
    float stars=step(.9982,noise(floor(vec2(a,y)*654.)));
    col+=stars*.53*smoothstep(.05,.45,y);
    col+=light*(.19*exp(-3.*abs(r-1.))+.15*exp(-21.*abs(r-1.)));
    vec2 q=mat2(.944,-.33,.33,.944)*p;
    if(r<1.){
      vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));
      // Project the belts onto a sphere. Uneven cloud shear and a soft
      // terminator keep the limb luminous without flattening the night side.
      vec3 starDir=normalize(vec3(-.87,.35,-.14));
      float incidence=dot(n,starDir);
      float diffuse=smoothstep(-.13,.77,incidence);
      float longitude=atan(n.x,max(.001,n.z))+.007*elapsed;
      float f=terrain(vec2(9.*longitude,18.*n.y));
      float latitude=n.y+.042*(f-.5)+.012*sin(9.*longitude+n.y*8.);
      float cloud=terrain(vec2(longitude*1.14,28.*latitude+f));
      float lace=wave(vec2(24.*longitude,142.*latitude+3.*f));
      float stripe=clamp(.15+.77*cloud+.18*(lace-.5)+.11*sin(latitude*39.),0.,1.);
      vec3 surface=mix(vec3(.088,.263,.42),vec3(.95,.737,.55),stripe);
      surface+=vec3(.19,.21,.225)*smoothstep(.67,.88,stripe);
      float shadow=1.-.38*smoothstep(.22,.26,n.y)*(1.-smoothstep(.36,.41,n.y));
      vec3 dark=vec3(.024,.058,.112)+surface*(.065+.055*(1.-n.z));
      dark+=vec3(.048,.104,.143)*pow(abs(n.y),3.);
      dark+=vec3(.064,.052,.045)*exp(-abs(n.y+.16)*8.5);
      vec3 day=surface*(.45+.85*max(0.,incidence))*shadow;
      col=mix(dark,day,sqrt(diffuse));
      col+=.19*sky+vec3(.22,.36,.48)*pow(1.-n.z,2.7);
      col+=pow(r,22.)*(.086+.55*diffuse)*light;
      col+=.38*light*pow(r,154.);
      col=mix(col,sky,.25*(1.-smoothstep(.07,.26,y)));
    }
    float ring=length(q*vec2(1.,5.33));
    if((q.y<0.||r>1.) && ring<2.51 && ring>1.26){
      float bands=.25+.22*wave(vec2(ring*36.,0.))+.43*wave(vec2(ring*191.,1.));
      bands*=1.-.86*step(1.87,ring)*(1.-step(1.95,ring));
      bands*=smoothstep(1.26,1.45,ring)*(1.-smoothstep(2.24,2.51,ring));
      float shadow=1.-.65*smoothstep(.15,.72,q.x)*(1.-smoothstep(.75,1.,abs(q.y*5.33)));
      vec3 dust=mix(vec3(.51,.63,.74),light,smoothstep(1.3,2.14,ring));
      col=mix(col,dust*shadow,bands*(.76+.24*smoothstep(-.32,.3,-q.x)));
    }
    float sunrise=exp(-abs(r-1.)*38.)*max(.04,-p.x)*eclipse.z;
    col+=vec3(1.,.66,.27)*sunrise;
    vec2 limb=p-vec2(-.967,.253);
    float leak=smoothstep(4.45,6.94,eclipse.w)*(1.-smoothstep(7.08,8.77,eclipse.w));
    col+=vec3(1.,.61,.32)*leak*(.34*exp(-length(limb)*4.1)+exp(-length(limb*vec2(2.1,54.))));
    return mix(sky,col,haze*body.x);
  }
`

// Keep the software path cached. Map the cloud belts with spherical coordinates,
// then split the foreground ring from the back arc for correct occlusion.
let globe,ringsOnly
function mapPlanet(shell){
  const img=document.createElement('canvas')
  img.width=1900;img.height=1060
  const c=img.getContext('2d')
  c.translate(950,530);c.rotate(-.336)
  const r=386
  let seed=31288
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  function bands(front){
    const spread=c.createLinearGradient(-910,0,866,0)
    for(const [u,col] of [[0,'#b9cee6'],[.17,'#fff3da'],[.58,'#efc693'],[.67,'#806f62'],[.79,'#625955'],[1,'#b3adc2']])spread.addColorStop(u,col)
    for(let i=0;i<327;i++){
      const d=r*(1.28+i*.00327)
      if(i>168&&i<188||i>275&&i<280)continue
      c.beginPath();c.ellipse(0,0,d,d*.187,0,front?0:Math.PI,front?Math.PI:2*Math.PI)
      c.globalAlpha=(.22+random()*.53)*Math.min(1,i/42,(327-i)/61)*(i<168?1:.74)
      c.lineWidth=.58+random()*1.22;c.strokeStyle=spread;c.stroke()
    }
    c.globalAlpha=1
  }
  if(!shell){
    bands(false)
    const plate=document.createElement('canvas')
    plate.width=plate.height=2*r
    const ctx=plate.getContext('2d'),pixels=ctx.createImageData(2*r,2*r)
    const dust=Float32Array.from({length:65536},random)
    const noise=(x,y)=>{
      const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v,n=(k,l)=>dust[((v+l)&255)*256+((u+k)&255)]
      return (n(0,0)*(1-a)+n(1,0)*a)*(1-b)+(n(0,1)*(1-a)+n(1,1)*a)*b
    }
    for(let j=0;j<2*r;j++)for(let i=0;i<2*r;i++){
      const x=i/r-1,y=j/r-1,d=1-x*x-y*y
      if(d<0)continue
      const z=Math.sqrt(d),a=Math.atan2(x,z),b=y+.067*z+.054*noise(6*a,12*y)
      const lat=b+.014*noise(15*a,49*b)+.004*noise(44*a,89*b)
      const lace=.47*noise(a,22*lat)+.25*noise(5*a,37*lat)+.19*noise(a,119*lat)+.09*random()
      const sun=Math.max(0,Math.min(1,.31-.92*x-.25*y-.19*z))
      const energy=Math.sqrt(sun)*(.66+.6*sun)*((y+.14*z>.26&&y+.14*z<.33)?.74:1)
      const rim=(1-z)**3*(.33+sun),p=4*(j*2*r+i)
      // Low grazing light reaches the night side from the inner rings.
      const ice=(1-Math.min(sun*5,1))*(lace*.66+Math.pow(Math.abs(y),3)*.7)
      const dustGlow=Math.exp(-Math.abs(y+.12*z)*9)
      pixels.data[p]=6+ice*16+dustGlow*12+(43+224*lace)*energy+180*rim
      pixels.data[p+1]=19+ice*27+dustGlow*9+(91+114*lace)*energy+175*rim
      pixels.data[p+2]=37+ice*43+dustGlow*6+(135+18*lace)*energy+164*rim
      pixels.data[p+3]=255
    }
    ctx.putImageData(pixels,0,0)
    c.shadowBlur=36;c.shadowColor='#a2d8fc99';c.drawImage(plate,-r,-r);c.shadowBlur=0
  }
  bands(true)
  return img
}
export function planet2d(v,t,still,event=null){
  const angle=event?.bearing??-.922
  const q=v.point(v.x+100*Math.sin(angle),v.y+100*(event?.height??.254),v.z+100*Math.cos(angle))
  if(!q||q[2]<39)return
  const c=v.c,scale=v.f*28.1*(event?.planet??1)/q[2]/386,dim=1900*scale,x=q[0]-950*scale,top=q[1]-530*scale
  const power=event?.open??1
  const map=still?(ringsOnly??=mapPlanet(true)):(globe??=mapPlanet(false))
  c.save()
  if(!still){
    c.globalAlpha=power
    const haze=c.createLinearGradient(0,v.cy-.24*v.f,0,v.cy)
    haze.addColorStop(0,'#01152800');haze.addColorStop(.72,'#061f3430');haze.addColorStop(1,'#3c6b7899')
    c.fillStyle='#03214439';c.fillRect(0,0,v.w,v.h)
    // Fade out over the actual skyline instead of clipping a flat edge.
    const cutoff=(v.cy-.126*v.f-top)/scale,span=.104*v.f/scale
    const strip=(a,b,alpha)=>{
      a=Math.max(0,a);b=Math.min(1060,b)
      if(b<=a)return
      c.globalAlpha=.93*alpha*power
      c.drawImage(map,0,a,1900,b-a,x,top+a*scale,dim,(b-a)*scale+.35)
    }
    strip(0,cutoff,1)
    for(let k=0;k<24;k++){
      const a=(k+.5)/24
      strip(cutoff+span*k/24,cutoff+span*(k+1)/24,1-a*a*(3-2*a))
    }
    c.globalAlpha=power;c.fillStyle=haze;c.fillRect(0,0,v.w,Math.max(0,v.cy))
  }
  const stretch=still?.69:.93
  for(let j=1;j<v.h-v.cy;j+=2){
    const n=.5+.5*Math.sin(j*17.19+t*1.2)*Math.cos(j*.326+t)
    const sy=(v.cy-top-j/stretch)/scale+6*Math.sin(j*.3+t*2)+n*13
    if(sy<0||sy>1058)continue
    c.globalAlpha=(still?.77*still:(.39+.27*(event?.pull||0))*power)*(.33+.67*n)*Math.min(1,j/28)
    c.drawImage(map,0,sy,1900,2/scale,x+(n-.5)*.038*v.f,v.cy+j,dim,2.1)
  }
  c.restore()
}
