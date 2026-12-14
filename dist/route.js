import {ROUTE,ease,arrivalView} from './sequence.js'

// World distance never wraps. Only the scenery outside the visible range is
// recycled. The first three markers keep their original, absolute positions.
export const offsetNear=(origin,z,period)=>period*Math.round((z-origin)/period)
export const wheelAhead=z=>34+65*Math.max(0,Math.ceil((z-40)/65))
export const distanceLabel=z=>z<ROUTE?Math.floor(z)+' / '+ROUTE+' m':'자유 산책 · '+Math.floor(z)+' m'

export function stepAlong(p,dt,forward,side,speed,direction=0){
  const length=dt*speed
  if(direction){
    p.x+=(-1.02-p.x)*(1-Math.exp(-dt*.63))
    p.z+=length*direction
  }else{
    // A visitor can keep looking at the river while walking beside the rail.
    const d=length/Math.max(1,Math.hypot(forward,side))
    const dx=d*(forward*Math.sin(p.yaw)+side*Math.cos(p.yaw))
    const dz=d*(forward*Math.cos(p.yaw)-side*Math.sin(p.yaw))
    const x=Math.min(1.97,Math.max(-3.04,p.x+dx))
    const blocked=Math.abs(p.x+dx-x)
    const slide=blocked*ease(.03,.23,Math.abs(dz)/(Math.hypot(dx,dz)||1))
    p.z+=Math.sign(dz)*Math.hypot(dz,slide)
    p.x=x
  }
  p.z=Math.max(0,p.z)
}

// Automatic pacing eases through the first few steps in the new era. Hand
// controls and running remain at their normal speed throughout the walk.
export function guidedSpeed(age,running,guided){
  if(running)return 4.75
  return guided ? .64+1.18*ease(6,10,age) : 1.82
}

export function walkingView(id,p,age,origin){
  const view=arrivalView(id,p.z,age)
  if(id===2){
    const z=wheelAhead(origin)
    view.yaw=Math.atan2(-10.5-p.x,z-p.z)
    view.tilt=Math.min(.55,7.6/Math.hypot(10.5+p.x,z-p.z))*ease(0,3,age)
  }
  // Bring the path back into view without snapping as the reveal falls behind.
  const passed=Math.max(0,p.z-origin)
  const release=Math.max(ease(9,14,age),ease(7,14,passed))
  return {yaw:view.yaw*(1-release),tilt:view.tilt*(1-release)+.012*release}
}
