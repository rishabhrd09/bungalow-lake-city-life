import {chromium,_electron} from 'playwright'
import fs from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
const desktop=process.argv.includes('mac')
const target=desktop?'mac':'chrome'
const errors=[],http=[],log=console.log
const app=resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life')
const run=async()=>{
 let server,browser,page
 try{
 if(desktop){
 browser=await _electron.launch({executablePath:app,args:['--lake-test-profile'],timeout:45000})
 page=await browser.firstWindow()
 }else{
 server=serve(0,'/game/')
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu']})
 page=await browser.newPage({viewport:{width:1440,height:900}})
 await page.route('**/*',r=>/^(http:\/\/127\.0\.0\.1:|blob:|data:)/.test(r.request().url())?r.continue():r.abort())
 }
 page.on('pageerror',e=>{log(e.message.slice(0,500));errors.push(e.message.slice(0,500))})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,500));log(errors.at(-1))}})
 page.on('response',r=>{if(r.url().length<500)http.push([r.status(),r.url()])})
 if(!desktop)await page.goto('http://127.0.0.1:'+server.address().port+'/game/')
 log(page.url())
 await page.waitForFunction(()=>window.lake||document.querySelector('#loading button'),null,{timeout:100000})
 assert(await page.evaluate(()=>!!window.lake),await page.locator('body').innerText().then(s=>s.slice(-500)))
 await page.evaluate(()=>lake.city.compressedTexturesReady)
 await page.waitForTimeout(1400)
 const state=()=>page.evaluate(()=>{
 const {viewer:v,city:c}=lake,gl=v.renderer.getContext(),gpu=gl.getExtension('WEBGL_debug_renderer_info')
 return {id:lake.build,loaded:lake.loaded,asset:c.assetPack.loaded,mode:c.assetPack.mode,compression:c.compressedTextures.getStats(),presets:c.spec.presets.length,quality:v.qualityName,frame:v.frames,position:v.walker.position.toArray(),paused:!!v.paused,renderer:gpu&&gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL),graphics:v.renderer.info.render,memory:v.renderer.info.memory,viewport:[innerWidth,innerHeight],ua:navigator.userAgent,desktop:!!window.lakeDisk}
 })
 if(process.argv.includes('resume')){
 const reloaded=await state(),old=JSON.parse(fs.readFileSync('evidence/mac.json')).after
 assert(Math.abs(reloaded.position[2]-old.position[2])<.1)
 fs.writeFileSync('evidence/relaunch.json',JSON.stringify(reloaded,null,2));log('Resumed',reloaded.position);return
 }
 await page.evaluate(()=>{lake.s.classic=false;lake.layer.reset();lake.choose(0);lake.place(2.63,-14.3);lake.city.cycleAvatarCamera('ots')})
 await page.waitForTimeout(400)
 const before=await state();log(before)
 await page.screenshot({path:'evidence/'+target+'-home.jpg'})
 if(before.paused)await page.keyboard.press('m')
 await page.keyboard.down('w');await page.waitForTimeout(1500);await page.keyboard.up('w')
 await page.keyboard.press('c');await page.waitForTimeout(500)
 const after=await state()
 log('walk',after.position)
 await page.screenshot({path:'evidence/'+target+'-walk.jpg'})
 await page.evaluate(()=>lake.save())
 const frames=await page.evaluate(async()=>{
 const times=[];let prev=performance.now()
 for(let j=0;j<55;j++){await new Promise(requestAnimationFrame);const t=performance.now();times.push(t-prev);prev=t}
 times.sort((a,b)=>a-b);return {median:times[27],p95:times[52],max:times[54]}
 })
 log(frames)
 fs.writeFileSync('evidence/'+target+'.json',JSON.stringify({date:new Date(),before,after,frames,errors,http},null,2))
 assert.equal(before.desktop,desktop);assert.equal(before.mode,'http-hybrid')
 assert(before.position[2]-after.position[2]>.1)
 assert(!errors.length&&!http.some(([n])=>n>=400))
 }finally{await browser?.close();server?.close()}
}
await run()
