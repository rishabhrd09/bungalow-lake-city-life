import {materials} from './materials.mjs'
// Continuous real-time measurement. No accelerated game steps. Run the Mac test
// sequentially with other tests using the same isolated application profile.
import {chromium,_electron} from 'playwright'
import {resolve} from 'node:path'
import {serve} from '../tools/serve.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mac=process.argv.includes('mac'),target=mac?'mac':'web'
const server=mac?null:serve(0)
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1920,height:1080}})
const dir='evidence/'+target+'/soak'
fs.mkdirSync(dir,{recursive:true})
const info={target,started:new Date(),errors:[],legs:[]}
const save=()=>fs.writeFileSync(dir+'/run.json',JSON.stringify(info,null,2))
try{
 p.on('pageerror',e=>info.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')info.errors.push(m.text().slice(0,160))})
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await materials(p)
 info.device=await p.evaluate(()=>{
 const {viewer:v,city:c}=lake
 lake.s.classic=false;lake.layer.reset();lake.choose(0)
 v.setQuality('balanced');v.canvas.style.width='1920px';v.canvas.style.height='1080px';v.resize()
 const gl=v.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 return {build:lake.build,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),version:navigator.userAgent,quality:v.qualityName,canvas:[v.canvas.width,v.canvas.height],viewport:[innerWidth,innerHeight],load:lake.loaded,textures:c.compressedTextures.getStats().adopted}
 })
 console.log('Device',info.device)
 await p.waitForTimeout(4500)
 await p.evaluate(()=>{
 const {viewer:v,city:c}=lake,stats=v.renderer.info
 stats.autoReset=false;stats.reset()
 let last=performance.now()
 const r=window.routePerf={start:last,legStart:last,frames:[],history:[]}
 function frame(){
 const t=performance.now()
 r.frames.push([t-last,stats.render.calls,stats.render.triangles])
 stats.reset()
 if(!r.history.length||t-r.history.at(-1)[0]>995)r.history.push([t,...v.walker.position.toArray(),v.walker.yaw,!!v.paused])
 last=t
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 })
 const elapsed=()=>p.evaluate(()=>performance.now()-routePerf.start)
 const legs=['winter','festival','school','monsoon','evening','winter','festival','school','monsoon','evening']
 for(const [i,label] of legs.entries()){
 const start=await elapsed()
 await p.evaluate(([i,label])=>{
 const {city:c,viewer:v,layer:l}=lake
 c.setDiwaliMode(false,{instant:true});c.setWinterSnowCityMode(false,{instant:true})
 c.setRain(label==='monsoon')
 v.setGrade(label==='evening'?'golden':label==='festival'?'dusk':label==='monsoon'?'overcast':'day')
 const walking=!['festival','winter'].includes(label)
 lake.s.journal.step3=0;lake.s.journal.bag=false
 lake.choose(walking?3:0)
 if(label==='winter'){
 c.setWinterSnowCityMode(true,{instant:true,withChristmas:true})
 c.setLakeFrozen('lago-sereno',false,{instant:true});c.applyPreset('northern_lights_lake_palace')
 }else if(label==='festival'){
 lake.place(2.63,-14.3);c.cycleAvatarCamera('ots')
 c.setDiwaliMode(true,{instant:true});c.setDiwaliOption('crowdDensity','grand')
 }else{
 l.go('home');v.walker.yaw=Math.PI;c.cycleAvatarCamera(i%2?'fp':'ots')
 l.render()
 const walk=[...document.querySelectorAll('button')].find(o=>o.textContent==='Walk the path')
 if(!walk)throw Error('Missing school route')
 walk.click()
 }
 },[i,label])
 await p.evaluate(()=>{routePerf.startedToPalace=false})
 const marks=[]
 const walking=!['festival','winter'].includes(label)
 const stop=(i+1)*120000
 while(await elapsed()<stop){
 await p.waitForTimeout(Math.max(25,Math.min(1000,stop-await elapsed())))
 if(walking&&marks.length<2){
 const event=await p.evaluate(async atSchool=>{
 const click=name=>{
 const e=[...document.querySelectorAll('button')].find(b=>b.textContent===name)
 if(!e)return false
 e.click();return true
 }
 if(!atSchool&&[...document.querySelectorAll('button')].some(b=>b.textContent==='Hang the school bag')){
 // The interaction appears inside the arrival radius, before the walker
 // has reached the final waypoint and released the assisted walk.
 await new Promise(done=>setTimeout(done,2200))
 for(const name of ['Hang the school bag','Open the tin','Fold a U-channel',...Array(6).fill('Set down a button'),'Lotus']){
 if(!click(name))throw Error('No action '+name)
 await new Promise(done=>setTimeout(done,180))
 }
 return 'school'
 }
 if(atSchool){
 if(click('Sign beside Zoya'))return 'palace'
 if(!routePerf.startedToPalace&&click('Walk the path'))routePerf.startedToPalace=true
 }else routePerf.startedToPalace=false
 },marks.length>0)
 if(event)marks.push([event,await elapsed()])
 }
 if((await elapsed())-start>40000&&!fs.existsSync(dir+'/'+i+'.jpg'))await p.screenshot({path:dir+'/'+i+'.jpg',quality:82})
 }
 const data=await p.evaluate(()=>{
 const r=routePerf,f=r.frames,h=r.history
 const pct=(v,q)=>v[Math.max(0,Math.ceil(v.length*q)-1)]
 const col=k=>f.map(row=>row[k]).sort((a,b)=>a-b)
 const times=col(0),calls=col(1),tri=col(2)
 const t=performance.now(),end=t-r.start
 r.frames=[];r.history=[];r.legStart=t
 const {city:c,viewer:v}=lake
 return {end,frames:f.length,ms:[.5,.95,.99,1].map(q=>pct(times,q)),drawCalls:pct(calls,.5),triangles:pct(tri,.5),memory:{...v.renderer.info.memory},heap:performance.memory?.usedJSHeapSize,canvas:[v.canvas.width,v.canvas.height],crowd:c.getDiwaliState().crowdDensity,grade:v.gradeName,rain:c.rainLevel,snow:c.citySnowMode,history:h}
 })
 info.legs.push({i,label,start,marks,...data});save()
 console.log(i,label,marks,data.ms,'frames',data.frames,new Date().toISOString())
 }
 info.durationMS=await elapsed();save()
 assert(info.durationMS>=1200000);assert.deepEqual(info.errors,[])
 assert(info.legs.every(l=>l.frames>1600&&l.canvas.join('x')==='1920x1080'))
 assert(info.legs.filter(l=>!['festival','winter'].includes(l.label)).every(l=>l.marks.length===2))
}catch(e){info.failure=e.message;console.log(e);process.exitCode=1}
finally{info.ended=new Date();save();await browser.close();server?.close()}
