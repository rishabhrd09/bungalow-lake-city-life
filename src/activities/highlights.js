// Keep the lead-in, actual contact tick, weather and resolution of every recent ball.
// These clips are immutable copies of completed plays and never call finish().
export function keepPlay(s,match,play){
 const j=s.journal,list=j.overFilm??=[]
 // finish() may have installed an empty second innings or tie-break already.
 const last=match.innings.length-1,index=last>0&&!match.innings[last].history.length?last-1:last
 const a=match.innings[index]
 const clip=structuredClone(play)
 clip.day=s.day;clip.innings=index+1;clip.score=a.runs;clip.balls=a.balls
 clip.label=play.e.out||play.e.extra||String(play.e.runs)
 clip.snapshot={team:a.team,seed:match.seed,target:a.target,shot:match.shot,field:match.field,aim:match.aim}
 list.push(clip)
 if(list.length>12)list.shift()
 if(a.target&&a.balls===match.overs*6&&a.runs>=a.target){
 j.lastBallFilm=structuredClone(list.slice(-6))
 }
}
export function timeline(plays){
 let t=0
 const cuts=plays.map(play=>{
 const start=t
 t+=play.d.seconds+(play.e.duration??(play.e.distance>9?1.95:.62))
 return {start,stop:t,play}
 })
 return {cuts,end:t}
}
export function recordedAt(tape,time){
 const item=tape.cuts.find(k=>time<k.stop)??tape.cuts.at(-1)
 return {...item.play,time:Math.max(0,Math.min(time,item.stop)-item.start)}
}
