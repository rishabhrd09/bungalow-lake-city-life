import {Vector3,Quaternion,Matrix4,BoxGeometry,MathUtils} from 'three'
import {skinPatch} from './transfer.js'
import {placeHand} from './grip.js'

// Raised ears leave space for the fingers to slide out after the base lands.
export function servingHandles(kit,plate){
 plate.name='Nani serving plate'
 for(const s of [-1,1]){
 for(const z of [-.043,.043]){
 const post=kit.prop(new BoxGeometry(.009,.096,.009),0xd6b57a,.67,plate)
 post.position.set(s*.146,.054,z)
 }
 const grip=kit.prop(new BoxGeometry(.087,.009,.104),0xc5995b,.54,plate)
 grip.position.set(s*.185,.0975,0)
 }
}
const p=new Vector3()
export function servePlate(actor,plate,t){
 const b=actor.bones,{x,y,z}=plate.position
 const open=MathUtils.smootherstep(t,18.23,18.94),weight=1-MathUtils.smootherstep(t,19.05,19.72)
 // Attached SkinnedMesh.bindMatrixInverse depends on this frame's root.
 actor.scene.updateMatrixWorld(true)
 const contact=plate.userData.contact={base:y-.006,weight}
 for(const side of ['L','R']){
 const s=side==='L'?1:-1
 const [mesh,vertices]=skinPatch(actor,side)
 const chain=['uarm','farm','hand'].map(k=>b[k+side])
 const pose=chain.map(k=>k.quaternion.clone())
 const up=new Vector3(0,s,0),back=new Vector3(-.08*s,0,-1).normalize()
 const rotation=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(up,back,up.clone().cross(back)))
 const wrist=new Vector3(x-s*(.205+.082*open),y+.063-.011*open,z-.082-.267*open)
 for(const [name,v] of [['grip',.115],['mid',.16],['thumb',.37]]){
 const bone=b[name+side]
 bone.rotation.z=MathUtils.lerp(bone.rotation.z,-s*v,weight)
 }
 for(let iter=0;iter<4;iter++){
 if(weight)placeHand(b,side,wrist,rotation)
 if(weight<1)chain.forEach((joint,i)=>joint.quaternion.slerp(pose[i],1-weight))
 chain[0].updateWorldMatrix(true,true);mesh.updateWorldMatrix(true,false)
 let high=-Infinity,low=Infinity,rim=Infinity
 for(const index of vertices){
 p.fromBufferAttribute(mesh.geometry.attributes.position,index)
 mesh.applyBoneTransform(index,p).applyMatrix4(mesh.matrixWorld)
 if(Math.abs(p.x-x+.185*s)<.0435&&Math.abs(p.z-z)<.052)high=Math.max(high,p.y)
 if(p.z>=-12.51)low=Math.min(low,p.y-.788)
 if(p.y>y-.006&&p.y<y+.012)rim=Math.min(rim,Math.hypot(p.x-x,p.z-z)-.155)
 }
 const gap=y+.093-high
 contact[side]={gap:high===-Infinity?null:gap,clear:low===Infinity?null:low,rim:rim===Infinity?null:rim,miss:chain[2].getWorldPosition(p).distanceTo(wrist)}
 if(!Number.isFinite(gap)||weight<1)break
 wrist.y+=gap-.0003-open*.008
 }
 }
}
