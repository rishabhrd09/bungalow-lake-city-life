import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const p=await browser.newPage({viewport:{width:1050,height:790}})
const errors=[]
try{
 p.on('pageerror',e=>errors.push(e.message))
 for(const [file,selector] of [['evidence/everyday/index.html','video'],['films/index.html','#home']]){
 await p.goto(pathToFileURL(file).href)
 await p.locator(selector).evaluate(v=>{v.muted=true;v.currentTime=5;return v.play()})
 await p.waitForFunction(s=>document.querySelector(s).currentTime>5.35,selector)
 const dims=await p.locator(selector).evaluate(v=>{v.pause();return [v.videoWidth,v.videoHeight,v.duration]})
 console.log(file,dims)
 assert.deepEqual(dims,[3840,2160,30])
 if(selector==='video')await p.screenshot({path:'tmp/presentation.jpg'})
 else assert(await p.evaluate(()=>document.querySelector('#pilot').src.includes('Pilot')))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
