import {materials} from './materials.mjs'
import {chromium,_electron} from 'playwright'
import {resolve} from 'node:path'
import {serve} from '../tools/serve.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {tinSize} from '../src/actors/grip.js'
const mac=process.argv.includes('mac')
const server=mac?null:serve(0)
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=mac?await browser.firstWindow():await browser.newPage()
const dir='evidence/'+(mac?'mac':'web')+'/',single=process.argv.includes('quick')
const errors=[]
try{
 p.on('pageerror',e=>errors.push(e.message))
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await materials(p)
 const start=()=>p.evaluate(()=>lake.layer.director.begin('Pilot',960,540))
 const end=()=>p.evaluate(()=>lake.layer.director.end())
 const state=()=>p.evaluate(()=>[lake.build,lake.s.mode,JSON.stringify(lake.s.journal),lake.viewer.gradeName,lake.city.getWinterSnowState().citySnowMode,!!lake.capturing,lake.viewer.camera.aspect])
 const initial=await state(),frames=[]
 const marks=[0,22,37,88,192,4944,5181,5290]
 const at=async(i,snap=false)=>{
 const r=await p.evaluate(([i,snap])=>{
 const d=lake.layer.director;d.draw(i/24)
 const tin=lake.layer.land.root.getObjectByName('Ira tin')
 return {i,...tin.userData.contact,jpg:snap?lake.viewer.canvas.toDataURL('image/jpeg',.925).split(',')[1]:null}
 },[i,snap])
 if(r.jpg)fs.writeFileSync(dir+'grip-'+i+'.jpg',Buffer.from(r.jpg,'base64'))
 delete r.jpg
 r.supportMM=(r.center[1]-tinSize.half-r.palm[1])*1000
 r.gapMM=r.thumb?(r.thumb[1]-r.center[1]-tinSize.top)*1000:null
 r.radialMM=r.thumb?Math.hypot(r.thumb[0]-r.center[0],r.thumb[2]-r.center[2])*1000:null
 return r
 }
 await start()
 for(const i of single?marks:[...Array.from({length:120},(_,i)=>i),...marks.slice(4)])frames.push(await at(i,marks.includes(i)))
 const revisited=await at(22)
 await end()
 assert.deepEqual(await state(),initial)
 await start();const resumed=await at(22);await end()
 assert.deepEqual(await state(),initial)
 assert.deepEqual(errors,[])
 const tapped=frames.filter(r=>[22,37,88].includes(r.i))
 console.log(tapped.map(r=>[r.i,r.supportMM,r.gapMM,r.radialMM]))
 const drift=(a,b)=>Math.hypot(...a.thumb.map((x,i)=>x-b.thumb[i]))*1000
 const repeat=[revisited,resumed].map(r=>drift(tapped[0],r))
 console.log('seek and resume, mm',repeat)
 if(!single)fs.writeFileSync(dir+'grip.json',JSON.stringify({build:initial[0],errors,repeat,frames},null,2))
 assert(frames.every(f=>Math.abs(f.supportMM)<.5))
 assert(frames.every(f=>f.gapMM===null||f.gapMM>-.1))
 assert(tapped.every(f=>Math.abs(f.gapMM)<1&&f.radialMM<25))
 assert(repeat.every(n=>n<.05))
}finally{await browser.close();server?.close()}
