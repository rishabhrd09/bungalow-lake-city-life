import clips from './capture.json' with {type:'json'}
import {MathUtils} from 'three'

// 2 consecutive strides / 4 steps, resampled by heel contact, angles in
// 1/10000 radians and positions as a fraction of the performer's leg length.
export function capture(name,phase){
 const rows=clips[name].data,u=phase*32/Math.PI
 const i=Math.floor(u),t=u-i
 const a=rows[(i-1)&127],b=rows[i&127],c=rows[(i+1)&127],d=rows[(i+2)&127]
 return b.map((p,j)=>(p+.5*t*((c[j]-a[j])+t*((2*a[j]-5*p+4*c[j]-d[j])+t*(3*(p-c[j])+d[j]-a[j]))))*.0001)
}

// Fit the measured upper-body rotations, preserving position-driven foot
// planting, turn lean, and the game's ability to reach or take a seat.
export function retarget(actor,track,amount,active=false){
 if(!(amount>0))return
 const b=actor.bones,boy=actor.scene.name==='Neil'
 const set=(joint,x,y,z,w=amount)=>{
 const e=b[joint].rotation
 e.set(MathUtils.lerp(e.x,x,w),MathUtils.lerp(e.y,y,w),MathUtils.lerp(e.z,z,w))
 }
 for(const [side,k,j] of [['L',-1,6],['R',1,13]]){
 const pitch=track[j],roll=track[j+1],bend=track[j+2],wrist=track[j+3]
 const swing=boy?.77:1.29
 set('clav'+side,.005-.16*track[4],-.12*pitch*k,-.013*k+track[3]*.27)
 set('uarm'+side,.096+pitch*swing,-k*.098,k*.127+roll*.46)
 set('farm'+side,-(boy?.334:.293)-bend*(boy?.52:.92),k*.091,-k*.029)
 set('hand'+side,-.032+.18*wrist,k*(.12+.19*pitch),k*(.045-.09*bend))
 }
 // Retain controller banking on corners. Counter-rotate the neck against
 // the shoulders so the head maintains a stable horizon.
 const w=active?amount*.52:amount*.88
 const yaw=track[2]-(active?b.hips.rotation.y:0)
 for(const [joint,m] of [['spine',.43],['spine1',.32],['spine2',.25]]){
 set(joint,(.035+track[4]*.58)*m,yaw*m,(track[5]+track[3]*.55)*m,w)
 }
 set('neck',-.028-.42*track[4],-.82*track[2],-.8*track[5]-.38*track[3],w)
}
