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
      this.rail=a.createGain();this.rail.gain.value=0
      this.pan=a.createStereoPanner();this.rail.connect(this.pan).connect(out)
      this.wind=this.air(370,.19,out)
      this.air(1250,.023,out)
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
  volume(){
    if(this.out)this.out.gain.setTargetAtTime(this.muted||document.hidden?0:.52,this.a.currentTime,.09)
  }
  air(freq,level,bus,duration=0,delay=0){
    let a=this.a,t=a.currentTime+delay
    const source=a.createBufferSource(),filter=a.createBiquadFilter(),g=a.createGain()
    source.buffer=this.buf;source.loop=!duration;filter.type='lowpass';filter.frequency.value=freq
    g.gain.value=level
    source.connect(filter).connect(g).connect(bus)
    if(duration){
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.012)
      g.gain.exponentialRampToValueAtTime(.0001,t+duration);source.stop(t+duration+.05)
    }
    source.start(t,Math.random()*2);return g
  }
  tone(freq,gain,decay,delay=0,slide=1){
    let a=this.a,t=a.currentTime+delay,g=a.createGain(),o=a.createOscillator()
    o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*slide,t+decay)
    g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(gain,t+Math.min(.09,decay*.18))
    g.gain.exponentialRampToValueAtTime(.00001,t+decay)
    o.connect(g).connect(this.out);o.start(t);o.stop(t+decay+.05)
  }
  step(run,count){
    if(!this.a||this.muted)return
    this.air(380+Math.random()*140,run?.64:.47,this.out,.22)
    this.air(2180,.067,this.out,.25,.027)
    this.tone(116,.07,.14,0,.4)
    if(run&&count%4===0)this.air(1400,.082,this.out,.68,.07)
  }
  shift(){
    if(!this.a||this.muted)return
    ;[329.63,493.88,659.25].forEach((f,i)=>this.tone(f,.052,2.5,i*.16))
  }
  tick(train,era,yaw,live){
    if(!this.rail)return
    let t=this.a.currentTime
    let strength=era===3||!live?0:1/(1+Math.pow(Math.max(0,train,-train-168)/23,2))
    let g=strength*(.77+.16*Math.cos(t*19)+.07*Math.sin(t*21))
    this.rail.gain.setTargetAtTime(g,t,.06)
    this.pan.pan.setTargetAtTime(Math.cos(yaw)*.7,t,.16)
    this.wind.gain.setTargetAtTime(.14+.037*Math.sin(t*.58),t,.1)
    if(t>this.next&&!this.muted&&live){
      const key=[.89,1,1.125,.75][era]
      const f=[220,329.63,493.88,440,293.66,329.63,246.94,220][Math.floor(t/3)%8]
      this.tone(f*key,.023,6)
      this.tone(f*1.5*key,.009,4,.23)
      if(Math.random()>.58||era===3)this.tone(1680,.011,.38,1.3,1.58)
      this.next=t+3.04
    }
  }
}
