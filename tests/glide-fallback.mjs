import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
import {materials} from './materials.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const server=serve(0)
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const origin='http://127.0.0.1:'+server.address().port+'/'
 const intercepted=[]
 // Substitute bad bytes on this page only. No installed assets or saves are edited.
 await p.route('**/baked/*',route=>{
 intercepted.push(route.request().url().split('/').at(-1))
 return route.fulfill({status:200,body:Buffer.from([1,2,3,4])})
 })
 await p.goto(origin)
 await materials(p)
 const result=await p.evaluate(()=>({id:lake.build,hits:lake.cache,cast:Object.keys(lake.layer.family.cast).length,near:lake.layer.family.detail()}))
 assert.deepEqual(result.hits,{villa:false,city:false})
 assert.equal(result.cast,10)
 assert.equal(result.near,0)
 assert.equal(intercepted.length,3)
 await p.keyboard.down('w')
 await p.waitForFunction(()=>lake.viewer.walker.position.z<12)
 await p.keyboard.up('w')
 console.log(result.id,'Three corrupt inputs rejected, ten actors and walking restored')
 await p.keyboard.press('m')
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 await click('Settings');await click('Battery saver · 30 fps');await click('Back')
 await p.unroute('**/baked/*')
 await p.reload()
 await materials(p)
 assert(await p.evaluate(()=>lake.s.settings.battery&&lake.cache.city&&lake.cache.villa))
 await p.waitForFunction(()=>lake.layer.family.detail()>0)
 assert.equal(await p.evaluate(()=>lake.layer.family.detail(true)),0)
 console.log('Battery mode persisted across reload. Both collision trees restored, and close-up detail restored on demand.')
 await p.goto(pathToFileURL(resolve('evidence/glide/index.html')).href)
 await p.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})))
 assert.equal(await p.locator('img').count(),7)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.setViewportSize({width:390,height:844})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log('Seven 4K images decoded, desktop and narrow report layouts verified')
 assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}
