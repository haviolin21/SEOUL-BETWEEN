// Keep the date on which each marker was first passed, even after a time jump.
export class Journal {
  constructor(){this.reset()}
  reset(){this.dates=new Map();this.read=new Set()}
  pass(notes,z,year){
    for(const n of notes)if(z>=n.at&&!this.dates.has(n))this.dates.set(n,year)
  }
  remember(n,year){
    if(!this.dates.has(n))this.dates.set(n,year)
    if(this.dates.get(n)===year)this.read.add(n)
  }
  firstUnread(notes){return notes.find(n=>this.dates.has(n)&&!this.read.has(n))||notes[0]}
}

export function initImmersion(){
  const body=document.body, control=document.getElementById('immerse')
  const key='seoul-between.immersion.v1'
  try{control.checked=localStorage.getItem(key)!=='off'}catch{}
  let last=performance.now(),hidden=false
  function wake(){
    last=performance.now()
    if(hidden){hidden=false;body.classList.remove('immersed')}
  }
  for(const name of ['pointermove','pointerdown','pointerup','keydown','focusin','wheel','visibilitychange'])
    document.addEventListener(name,wake,{passive:true,capture:true})
  control.onchange=()=>{
    wake()
    try{localStorage.setItem(key,control.checked?'on':'off')}catch{}
  }
  return {wake,update(now,active,locked){
    if(!control.checked||!active||locked){wake();return}
    if(!hidden&&now-last>=4500){
      hidden=true
      body.classList.add('immersed')
    }
  }}
}
