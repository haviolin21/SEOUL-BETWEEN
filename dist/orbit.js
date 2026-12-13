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
    float haze=smoothstep(.042,.115,y);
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
      float diffuse=clamp(dot(n,normalize(vec3(-.91,.34,-.17))),0.,1.);
      float f=terrain(n.xy*6.+n.z*2.);
      float cloud=terrain(vec2(n.x*.71+elapsed*.016,31.*n.y+.71*f+n.z*.57));
      vec3 surface=mix(vec3(.24,.44,.57),vec3(.86,.709,.536),cloud);
      col=surface*(.13+1.52*pow(diffuse,.58))+.19*sky;
      col+=pow(r,18.)*(.28+diffuse)*light;
      col+=.39*light*pow(r,132.);
    }
    float ring=length(q*vec2(1.,5.33));
    if((q.y<0.||r>1.) && ring<2.51 && ring>1.26){
      float bands=.25+.22*wave(vec2(ring*36.,0.))+.43*wave(vec2(ring*191.,1.));
      bands*=1.-.86*step(1.87,ring)*(1.-step(1.95,ring));
      bands*=smoothstep(1.26,1.45,ring)*(1.-smoothstep(2.24,2.51,ring));
      col=mix(col,light,bands*(.68+.32*smoothstep(-.32,.3,-q.x)));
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
