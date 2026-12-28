import {MeshBVH} from 'three-mesh-bvh'
import metadata from '../../content/baked/trees.json' with {type:'json'}

// Read both trees while the plan is parsed. Never trust a cache from another city,
// a changed collision mesh, or a truncated local download.
export async function hash(data){
 const bytes=await crypto.subtle.digest('SHA-256',data)
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
async function readTree(key){
 const info=metadata[key]
 const r=await fetch('./baked/'+key+'.bvh.gz')
 if(!r.ok||!r.body)return null
 const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(bytes.byteLength!==info.length||await hash(bytes)!==info.hash)return null
 return {version:info.version,roots:[bytes.slice(0,info.rootBytes)],index:new Uint32Array(bytes,info.rootBytes)}
}
export function prepareTrees(){
 const pending={},hits={}
 for(const k of Object.keys(metadata))pending[k]=readTree(k).catch(()=>null)
 return {hits,async get(key,geometry){
 const info=metadata[key],data=await pending[key]
 delete pending[key]
 hits[key]=false
 if(!data||geometry.attributes.position.count!==info.vertices)return
 try{
 if(await hash(geometry.attributes.position.array)!==info.geometry)return
 const tree=MeshBVH.deserialize(data,geometry,{maxLeafSize:8})
 geometry.computeBoundingBox()
 hits[key]=true
 return tree
 }catch{return}
 }}
}

export const nextTask=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0))
export async function staged(steps,onStage){
 let mark=performance.now(),value
 for(;;){
 const part=steps.next(value)
 if(part.done)return part.value
 value=undefined
 if(typeof part.value==='string')onStage(part.value)
 else if(part.value)value=await part.value
 if(performance.now()-mark>=14){
 await nextTask()
 mark=performance.now()
 }
 }
}
