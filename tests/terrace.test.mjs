import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {strollPose} from '../src/actors/walk.js'
import {treadHeight} from '../src/actors/stairs.js'
import assert from 'node:assert/strict'
import test from 'node:test'
for(const name of ['Neil','Rohan'])for(const dir of [-1,1])for(const angle of [0,.293,-.38])test(name+' yaw '+angle+(dir===1?' down':' up')+' Villa Aurelia, shoe geometry vs. all four rises',async()=>{
 const b=readFileSync('content/life/'+name+'.glb')
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 const bones={};scene.name=name;scene.traverse(o=>{if(o.isBone)bones[o.name]=o})
 const actor={scene,bones},shoe=scene.getObjectByName('soles'),verts=shoe.geometry.attributes.position
 let drift=0,penetration=0,worst=0,gap=0,bob=0,last,high=0
 const plant=[null,null],tracks=[new Set(),new Set()]
 const ground=p=>treadHeight(p.z)
 for(let i=0;i<=360;i++){
 const q=-3+i/60,z=1.866+dir*q*.3
 const feet=new Vector3(2.63,treadHeight(z),z)
 strollPose(actor,{phase:(q+.54)*Math.PI,speed:.63,stride:.6,feet,yaw:(dir===1?0:Math.PI)+angle,ground},i/126)
 scene.updateMatrixWorld(true)
 const h=bones.head.getWorldPosition(new Vector3()).y
 if(last!=null)bob=Math.max(bob,Math.abs(last-h))
 last=h
 const low=[Infinity,Infinity]
 for(let j=0;j<verts.count;j++){
 const p=shoe.localToWorld(shoe.getVertexPosition(j,new Vector3()))
 const k=Number(verts.getX(j)>0)
 const height=p.y-ground(p)
 low[k]=Math.min(low[k],height)
 if(height< -penetration){penetration=-height;worst=q}
 }
 for(let j=0;j<2;j++){
 const ankle=bones[j?'footR':'footL'].getWorldPosition(new Vector3())
 high=Math.max(high,low[j])
 if(low[j]>.0005){plant[j]=null;continue}
 tracks[j].add(treadHeight(ankle.z))
 if(plant[j])drift=Math.max(drift,ankle.distanceTo(plant[j]))
 plant[j]=ankle
 }
 gap=Math.max(gap,Math.min(...low))
 }
 console.log(name,dir,{drift,penetration,worst,gap,high,bob},tracks)
 assert(plant.length===2&&tracks.every(t=>t.size>=3))
 assert(penetration<.002&&gap<.002&&drift<.002&&high>.04&&bob<.008)
})
