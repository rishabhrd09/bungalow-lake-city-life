import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {placeHand} from './grip.js'
import {helmet} from './helmet.js'

// One riding pose in the sprung frame. Hands reach the ends of the bars,
// the knees clear the tank and the head counters some of the cornering roll.
export function motorist(parent,actor,colour){
 const scene=clone(actor.scene),b={}
 const suit=new T.MeshStandardMaterial({color:0x202d39,side:T.DoubleSide,roughness:.57})
 const meshKeep=new Set()
 scene.traverse(o=>{
 if(o.isBone){b[o.name]=o;o.quaternion.identity()}
 if(!o.isMesh)return
 if(o.userData.wear)o.visible=o.userData.wear==='daily'
 if(o.material.name.startsWith('garment'))o.material=suit
 if(o.name.startsWith('hair')||o.name==='Grooming')o.visible=false
 meshKeep.add(o)
 })
 scene.visible=true;scene.position.set(0,.931-b.hips.position.y,-.265);scene.rotation.set(0,0,0)
 parent.add(scene)
 b.spine.rotation.x=.24;b.spine1.rotation.x=.28;b.spine2.rotation.x=.15;b.neck.rotation.x=-.32;b.head.rotation.x=-.28
 for(const [s,k] of [['L',-1],['R',1]]){
 b['thigh'+s].rotation.set(-1.09,0,.43*k)
 b['shin'+s].rotation.set(1.86,0,-k*.11)
 b['foot'+s].rotation.x=-.54
 const grip=new T.Quaternion().setFromEuler(new T.Euler(-1.73,0,.18*k))
 placeHand(b,s,new T.Vector3(.298*k,1.024,.343),grip)
 b['grip'+s].rotation.z=-k*.96;b['mid'+s].rotation.z=-k*1.02
 }
 helmet(b.head,colour)
 const pad=new T.Mesh(new T.SphereGeometry(1,24,12),new T.MeshStandardMaterial({color:colour,roughness:.41}))
 pad.scale.set(.138,.192,.031);pad.position.set(0,.04,-.099);b.spine2.add(pad)
 for(const k of [-1,1]){
 const knee=pad.clone();knee.scale.set(.066,.082,.046);knee.position.set(.018*k,-.011,.058);b['shin'+(k<0?'L':'R')].add(knee)
 }
 // Venue disposal must never free the walking wardrobe or cast buffers.
 for(const m of meshKeep){
 if(m.material!==suit)m.material=m.material.clone()
 m.geometry=m.geometry.clone()
 }
 return (lean,spring)=>{
 b.head.rotation.z=.56*lean
 b.neck.rotation.y=.34*lean
 b.head.rotation.x=-.28-spring*.41
 }
}
