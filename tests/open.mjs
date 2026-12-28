import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import {materials} from './materials.mjs'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await browser.newPage({viewport:{width:1360,height:855}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const visit=path=>p.goto(pathToFileURL(resolve(path)).href)
 await visit('dist/web/index.html')
 assert((await p.locator('#status').innerText()).includes('Play in Browser.command'))
 await p.screenshot({path:'evidence/glide/file-help.jpg'})
 console.log('Opening index.html directly displays the launcher instructions')
 for(const [doc,selector,width] of [['evidence/terrace/index.html','video',3840],['films/index.html','#terrace',3840]]){
 await visit(doc)
 await p.locator(selector).evaluate(async v=>{v.muted=true;await v.play();v.currentTime=11.4})
 await p.waitForFunction(selector=>{const v=document.querySelector(selector);return v.currentTime>11.7&&v.readyState>=2},selector)
 const size=await p.locator(selector).evaluate(v=>{v.pause();return [v.videoWidth,v.videoHeight,v.duration]})
 assert.deepEqual(size,[width,width*9/16,30])
 console.log(doc,'decoded and played past the seek',size)
 }
 const url=process.argv[2]
 if(url){
 assert(/^http:\/\/127\.0\.0\.1:41[78]\d\/$/.test(url))
 await p.goto(url)
 await materials(p)
 const build=await p.evaluate(()=>lake.build)
 assert.equal(build,JSON.parse(readFileSync('dist/web/build.json')).id)
 await p.getByRole('button',{name:'Walk together',exact:true}).click()
 await p.keyboard.down('w')
 await p.waitForFunction(()=>lake.viewer.walker.position.z<12.3&&lake.layer.family.cast.Rohan.scene.visible)
 await p.keyboard.up('w')
 await p.screenshot({path:'evidence/glide/live.jpg'})
 console.log(url,build,'loaded, walked with Rohan')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
