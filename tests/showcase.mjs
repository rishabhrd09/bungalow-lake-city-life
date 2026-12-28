import {chromium} from 'playwright'
import {serve} from '../tools/serve.mjs'
import {materials} from './materials.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const s=serve(0)
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=await browser.newPage({viewport:{width:1536,height:936}})
const action=name=>p.getByRole('button',{name,exact:true}).click({timeout:15000})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,360))})
try{
 await p.goto('http://127.0.0.1:'+s.address().port+'/')
 await materials(p)
 const build=await p.evaluate(()=>lake.build)
 await p.keyboard.press('m')
 await action('Director & album')
 await action('Faces by the lake')
 const timeline=p.getByRole('slider',{name:'Film timeline'})
 await timeline.waitFor({timeout:12000})
 assert.equal(await timeline.getAttribute('max'),'899')
 await action('Play / pause')
 await p.waitForFunction(()=>+document.querySelector('#timeline').value>36,null,{timeout:15000})
 await action('Play / pause')
 const frame=+await timeline.inputValue()
 assert(frame>36)
 await p.screenshot({path:'evidence/director-cast.jpg',quality:93})
 await p.keyboard.press('u')
 await p.locator('#task').waitFor({state:'hidden'})
 await p.screenshot({path:'evidence/director-clean.jpg',quality:93})
 await p.keyboard.press('u')
 await timeline.press('End')
 assert.equal(await timeline.inputValue(),'899')
 await timeline.press('Home')
 assert.equal(await timeline.inputValue(),'0')
 await action('Finish')
 await p.getByRole('button',{name:'Faces by the lake',exact:true}).waitFor()
 assert(await p.evaluate(()=>!lake.capturing&&lake.s.mode===7))
 assert.deepEqual(errors,[])
 writeFileSync('evidence/director-cast.json',JSON.stringify({build,errors,frame,keys:['M','Director & album','Faces by the lake','Play / pause','U','U','End','Home','Finish']},null,2))
 console.log(build,frame,'verified via controls')
}finally{await browser.close();s.close()}
