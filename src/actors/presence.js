// Slow weight shift, a ribcage breath and a glance towards the other person.
// Absolute rotations keep seeking, frame stepping and reloads repeatable.
const bearing={
 Neil:[.32,1.14,.34,-1],Ira:[1.78,1.07,.21,1],Zoya:[4.67,1.16,.26,-1],
 Rohan:[2.03,.96,.16,1],Ananya:[3.06,.92,.32,-1],Aarav:[5.42,.93,.20,1],
 Meera:[4.03,1.02,.27,1],Nani:[.77,.81,.38,-1],Sen:[1.23,.97,.25,1],Devraj:[2.6,.84,.28,-1]
}
export function poise(a,t,look=0){
 const b=a.bones,[p,rate,elbow,prefer]=bearing[a.scene.name],time=t*rate+p
 const breath=Math.sin(time*1.72+.22*Math.sin(time*1.32))
 const weight=prefer*.42+.58*Math.tanh(2*Math.sin(time*.74+.21*Math.sin(time*1.2)))
 const incline=.017*weight,bend=.011*breath
 const turn=Math.max(-.25,Math.min(.25,look*.32))
 b.spine.rotation.set(-.014+bend,turn*.43,-incline)
 b.spine1.rotation.set(.014,turn*.57,-incline*.62)
 b.spine2.rotation.set(.018-bend*.48,0,incline*.66)
 b.neck.rotation.set(.013+.007*Math.cos(time*1.7),-turn*.21,incline*.45)
 for(const [side,k] of [['L',-1],['R',1]]){
 const active=(1+k*weight)*.5
 b['clav'+side].rotation.set(.015,(-.043+.012*breath)*k,k*(-.036+.013*breath))
 b['uarm'+side].rotation.set(.112+.033*active+.014*Math.sin(time*1.61+k),-.09*k,k*(.101+active*.034))
 b['farm'+side].rotation.set(-elbow-.078*active-.018*Math.sin(time*1.53+k),.062*k,-.044*k)
 b['hand'+side].rotation.set(-.025,k*.07,k*(.063+.012*breath))
 }
}
