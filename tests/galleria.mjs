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
const button=name=>p.getByRole('button',{name,exact:true})
const click=name=>button(name).click({timeout:22000})
const shot=async name=>{
 await p.waitForTimeout(420);await p.screenshot({path:dir+'galleria-'+name+'.jpg',quality:93})
 const data=await p.evaluate(()=>[lake.layer.land.mall.here(),...lake.viewer.walker.position.toArray()])
 log.steps.push({name,data});console.log(name,data)
}
const ready=()=>p.waitForFunction(()=>window.lake,null,{timeout:110000})
const current=()=>p.evaluate(()=>lake.s.journal.galleria)
try{
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,300))})
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await ready()
 log.build=await p.evaluate(()=>{
 lake.s.classic=false;lake.s.journal={};lake.s.tick=0;lake.s.day=1;lake.layer.reset();lake.choose(0)
 lake.city.setDiwaliMode(false,{instant:true});lake.city.setWinterSnowCityMode(false,{instant:true});lake.city.setRain(false);lake.viewer.setGrade('golden');return lake.build
 })
 await click('Galleria');await shot('arrival')
 await click('Walk to Kāgaz Books')
 await button('Under the Banyan · Ira').waitFor({timeout:27000})
 await shot('books')
 await click('Under the Banyan · Ira');assert.equal((await current()).balance,210)
 await click('Imli Chaat');await shot('chaat')
 for(const label of ['Sev','Curd','Tamarind','Serve Nani'])await click(label)
 assert.equal((await current()).balance,210)
 for(const label of ['Curd','Tamarind','Sev','Serve Nani','Kitchen supplies · ₹45'])await click(label)
 assert.equal((await current()).balance,105)
 await click('Carrom club');await shot('table');await click('Play carrom');await shot('play')
 await click('Strike')
 await p.waitForFunction(()=>lake.s.journal.galleria.round.shots===1&&!lake.s.journal.galleria.round.moving)
 assert.equal((await current()).round.score,1)
 await click('Leave table');await p.reload();await ready()
 assert.equal((await current()).round.score,1)
 await click('Galleria');await click('Resume carrom')
 for(let i=1;i<6;i++){
 await click('Strike')
 await p.waitForFunction(n=>lake.s.journal.galleria.round.shots===n&&!lake.s.journal.galleria.round.moving,i+1,{timeout:15000})
 }
 await shot('score')
 await click('Leave table')
 log.outing=await current()
 assert(log.outing.postcard&&log.outing.balance===145&&log.outing.round.done)
 await click('Back home');await click('Next morning');await shot('note')
 log.reply=await current();assert(log.reply.gift.open&&log.reply.balance===295)
 await click('See postcard');await shot('postcard')
 assert(await p.evaluate(()=>lake.layer.land.root.getObjectByName('Gulmohar postcard').visible))
 await click('Close');await click('Galleria')
 await p.evaluate(()=>{lake.viewer.setGrade('dusk');lake.city.setRain(true)})
 await click('Imli Chaat');await shot('rain')
 log.cover=await p.evaluate(()=>[lake.city.atmosphere.lifeHomes(31,1,148),!!lake.city.atmosphere.lifeHomes(31,1,136)])
 assert.deepEqual(log.cover,[true,false])
 await click('Arcade');await p.keyboard.press('u');await shot('dusk');await p.keyboard.press('u')
 await click('Kāgaz Books');await p.keyboard.press('m');await click('Classic city')
 log.classic=await p.evaluate(()=>[lake.layer.land.mall.root.visible,lake.s.classic,lake.viewer.walker.position.z])
 assert(!log.classic[0]&&log.classic[1]&&log.classic[2]<140)
 await shot('classic')
 await p.keyboard.press('m');await click('Enable Life')
 await click('Galleria');await shot('restored')
 await p.keyboard.press('m');await click('Director & album')
 const before=await current()
 await click('Under the arches')
 const seek=async(time,label)=>{
 const frame=await p.evaluate(t=>{
 const {viewer:v,layer:l}=lake
 l.director.draw(t)
 const crowd=l.land.mall.crowd.map(({actor})=>[...actor.root.position.toArray(),...actor.bones[8].quaternion.toArray()])
 return {cam:[...v.camera.position.toArray(),...v.camera.quaternion.toArray(),v.camera.fov],crowd,grade:v.gradeName,jpg:v.canvas.toDataURL('image/jpeg',.92).split(',')[1]}
 },time)
 if(label)fs.writeFileSync(dir+'galleria-'+label+'.jpg',Buffer.from(frame.jpg,'base64'))
 delete frame.jpg;return frame
 }
 log.live=await seek(7.42,'people')
 assert.equal(log.live.crowd.length,8)
 log.carrom=await seek(19.77,'break')
 log.ending=await seek(28,'night')
 assert.equal(log.ending.grade,'dusk')
 assert.deepEqual(await seek(7.42),log.live)
 await click('Finish')
 assert.deepEqual(await current(),before)
 assert.deepEqual(log.errors,[])
}catch(e){log.failure=e.message.slice(0,340);console.log(log.failure,log.errors.slice(0,2));await shot('error').catch(()=>{});process.exitCode=1}
finally{log.end=new Date();fs.writeFileSync(dir+'galleria.json',JSON.stringify(log,null,2));await browser.close();server?.close()}
