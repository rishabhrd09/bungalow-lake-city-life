import {approach,treadHeight} from './stairs.js'
import * as T from 'three'
let texture
// A soft contact patch sits on the supporting surface, independent of
// the distant city sun cascade. Use separate smaller lobes under the shoes.
export function shadow(parent,width,depth,opacity){
 if(!texture){
 const s=document.createElement('canvas')
 s.width=s.height=96
 const c=s.getContext('2d'),r=c.createRadialGradient(48,48,0,48,48,48)
 for(const [stop,a] of [[0,.93],[.28,.76],[.58,.28],[.83,.05],[1,0]])r.addColorStop(stop,'rgba(255,255,255,'+a+')')
 c.fillStyle=r;c.fillRect(0,0,96,96);texture=new T.CanvasTexture(s)
 }
 const m=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map:texture,color:0x180f12,opacity,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 m.rotation.x=-Math.PI/2
 parent.add(m)
 return m
}
export function ground(actor){
 const {scene,bones:b}=actor
 const h=b.hips.position.y
 const point=new T.Vector3()
 const patch=shadow(scene,1.05*h,.82*h,.4)
 patch.position.set(0,.009,0)
 const feet=[b.footL,b.footR].map(bone=>({bone,m:shadow(scene,.39*h,.6*h,.72)}))
 return function(dy=0,on=true){
 const stair=on&&approach(scene.getWorldPosition(point))>.8
 patch.visible=on&&!stair
 patch.position.y=.011+dy
 for(const {bone,m} of feet){
 m.visible=on
 bone.getWorldPosition(m.position)
 const level=stair?treadHeight(m.position.z)-point.y:dy
 scene.worldToLocal(m.position)
 m.material.opacity=.7*Math.max(0,1-Math.max(0,m.position.y-h*.108-level)*8)
 m.position.y=.012+level;m.scale.y=stair?.48:1;m.position.z+=.036*h
 }
 }
}
