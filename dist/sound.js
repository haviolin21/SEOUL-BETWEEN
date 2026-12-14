import {CAR,CARS,OPENING,ease} from './sequence.js'

// Fixed sound sources at the riverbank, bus bay, carousel and printing shop.
// Behind the listener, the same sound loses high frequencies and level.
const sources=[[-24,17],[5,12],[8.7,16],[-4.2,21]]
export function acousticScene(id,yaw,x,z,u,remaining,live=true){
  const [sx,sz]=sources[id],period=[90,52,65,52.8][id]
  // Crossfade between neighbouring sources as each one recedes behind us.
  const n=Math.max(0,Math.floor((z-sz)/period)),near=sz+n*period
  const mix=ease(.29,.71,(z-near)/period)
  const a=Math.atan2(sx-x,near-z)-yaw,b=Math.atan2(sx-x,near+period-z)-yaw
  const pan=Math.sin(a)*(1-mix)+Math.sin(b)*mix
  const forward=.5+.5*(Math.cos(a)*(1-mix)+Math.cos(b)*mix)
  const energy=at=>1/Math.sqrt(1+(Math.hypot(sx-x,at-z)/24)**2)
  const volume=(.55+.45*forward)*((1-mix)*energy(near)+mix*energy(near+period))
  const damp=id===1?ease(.04,.89,u):0
  return {pan:.88*pan,volume,highs:1800+forward*10000,
    cutoff:16700*Math.exp(-3.81*damp),bed:live?ease(.18,.69,remaining):0}
}
// Synthesized soundscape. No external buffers or microphone access.
export class Soundscape {
  muted=false
  async start(){
    try{
      if(this.a){await this.a.resume();return}
      let a=this.a=new AudioContext(), out=this.out=a.createGain()
      out.gain.value=0
      const limit=a.createDynamicsCompressor();out.connect(limit).connect(a.destination)
      const buf=this.buf=a.createBuffer(1,a.sampleRate*4,a.sampleRate)
      let f=buf.getChannelData(0)
      for(let i=0;i<f.length;i++)f[i]=Math.random()*2-1
      this.bed=a.createGain()
      this.filter=a.createBiquadFilter()
      this.filter.type='lowpass';this.filter.frequency.value=16700
      this.filter.Q.value=.35
      this.bed.connect(this.filter).connect(out)
      this.local=a.createGain()
      this.occlusion=a.createBiquadFilter();this.occlusion.type='lowpass'
      this.focus=a.createStereoPanner()
      this.local.connect(this.occlusion).connect(this.focus).connect(this.bed)
      // A faint first reflection crosses the stereo field a few metres later.
      this.echo=a.createStereoPanner()
      const delay=a.createDelay(.25),bounce=a.createGain()
      delay.delayTime.value=.085;bounce.gain.value=.135
      this.occlusion.connect(delay).connect(bounce).connect(this.echo).connect(this.bed)
      // A pair of short, filtered wall returns. Keep them outside the local
      // ambience panner so feet stay beneath the listener when looking around.
      this.feet=a.createStereoPanner()
      this.feet.connect(this.bed)
      this.returns=[.086,.197].map((seconds,i)=>{
        const delay=a.createDelay(.3),tail=a.createGain(),wall=a.createBiquadFilter(),pan=a.createStereoPanner()
        delay.delayTime.value=seconds;tail.gain.value=0
        wall.type='lowpass';wall.frequency.value=i?1260:2410;pan.pan.value=i?.44:-.36
        this.feet.connect(delay).connect(wall).connect(tail).connect(pan).connect(this.bed)
        return tail
      })
      this.channel()
      this.rail=a.createGain();this.rail.gain.value=0
      this.pan=a.createStereoPanner();this.rail.connect(this.pan).connect(this.bed)
      this.wind=this.air(370,.19,this.bed)
      this.air(1250,.012,this.bed)
      this.near=this.air(240,.1,this.local)
      this.air(136,.95,this.rail)
      this.air(890,.24,this.rail)
      for(let freq of [55,111,219,442]){
        let o=a.createOscillator(),gain=a.createGain()
        o.frequency.value=freq;gain.gain.value=3/freq
        o.connect(gain).connect(this.rail);o.start()
      }
      this.volume();this.next=a.currentTime+.25
    }catch{this.muted=true}
  }
  channel(crossing=false){
    if(!this.a)return
    this.lastTide=-1
    const old=this.events
    if(old){
      // Let a clipped ambience or a distant closing chime decay without a click.
      if(old.gain.setTargetAtTime){
        old.gain.setTargetAtTime(0,this.a.currentTime,.049)
        setTimeout(()=>old.disconnect(),320)
      }else old.disconnect()
    }
    this.events=this.a.createGain()
    this.signal=this.a.createStereoPanner?.()
    this.signal?.connect(this.events)
    this.events.connect(crossing?this.out:this.local||this.out)
    this.nextLocal=this.a.currentTime+2.6
  }
  pause(stop){
    if(!this.a)return
    if(stop)this.a.suspend()?.catch(()=>{})
    else if(!this.muted)this.a.resume()?.catch(()=>{})
  }
  volume(){
    if(this.out)this.out.gain.setTargetAtTime(this.muted||document.hidden?0:.52,this.a.currentTime,.09)
  }
  air(freq,level,bus,duration=0,delay=0){
    let a=this.a,t=a.currentTime+delay
    const source=a.createBufferSource(),filter=a.createBiquadFilter(),g=a.createGain()
    source.buffer=this.buf;source.loop=!duration;filter.type='lowpass';filter.frequency.value=freq
    g.gain.value=level
    source.connect(filter).connect(g).connect(duration&&bus===this.out?this.events||bus:bus)
    source.start(t,Math.random()*2)
    if(duration){
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.012)
      g.gain.exponentialRampToValueAtTime(.0001,t+duration);source.stop(t+duration+.05)
    }
    return g
  }
  tone(freq,gain,decay,delay=0,slide=1,bus=null){
    let a=this.a,t=a.currentTime+delay,g=a.createGain(),o=a.createOscillator()
    o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*slide,t+decay)
    g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(gain,t+Math.min(.09,decay*.18))
    g.gain.exponentialRampToValueAtTime(.00001,t+decay)
    o.connect(g).connect(bus||this.events||this.out);o.start(t);o.stop(t+decay+.05)
  }
  step(run,count,water=false,id=0,z=0,x=0){
    if(!this.a||this.muted)return
    const feet=this.feet||this.bed||this.out
    const strength=run?1.19:1,pitch=.94+.105*Math.random()
    this.feet?.pan.setTargetAtTime(count%2?.105:-.105,this.a.currentTime,.018)
    // The submerged depot muffles the transient. Water on the bridge still
    // carries a faint ring from the steel below it.
    if(water){
      this.air(id===1?520:867,.25,feet,.38)
      this.air(2540,.076,feet,.2,.047)
      this.tone(218+count%4*26,.023,.19,.08,1.86,feet)
      if(id===1)return
    }
    const weight=strength*(water?.58:1)
    this.air((id===2?340:435)*pitch,.37*weight,feet,.2)
    this.tone((id===2?89:116)*pitch,.057*weight,.125,0,.44,feet)
    if(id===0){
      const seam=Math.abs(z/8.13-Math.round(z/8.13))<.076
      this.tone(347*pitch,.024*weight,seam?.55:.25,.025,.973,feet)
      this.tone(926*pitch,(seam?.021:.007)*weight,.32,.032,.997,feet)
      this.air(1800,.064*weight,feet,.143,.022)
    }else if(id===1){
      this.air(1670,.105*weight,feet,.18,.034)
      this.tone(214*pitch,.027*weight,.39,.031,.73,feet)
    }else if(id===2){
      for(let i=0;i<4;i++)
        this.air(2210+Math.random()*3750,(.025+Math.random()*.051)*weight,feet,.042+Math.random()*.102,.028*i+Math.random()*.024)
    }else{
      const wet=Math.sin(z*1.23+x*.76)>.15
      this.air(1606,.125*weight,feet,.27,.023)
      if(wet){
        this.air(4650,.057*weight,feet,.23,.072)
        this.tone(476*pitch,.016*weight,.114,.093,1.72,feet)
      }
    }
  }
  discover(id,yaw){
    if(!this.a||this.muted)return
    const source=this.signal||this.events
    this.bearing=[-.92,.54,-.4,0][id]
    this.signal?.pan.setTargetAtTime(.81*Math.sin(this.bearing-yaw),this.a.currentTime,.05)
    if(id===0){
      this.air(153,.24,source,8,.43)
      this.tone(83,.047,7.8,.72,.49,source)
    }else if(id===1){
      for(let j=0;j<3;j++){
        this.air(362,.24,source,2.2,j*1.16)
        this.tone(116-j*8,.036,3,j*1.16,1.71,source)
      }
    }else if(id===2){
      this.air(820,.16,source,.32,.65)
      this.tone(659,.026,4.7,1.9,.997,source)
      this.tone(988,.009,3.7,1.91,.998,source)
    }else{
      for(let j=0;j<14;j++){
        this.air(2000+j*164,.035,source,1.55,1.1+j*.52)
        this.tone(294+j*22,.008,.27,1+j*.52,1.82,source)
      }
    }
  }
  // Trigger at the visual beat instead of scheduling a long soundtrack.
  // Pausing, changing film speed and switching to a walk cannot skip ahead.
  tide(s){
    const t=s.t,last=this.lastTide??-1
    this.lastTide=t
    if(!this.a||this.muted)return
    const hit=at=>last<at&&at<=t
    if(hit(0)){
      this.bearing=1.19
      this.tone(346,.061,1.32,0,.26,this.signal)
      this.tone(174,.036,1.12,0,.3)
      this.air(1614,.162,this.out,1.32)
    }
    if(hit(1.03)){
      this.tone(86,.152,.77,0,.32)
      this.air(260,.54,this.out,.71)
      this.tone(655,.013,1.27,.09,.72,this.signal)
    }
    if(hit(2.17)){
      this.bearing=-.93
      this.air(850,.153,this.signal||this.out,2.4)
      this.tone(61,.058,4.2,0,1.92)
    }
    for(let i=0;i<11;i++)if(hit(2.43+i*.24)){
      this.air(1740+138*i,.054,this.signal||this.out,.84)
      this.tone(307+28*i,.013,.63,0,1.34,this.signal)
    }
    if(hit(4.02)){
      this.tone(73,.18,3.31,0,.47)
      this.tone(148,.068,4.26,0,.52)
      this.tone(292,.025,3.51,0,.53,this.signal)
      this.air(454,.24,this.out,2.36)
    }
    if(hit(6)){
      this.tone(53,.124,2.31,0,1.62)
      this.tone(107,.043,2.21,0,1.64)
    }
    if(hit(8.55)){
      this.tone(97,.236,2.36,0,.32)
      this.tone(188,.081,2.4,0,.38)
      this.air(343,.75,this.out,2.29)
      this.air(1634,.124,this.signal||this.out,1.73,.08)
    }
    if(hit(9.83)){
      this.bearing=-.47
      this.air(369,.48,this.signal||this.out,1.61)
      this.air(2670,.136,this.signal||this.out,1.14,.13)
    }
    if(hit(10.08)){
      this.bearing=-1.31
      this.air(1220,.32,this.signal||this.out,1.67)
      this.air(498,.48,this.out,1.5,.12)
    }
    if(hit(11.55)){
      this.bearing=-1.22
      this.air(192,.47,this.signal||this.out,1.54,.13)
      this.air(1907,.13,this.signal||this.out,1.65,.25)
      this.tone(151,.101,.75,0,.46)
      this.tone(344,.021,1.75,0,.74,this.signal)
    }
  }
  shift(duration=OPENING.crossing,id=0){
    if(!this.a||this.muted)return
    this.channel(true)
    // The impact is centred and bypasses the fading directional soundscape.
    this.bearing=[-.92,.54,-.4,0][id]
    const bass=[78,95,110,83][id]
    this.tone(bass,.15,1.07,.012,.43)
    if(id===0)this.tone(237,.036,3.82,duration*.85,.52,this.signal)
    if(id===2)this.tone(698,.023,2.8,duration*1.07,.996,this.signal)
    this.tone(bass*1.98,.049,.69,.023,.62)
    if(id===1){
      this.air(1440,.34,this.signal||this.out,duration*.93)
      this.air(643,.19,this.signal||this.out,3.2,duration*.89)
      this.air(251,.69,this.out,duration*1.46,duration*.23)
      for(let i=0;i<18;i++)this.tone(270+121*Math.sin(i),.026,.15,duration*(.32+i*.038),2.4)
      this.tone(88,.118,2.54,duration*.53,.48)
      return
    }
    if(id===2){
      const notes=[392,523,659,784,1046,1319,1568]
      notes.forEach((n,i)=>this.tone(n,.041,1.1,duration*(.027*i+.018*i*i),.998))
      for(const offset of [0,1.2,2.03,3.11,4.3]){
        const at=duration*.5+offset+.13
        this.air(461,.37,this.out,.98,at);this.air(3189,.061,this.out,1.27,at+.12)
        this.tone(138,.083,.48,at,.29)
      }
      return
    }
    if(id===3){
      for(const beat of [0,.21,.39,.53,.64,.72,.78,.83,.87]){
        this.tone(169,.094,.18,beat*duration,.34)
        this.air(2630,.09,this.out,.154,beat*duration+.025)
      }
      this.tone(59,.116,duration,duration*.34,3.03)
      this.tone(91,.157,1.63,duration*.87,.39)
      return
    }
    // Give the empty bridge a moment of quiet before the low swell.
    this.tone(191,.072,duration*.51,duration*.06,.26)
    this.tone(228,.041,duration*.49,duration*.09,.24)
    const lift=this.air(780,.12,this.out,duration*.59)
    const t=this.a.currentTime
    if(lift.gain.cancelScheduledValues){
      lift.gain.cancelScheduledValues(t)
      lift.gain.setValueAtTime(.001,t)
      lift.gain.exponentialRampToValueAtTime(.28,t+duration*.47)
      lift.gain.exponentialRampToValueAtTime(.0001,t+duration*.54)
    }
    const impact=duration*.687
    this.tone(101,.25,1.53,impact,.29)
    this.tone(169,.084,2.81,impact,.65)
    this.air(242,.84,this.out,1.82,impact)
    this.air(1840,.091,this.out,2.85,impact+.13)
    for(let k=0;k<3;k++)this.tone([330,493,990][k],.025,3.12,impact+.16+k*.18,.994)
  }
  cue(chapter,span=3.4){
    if(!this.a||this.muted)return
    if(chapter===1){
      this.tone(494,.064,.7);this.tone(392,.057,1.15,.41)
      this.air(198,.48,this.out,span*.96,.92);this.tone(71,.079,span*.97,.8,1.62)
    }else if(chapter===2){
      const melody=[784,659,523,587,659,392,440,523,392]
      melody.forEach((f,i)=>this.tone(f,.051,1.56,i*span*.097))
    }else if(chapter===3){
      for(let i=0;i<10;i++){
        const at=span*(.131*i-.0042*i*i)
        this.tone(i%2===0?132:168,.043,.123,at,.65)
        this.air(2180,.062,this.out,.29,at+.023)
      }
    }
  }
  tick(train,era,yaw,live,chapter=0,phase=0,p={},remaining=Infinity){
    if(!this.rail)return
    let t=this.a.currentTime
    if(this.bed){
      const u=p.omen||0
      const reverberation=[.065,era===3?.14:.29,.032,.165][chapter]
      this.returns?.forEach((node,i)=>node.gain.setTargetAtTime(reverberation*(i?.48:1),t,.042))
      if(this.signal&&this.bearing!=null)this.signal.pan.setTargetAtTime(.81*Math.sin(this.bearing-yaw),t,.081)
      const scene=acousticScene(chapter,yaw,p.x||0,p.z||0,u,remaining,live)
      const bed=p.tide?.hush!=null?1-.94*p.tide.hush:scene.bed
      this.bed.gain.setTargetAtTime(bed,t,bed<.8?.034:.17)
      this.filter.frequency.setTargetAtTime(scene.cutoff,t,.055)
      const hush=chapter===2?1-.92*(p.discovery?.level||0):1
      this.local.gain.setTargetAtTime(scene.volume*hush,t,.066)
      this.near.gain.setTargetAtTime([.16,.43,.115,.27][chapter],t,.26)
      this.occlusion.frequency.setTargetAtTime(scene.highs,t,.05)
      this.focus.pan.setTargetAtTime(scene.pan,t,.045)
      this.echo.pan.setTargetAtTime(-scene.pan*.76,t,.095)
      if(live&&!p.tide&&!this.muted&&t>this.nextLocal&&remaining>1.1){
        this.nextLocal=t+3+Math.random()*3.8
        if(era===3){
          this.air(694,.16,this.local,1.79)
          if(chapter===1)this.tone(216,.026,.83,.19,2.3,this.local)
        }else if(chapter===0){
          this.air(1180,.11,this.local,1.85)
          this.air(520,.16,this.local,1.24,.22)
        }else if(chapter===1){
          this.air(460,.24,this.local,.77)
          this.tone(68,.047,1.86,.03,.91,this.local)
        }else if(chapter===2){
          this.tone(784,.019,2.35,0,.998,this.local)
          this.tone(1175,.009,1.87,.22,1.003,this.local)
        }else{
          this.air(1804,.092,this.local,.25)
          this.tone(129,.045,.22,.11,.52,this.local)
        }
      }
    }
    const tail=-train-CAR*CARS
    let strength=era===3||!live||chapter?0:1/(1+Math.pow(Math.max(0,train/18,tail/6.5),2))
    if(p.tide)strength*=1-ease(.01,1.14,p.tide.t)
    let g=strength*(.77+.16*Math.cos(t*19)+.07*Math.sin(t*21))
    this.rail.gain.setTargetAtTime(g,t,tail>0?.14:.087)
    const bearing=Math.atan2(5.4,Math.min(Math.max(train,0),40)-Math.max(0,tail))
    this.pan.pan.setTargetAtTime(Math.sin(bearing-yaw)*.78,t,.16)
    const room=!live&&!phase?.58:1-.86*Math.sin(phase*Math.PI)**2
    this.wind.gain.setTargetAtTime(room*(.14+.037*Math.sin(t*.58)),t,.23)
    // Leave room between the sounds. Only the passing wheels add a paired beat.
    if(t>this.next&&!this.muted&&strength>.16&&tail<0){
      this.air(480,.46,this.rail,.15)
      this.air(290,.32,this.rail,.19,.108)
      this.next=t+.48+.18*Math.min(1,Math.max(0,train)/22)
    }
  }
}
