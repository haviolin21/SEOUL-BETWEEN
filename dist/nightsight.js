import {ease} from './sequence.js'
import {submerged} from './depths.js'

export const crossings=[0,4.35,3.7,4.6]
export const backdrops=[null,['abyss',1.92],['dusk',1.2],['inversion',2.48]]

// The lens can turn without steering a person who is holding forward.
// A negative clock is the approach to the reveal. The camera returns by
// distance, so a visitor who pauses can linger at the high point.
export function nightAim(id,p,age,start,berth=start){
  const moved=age<0?0:Math.max(0,p.z-start)
  const upright=p.w<p.h
  let yaw=0,tilt=0,release=0
  if(id===1){
    const bus=submerged(berth,Math.max(0,age))
    const dz=bus.z+1.2+4.35*ease(3,9,age)-p.z,dx=bus.x-p.x
    const rise=ease(-.88,.9,age)
    yaw=.26+(Math.min(1.23,Math.atan2(dx,dz))-.26)*rise
    tilt=-.085+(.12+Math.atan2(bus.lift+1.78-p.y,Math.hypot(dx,dz)))*rise
    release=ease(3,10,moved)*ease(3,-9,dz)
  }else if(id===2){
    const rise=ease(-1.5,1.05,age)
    yaw=-(upright?.195:.28)+(upright?.134:.215)*rise
    tilt=.11+(upright?.2:.242)*rise
    release=ease(9,19,moved)*ease(2.5,6,age)
  }else{
    // Begin at the reflected street, track the advancing bend to the zenith.
    const up=ease(-1.12,4.18,age)
    tilt=-.16+(upright?1.32:1.38)*up
    release=ease(5.4,8.5,age)*ease(1,9,moved)
    tilt-=.57*ease(10.4,15,age)
  }
  return {yaw:yaw*(1-release),tilt:tilt*(1-release)+.025*release,finished:release>=1}
}
