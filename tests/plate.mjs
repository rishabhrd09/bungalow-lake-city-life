import {chromium,_electron} from 'playwright'
import fs from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
const mac=process.argv.includes('mac'),candidate=process.argv.includes('--candidate')
const server=mac?null:serve(0,'/',candidate?'tmp/candidate':'dist/web')
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1440,height:900}})
const dir=candidate?'tmp/':('evidence/'+(mac?'mac':'web')+'/')
const log={start:new Date(),errors:[],steps:[]}
import {materials} from './materials.mjs'
try{
 p.on('pageerror',e=>log.errors.push(e.message))
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await materials(p)
 log.build=await p.evaluate(()=>lake.build)
 for(const guest of ['Neil','Zoya']){
 const state=()=>p.evaluate(()=>[lake.s.mode,lake.viewer.gradeName,lake.viewer.camera.aspect,JSON.stringify(lake.s.journal)])
 await p.evaluate(guest=>{lake.s.journal.guest=guest;lake.s.journal.lastMeal=guest},guest)
 await p.evaluate(()=>{lake.s.classic=false;lake.layer.reset();lake.choose(7);lake.save()})
 const before=await state()
 const begin=()=>p.evaluate(()=>lake.layer.director.begin('Supper',960,540))
 const end=()=>p.evaluate(()=>lake.layer.director.end())
 const marks=[435,450,501,542,547,557,570,590,624,655,702,810,899]
 const seek=async(i,snap)=>{
 const data=await p.evaluate(([i,snap])=>{
 const d=lake.layer.director;d.draw(i/30)
 const plate=lake.layer.land.root.getObjectByName('Nani serving plate')
 return {i,...plate.userData.contact,center:plate.position.toArray(),jpg:snap?lake.viewer.canvas.toDataURL('image/jpeg',.95).split(',')[1]:null}
 },[i,snap])
 if(data.jpg)fs.writeFileSync(dir+'plate-'+guest+'-'+i+'.jpg',Buffer.from(data.jpg,'base64'))
 delete data.jpg;return data
 }
 await begin()
 const frames=[]
 for(let i=435;i<=899;i++){
 if((i>600||process.argv.includes('quick'))&&!marks.includes(i))continue
 frames.push(await seek(i,marks.includes(i)))
 }
 const touch=frames.find(f=>f.i===547),again=await seek(547)
 await end();assert.deepEqual(await state(),before)
 await begin();const reopened=await seek(547);await end()
 assert.deepEqual(await state(),before)
 await p.reload();await materials(p)
 assert.equal(await p.evaluate(()=>lake.s.journal.guest),guest)
 await begin();const reloaded=await seek(547);await end()
 assert.equal(await p.evaluate(()=>!!lake.capturing),false)
 const hands=frames.flatMap(f=>[f.L,f.R])
 const mm=x=>Math.round(x*1e6)/1e3
 const summary={guest,poses:frames.length,holdGapMM:mm(Math.max(...frames.filter(f=>f.i<=547).flatMap(f=>[f.L.gap??1,f.R.gap??1]))),
 minGapMM:mm(Math.min(...hands.map(h=>h.gap??1))),clearMM:mm(Math.min(...hands.map(h=>h.clear??1))),rimMM:mm(Math.min(...hands.map(h=>h.rim??1))),repeat:[again,reopened,reloaded].map(r=>mm(Math.max(...['L','R'].map(k=>Math.abs(r[k].gap-touch[k].gap)))))}
 log.steps.push({summary,frames});console.log(summary)
 }
 assert.deepEqual(log.errors,[])
 for(const {frames,summary:s} of log.steps){
 assert(s.holdGapMM<.55&&s.minGapMM>-.05&&s.clearMM>=0&&s.rimMM>=0&&s.repeat.every(v=>v<.05))
 assert(frames.every(f=>f.base>=.788-1e-6&&(f.i<547||Math.abs(f.base-.788)<1e-6)))
 }
}finally{log.end=new Date();fs.writeFileSync(dir+'plate.json',JSON.stringify(log,null,2));await browser.close();server?.close()}
