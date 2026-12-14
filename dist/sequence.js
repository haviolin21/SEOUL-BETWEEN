// Seconds of visible playback. The first location gets an establishing shot,
// including when the walk starts somewhere other than the bridge.
export const OPENING=Object.freeze({cut:7,crossing:3.8,length:16})
export const FOLLOWING=Object.freeze({cut:4.6,crossing:3,length:12})
export const ROUTE=32
export const stops=[5,16,27]
export const CAR=18.7, CARS=4
export const destinations=[3,3,0,2]
export const orderFrom=(index,count=destinations.length)=>Array.from({length:count},(_,i)=>(index+i)%count)
export const duration=OPENING.length+(destinations.length-1)*FOLLOWING.length
const mix=(a,b,k)=>a+(b-a)*k
export function ease(from,to,t){
  const x=Math.min(1,Math.max(0,(t-from)/(to-from)))
  return x*x*(3-2*x)
}
export const trainOrigin=aspect=>Math.max(16,Math.min(25.6,30/aspect))
export function cover(id,aspect){
  const upright=aspect<.9
  // Keep both the tower and the full cab inside the horizontal field of view.
  const half=Math.atan(.5/Math.min(1.22,.955/aspect))
  const bridgeYaw=Math.min(.345,half-Math.atan(6.94/(trainOrigin(aspect)-.1))-.036,Math.max(.093,(half-.287)*.8))
  const yaw=[-bridgeYaw,upright?.264:.027,upright?-.188:-.061,-.038][id]
  const tilt=[upright?-.043:.003,.062,.084,.077][id]
  return {x:0,y:1.62,z:0,yaw,tilt}
}
// Integrate a smooth acceleration ramp. Let the rail noise decay after the
// final carriage clears, while the camera settles on the empty bridge.
export function firstTrain(origin,t,pace=OPENING){
  const lead=pace.cut,run=Math.max(0,t-.076*lead),ramp=.36*lead
  const u=Math.min(1,run/ramp)
  const distance=ramp*(u**3-.5*u**4)+Math.max(0,run-ramp)
  return mix(origin,-CAR*CARS-1,distance/(lead*.842-.5*ramp))
}
export function busClock(t,pace=OPENING){
  // The departure chime precedes the first movement of the coach.
  return Math.max(0,t-pace.cut*.20)*3.45/(pace.cut*.8)
}
// Where the guided walk settles. Manual view input takes precedence.
export function arrivalView(id,z,age){
  const rise=ease(4,10,age)
  switch(id){
    case 0:return {yaw:-.922,tilt:.205}
    case 1:return {yaw:.57+.45*rise,tilt:.21+.57*rise}
    case 2:return {yaw:-.56-.76*ease(22,32,z),tilt:-.02+.49*ease(0,3,age)}
    case 3:return {yaw:0,tilt:.28+.88*ease(0,5,age)}
  }
}
// Progress since the change of year in film mode. Holding at the end keeps
// the firework clock running without starting a second ticket passage.
export function revealAge(id,t,pace,held=0){
  const start=pace.cut+pace.crossing*.5
  const span=id===1?10.25:12
  return span*Math.max(0,Math.min(1,(t-start)/(pace.length-start)))+held
}
export function shot(id,t,aspect,reduced,pace=OPENING){
  const {cut,crossing,length}=pace
  const start=cover(id,aspect),portrait=aspect<1
  const u=ease(cut*.064,cut*.68,t),pan=ease(cut*.19,cut*.97,t)
  const after=t>=cut+.5*crossing
  if(reduced&&!after)return start
  const v=reduced?1:ease(cut+crossing*.56,length-.64,t)
  switch(id){
    case 0:{
      const turn=ease(cut*.48,cut*.91,t)
      // The brief change in camera direction is completely occluded by the lens.
      // Hold that framing until the captured frame has been fully released.
      const sweep=reduced?1:ease(cut+crossing,length-1.64,t)
      return {x:-.52*u-.74*sweep,y:1.62+.012*u+.32*sweep,z:0,
        yaw:after?mix(portrait?-.89:-.785,-.922,sweep):mix(mix(start.yaw,.18,u),-.922,turn),
        tilt:after?.156+.058*sweep:mix(mix(start.tilt,.049,u),-.116,turn)}
    }
    case 1:{
      // Follow the departing coach, then return to the puddles on the platform.
      // The submerged camera takes over when the crest covers the frame.
      const turn=after?0:ease(cut*.46,cut*.86,t)
      const bearing=mix(start.yaw,.57,u)
      // Stay with the headlights until the coach begins its ascent.
      const age=reduced?6:revealAge(1,t,pace)
      return {x:.80*u-.28*turn,y:1.62-.06*u-.23*v,z:3.4*u,
        yaw:after?.49+.54*ease(3.7,9.3,age):mix(bearing,portrait?.037:.105,turn),
        tilt:after?.11+.77*ease(4.7,9.65,age):.062+.017*pan-.157*turn}
    }
    case 2:
      return {x:-1.34*u,y:1.62+6.3*v,z:6.8*u,yaw:mix(start.yaw,-.33,pan)+.84*Math.sin(Math.PI*ease(.015,.79,t/cut))**2+.225*ease(cut,cut+crossing,t),
        tilt:.084+.153*pan+.114*ease(cut,cut+crossing,t)-.125*v}
    case 3:{
      const down=ease(.06*cut,.44*cut,t),up=ease(.90*cut,cut+.45*crossing,t)
      return {x:-.34*pan,y:1.62-.94*down+.97*up,z:0,yaw:mix(start.yaw,0,pan),
        tilt:.077-.32*down+.383*up+(portrait?1.06:1.19)*v}
    }
  }
}
