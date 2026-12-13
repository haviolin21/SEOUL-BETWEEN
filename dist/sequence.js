// Durations are seconds on the foreground clock. Each location gets one shot.
export const SHOT=10, CROSSING=2.55, CUT=3.45, ROUTE=32
export const stops=[5,16,27]
export const CAR=18.7, CARS=4
export const destinations=[3,3,0,2]
export const orderFrom=(index,count=destinations.length)=>Array.from({length:count},(_,i)=>(index+i)%count)
const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
const mix=(a,b,k)=>a+(b-a)*k
// The last carriage clears the viewer before the sky opens, even from a standstill.
export function firstTrain(origin,t){
  return mix(origin,-CAR*CARS-1,Math.min(1,t/CUT))
}
export function shot(id,t,portrait,reduced){
  const u=reduced?.42:smooth(t/CUT),v=reduced?(t>CUT+CROSSING*.5?.68:0):smooth((t-CUT-CROSSING*.57)/4.99)
  const after=t>CUT+CROSSING*.5
  // Pan across the river, wait at the bay, crane above the treeline, then look up from a puddle.
  switch(id){
    case 0:{
      // Bring the planet clear of the tree canopy earlier, especially on a narrow screen.
      const sweep=reduced?1:smooth((t-CUT-CROSSING*.53)/3.21)
      return {x:-.52-.74*v,y:1.63+.32*v,z:0,yaw:after?-.34-(portrait?.603:.554)*sweep:.07+.21*u,tilt:after?.061+.113*sweep:.036}
    }
    case 1:return {x:.48+.32*u,y:1.56-.23*v,z:3.4,yaw:.38+.19*u+.23*v,tilt:.079+.276*v}
    case 2:return {x:-1.34,y:1.61+6.3*v,z:6.8,yaw:-.14-.19*u-.045*v,tilt:.087+.15*u-.055*v}
    case 3:return {x:.36-.7*u,y:.64+1.01*u,z:0,yaw:.09-.09*u,tilt:-.25+.39*u+(portrait?.58:.39)*v}
  }
}
