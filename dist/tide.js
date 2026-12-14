import {ease,cover} from './sequence.js'

// A single clock drives the rail, river, sky and sound. The manual walk
// stays in real time. The film fits the same beats inside its selected slot.
export const seconds=13.6,fall=8.55
export function tidePace(view){
  const hold=Math.min(3,(view.length-view.cut)*.23)
  return {...view,crossing:Math.min(seconds,view.length-view.cut-hold)}
}
export function retime(t,from,to){
  if(t<=from.cut)return t/from.cut*to.cut
  const tail=t-from.cut-from.crossing
  if(tail<=0)return to.cut+(t-from.cut)*to.crossing/from.crossing
  return to.cut+to.crossing+tail*(to.length-to.cut-to.crossing)/(from.length-from.cut-from.crossing)
}

// The ordinary train arrives continuously from the title. It hasn't left
// the frame when the event starts, including a walk that starts on the spot.
export function approach(origin,u){
  const x=Math.max(0,Math.min(1,u))
  return origin-(origin+12)*(.21*x+.79*x*x*x)
}
export function brake(head,speed,t){
  const u=Math.max(0,Math.min(1,t/1.23))
  return head-Math.min(19,Math.max(.01,speed))*1.23*(u-u*u*.5)
}
function ring(t,at){
  const u=Math.max(t-at,0)
  return Math.sin(u*25)*Math.exp(-u*3.75)
}
export function tideState(phase,anchor=0){
  const t=Math.min(1,Math.max(0,phase))*seconds
  const open=ease(3.12,5.82,t),scale=ease(3.5,7.8,t)
  const sun=ease(.42,2.35,t)*(1-ease(9.1,13.25,t))
  const shock=ring(t,1.03)*.34+ring(t,4.02)*.57+ring(t,fall)*1.04+ring(t,11.55)*.57
  const pull=ease(1.46,5.34,t)*(1-ease(8.31,10.27,t))
  // The advancing edge is measured in metres, including the near handrail.
  const u=ease(fall,12.08,t)
  const radius=166*(1-u)**3+18*(1-u)-2.4*u
  const flare=ease(8.09,fall,t)*(1-ease(fall,9.31,t))
  const hush=ease(0,1.19,t)*(1-ease(11.36,13.59,t))
  return {t,anchor,sun,shock,pull,radius,flare,hush,open,
    planet:(.28+.97*scale-.25*ease(8.35,12,t)),
    bearing:-.455-.467*ease(3.3,10.9,t),
    height:.139+.20*ease(3.38,7.31,t)-.085*ease(8.36,12,t),
    still:ease(.05,1.44,t)*(1-ease(8.64,11.9,t)),
    current:ease(1.39,3.65,t)*(1-ease(10.14,12.92,t)),
    local:ease(10.5,12.22,t),arrival:ease(fall,13.4,t)}
}
export function bridgeAim(state,aspect=1.5){
  const {t,bearing,height}=state
  const look=ease(1.52,5.65,t)
  // Leave space for the illuminated tower and a sliver of the railway.
  const offset=(.027+.123*ease(.54,1.33,aspect))*ease(4.8,8.5,t)*(1-.52*ease(9.5,13.6,t))
  return {yaw:-.455+(bearing+.455)*look+offset,tilt:-.109+look*(height+.046)}
}
// A glance over the rail must never steer a forward stride. Distance
// releases the view only once the walker has reached the new shore.
export function returnToPath(course,metres,aspect){
  const end=bridgeAim(tideState(1),aspect)
  const u=ease(0,6.8,metres)
  return {yaw:end.yaw+(course-end.yaw)*u,tilt:end.tilt*(1-u)+.012*u}
}
export function bridgeShot(t,aspect,pace){
  const start=cover(0,aspect),u=t/pace.cut
  if(t<=0)return start
  const phase=(t-pace.cut)/pace.crossing
  const s=tideState(phase),aim=bridgeAim(s,aspect)
  const cab=ease(.03,.77,u),turn=ease(.72,1.01,u+.025*s.t)
  const sweep=ease(.1,1,phase)
  return {x:-.49*cab-.81*sweep,y:1.62-.085*cab+.23*sweep,
    z:2.83*cab+3.35*sweep,
    yaw:(start.yaw+(.34-start.yaw)*cab)*(1-turn)+aim.yaw*turn,
    tilt:(start.tilt+(.105-start.tilt)*cab)*(1-turn)+aim.tilt*turn}
}

// Small vibrations are optical offsets. Never feed them back to controls.
export function bridgeEye(p,s,bob){
  if(!s||!bob)return p
  const roll=s.shock+.045*s.pull*Math.sin(s.t*18.6)
  return {...p,y:p.y+roll*.052,yaw:p.yaw+roll*.006,tilt:p.tilt+roll*.011}
}
