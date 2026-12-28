import {MathUtils,Quaternion,Euler} from 'three'
import {capture,retarget} from './capture.js'
const {clamp,smoothstep:s,lerp}=MathUtils
// Terrace geometry, surveyed at the centreline and on either side. The
// short bottom rise meets the garden. Treads face world +Z (downhill).
export const mid=1.866,run=.30
const tops=[.012,-.15,-.30,-.45,-.562]
const level=i=>tops[clamp(i+2,0,4)]
const blend=(x,z)=>(1-s(Math.abs(x-2.63),.75,1.12))*s(z,.16,.83)*(1-s(z,2.93,3.79))
// These are ray intersections, excluding the 16.74 cm extension of
// the collision capsule. The porch lip extends 4 mm past the top riser.
export const treadHeight=z=>tops[z<1.420?0:z<1.716?1:z<2.016?2:z<2.316?3:4]
export function approach(p){
 if(p.y> .26||p.y<-.9)return 0
 return blend(p.x,p.z)
}
export function entrancePace(p,name){
 const t=approach(p)
 return lerp(1.72,name==='Neil'?.585:.642,t)
}
// Select a landing for each foot. Progress is tied to distance, so a
// timeline seek or a frame-rate change cannot accumulate drift.
function place(q,side,dir,scale,rest){
 const i=Math.floor((q-side)/2)*2+side
 const f=q-i,v=clamp((f-.54)/.92,0,1)
 const a=level(dir*i),b=level(dir*(i+1)),c=level(dir*(i+2))
 // Ascending, free the toe before swinging the shoe forward. Descending,
 // delay lowering until the back of the heel is past the vertical face.
 const u=dir<0?s(v,.235,.955):s(v,.045,.765)
 let h=a+(b-a)*s(v,dir<0?0:.48,dir<0?.27:.75)
 h+=(c-b)*s(v,dir<0?.24:.74,dir<0?.565:1)
 const arc=Math.sin(v*Math.PI)
 h+=arc*arc*.084*scale
 let z=run*(i+u*2-q)
 // A pause brings the free foot beside the supporting foot.
 if(rest>0){
 const r=rest*s(v,0,.32)*(1-s(v,.68,1))
 h=lerp(h,b,r)
 z=lerp(z,run*(1-f),r)
 }
 return {z:z-.066*scale,h}
}
export function squareToFlight(yaw){
 // Signed angle from the nearest stair direction. A modest turn can be
 // absorbed at the waist while neither heel crosses the tread edge.
 return Math.atan2(Math.sin(yaw)*Math.sign(Math.cos(yaw)),Math.abs(Math.cos(yaw)))
}
export function onStairs(actor,feet,yaw,speed,active=false){
 const {scene,bones:b}=actor
 const cs=Math.cos(yaw),dir=Math.sign(cs)
 const w=approach(feet)*s(Math.abs(cs),.43,.806)
 if(w<=0)return false
 const pivot=squareToFlight(yaw)
 if(!active)scene.rotation.y=yaw-w*pivot
 const scale=b.hips.position.y/.9313
 const q=dir*(feet.z-mid)/run
 const phase=Math.PI*(q+.54)
 const wave=Math.cos(Math.PI*q)
 const sway=-.029*wave*scale
 const cycle=capture(scene.name,phase)
 const rest=1-s(speed,.015,.38)
 const start=Math.floor(q),v=q-start
 const path=lerp(level(dir*start),level(dir*(start+1)),v)
 const legs=[]
 // Shift the centre of gravity toward the support leg. Smooth the reach
 // limit at double support rather than snapping between two straight legs.
 let root=path-(.034+.017*(1-wave*wave))*scale
 for(const [side,k] of [['L',0],['R',1]]){
 const foot=place(q,k,dir,scale,rest)
 const L=-b['shin'+side].position.y,M=-b['foot'+side].position.y
 const X=-sway-(2*k-1)*.021*scale
 const {z,h}=foot
 // Anticipate push-off and weight acceptance. The current pose is a hard
 // reach constraint. Neighbouring poses form a rounded upper envelope so
 // the pelvis moves over the riser gradually, even on the short child rig.
 let limit=Infinity
 for(let j=-30;j<=30;j++){
 const future=q+j/32
 const probe=j?place(future,k,dir,scale,rest):foot
 const x=.029*Math.cos(Math.PI*future)*scale-(2*k-1)*.021*scale
 const reach=Math.sqrt(Math.max(.001,(L+M-.003)**2-probe.z**2-x*x))
 limit=Math.min(limit,probe.h-L-M+reach+.218*(j/32)**2)
 }
 root=(root+limit-Math.hypot(root-limit,.014))*.5
 legs.push({side,L,M,X,z,h})
 }
 function pose(joint,x,y,z,order='XYZ'){
 const dq=new Quaternion().setFromEuler(new Euler(x,y,z,order))
 b[joint].quaternion.slerp(dq,w)
 }
 const baseY=active?actor.native.group.position.y:0
 scene.position.y=lerp(scene.position.y,root-baseY,w)
 scene.position.x=lerp(scene.position.x,active?sway:feet.x+dir*sway,w)
 if(active)scene.position.z*=1-w
 else scene.position.z=lerp(scene.position.z,feet.z,w)
 pose('hips',0,0,0)
 for(const {side,L,M,X,z,h} of legs){
 const vertical=L+M+root-h
 const d=clamp(Math.hypot(vertical,X,z),.001,L+M)
 const knee=Math.acos(clamp((d*d-L*L-M*M)/(2*L*M),-1,1))
 const hip=-Math.atan2(z,Math.hypot(vertical,X))-Math.atan2(M*Math.sin(knee),L+M*Math.cos(knee))
 const roll=Math.atan2(X,vertical)
 pose('thigh'+side,hip,0,roll,'ZXY')
 pose('shin'+side,knee,0,0)
 pose('foot'+side,-knee-hip,0,-roll,'XZY')
 }
 retarget(actor,cycle,w*(1-rest*.82))
 // Keep the upper torso oriented into the turn. For the reflected
 // player mesh, local shoulder yaw has the opposite sign.
 b.spine1.rotation.y+=(active?-1:1)*.46*pivot*w
 b.spine2.rotation.y+=(active?-1:1)*.30*pivot*w
 b.spine.rotation.x+=w*(dir<0?.103:.028)
 b.neck.rotation.x+=w*(dir<0?.033:.129)
 b.head.rotation.x+=w*.081
 return true
}
