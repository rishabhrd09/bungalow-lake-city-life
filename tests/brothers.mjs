import {chromium,_electron} from 'playwright'
import fs from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
import {materials} from './materials.mjs'
const mac=process.argv.includes('mac'),candidate=process.argv.includes('--candidate')
const server=mac?null:serve(0,'/',candidate?'tmp/candidate':'dist/web')
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1440,height:900}})
const dir=candidate?'tmp/lead/':('evidence/glide/'+(mac?'mac':'web')+'/')
fs.mkdirSync(dir,{recursive:true})
const errors=[]
try{
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,900));console.error(errors.at(-1))}})
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.waitForFunction(()=>window.lake||document.querySelector('#loading button'),null,{timeout:100000})
 if(!await p.evaluate(()=>!!window.lake))throw Error(await p.locator('#loading').innerText())
 await materials(p)
 const report=await p.evaluate(()=>{
 const g=lake,c=g.city,v=g.viewer,cast=g.layer.family.cast
 g.s.classic=false;g.s.life.company=false;g.layer.reset();g.choose(0)
 g.place(2.63,-8,-.54,Math.PI)
 c.setDiwaliMode(false,{instant:true});c.setWinterSnowCityMode(false,{instant:true});c.setRain(false);v.setGrade('day')
 const actors={}
 for(const name of ['Neil','Rohan']){
 const actor=cast[name]
 let skin
 actor.scene.traverse(o=>{if(o.isSkinnedMesh&&o.name.startsWith('skin'))skin=o})
 const {position:p,skinWeight:w}=skin.geometry.attributes
 let weights=0,hand=0
 for(let i=0;i<p.count;i++){
 if(p.getY(i)<actor.bones.hips.position.y)hand++
 if(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)>.009)weights++
 }
 actors[name]={vertices:p.count,hand,weights,shapes:Object.keys(skin.morphTargetDictionary),joints:Object.keys(actor.bones).length}
 }
 g.layer.director.begin('Portraits',1080,840)
 return {build:g.build,actors}
 })
 console.log(JSON.stringify(report))
 for(const [name,t] of [['Neil',1.7],['Rohan',13.62]]){
 for(const [mode,yaw,dist] of [['face',-.24,.69],['blink',.07,.54],['profile',1.24,.72],['body',-.39,2.8],['hand',1.28,.46]]){
 const data=await p.evaluate(([name,t,mode,yaw,dist])=>{
 const g=lake,cam=g.viewer.camera,a=g.layer.family.cast[name],v=g.viewer
 g.layer.director.draw(mode==='blink'?(name==='Neil'?1.88:14.53):t)
 const target=(mode==='hand'?a.bones.handR:a.bones.head).getWorldPosition(cam.position.clone())
 target.y+=mode==='body'?-(name==='Neil'?.45:.61):mode==='hand'?-.044:.026
 target.z+=mode==='hand'?0:.039
 cam.position.set(dist*Math.sin(yaw),.025,dist*Math.cos(yaw)).add(target)
 cam.fov=34;cam.lookAt(target);cam.updateProjectionMatrix();v.updateLights(true);v.composer.render(.033)
 return v.canvas.toDataURL('image/jpeg',.96).split(',')[1]
 },[name,t,mode,yaw,dist])
 fs.writeFileSync(dir+name+'-'+mode+'.jpg',Buffer.from(data,'base64'))
 }
 }
 await p.evaluate(()=>lake.layer.director.end())
 const contacts=await p.evaluate(()=>{
 const g=lake,cast=g.layer.family.cast,viewer=g.viewer,d=g.layer.director
 const times=[...Array.from({length:33},(_,i)=>i*.09+5.22),...Array.from({length:22},(_,i)=>20.32+i*.16),2.61,11.91,14.34,18.7,28.5,...Array.from({length:26},(_,i)=>i*.197),...Array.from({length:26},(_,i)=>25+i*.197)]
 const samples=[],frame=t=>{
 d.draw(t)
 const actors=[]
 for(const name of ['Neil','Rohan']){
 const a=cast[name],shoe=a.scene.getObjectByName('soles')
 if(!a.scene.visible)throw Error('Missing '+name)
 // A descending foot can be lower than the supporting shoe. Measure
 // each sole relative to its own tread before selecting the contact.
 const vec=viewer.camera.position.clone()
 const surface=shoe.geometry.attributes.position,points=[vec.clone(),vec.clone()]
 points[0].y=points[1].y=Infinity
 for(let j=0;j<surface.count;j++){
 const v=shoe.localToWorld(shoe.getVertexPosition(j,vec))
 const p=points[Number(surface.getX(j)>0)]
 if(v.y<p.y)p.copy(v)
 }
 const w=viewer.walker,old=w.s.radius
 let soles
 try{
 if(t<5||t>=25)w.s.radius=0
 soles=points.map(point=>{
 const h=w.groundHeight(point,.55)
 if(h==null)throw Error('No city under '+name+' at '+t)
 return {point:point.toArray(),floor:h,gap:point.y-h}
 })
 }finally{w.s.radius=old}
 const best=soles[0].gap<soles[1].gap?soles[0]:soles[1]
 const h=best.floor,low=best.point[1]
 const head=a.bones.head.getWorldPosition(vec).clone()
 const hand=a.bones.handR.getWorldPosition(vec).clone()
 const wrist=hand.distanceTo(a.bones.gripR.getWorldPosition(vec))
 actors.push({name,h,soles,lowest:low,contactMm:Math.round(1000*(low-h)*100)/100,head:head.toArray(),headTurn:a.bones.head.rotation.y,wrist})
 }
 return {t,actors,eye:viewer.camera.position.toArray()}
 }
 const before=g.s.tick,passes=viewer.composer.passes.length
 d.begin('Brothers',832,468)
 for(const t of times)samples.push(frame(t))
 const repeat=frame(times[9])
 d.end()
 if(viewer.composer.passes.length!==passes)throw Error("Portrait lens still attached")
 const diff=samples.flatMap(s=>s.actors.map(x=>x.contactMm))
 return {minMm:Math.min(...diff),maxMm:Math.max(...diff),paused:g.s.tick===before,repeat:JSON.stringify(samples[9])===JSON.stringify(repeat),samples}
 })
 fs.writeFileSync(dir+'contacts.json',JSON.stringify(contacts,null,2))
 console.log('City samples',contacts.samples.length,'range mm',contacts.minMm,contacts.maxMm,'repeat',contacts.repeat,'clock held',contacts.paused)
 assert(contacts.paused&&contacts.repeat)
 assert(contacts.minMm> -30&&contacts.maxMm<35)
 assert(contacts.samples.every(s=>s.actors.every(a=>Math.abs(a.headTurn)<.18&&a.wrist>.055&&a.wrist<.13)))
 assert.deepEqual(errors,[])
 for(const a of Object.values(report.actors)){
 assert(a.vertices>=34000&&a.hand>10000&&!a.weights&&a.shapes.length===25&&['LipCornerL','LipCornerR','LipPress','LidFollow','DimpleL','DimpleR','BlinkL','BlinkR','NoseLift','LowerLip'].every(s=>a.shapes.includes(s))&&a.joints===30)
 }
 fs.writeFileSync(dir+'rig.json',JSON.stringify(report,null,2))
}finally{await browser.close();server?.close()}
