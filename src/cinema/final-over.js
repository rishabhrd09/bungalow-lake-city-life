import {match,delivery,outcome,finish} from '../activities/cricket.js'
// Day-one inputs from the live Chase. Values are button press ticks, not outcomes.
// The playing layer ignores presses after resolution. Preserve these as no-swing balls.
export const chaseInputs=[[62,false],[55,true],[63,false],[68,false],[84,false],[56,true]]
export function lastOver(){
 const m=match('Chase',1,0,1,81331),plays=[]
 for(const [tick,call] of chaseInputs){
 const d=delivery(m,false)
 let time=0
 for(let i=0;i<tick;i++)time+=1/60
 const swing=time<d.seconds+.055?time:undefined
 const e=outcome(m,d,(swing??2.5)-d.seconds,call)
 plays.push({d,swing,e,call})
 finish(m,e)
 }
 return {m,plays}
}
