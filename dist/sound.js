import {CAR,CARS,OPENING} from './sequence.js'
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
      this.channel()
      this.rail=a.createGain();this.rail.gain.value=0
      this.pan=a.createStereoPanner();this.rail.connect(this.pan).connect(out)
      this.wind=this.air(370,.19,out)
      this.air(1250,.012,out)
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
  channel(){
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
    this.events.connect(this.out)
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
  tone(freq,gain,decay,delay=0,slide=1){
    let a=this.a,t=a.currentTime+delay,g=a.createGain(),o=a.createOscillator()
    o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*slide,t+decay)
    g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(gain,t+Math.min(.09,decay*.18))
    g.gain.exponentialRampToValueAtTime(.00001,t+decay)
    o.connect(g).connect(this.events||this.out);o.start(t);o.stop(t+decay+.05)
  }
  step(run,count,water=false){
    if(!this.a||this.muted)return
    if(water){
      this.air(870,.24,this.out,.34)
      this.air(2540,.095,this.out,.22,.047)
      this.tone(218+count%4*26,.028,.16,.08,1.86)
      return
    }
    this.air(380+Math.random()*140,run?.64:.47,this.out,.22)
    this.air(2180,.067,this.out,.25,.027)
    this.tone(116,.07,.14,0,.4)
    if(run&&count%4===0)this.air(1400,.082,this.out,.68,.07)
  }
  shift(duration=OPENING.crossing,id=0){
    if(!this.a||this.muted)return
    this.channel()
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
  tick(train,era,yaw,live,chapter=0,phase=0){
    if(!this.rail)return
    let t=this.a.currentTime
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
