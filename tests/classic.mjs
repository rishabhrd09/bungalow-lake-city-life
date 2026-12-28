import {materials} from './materials.mjs'
import {chromium,_electron} from 'playwright'
import {serve} from '../tools/serve.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
const mac=process.argv.includes('mac'),target=mac?'mac':'web',dir='evidence/'+target+'/classic/'
const log={date:new Date(),platform:target,issues:[],tour:[],benchmarks:[]}
fs.mkdirSync(dir,{recursive:true})
const bin=resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life')
const server=!mac&&serve(0)
const browser=mac?await _electron.launch({executablePath:bin,args:['--lake-test-profile'],timeout:65000}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>log.issues.push(e.message));p.on('console',m=>{if(m.type()==='error')log.issues.push(m.text().slice(0,200))})
 if(!mac)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.waitForFunction(()=>window.lake,null,{timeout:90000})
 await p.evaluate(()=>{lake.s.classic=true;lake.choose(0);lake.layer.reset();lake.city.setWinterSnowCityMode(false,{instant:true});lake.city.setDiwaliMode(false,{instant:true});lake.city.setRain(false);lake.viewer.setQuality('balanced');document.body.classList.add('clean')})
 await materials(p)
 const ids=await p.evaluate(()=>lake.city.spec.presets.map(p=>p.id))
 log.build=await p.evaluate(()=>lake.build)
 async function shoot(name,wait=240){
 await p.waitForTimeout(wait)
 const shot=await p.screenshot({type:'jpeg',quality:82})
 fs.writeFileSync(dir+name+'.jpg',shot)
 log.tour.push(name);console.log(name)
 }
 for(const name of ids){
 assert(await p.evaluate(name=>lake.city.applyPreset(name),name))
 await shoot(name)
 }
 await p.evaluate(()=>{lake.city.setRain(false);lake.viewer.setGrade('golden');lake.layer.go('alley');lake.city.setSantoriniPaverMode('red')})
 await shoot('red')
 for(const [key,flag] of [['g','ridingActiva'],['b','boating'],['t','ridingTram']]){
 await p.evaluate(()=>{lake.place(2.63,-14.3);lake.city.cycleAvatarCamera('ots')})
 await p.keyboard.press(key)
 await shoot(flag,690)
 if(!await p.evaluate(k=>!!lake.city[k],flag))log.issues.push('Unavailable '+flag)
 await p.keyboard.press('Escape')
 }
 await p.evaluate(()=>{const c=lake.city,a=c.chai;lake.place(a.customer.x,-a.customer.z,a.customer.y,a.faceYaw);c.cycleAvatarCamera('ots')})
 await p.waitForTimeout(520)
 await p.keyboard.press('e')
 await shoot('tea',3900)
 log.tea=await p.evaluate(()=>lake.city.chai.phase)
 if(log.tea){
 await p.waitForFunction(()=>lake.city.chai.holdingSeated,null,{timeout:65000})
 await shoot('seated',880)
 await p.keyboard.press('e')
 await p.waitForTimeout(2300)
 }
 await p.evaluate(()=>{lake.place(2.63,-14.3);lake.viewer.setGrade('dusk');lake.city.togglePorchLanterns();lake.city.cycleAvatarCamera('ots');const v=lake.viewer;v.canvas.style.width='1920px';v.canvas.style.height='1080px';v.resize()})
 async function measure(label){
 await p.waitForTimeout(2600)
 const data=await p.evaluate(async label=>{
 const {viewer:v,city:c}=lake,info=v.renderer.info,gl=v.renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
 const times=[],calls=[],triangles=[]
 let now=performance.now()
 info.autoReset=false;info.reset()
 try{
 for(let i=0;i<240;i++){
 await new Promise(requestAnimationFrame)
 const t=performance.now();times.push(t-now);now=t
 calls.push(info.render.calls);triangles.push(info.render.triangles);info.reset()
 }
 }finally{info.autoReset=true}
 const pct=(ar,n=.5)=>ar.sort((a,b)=>a-b)[Math.ceil(n*ar.length)-1]
 return {label,renderer:debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),version:navigator.userAgent,quality:v.qualityName,canvas:[v.canvas.width,v.canvas.height],window:[innerWidth,innerHeight],loadMs:lake.loaded,frames:times.length,ms:{p50:pct(times),p95:pct(times,.95),p99:pct(times,.99),worst:pct(times,1)},medianCalls:pct(calls),medianTriangles:pct(triangles),gpuResources:info.memory,heap:performance.memory?.usedJSHeapSize,crowd:c.getDiwaliState().crowdDensity}
 },label)
 log.benchmarks.push(data);console.log(data.ms)
 }
 await measure('Veranda')
 await p.evaluate(()=>{lake.city.setDiwaliMode(true,{instant:true});lake.city.setDiwaliOption('crowdDensity','grand')})
 await shoot('diwali',900);await measure('Diwali')
 await p.evaluate(()=>{const c=lake.city;c.setDiwaliMode(false,{instant:true});c.setWinterSnowCityMode(true,{instant:true,withChristmas:true});c.setLakeFrozen('lago-sereno',false,{instant:true});c.applyPreset('northern_lights_lake_palace')})
 await shoot('snow',880);await measure('Winter reflections')
 execFileSync('magick',['montage','-font','/System/Library/Fonts/Helvetica.ttc',...log.tour.map(s=>dir+s+'.jpg'),'-tile','5x','-geometry','300x178+2+2',dir+'../classic.jpg'])
 await p.evaluate(()=>{lake.s.classic=false;lake.choose(0);lake.layer.reset();lake.city.setWinterSnowCityMode(false,{instant:true});lake.viewer.setGrade('golden');lake.place(2.63,-14.3);lake.save()})
 await p.evaluate(()=>{lake.layer.land.mall.arrive('plaza')})
 await p.waitForFunction(()=>lake.layer.land.mall.crowd.length===8)
 await measure('Gulmohar')
 await p.evaluate(()=>{lake.layer.land.mall.arrive('club');lake.viewer.setGrade('dusk')})
 await measure('Carrom Room')
 await p.evaluate(()=>{lake.place(2.63,-14.3);lake.viewer.setGrade('golden');lake.city.cycleAvatarCamera('ots');lake.save()})
 assert(log.benchmarks.every(x=>x.frames===240&&x.canvas.join('x')==='1920x1080'))
 assert.equal(ids.length,38);assert(log.tea);assert.deepEqual(log.issues,[])
} catch(e){log.failure=e.message.slice(0,400);console.error(log.failure);process.exitCode=1}
finally{fs.writeFileSync(dir+'../classic.json',JSON.stringify(log,null,2));await browser.close();if(server)server.close()}
