import {chromium,_electron} from 'playwright'
import fs from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
const mac=process.argv.includes('mac'),candidate=process.argv.includes('--candidate')
const before=process.argv.includes('--before')
const server=mac?null:serve(0,'/',before?'checkpoints/ba5284b5971e/web':candidate?'tmp/candidate':'dist/web')
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1440,height:900}})
const dir=before?'tmp/old-':candidate?'tmp/':('evidence/'+(mac?'mac':'web')+'/')
import {materials} from './materials.mjs'
const errors=[]
try{
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,650))})
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await materials(p)
 const build=await p.evaluate(async()=>{
 const {city:c,viewer:v,layer:l}=lake
 lake.s.classic=false;lake.s.journal={};lake.s.tick=0;lake.s.day=1;l.reset();lake.choose(0)
 await l.family.ready
 c.setDiwaliMode(false,{instant:true});c.setWinterSnowCityMode(false,{instant:true});c.setRain(false);v.setGrade('golden')
 l.director.begin('Kal Bhi? · Sixth ball',680,820);l.director.draw(5)
 return lake.build
 })
 console.log(build)
 const cast={}
 for(const name of ['Neil','Rohan','Ananya','Ira','Zoya','Aarav','Sen','Devraj','Meera','Nani']){
 const {shots,meshes,options}=await p.evaluate(name=>{
 const {viewer:v,layer:l}=lake,cam=v.camera
 const a=l.family.cast[name]
 const defaultWear={Neil:'school',Aarav:'work'}[name]||'daily'
 const change=kind=>{for(const o of a.outfits||[])o.visible=o.userData.wear===kind}
 change(defaultWear)
 for(const r of Object.values(l.family.cast))r.scene.visible=r===a
 for(const b of Object.values(a.bones))b.quaternion.identity()
 a.scene.position.set(-57.34,-.54,159.44);a.scene.rotation.set(0,.24,0)
 const meshes=[]
 a.scene.traverse(o=>{
 if(o.isMesh&&o.visible)meshes.push([o.name,o.geometry.attributes.position.count])
 if(o.morphTargetDictionary)for(const [key,i] of Object.entries(o.morphTargetDictionary))o.morphTargetInfluences[i]=key==='Smile'?.65:0
 })
 const focus=a.bones.head.getWorldPosition(cam.position.clone()),shots=[]
 for(const full of [false,true]){
 const mid=focus.clone();mid.y=full?(focus.y-.43)/2:mid.y+.037
 cam.position.copy(mid);cam.position.z+=full?3.08:.74;cam.position.y+=full?.27:.026
 cam.lookAt(mid);cam.fov=full?38:31;cam.updateProjectionMatrix();v.renderer.shadowMap.needsUpdate=true;v.composer.render(1/30)
 shots.push(v.canvas.toDataURL('image/jpeg',.97).split(',')[1])
 }
 const options={}
 for(const key of new Set((a.outfits||[]).map(o=>o.userData.wear))){
 if(key===defaultWear)continue
 change(key)
 v.renderer.shadowMap.needsUpdate=true;v.composer.render(1/30)
 options[key]=v.canvas.toDataURL('image/jpeg',.96).split(',')[1]
 }
 change(defaultWear)
 return {shots,meshes,options}
 },name)
 for(const [key,s] of Object.entries(options))fs.writeFileSync(dir+'wear-'+name+'-'+key+'.jpg',Buffer.from(s,'base64'))
 cast[name]=meshes
 console.log(name,JSON.stringify(meshes))
 shots.forEach((s,i)=>fs.writeFileSync(dir+(i?'attire-':'face-')+name+'.jpg',Buffer.from(s,'base64')))
 }
 await p.evaluate(()=>lake.layer.director.end())
 if(!before){
 const result=await p.evaluate(()=>{
 const {layer:l,viewer:v,city:c}=lake
 const d=l.director,f=l.family
 lake.choose(3);f.frame()
 const uniform=()=>f.cast.Neil.outfits.filter(o=>o.visible).map(o=>o.name)
 const wear=a=>a.outfits.filter(o=>o.visible).map(o=>o.name)
 const school={visible:f.cast.Neil.scene.visible,uniform:uniform(),teacher:wear(f.cast.Sen)}
 const original=JSON.stringify(lake.s.journal)
 const order=[]
 d.begin('Portraits',480,848)
 const pose=t=>{
 d.draw(t)
 const [name,a]=Object.entries(f.cast).find(([,a])=>a.scene.visible)
 return {name,pose:Object.values(a.bones).flatMap(b=>b.quaternion.toArray()),outfits:a.outfits.filter(o=>o.visible).map(o=>o.name)}
 }
 for(let i=0;i<10;i++)order.push(pose(i*3+1.87))
 const repeat=pose(7.87)
 d.end()
 const restored=JSON.stringify(lake.s.journal)===original&&!lake.capturing&&uniform().join()===school.uniform.join()
 lake.choose(5);lake.s.journal.step5=6;lake.s.journal.inPortrait=true;f.frame()
 const festival=Object.fromEntries(['Neil','Zoya','Rohan','Devraj'].map(n=>[n,wear(f.cast[n])]))
 return {order,repeat,school,restored,festival,players:c.avatars.map(a=>[a.preset,a.teeMesh.material.customProgramCacheKey().endsWith('-henley-1')])}
 })
 assert(result.school.visible&&result.school.uniform.includes('garment_school_boy'))
 assert.deepEqual(result.school.teacher,['garment_saree'])
 for(const [n,outfit] of Object.entries(result.festival)){
 assert.deepEqual(outfit,[n==='Zoya'?'garment_lehenga':'garment_kurta_pyjama'])
 }
 assert.deepEqual(result.order[2].pose,result.repeat.pose)
 assert.equal(new Set(result.order.map(r=>r.name)).size,10)
 assert(result.players.length>=2&&result.players.every(([,yes])=>yes))
 assert(result.restored)
 for(const parts of Object.values(cast)){
 assert(parts.some(([m,n])=>m.startsWith('skin')&&n>17000))
 assert(parts.some(([m,n])=>m==='eyes'&&n>2000))
 assert(parts.some(([m])=>m==='lashes'))
 assert.equal(parts.filter(([m])=>m.startsWith('garment')).length,1)
 }
 // Exercise both native player materials in the same light and viewport.
 const playerStills=await p.evaluate(()=>{
 const {layer:l,viewer:v,city:c}=lake,cam=v.camera,out=[]
 l.director.begin(undefined,680,820)
 const saved=c.avatars.map(a=>[a.group.position.clone(),a.group.quaternion.clone(),!!a.firstPerson,a.visible])
 for(const a of c.avatars){
 for(const b of c.avatars)b.setVisible(b===a)
 a.setFirstPerson(false);a.group.position.set(-57.34,-.54,159.44)
 a.group.rotation.set(0,Math.PI+.22,0)
 const mid=a.head.getWorldPosition(cam.position.clone());mid.y-=.076
 cam.position.copy(mid);cam.position.z+=1.23;cam.position.y+=.078
 cam.lookAt(mid);cam.fov=30;cam.updateProjectionMatrix();v.updateLights(true)
 v.renderer.shadowMap.needsUpdate=true;v.composer.render(1/30)
 out.push(v.canvas.toDataURL('image/jpeg',.96).split(',')[1])
 }
 for(const [i,a] of c.avatars.entries()){
 const [p,q,fp,visible]=saved[i]
 a.setFirstPerson(fp);a.setVisible(visible);a.group.position.copy(p);a.group.quaternion.copy(q)
 }
 l.director.end()
 return out
 })
 playerStills.forEach((s,i)=>fs.writeFileSync(dir+'player-'+i+'.jpg',Buffer.from(s,'base64')))
 fs.writeFileSync(dir+'cast.json',JSON.stringify({build,errors,cast,...result},null,2))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();server?.close()}
