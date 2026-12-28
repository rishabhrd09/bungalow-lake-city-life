import {Vector3,Quaternion,Matrix4} from 'three'

const v=(...args)=>new Vector3(...args)
const up=v(0,1,0)
const axes=(normal,along)=>{
 const y=along.clone().normalize(),z=normal.clone().cross(y).normalize()
 return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(y.clone().cross(z),y,z))
}
function orient(joint,q){
 joint.quaternion.copy(joint.parent.getWorldQuaternion(new Quaternion()).invert()).multiply(q)
}
// Two-link arm in a plane defined by the shoulder, requested wrist and elbow pole.
// Match the forearm's roll to the hand so the wrist skin is not doing all the twisting.
export function placeHand(b,side,wrist,attitude){
 const upper=b['uarm'+side],lower=b['farm'+side],hand=b['hand'+side]
 const shoulder=upper.getWorldPosition(v()),axis=wrist.clone().sub(shoulder)
 const l=lower.position.length(),r=hand.position.length()
 const d=Math.min(l+r-.00005,Math.max(Math.abs(l-r)+.00005,axis.length()))
 axis.normalize()
 const forward=(d*d+l*l-r*r)/(2*d)
 const pole=v(side==='L'?-.55:.55,-1,-.24).applyQuaternion(upper.parent.getWorldQuaternion(new Quaternion()))
 pole.addScaledVector(axis,-pole.dot(axis)).setLength(Math.sqrt(Math.max(0,l*l-forward*forward)))
 const elbow=shoulder.clone().addScaledVector(axis,forward).add(pole)
 const upperDir=elbow.clone().sub(shoulder).normalize()
 const foreDir=shoulder.clone().addScaledVector(axis,d).sub(elbow).normalize()
 const neutral=upper.parent.getWorldQuaternion(new Quaternion())
 const norm=v(1,0,0).applyQuaternion(neutral)
 const pose=(joint,limb,dir,x)=>orient(joint,axes(x,dir).multiply(axes(v(1,0,0),limb.position).invert()))
 pose(upper,lower,upperDir,norm)
 pose(lower,hand,foreDir,v(1,0,0).applyQuaternion(attitude))
 orient(hand,attitude)
 return hand.getWorldPosition(v())
}
const patches=new WeakMap()
function handSkin(actor){
 if(patches.has(actor))return patches.get(actor)
 let skin
 actor.scene.traverse(o=>{if(o.isSkinnedMesh&&o.name.startsWith('skin'))skin=o})
 const idx=skin.geometry.attributes.skinIndex
 const patchesForActor={skin,L:[],R:[],thumb:[]}
 for(let i=0;i<idx.count;i++){
 const name=skin.skeleton.bones[idx.getX(i)].name
 if(/^(hand|mid|grip|thumb)[LR]$/.test(name))patchesForActor[name.slice(-1)].push(i)
 if(name==='thumbR')patchesForActor.thumb.push(i)
 }
 patches.set(actor,patchesForActor)
 return patchesForActor
}
// Pick a point on the deformed skin, scoped to the relevant area of the prop.
function extreme(actor,part,high,around,radius){
 const data=handSkin(actor),skin=data.skin,pt=v()
 skin.updateMatrixWorld(true)
 for(const side of ['L','R'])actor.bones['uarm'+side].updateWorldMatrix(true,true)
 let best
 for(const i of data[part]){
 pt.fromBufferAttribute(skin.geometry.attributes.position,i)
 skin.applyBoneTransform(i,pt).applyMatrix4(skin.matrixWorld)
 if(around&&Math.hypot(pt.x-around.x,pt.z-around.z)>radius)continue
 if(!best||(pt.y-best.y)*high>0)best=pt.clone()
 }
 return best
}
export const tinSize={r:.072,half:.033,top:.045}
export function carryTin(actor,tin,center,time,beat,free=false){
 const b=actor.bones
 const sway=.027*Math.sin(2.14*time)
 const tilt=new Quaternion().setFromAxisAngle(up,sway)
 const posture=axes(up,v(-.87,0,-.49)).premultiply(tilt)
 b.gripL.rotation.z=-.31;b.midL.rotation.z=-.87;b.thumbL.rotation.z=-.91
 const support=center.clone().add(v(-.068,-.052,-.036).applyQuaternion(tilt))
 const wrist=placeHand(b,'L',support,posture)
 const socket=wrist.add(v(.068,0,.036).applyQuaternion(tilt))
 const palm=extreme(actor,'L',1,socket,tinSize.r-.002)
 socket.y=palm.y+tinSize.half
 tin.position.copy(socket)
 tin.quaternion.copy(b.handL.getWorldQuaternion(new Quaternion())).multiply(axes(up,v(-.87,0,-.49)).invert())
 tin.visible=true
 const result={palm:palm.toArray(),center:socket.toArray()}
 if(!free){
 const aim=v(.006,tinSize.top+.038*(1-beat),.01).applyQuaternion(tilt).add(socket)
 const hit=axes(up,v(.81,0,-.586)).multiply(new Quaternion().setFromAxisAngle(up,-.83+.16*beat))
 b.gripR.rotation.z=.21;b.midR.rotation.z=.64;b.thumbR.rotation.z=-.11
 const request=aim.clone().sub(v(-.053,-.059,.061).applyQuaternion(hit))
 for(let i=0;i<3;i++){
 placeHand(b,'R',request,hit)
 const thumb=extreme(actor,'thumb',-1)
 if(i<2)request.add(aim).sub(thumb)
 else result.thumb=thumb.toArray()
 }
 }
 tin.userData.contact=result
 return result
}

// Rest the bent fingers on the wood at impact, then roll the wrist down toward the handle.
export function knockOnDoor(actor,beat,turn){
 const b=actor.bones
 b.gripR.rotation.z=-.56;b.midR.rotation.z=-.88;b.thumbR.rotation.y=-.8
 const wrist=v()
 const front=axes(v(1,0,0),v(-.14,-.36,-1))
 const hand=front.clone().slerp(axes(v(0,1,0),v(-.5,0,-1)),turn)
 const goal=v(2.577-.044*turn,1.099-.158*turn,-.461-.042*(1-beat)+.01*turn)
 wrist.copy(goal).sub(v(-.015,-.09,0).applyQuaternion(hand))
 for(let i=0;i<3;i++){
 placeHand(b,'R',wrist,hand)
 const {skin,R}=handSkin(actor)
 b.uarmR.updateWorldMatrix(true,true);skin.updateMatrixWorld(true)
 const far=v(0,0,-Infinity),p=v()
 for(const k of R){
 p.fromBufferAttribute(skin.geometry.attributes.position,k)
 skin.applyBoneTransform(k,p).applyMatrix4(skin.matrixWorld)
 if(p.z>far.z)far.copy(p)
 }
 wrist.add(goal).sub(far)
 }
}
