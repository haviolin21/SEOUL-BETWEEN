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
    const old=this.events
    if(old){
      // Let a clipped ambience or a distant closing chime decay without a click.
      if(old.gain.setTargetAtTime){
        old.gain.setTargetAtTime(0,this.a.currentTime,.049)
        setTimeout(()=>old.disconnect(),320)
      }else old.disconnect()
    }
    this.events=this.a.createGain()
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
  step(run,count,water=false){
    if(!this.a||this.muted)return
    const feet=this.bed||this.out
    if(water){
      this.air(870,.24,feet,.34)
      this.air(2540,.095,feet,.22,.047)
      this.tone(218+count%4*26,.028,.16,.08,1.86,feet)
      return
    }
    this.air(380+Math.random()*140,run?.64:.47,feet,.22)
    this.air(2180,.067,feet,.25,.027)
    this.tone(116,.07,.14,0,.4,feet)
    if(run&&count%4===0)this.air(1400,.082,feet,.68,.07)
  }
  shift(duration=OPENING.crossing,id=0){
    if(!this.a||this.muted)return
    this.channel(true)
    // The impact is centred and bypasses the fading directional soundscape.
    const bass=[78,95,110,83][id]
    this.tone(bass,.15,1.07,.012,.43)
    this.tone(bass*1.98,.049,.69,.023,.62)
    if(id===1){
      this.air(1440,.34,this.out,duration*.93)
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
      const scene=acousticScene(chapter,yaw,p.x||0,p.z||0,u,remaining,live)
      this.bed.gain.setTargetAtTime(scene.bed,t,scene.bed<.8?.034:.17)
      this.filter.frequency.setTargetAtTime(scene.cutoff,t,.055)
      this.local.gain.setTargetAtTime(scene.volume,t,.066)
      this.near.gain.setTargetAtTime([.16,.43,.115,.27][chapter],t,.26)
      this.occlusion.frequency.setTargetAtTime(scene.highs,t,.05)
      this.focus.pan.setTargetAtTime(scene.pan,t,.045)
      this.echo.pan.setTargetAtTime(-scene.pan*.76,t,.095)
      if(live&&!this.muted&&t>this.nextLocal&&remaining>1.1){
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
