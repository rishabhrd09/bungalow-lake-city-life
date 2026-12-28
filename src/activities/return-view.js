// Crease positions and times share one clock with the direct-hit decision.
export const firstRun=2.92
export const secondRun=5.90
export function runProgress(time,total){
 if(time<=.18||!total)return 0
 if(time<firstRun)return (time-.18)/(firstRun-.18)
 return total===1?1:Math.max(0,1-(time-firstRun)/(secondRun-firstRun))
}
// Switch ends without changing or recomputing the record. Hold the receiving crease
// in the lower centre so the returning ball and both runners can be judged together.
export function returnView(plan,reverse){
 const end=reverse?-1:1
 return {eye:[end*4.2,2.04,plan.z+end*4.84],focus:[0,.71,plan.z-Math.sign(plan.z)*.94]}
}
