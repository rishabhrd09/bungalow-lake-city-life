import {BufferAttribute,Vector3} from 'three'
import roster from '../../content/baked/people.json' with {type:'json'}
import {hash} from '../game/startup.js'

export async function loadIndices(){
 try{
 const response=await fetch('./baked/people.bin')
 if(!response.ok)return null
 const bytes=await response.arrayBuffer()
 return await hash(bytes)===roster.hash?bytes:null
 }catch{return null}
}

export function skinDetail(name,scene,data){
 const meshes=roster.metadata[name]?.meshes
 if(!data||!meshes)return null
 const parts=[]
 for(const [key,record] of Object.entries(meshes)){
 const geometry=scene.getObjectByName(key)?.geometry
 if(geometry?.index?.count!==record.original)continue
 const indices=new Uint16Array(data,record.offset*2,record.count)
 parts.push({geometry,full:geometry.index,far:new BufferAttribute(indices,1)})
 }
 if(!parts.length)return null
 let reduced=false
 const feet=new Vector3()
 return (camera,height,cinema)=>{
 let next=false
 // Player and actor share a geometry. The actor is hidden when selected.
 // Always restore the full set for the player, Director, and any close-up.
 if(!cinema&&scene.visible){
 scene.getWorldPosition(feet);feet.y+=.86
 const distance=camera.position.distanceTo(feet)
 const projected=height*1.84/(2*Math.tan(camera.fov*Math.PI/360)*distance)
 next=distance>5&&projected<(reduced?355:305)
 }
 if(next!==reduced){
 for(const part of parts)part.geometry.setIndex(next?part.far:part.full)
 reduced=next
 }
 return reduced
 }
}
