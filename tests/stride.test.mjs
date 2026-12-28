import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {footCycle,strollPose,strideFor,shoulder} from '../src/actors/walk.js'
import {follow} from '../src/actors/companion.js'

for(const name of ['Neil','Rohan'])test(name+' · walk the exported skin on level ground and on a 7% incline',async()=>{
 const b=readFileSync('content/life/'+name+'.glb')
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 const bones={};scene.name=name;scene.traverse(o=>{if(o.isBone)bones[o.name]=o})
 const actor={scene,bones},sole=scene.getObjectByName('soles')
 assert(sole?.isSkinnedMesh)
 const speed=1.17,stride=strideFor(name,speed)
 for(const slope of [0,.07,-.07]){
 const ground=p=>slope*p.z
 let drift=0,penetration=0,clearance=0,gap=0,start
 for(let i=0;i<=120;i++){
 const f=i/120,t=f*stride/speed,z=speed*t
 strollPose(actor,{phase:f*2*Math.PI,speed,stride,feet:new Vector3(0,z*slope,z),yaw:0,ground},t)
 scene.updateMatrixWorld(true)
 const p=bones.footL.getWorldPosition(new Vector3())
 if(f>=.12&&f<=.42){
 start??=p.clone()
 drift=Math.max(drift,start.distanceTo(p))
 }
 let min=Infinity
 for(let j=0;j<sole.geometry.attributes.position.count;j++){
 if(sole.geometry.attributes.position.getX(j)>0)continue
 const v=sole.localToWorld(sole.getVertexPosition(j,new Vector3()))
 min=Math.min(min,v.y-ground(v))
 }
 penetration=Math.max(penetration,-min)
 clearance=Math.max(clearance,min)
 if(footCycle(f,speed,stride).stance)gap=Math.max(gap,min)
 }
 const mm=v=>Math.round(v*1e5)/100
 console.log(name,slope,'slope, mm',{drift:mm(drift),penetration:mm(penetration),clearance:mm(clearance),gap:mm(gap)})
 assert(drift<.001&&penetration<.002&&clearance>.033&&gap<.002)
 }
})
test('Companion stays at the shoulder from the first frame and settles on stopping',()=>{
 const trace={points:[]},dt=1/60,w={groundHeight:()=>0,collide:()=>[0,0],position:new Vector3(),yaw:0}
 let last
 for(let i=0;i<=360;i++){
 w.position.z=-Math.min(i,240)*1.3*dt
 const mark=shoulder(trace,follow(trace,w.position,dt,w.groundHeight,.19),w,dt,'Rohan')
 const d=mark.feet.distanceTo(w.position)
 assert(d>.63&&d<1.07)
 if(last)assert(mark.feet.distanceTo(last.feet)<.037)
 last=mark
 }
 assert(last.speed<.001)
 assert(strideFor('Neil',1.15)<strideFor('Rohan',1.15))
})

import {createHash} from 'node:crypto'
import {capture} from '../src/actors/capture.js'
import {pathFocus,eyelids} from '../src/actors/focus.js'
test('Two measured strides per brother, with distinct steps and a smooth wrap',()=>{
 const meta=JSON.parse(readFileSync('art/motion/calibration.json'))
 assert.deepEqual(meta.map(x=>[x.actor,x.id]),[['Neil','07_01'],['Rohan','35_01']])
 for(const {actor,id,sha256} of meta){
 const data=readFileSync('art/motion/'+id+'.bvh')
 assert.equal(createHash('sha256').update(data).digest('hex'),sha256)
 const a=capture(actor,0),b=capture(actor,2*Math.PI)
 assert.equal(a.length,20)
 assert.notDeepEqual(a,b)
 for(let i=-99;i<900;i++){
 const p=i*.05,v=capture(actor,p),r=capture(actor,p+4*Math.PI)
 assert(v.every((x,j)=>Number.isFinite(x)&&Math.abs(x-r[j])<1e-10))
 }
 const h=.0001,L=capture(actor,-h),R=capture(actor,h)
 assert(a.every((x,j)=>Math.abs(L[j]+R[j]-2*x)<1e-6))
 }
})
test('No reciprocal glances or synchronized blinks over all 900 frames',()=>{
 const peaks=[0,0],turns=[0,0]
 for(let i=0;i<900;i++){
 const t=i/30
 const [left,right]=['Neil','Rohan'].map((name,j)=>{
 const a=pathFocus(name,t,true),blink=eyelids(name,t)
 assert(Math.abs(a.look)<.263&&Math.abs(a.eyeX)<.19)
 peaks[j]=Math.max(peaks[j],blink)
 turns[j]=Math.max(turns[j],Math.abs(a.look))
 return a.look+a.eyeX
 })
 assert(!(left>.05&&right<-.05))
 assert(eyelids('Neil',t)*eyelids('Rohan',t)===0)
 }
 assert(peaks.every(x=>x>.98)&&turns.every(x=>x>.11))
})

test('The player can turn into the inside lane without hiding the follower',()=>{
 for(const name of ['Neil','Rohan']){
 const trace={points:[]},dt=1/60,w={groundHeight:()=>0,collide:()=>[0,0],position:new Vector3(2.63,0,-.4),yaw:0}
 for(let i=0;i<=210;i++){
 const x=i<=131?0:-Math.min(1,(i-131)*dt*1.7)
 w.position.set(2.63+x,0,-.4-Math.min(i,58)*dt*1.23)
 w.yaw=Math.min(1,Math.max(0,(i-63)/62))*Math.PI/2
 const mark=shoulder(trace,follow(trace,w.position,dt,w.groundHeight,.19),w,dt,name)
 assert(mark.feet.distanceTo(w.position)>.46)
 }
 }
})
