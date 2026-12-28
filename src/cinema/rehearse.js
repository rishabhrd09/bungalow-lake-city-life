import {poise} from '../actors/presence.js'
import {wardrobe} from '../actors/wardrobe.js'
import * as T from 'three'
import {actFace} from '../actors/performance.js'
import {stepPose} from '../actors/companion.js'
export const V=(x,y,z)=>new T.Vector3(x,y,z)
export const ease=(t,start,end)=>T.MathUtils.smootherstep(t,start,end)
export const pulse=(t,mid,width)=>Math.exp(-(((t-mid)/width)**2))
export function aisle(g,group){
 const f=g.layer?.family
 const fill=new T.DirectionalLight(0xffefd7,1.48)
 group.add(fill,fill.target)
 function point(eye,to,fov,cam=g.viewer.camera){
 cam.position.set(...eye);cam.lookAt(...to);cam.fov=fov;cam.updateProjectionMatrix()
 fill.position.set(eye[0]+.5,eye[1]+1.5,eye[2]+.36);fill.target.position.set(...to)
 }
 function person(name,t,p,yaw,options={}){
 const actor=f.cast[name],{scene,bones:b,mixer}=actor
 wardrobe(actor,options.outfit)
 // Constant animation tracks are cached by Three. Reset every procedural joint
 // before posing, including repeated visits to exactly the same timeline sample.
 for(const bone of Object.values(b))bone.quaternion.identity()
 scene.visible=true;scene.position.set(...p);scene.rotation.set(0,yaw,0);mixer.setTime((t+name.length*.153)%3)
 const {seat=0,walk=0,speed=0,lean=0,hands={},cheer=0,nod=0}=options
 if(speed>0)stepPose(actor,{feet:V(...p),phase:walk*(options.cadence??5.68),yaw,speed})
 if(seat){
 scene.position.y+=seat*(.514-b.hips.position.y)
 for(const s of ['L','R']){
 b['thigh'+s].rotation.x=-1.46*seat
 b['shin'+s].rotation.x=1.48*seat
 b['foot'+s].rotation.x=-.02*seat
 }
 }
 actFace(actor,name,t,options)
 b.head.rotation.x+=nod
 b.spine2.rotation.x=lean+.018*Math.sin(t*2.6+name.length)
 for(const [s,k] of [['L',-1],['R',1]]){
 if(!speed){b['uarm'+s].rotation.z=k*(.09+.03*Math.sin(t*1.72+name.length)+cheer*2.43);b['farm'+s].rotation.x=-.22-.71*cheer-.72*seat}
 if(hands[s])f.reach(b,s,V(...hands[s]),hands[s][3]??1)
 }
 if(!speed&&!seat&&!cheer&&!hands.L&&!hands.R&&options.relaxed)poise(actor,t,options.look)
 return actor
 }
 function prop(geo,color,metal=0,parent=group){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness:metal,roughness:metal?.32:.73,side:T.DoubleSide}))
 m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 function box(w,h,d,color,parent){return prop(new T.BoxGeometry(w,h,d),color,0,parent)}
 function disc(r,h,color,metal=0,parent){return prop(new T.CylinderGeometry(r,r*.96,h,40),color,metal,parent)}
 return {point,person,box,disc,prop}
}
