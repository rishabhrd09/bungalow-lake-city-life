// Deadlines stay on the display timeline, including at 90 and 120 Hz.
// Drop missed renders, never the fixed simulation steps or manual film frames.
export function clock(){
 let deadline=-1,previous=0,last=-1
 return (now,hz)=>{
 const step=1000/hz
 if(previous!==hz||now<last||now-deadline>step)deadline=now
 previous=hz;last=now
 if(now+.95<deadline)return false
 deadline+=step
 return true
 }
}

export function cadence(g){
 const due=clock()
 let until=0,last=0
 const wake=()=>{until=performance.now()+1050}
 for(const event of ['keydown','pointerdown','wheel','touchmove','resize','focus'])
 addEventListener(event,wake,{passive:true,capture:true})
 addEventListener('pointermove',e=>{if(e.buttons||document.pointerLockElement)wake()},{passive:true})
 const v=g.viewer,c=g.city
 return now=>{
 const elapsed=now-last
 const w=v.walker
 if(v.keys.size||v.touchMove?.forward||v.touchMove?.strafe||v.interacting||v.zoomAnim||v._tour||
    w?.velocity?.lengthSq()>.008||c.ridingActiva||c.ridingTram||c.boating||g.inVenue||g.capturing||
    v.resized)until=now+450
 const isStill=now>=until
 const battery=g.s.settings.battery===true
 const hz=g.capturing?30:battery?(isStill?20:30):(isStill?30:60)
 if(!due(now,hz))return false
 if(elapsed>200||!last)v.lastTick=now-16
 last=now
 return true
 }
}
