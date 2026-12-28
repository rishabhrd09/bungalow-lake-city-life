// Derived index lists only. Reuse original skinned vertices, UVs and blend shapes.
import {MeshoptSimplifier as S} from 'three/addons/libs/meshopt_simplifier.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
const dir='content/baked/',folder='content/life/'
const buffer=[],metadata={}
await S.ready
let offset=0
for(const file of fs.readdirSync(folder).filter(k=>k.endsWith('.glb')).sort()){
 const bytes=fs.readFileSync(folder+file)
 const key=file.slice(0,-4),meshes={}
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 scene.traverse(o=>{
 if(!o.isSkinnedMesh||!o.name.startsWith('skin_'))return
 const g=o.geometry,index=g.index.array,position=g.attributes.position.array
 const scale=S.getScale(position,3)
 const joints=o.skeleton.bones.length,channels=new Float32Array(joints*g.attributes.position.count)
 const {skinIndex,skinWeight}=g.attributes
 for(let i=0;i<skinWeight.count;i++)for(let j=0;j<4;j++){
 channels[i*joints+skinIndex.getComponent(i,j)]+=skinWeight.getComponent(i,j)
 }
 const [far,error]=S.simplifyWithAttributes(index,position,3,channels,joints,Array(joints).fill(.025),null,Math.floor(index.length*.35/3)*3,.0018/scale,['LockBorder'])
 if(far.length>=index.length||g.attributes.position.count>65535)return
 meshes[o.name]={offset,count:far.length,original:index.length,error:error*scale}
 buffer.push(Buffer.from(new Uint16Array(far).buffer))
 offset+=far.length
 console.log(key,o.name,index.length/3,'to',far.length/3,'triangles',Math.round(error*scale*1e6),'micrometres estimated')
 })
 metadata[key]={hash:createHash('sha256').update(bytes).digest('hex'),meshes}
}
fs.mkdirSync(dir,{recursive:true})
const bytes=Buffer.concat(buffer)
const hash=createHash('sha256').update(bytes).digest('hex')
fs.writeFileSync(dir+'people.bin',bytes)
fs.writeFileSync(dir+'people.json',JSON.stringify({hash,metadata},null,2)+'\n')
