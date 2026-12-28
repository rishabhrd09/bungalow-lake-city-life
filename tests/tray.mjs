// Inspect the festival handoff on the packaged rig. The extra camera is for
// contact review only. Sampled support is separate from artistic approval.
import {chromium,_electron} from 'playwright'
import {resolve} from 'node:path'
import {serve} from '../tools/serve.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mac=process.argv.includes('mac')
const candidate=process.argv.includes('--candidate')
const server=mac?null:serve(0,'/',resolve(candidate?'tmp/candidate':'dist/web'))
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1440,height:868}})
const dir=candidate?'tmp/':'evidence/'+(mac?'mac':'web')+'/'
const base='tray'
const report={started:new Date(),errors:[],frames:[],light:[],reloads:[]}
try{
 p.on('pageerror',e=>report.errors.push(e.message))
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 const ready=()=>p.waitForFunction(()=>window.lake,null,{timeout:90000})
 await ready()
 report.build=await p.evaluate(()=>{
 lake.s.classic=false;lake.s.tick=0;lake.s.journal={};lake.layer.reset()
 lake.layer.go('home');lake.choose(5)
 return lake.build
 })
 for(const name of ['Quiet lights','Visit · bring sweets','Far · 13 cm shadow','Share the sweets'])
 await p.getByRole('button',{name,exact:true}).click({timeout:30000})
 const data=await p.evaluate(()=>{
 const g=lake,f=g.layer.family,v=g.viewer,box=f.sweets.children[0]
 // Pause the render loop to inspect exact ticks. Progress from zero with
 // the real owner transitions. Do not inject new actors, bones or props.
 g.menu()
 const j=g.s.journal
 j.exchange=0;j.box='Ira';g.s.tick=0
 const patches={}
 for(const name of ['Ira','Zoya']){
 let mesh
 f.cast[name].scene.traverse(o=>{if(o.isSkinnedMesh&&o.name.startsWith('skin'))mesh=o})
 const idx=mesh.geometry.attributes.skinIndex
 for(const side of ['L','R']){
 const ids=[]
 for(let i=0;i<idx.count;i++){
 const k=mesh.skeleton.bones[idx.getX(i)].name
 if(/^(mid|hand|thumb|grip)[LR]$/.test(k)&&k.endsWith(side))ids.push(i)
 }
 patches[name+side]={mesh,ids}
 }
 }
 box.geometry.computeBoundingBox()
 const h=box.geometry.boundingBox.max,pt=h.clone()
 const measure=()=>{
 f.sweets.updateWorldMatrix(true,true)
 const inv=box.matrixWorld.clone().invert()
 const result={}
 for(const [key,{mesh,ids}] of Object.entries(patches)){
 mesh.parent.updateWorldMatrix(true,true)
 let penetration=0,nearest=Infinity,footprint=0,support=Infinity
 for(const i of ids){
 pt.fromBufferAttribute(mesh.geometry.attributes.position,i)
 mesh.applyBoneTransform(i,pt).applyMatrix4(mesh.matrixWorld).applyMatrix4(inv)
 const x=Math.abs(pt.x)-h.x,y=Math.abs(pt.y)-h.y,z=Math.abs(pt.z)-h.z
 nearest=Math.min(nearest,Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0)))
 penetration=Math.max(penetration,Math.min(-x,-y,-z))
 if(x<=0&&z<=0&&pt.y<=0){
 footprint++
 support=Math.min(support,Math.abs(pt.y+h.y))
 }
 }
 const mm=n=>Number.isFinite(n)?Math.round(n*10000)/10:null
 result[key]={vertices:ids.length,nearestMM:mm(nearest),insideMM:mm(penetration),under:footprint,baseGapMM:mm(support)}
 }
 return result
 }
 const frames=[],light=[]
 for(let t=0;t<=720;t++){
 if(t){g.layer.tick();g.s.tick++}
 f.frame(0)
 frames.push({t,exchange:j.exchange,owner:j.box,center:f.sweets.position.toArray(),hands:measure()})
 if([420,480,540].includes(t)){
 const grades=t===480?['day','golden','dusk']:['dusk']
 for(const grade of grades){
 v.setGrade(grade)
 const c=v.camera
 c.position.set(2.65,1.19,-.13);c.lookAt(...f.sweets.position.toArray())
 c.fov=41;c.updateProjectionMatrix()
 v.updateLights(true)
 v.composer.render(1/60)
 light.push({t,grade,jpg:v.canvas.toDataURL('image/jpeg',.92).split(',')[1]})
 }
 }
 }
 return {frames,light}
 })
 report.frames=data.frames
 for(const {t,grade,jpg} of data.light){
 const file=base+'-'+t+'-'+grade+'.jpg'
 fs.writeFileSync(dir+file,Buffer.from(jpg,'base64'));report.light.push(file)
 }
 for(const frame of data.frames){
 assert.equal(frame.exchange,frame.t)
 assert.equal(frame.owner,frame.t>=480?'Zoya':'Ira')
 assert(Object.values(frame.hands).every(x=>x.vertices>0&&x.insideMM===0),'Intersection at tick '+frame.t)
 for(const side of ['L','R']){
 const gap=frame.hands[frame.owner+side].baseGapMM
 assert(gap!=null&&gap<1,'Unsupported tray at tick '+frame.t)
 }
 }
 for(const t of [479,480,481]){
 const f=data.frames.find(r=>r.t===t)
 console.log(t,f.owner,JSON.stringify(f.hands))
 }
 // Save on either side, then halt the new page on its first animation frame.
 for(const t of [240,479,481,650]){
 await p.evaluate(t=>{
 const j=lake.s.journal
 lake.menu()
 j.step5=2;j.exchange=t;j.box=t<480?'Ira':'Zoya'
 lake.s.tick=t;lake.save()
 },t)
 await p.addInitScript(()=>{
 const first=()=>{if(window.lake)lake.menu();else requestAnimationFrame(first)}
 requestAnimationFrame(first)
 })
 await p.reload();await ready()
 const result=await p.evaluate(()=>{const j=lake.s.journal;return {t:j.exchange,owner:j.box,mode:lake.s.mode}})
 report.reloads.push(result)
 assert.deepEqual(result,{t,owner:t<480?'Ira':'Zoya',mode:5})
 }
 assert.deepEqual(report.errors,[])
 console.log('Ownership, paused reloads',report.reloads)
}catch(e){report.failure=e.message;console.error(e);process.exitCode=1}
finally{report.ended=new Date();fs.writeFileSync(dir+base+'.json',JSON.stringify(report,null,2));await browser.close();server?.close()}
