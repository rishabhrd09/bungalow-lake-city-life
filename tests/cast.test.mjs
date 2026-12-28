import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Euler,Vector3} from 'three'
import {poise} from '../src/actors/presence.js'
import {wardrobe} from '../src/actors/wardrobe.js'
import {stepPose} from '../src/actors/companion.js'
import {projects} from '../src/cinema/projects.js'

const cast=['Ira','Neil','Zoya','Nani','Ananya','Meera','Sen','Rohan','Devraj','Aarav']
test('The close cast retain complete weights, face coordinates, eyes, lash closure and cloth masks',()=>{
 for(const name of cast){
 const b=readFileSync('content/life/'+name+'.glb')
 const gltf=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
 const find=key=>gltf.meshes.find(m=>m.name.startsWith(key))
 const skin=find('skin'),a=skin.primitives[0].attributes
 const n=gltf.accessors[a.POSITION].count
 assert(n>17000)
 for(const k of ['_PORTRAIT','JOINTS_0','WEIGHTS_0','TEXCOORD_0'])assert.equal(gltf.accessors[a[k]].count,n)
 assert.equal(gltf.accessors[find('eyes').primitives[0].attributes.POSITION].count,2244)
 assert(find('lashes').extras.targetNames.includes('Blink'))
 for(const m of gltf.meshes.filter(m=>m.name.startsWith('garment'))){
 const p=m.primitives[0].attributes
 assert.equal(gltf.accessors[p.COLOR_0].count,gltf.accessors[p.POSITION].count)
 }
 }
})
test('Only one outfit is visible and school socks and legs follow the uniform',()=>{
 const outfits=['daily','school','school'].map(wear=>({userData:{wear}}))
 for(const [occasion,want] of [['daily',[true,false,false]],['school',[false,true,true]],['festival',[true,false,false]]]){
 wardrobe({outfits},occasion)
 assert.deepEqual(outfits.map(o=>o.visible),want)
 }
})
function rig(name){
 const bones={}
 for(const k of ['spine','spine1','spine2','neck',...['L','R'].flatMap(side=>['thigh','shin','foot','clav','uarm','farm','hand'].map(k=>k+side))]){
 bones[k]={rotation:new Euler(),position:new Vector3(0,/shin|foot/.test(k)?-.38:0,0)}
 }
 return {bones,scene:{name,position:new Vector3(),rotation:new Euler()}}
}
test('Breathing and listening vary with the person, feet stay put and seeking is repeatable',()=>{
 const angles=new Set()
 for(const name of cast){
 const a=rig(name)
 const sample=t=>{poise(a,t,.25);return Object.values(a.bones).flatMap(b=>b.rotation.toArray().slice(0,3))}
 const pose=sample(1.81)
 assert(pose.every(Number.isFinite))
 assert.notDeepEqual(sample(2.44),pose)
 assert.deepEqual(sample(1.81),pose)
 assert.equal(a.bones.footL.rotation.x,0)
 angles.add(a.bones.spine.rotation.z)
 }
 assert.equal(angles.size,10)
})
test('Arm swing opposes the forward leg, elbow bends and the neck counters the shoulders',()=>{
 const a=rig('Zoya'),b=a.bones
 for(let i=0;i<120;i++){
 const phase=i*Math.PI/60
 stepPose(a,{feet:new Vector3(),yaw:0,speed:1.32,phase})
 assert(b.farmL.rotation.x<0&&b.farmR.rotation.x<0)
 if(i%60===0){
 const first=i===0?'L':'R',last=first==='L'?'R':'L'
 assert(b['thigh'+first].rotation.x<b['thigh'+last].rotation.x)
 assert(b['uarm'+first].rotation.x>b['uarm'+last].rotation.x)
 assert(b.spine1.rotation.y*b.neck.rotation.y<0)
 }
 }
 assert.equal(projects.Portraits.cuts.length,cast.length)
})
test('The festival stole uses the spine and stays inside a full-width garment',()=>{
 const b=readFileSync('content/life/Zoya.glb'),size=b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,20+size))
 const a=g.meshes.find(m=>m.name==='garment_lehenga').primitives[0].attributes
 const pos=g.accessors[a.POSITION]
 assert(pos.max[0]-pos.min[0]>.45)
 const field=(key,count)=>{
 const r=g.accessors[a[key]],v=g.bufferViews[r.bufferView]
 const C={5121:Uint8Array,5123:Uint16Array,5126:Float32Array}[r.componentType]
 const data=new C(b.buffer,b.byteOffset+28+size+(v.byteOffset||0)+(r.byteOffset||0),r.count*count)
 return (i,k)=>data[i*count+k]/(r.normalized?(r.componentType===5121?255:65535):1)
 }
 const xyz=field('POSITION',3),uv=field('TEXCOORD_0',2),colour=field('COLOR_0',g.accessors[a.COLOR_0].type==='VEC4'?4:3)
 const joint=field('JOINTS_0',4),weight=field('WEIGHTS_0',4)
 const grid=(x,n)=>Math.abs(n*x-Math.round(n*x))<.001
 let vertices=0
 for(let i=0;i<pos.count;i++){
 if(xyz(i,1)<.5||!(grid(uv(i,0),25)&&grid(uv(i,1),8)&&colour(i,1)>.25))continue
 vertices++
 for(let k=0;k<4;k++)if(weight(i,k)>.0001){
 const bone=g.nodes[g.skins[0].joints[joint(i,k)]]
 assert(['spine','spine2'].includes(bone.name),bone.name)
 }
 }
 assert.equal(vertices,234)
})
