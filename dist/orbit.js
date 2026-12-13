// A world-locked sky. The same ray function is used over the skyline and below the river.
export const satellites=`
  float terrain(vec2 q){
    return .50*wave(q)+.27*wave(q*2.17)+.14*wave(q*5.11)+.07*wave(q*13.7)+.02*wave(q*43.1);
  }
  vec3 orbit(vec3 sky,float a,float y){
    float center=-.922;
    float da=a-center;
    if(cos(da)<.24)return sky;
    vec2 p=vec2(sin(da),y-(.254)*cos(da))/(.281);
    float haze=smoothstep(.039,.127,y);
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
      vec3 dark=vec3(.035,.081,.16)+surface*.057;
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
    return mix(sky,col,haze);
  }
`

// A lightweight sky for devices without WebGL 2. The orb is projected before foreground objects.
export function planet2d(v){
  const q=v.point(v.x+100*Math.sin(-.922),v.y+(25.4),v.z+100*Math.cos(-.922))
  if(!q||q[2]<39)return
  const c=v.c,r=v.f*(28.1)/q[2]
  c.save();c.translate(q[0],q[1]);c.rotate(-.336)
  function rings(front){
    for(let i=0;i<95;i++){
      if(i>49&&i<56)continue
      c.beginPath()
      c.ellipse(0,0,r*(1.31+i*.011),r*(1.31+i*.011)*.187,0,front?0:Math.PI,front?Math.PI:Math.PI*2)
      c.lineWidth=r*.008;c.strokeStyle=i%3?'#fff2d479':'#ffdaa458';c.stroke()
    }
  }
  rings(false)
  let light=c.createRadialGradient(-.91*r,-.24*r,r*.025,0,0,r*1.19)
  light.addColorStop(0,'#ffe9c6')
  light.addColorStop(.35,'#708fa2')
  light.addColorStop(1,'#273d5a')
  c.fillStyle=light;c.shadowBlur=35;c.shadowColor='#b8eeff'
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.shadowBlur=0
  c.save();c.clip()
  for(let j=-160;j<160;j++){
    const y=j*r/160
    c.strokeStyle=j%3?'#fcdfc515':'#19374411'
    c.lineWidth=r*(.006+.004*Math.sin(j*.37))
    c.beginPath();c.moveTo(-r,y);c.quadraticCurveTo(0,y+r*.08,r,y);c.stroke()
  }
  c.restore();rings(true);c.restore()
}
