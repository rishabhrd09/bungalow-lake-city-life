import assert from 'node:assert/strict'
import {chromium,_electron} from 'playwright'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import {serve} from '../tools/serve.mjs'
import {materials} from './materials.mjs'
const mac=process.argv.includes('mac'),target=mac?'mac':'web'
const server=mac?null:serve(0,'/',process.argv.includes('--candidate')?'tmp/candidate':'dist/web')
const t0=Date.now(),log={target,start:new Date(),checks:[],errors:[]}
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1440,height:900}})
 p.on('pageerror',e=>log.errors.push(e.message))
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 p.on("console",m=>{if(m.type()==="error")console.error(m.text().slice(0,190))})
 await p.waitForFunction(()=>window.lake||document.querySelector("#loading button"),null,{timeout:42000})
 if(!await p.evaluate(()=>!!window.lake))throw Error(await p.locator("#loading").innerText())
 await materials(p)
 log.startup=await p.evaluate(async()=>{
 const big=[]
 const ob=new PerformanceObserver(e=>big.push(...e.getEntries().map(k=>[Math.round(k.startTime),k.duration])))
 ob.observe({type:'longtask',buffered:true})
 await new Promise(r=>setTimeout(r,220))
 const v=lake.viewer,gl=v.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 ob.disconnect()
 return {id:lake.build,reusedLighting:v.env.skyReuse||0,hits:lake.cache,boot:lake.boot,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),canvas:[v.canvas.width,v.canvas.height],viewport:[innerWidth,innerHeight],quality:v.qualityName,mode:lake.s.mode,loaded:Math.round(lake.loaded),materialsChecked:Math.round(performance.now()),big:big.sort((a,b)=>b[1]-a[1]).slice(0,8),actorModels:Object.keys(lake.layer.family.cast).length,heapMB:Math.round(performance.memory.usedJSHeapSize/1e6)}
 })
 console.log(log.startup)
 if(mac){
 p.on('dialog',d=>d.type()==='confirm'&&/^Replace autosave/.test(d.message())?d.accept():d.dismiss())
 if(await p.locator('#panel').isHidden())await p.keyboard.press('m')
 await p.getByRole('button',{name:'New game',exact:true}).click()
 await p.waitForFunction(()=>lake.s.tick<2000&&lake.s.mode===0&&lake.s.day===1)
 }
 let cdp
 try{cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable')}catch{cdp=null}
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 async function setRate(battery){
 await p.keyboard.press('m')
 await click('Settings')
 const label=battery?'Battery saver · 30 fps':'Adaptive · 60 fps'
 await click(label)
 assert.equal(await p.getByRole('button',{name:label,exact:true}).getAttribute('aria-pressed'),'true')
 if(battery)await p.screenshot({path:'evidence/glide/'+target+'/settings.jpg'})
 await click('Back');await click('Continue')
 const stored=await p.evaluate(()=>JSON.parse(window.lakeDisk?lakeDisk.slot('auto'):localStorage.getItem('bungalow-lake-city-lifeauto')).settings.battery)
 assert.equal(stored,battery)
 }
 const task=async()=>cdp?Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value])):{}
 const sample=async(label,ms=3000)=>{
 const before=await task()
 const entry=await p.evaluate(async([label,ms])=>{
 const v=lake.viewer,stats=v.renderer.info,prev=stats.autoReset
 const next=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now())))
 stats.autoReset=false
 const renders=[]
 let renderTime=null,previous=v.frames
 const tick=lake.s.tick
 let now=await next(),start=now,frames=v.frames,tri=0,calls=0,dt=[],pos=v.walker.position.clone()
 stats.reset()
 while(now<start+ms){
 const t=await next()
 dt.push(t-now);now=t
 if(v.frames!==previous){
 if(renderTime!=null)renders.push(v.lastTick-renderTime)
 renderTime=v.lastTick;previous=v.frames
 }
 tri+=stats.render.triangles;calls+=stats.render.calls
 stats.reset()
 }
 stats.autoReset=prev
 dt.sort((a,b)=>a-b)
 renders.sort((a,b)=>a-b)
 const renderP95=renders.length?+renders[Math.floor(renders.length*.95)].toFixed(1):null
 const count=v.frames-frames
 return {label,renderP95,ticks:lake.s.tick-tick,seconds:+((now-start)/1000).toFixed(3),battery:lake.s.settings.battery,size:[v.canvas.width,v.canvas.height],quality:v.qualityName,dist:+pos.distanceTo(v.walker.position).toFixed(2),frames:count,fps:+(count*1000/(now-start)).toFixed(1),triangles:Math.round(tri/(count||1)),draws:Math.round(calls/(count||1)),p95:+dt[Math.floor(dt.length*.95)].toFixed(1),worstMs:+dt.at(-1).toFixed(1),stall100:dt.filter(d=>d>100).length,heapMB:Math.round(performance.memory.usedJSHeapSize/1e6)}
 },[label,ms])
 const after=await task()
 if(after.Timestamp>before.Timestamp)entry.busyPercent=+((after.TaskDuration-before.TaskDuration)*100/(after.Timestamp-before.Timestamp)).toFixed(1)
 log.checks.push(entry);console.log(JSON.stringify(entry))
 }
 for(const q of ['balanced','battery','performance']){
 if(q!=='balanced')await setRate(q==='battery')
 await p.evaluate(q=>{const g=lake;g.viewer.setQuality(q==='battery'?'balanced':q);g.place(2.63,-14.3);g.city.cycleAvatarCamera('ots');g.resume()},q)
 await p.waitForTimeout(1550)
 await sample('standing')
 await p.keyboard.down('w');await sample('walking');await p.keyboard.up('w')
 if(q==='balanced'){
 await p.keyboard.press('m');await p.waitForTimeout(320);await sample('paused',1600)
 await p.keyboard.press('m')
 }
 }
 assert.deepEqual(log.errors,[])
 assert.deepEqual(log.startup.hits,{villa:true,city:true})
 assert.equal(log.startup.actorModels,10)
 const [standing,walking,pause,rest,move]=log.checks
 assert(pause.frames===0&&pause.ticks===0)
 assert(standing.fps<=31&&walking.fps<=61&&rest.fps<=21&&move.fps<=31)
 assert(walking.dist>4.5&&move.dist>4.5)
 assert.deepEqual(walking.size,move.size)
 assert(log.checks.filter(c=>c.label!=='paused').every(c=>Math.abs(c.ticks/c.seconds-60)<3))
 console.log('Saved both rate settings, retained walking distance, 60 Hz simulation and original resolution')
}finally{
 log.elapsedMs=Date.now()-t0
 writeFileSync('evidence/glide/'+target+'.json',JSON.stringify(log,null,2))
 await browser.close();server?.close()
}
