import {test} from 'node:test'
import assert from 'node:assert/strict'
import {clock} from '../src/game/cadence.js'
import {fresh,decode} from '../src/game/save.js'
import {skinDetail} from '../src/actors/distance.js'
import {PerspectiveCamera} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {staged} from '../src/game/startup.js'
const sha=data=>createHash('sha256').update(data).digest('hex')
for(const rate of [60,75,90,120,144])test('Pacing at '+rate+' Hz, motion and idle',()=>{
 for(const cap of [20,30,60]){
 const due=clock()
 const samples=Array.from({length:rate*10},(_,i)=>i*1000/rate).filter(t=>due(t,cap))
 assert.equal(samples.length,cap*10)
 for(let i=1;i<samples.length;i++)assert(Math.abs(samples[i]-i*1000/cap)<1000/rate+1)
 }
})
test('Wake immediately and never burst after a long pause',()=>{
 const due=clock()
 assert(due(0,20));assert(!due(8,20));assert(due(9,60))
 assert(due(6000,60));assert(!due(6003,60))
})
test('Staged city setup transfers async results without dropping steps',async()=>{
 function* layer(){yield 'School';const t=yield Promise.resolve(19);yield;return t+2}
 const labels=[]
 assert.equal(await staged(layer(),v=>labels.push(v)),21)
 assert.deepEqual(labels,['School'])
})
test('Old saves, new battery mode and rejection of invalid values',()=>{
 const s=fresh()
 assert(!decode(JSON.stringify(s)).settings.battery)
 s.settings.battery=true
 assert.equal(decode(JSON.stringify(s)).settings.battery,true)
 s.settings.battery='yes'
 assert.throws(()=>decode(JSON.stringify(s)))
})
test('Both compressed collision trees retain their original bytes',()=>{
 const records=JSON.parse(readFileSync('content/baked/trees.json'))
 for(const key of ['villa','city']){
 const r=records[key]
 const bytes=gunzipSync(readFileSync('content/baked/'+key+'.bvh.gz'))
 assert.equal(sha(bytes),r.hash)
 assert.equal(bytes.length,r.rootBytes+r.indexBytes*r.vertices)
 }
})
test('All ten distant meshes keep source vertices and restore exact indices on close-up and capture',async()=>{
 const {hash,metadata}=JSON.parse(readFileSync('content/baked/people.json'))
 assert.equal(Object.keys(metadata).length,10)
 const bytes=readFileSync('content/baked/people.bin')
 assert.equal(sha(bytes),hash)
 const camera=new PerspectiveCamera(42,1,.05,500)
 for(const [key,info] of Object.entries(metadata)){
 const b=readFileSync('content/life/'+key+'.glb')
 assert.equal(sha(b),info.hash)
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 const g=scene.getObjectByName(Object.keys(info.meshes)[0]).geometry,full=g.index
 const select=skinDetail(key,scene,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
 camera.position.set(0,1,16)
 assert(select(camera,900,false))
 assert(g.index.count>0&&g.index.count<full.count/2)
 assert(g.index.array.every(i=>i<g.attributes.position.count))
 assert(!select(camera,900,true));assert.equal(g.index,full)
 assert(select(camera,900,false))
 camera.position.z=2
 assert(!select(camera,900,false));assert.equal(g.index,full)
 }
})
