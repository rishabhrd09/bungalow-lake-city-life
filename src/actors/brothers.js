import {onStairs,entrancePace,approach,squareToFlight} from './stairs.js'
import {capture,retarget} from './capture.js'
import {pathFocus} from './focus.js'
import {helmet} from './helmet.js'
import {ground} from './ground.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {Group,Quaternion,Euler} from 'three'
import {REST} from '../../vendor/viewer/src/bungalow-live/avatar.js'
import {wardrobe} from './wardrobe.js'
import {actFace} from './performance.js'

export const brothers=['Neil','Rohan']
export const familyNames={Neil:'Neil',Rohan:'Rohan',Ira:'Ira',Ananya:'Mummy',Aarav:'Appa'}
export function outfit(name,festival,school){
 if(festival)return 'festival'
 if(school)return 'school'
 return name==='Aarav'?'weekday':'daily'
}
export function walkingCast(g,cast){
 const c=g.city
 // Keep an independent skeleton for the player. Director can seat the whole
 // family, pose individual hands, or seek without changing the walking gait.
 const leads=brothers.map((name,i)=>{
 const native=c.avatars[i],scene=clone(cast[name].scene),bones={},outfits=[]
 scene.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.userData.wear)outfits.push(o)})
 const shell=helmet(bones.head);shell.visible=false
 const carrier=new Group()
 carrier.name='Walk · '+name
 // The authored cast faces +Z, while city rigs face -Z. Reflect both
 // the bind space and the joint rotations, preserving the hand sockets.
 carrier.scale.z=-1
 scene.visible=true;carrier.add(scene);native.group.add(carrier)
 const joints=native.bones.map(b=>[b,bones[b.name]])
 if(joints.some(([b,target])=>!target))throw Error('Walking skeleton mismatch · '+name)
 return {native,originalScale:native.rig.scale.x,name,scene,shell,carrier,bones,outfits,joints,shadow:ground({scene,bones}),scale:bones.hips.position.y/REST.hipsY}
 })
 function sync(){
 const on=!g.s.classic
 for(const a of leads){
 const {native:n,carrier,scale,bones,scene,name}=a
 carrier.visible=on
 n.rig.visible=!on
 // Solve the contact points at the real leg length. FootPlanter reads this
 // scale for reach, sole height and step clearance on sloping ground.
 n.rig.scale.setScalar(on?scale:a.originalScale)
 n.strideScale=on?(name==='Neil'?.776:.972):1
 if(!on||n!==c.avatar)continue
 a.shell.visible=!!c.ridingActiva
 const t=g.s.tick/60,h=n.hips.position
 const school=Math.hypot(n.group.position.x+62.5,n.group.position.z-145)<10
 wardrobe(a,outfit(name,c.getDiwaliState().enabled,school))
 for(const [source,target] of a.joints){
 const {x,y,z,w}=source.quaternion
 target.quaternion.set(-x,-y,z,w)
 }
 // Scale the pelvic sway, not the model. While seated use the anchor of
 // the actual chair or vehicle instead of scaling the furniture down too.
 const sit=c.seated||c.ridingActiva||c.boating||c.ridingTram
 const blend=sit?Math.min(1,Math.max(0,(REST.hipsY-h.y)/.37)):0
 const y=h.y*scale+blend*(h.y*(a.originalScale-scale)+(c.ridingActiva?.029:-.021))
 scene.position.set(h.x*scale,y-bones.hips.position.y,-h.z*scale)
 
 const head=bones.head,rx=head.rotation.x,ry=head.rotation.y,rz=head.rotation.z
 const move=sit?0:n.speedBlend||0,phase=n.walkPhase||0
 const walking=move*(1-(n.runBlend||0))*(1-(n.crouchBlend||0))*(1-(n.airBlend||0))
 const young=name==='Neil'
 const focus=pathFocus(name,t)
 actFace(a,name,t,{...focus,down:rx*.5+focus.down,grip:c.ridingActiva?.8:.065+.34*(n.runBlend||0)*move})
 if(!sit)for(const [side,k] of [['L',-1],['R',1]]){
 const lag=k*move*Math.sin(phase-.49)
 bones['hand'+side].rotation.y+=k*(.091-.067*lag)
 bones['hand'+side].rotation.z+=k*(.024+.054*lag)
 bones['uarm'+side].rotation.z+=k*(.039+.013*lag)
 bones['farm'+side].rotation.x-=.035+(young?.058:.024)*move
 }
 if(walking>0)retarget(a,capture(name,phase-Math.PI*.51),walking,true)
 head.rotation.x+=.006*move*Math.sin(2*phase-.6)
 head.rotation.x+=rx*.68;head.rotation.y+=ry;head.rotation.z+=rz
 const walker=g.viewer.walker
 carrier.quaternion.identity()
 if(!sit&&!walker.crouching&&walker.onGround&&n.runBlend<.15){
 if(onStairs(a,walker.position,n.group.rotation.y+Math.PI,Math.hypot(walker.velocity.x,walker.velocity.z),true)){
 // Keep the sole level. The native grade lean belongs on the spine here.
 const angle=n.group.rotation.y
 const fill=Math.max(0,Math.min(1,(Math.abs(Math.cos(angle))-.43)/.376))
 const flat=new Quaternion().setFromEuler(new Euler(0,angle-squareToFlight(angle)*fill*fill*(3-2*fill),0))
 const inverse=n.group.quaternion.clone().invert().multiply(flat)
 carrier.quaternion.slerp(inverse,approach(walker.position))
 }
 }
 a.shadow(walker.position.y-n.group.position.y-scene.position.y,!sit&&walker.onGround)
 }
 }
 c.lifeActors={sync,leads,pace:p=>g.s.classic?1.72:entrancePace(p,g.s.life.lead),enabled:()=>!g.s.classic,name:i=>g.s.classic?null:brothers[i],
 young:()=>!g.s.classic&&c.avatar===c.avatars[0],
 changed(i){if(!g.s.classic){g.s.life.lead=brothers[i];sync();g.layer?.render()}}
 }
 sync()
 return leads
}
