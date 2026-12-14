import {OPENING,FOLLOWING,duration} from './sequence.js'

// The camera, train and lens keep their authored timeline. Extra time goes
// either side of the reveal, preserving its timing and audio at every speed.
function plan(openCut,openLength,nextCut,nextLength){
  const opening={...OPENING,cut:openCut,length:openLength}
  const following={...FOLLOWING,cut:nextCut,length:nextLength}
  return {opening,following,total:openLength+3*nextLength}
}
export const tours={
  [duration]:{opening:OPENING,following:FOLLOWING,total:duration},
  72:plan(10,21,7.5,17),
  92:plan(10,26,8.5,22)
}
export const defaults={walk:15,tour:92,next:true}
export function preferences(value){
  const walk=value?.walk,tour=value?.tour
  return {walk:[0,7,15,30].includes(walk)?walk:defaults.walk,
    tour:[duration,72,92].includes(tour)?tour:defaults.tour,next:value?.next!==false}
}
export function remap(t,from,to){
  if(t<=0)return 0
  if(t>=from.length)return to.length
  if(t<from.cut)return t*to.cut/from.cut
  const since=t-from.cut
  if(since<=from.crossing)return to.cut+since
  const a=from.cut+from.crossing,b=to.cut+to.crossing
  return b+(t-a)*(to.length-b)/(from.length-a)
}
export function advance(t,dt,authored,viewing){
  return remap(remap(t,authored,viewing)+dt,viewing,authored)
}

export const warning=4
export class WalkTimer{
  remaining=Infinity
  get pending(){return Number.isFinite(this.remaining)}
  get ready(){return this.pending&&this.remaining>0&&this.remaining<=warning}
  reset(seconds=0){this.remaining=seconds||Infinity}
  giveSpace(){if(this.pending)this.remaining=Math.max(this.remaining,warning)}
  tick(dt,looking=false){
    if(!this.pending)return false
    if(looking){this.giveSpace();return false}
    this.remaining-=dt
    if(this.remaining>1e-8)return false
    this.reset()
    return true
  }
}
