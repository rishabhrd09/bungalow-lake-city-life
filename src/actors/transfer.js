// Pose the four hands after the body animation. The simulation owns the
// transfer tick, so a camera change or reload samples the same tray pose.
import {Vector3,Matrix4,Quaternion,MathUtils} from 'three'
import {placeHand} from './grip.js'

const cache=new WeakMap()
export function skinPatch(actor,side){
 if(!cache.has(actor)){
 let mesh
 actor.scene.traverse(o=>{if(o.isSkinnedMesh&&o.name.startsWith('skin'))mesh=o})
 const patch={L:[],R:[],mesh}
 const ids=mesh.geometry.attributes.skinIndex
 for(let i=0;i<ids.count;i++){
 const n=mesh.skeleton.bones[ids.getX(i)].name
 if(/^(hand|thumb|mid|grip)[LR]$/.test(n))patch[n.slice(-1)].push(i)
 }
 cache.set(actor,patch)
 }
 const p=cache.get(actor)
 return [p.mesh,p[side]]
}
const smooth=MathUtils.smootherstep
const point=new Vector3()
function support(actor,side,box,direction,approach,weight){
 if(weight<=0)return
 const b=actor.bones,s=side==='L'?1:-1
 // The GLBs point along negative local Y from wrist to fingers.
 const [mesh,patch]=skinPatch(actor,side)
 const chain=['uarm','farm','hand'].map(name=>b[name+side])
 const q0=weight<1?chain.map(j=>j.quaternion.clone()):null
 const [x,y,z]=box.position.toArray()
 const aim=new Vector3(-direction,0,direction*s*.14).normalize()
 const up=new Vector3(0,s,0)
 const q=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(up,aim,up.clone().cross(aim)))
 const wrist=new Vector3(x-direction*(.143+.042*approach),y-.067-.059*approach,z+s*direction*(.054+.03*approach))
 for(const [bone,curl] of [['grip',.12],['mid',.29],['thumb',.5]]){
 const joint=b[bone+side]
 joint.rotation.z=MathUtils.lerp(joint.rotation.z,-s*curl,weight)
 }
 // Refine the wrist height using deformed vertices inside the footprint.
 // Leave 0.3 mm for numerical tolerance when resting against the box base.
 for(let step=0;step<3;step++){
 placeHand(b,side,wrist,q)
 if(step===2)break
 b['uarm'+side].updateWorldMatrix(true,true)
 mesh.updateWorldMatrix(true,false)
 let high=-Infinity
 for(const i of patch){
 point.fromBufferAttribute(mesh.geometry.attributes.position,i)
 mesh.applyBoneTransform(i,point).applyMatrix4(mesh.matrixWorld)
 if(Math.abs(point.x-x)<.121&&Math.abs(point.z-z)<.086)high=Math.max(point.y,high)
 }
 if(!Number.isFinite(high))break
 wrist.y+=y-.0225-.0003-.072*approach-high
 }
 if(weight<1)chain.forEach((joint,i)=>joint.quaternion.slerp(q0[i],1-weight))
}
export function carrySweets(cast,box,tick){
 const t=tick/60
 box.position.set(2.505+.16*smooth(t,4,7)+.14*smooth(t,8.6,10.3),.905-.009*Math.sin(t*1.45),-1.02)
 for(const side of ['L','R']){
 support(cast.Ira,side,box,1,smooth(t,8.12,9.24),1-smooth(t,9.44,10.82))
 support(cast.Zoya,side,box,-1,1-smooth(t,5.48,7.42),smooth(t,4.08,5.35))
 }
}
