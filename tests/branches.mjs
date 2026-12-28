import {chromium} from 'playwright'
import {serve} from '../tools/serve.mjs'
import {visits} from '../src/activities/visits.js'
import {places} from '../src/activities/days.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const server=serve(0),browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const log={date:new Date(),errors:[],steps:[]},dir='evidence/branches/'
fs.mkdirSync(dir,{recursive:true})
const p=await browser.newPage({viewport:{width:1440,height:900}})
const click=name=>p.getByRole('button',{name,exact:true}).click({timeout:7000})
const shot=async name=>{
 await p.waitForTimeout(380)
 await p.screenshot({path:dir+name+'.jpg'})
 log.steps.push(name);console.log(name)
}
const mode=async title=>{await p.keyboard.press('m');await p.locator('#panel').getByRole('button',{name:title,exact:true}).click()}
const ready=async()=>{await p.waitForFunction(()=>window.lake,null,{timeout:65000});await p.waitForTimeout(300)}
const journal=()=>p.evaluate(()=>lake.s.journal)
const travel=async k=>{
 const name='Travel to '+places[k][0]
 if(await p.getByRole('button',{name,exact:true}).isVisible())await click(name)
 await p.waitForTimeout(550);console.log(k,await p.evaluate(()=>lake.viewer.walker.position.toArray()))
}
try{
 p.on('pageerror',e=>log.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,150))})
 await p.goto('http://127.0.0.1:'+server.address().port+'/');await ready()
 log.build=await p.evaluate(()=>lake.build)
 await mode('Festival evening')
 for(const label of ['Quiet lights','Visit · bring sweets','Far · 13 cm shadow','Share the sweets'])await click(label)
 await p.waitForTimeout(3700);await p.keyboard.press('m')
 const sent=(await journal()).exchange
 assert(sent>0&&sent<480)
 await p.reload();await ready()
 assert((await journal()).exchange>=sent)
 await p.waitForFunction(()=>lake.s.journal.exchange>=720)
 await click('Visit after the portrait')
 await travel('palace');await click('Light the paper street')
 await travel('home');await click('Deliver the window and sleep')
 await click('Keep the first portrait');await shot('drawing')
 assert.match((await journal()).letter,/drawing/)
 await mode('Explore')
 for(const [i,[label,a,one,b,,reply]] of visits.entries()){
 await p.keyboard.press('j');await click('Visits');await click(label);await travel(a)
 for(let n=0;n<(i===2?4:1);n++)await click(one)
 if(i===1){await shot('tram');await p.keyboard.press('t')}
 if(i===8){await p.keyboard.press('r');await p.waitForTimeout(600)}
 await click('Next morning')
 await travel(b)
 await click(reply)
 assert.equal((await journal()).visits[i].stage,2)
 await shot('visit-'+i)
 await click('Close')
 }
 await p.keyboard.press('j');await click('People');await shot('notebook')
 await mode('Lake City Cricket');await click('Chase');await click('Bat first')
 for(let i=0;i<10;i++){
 if((await journal()).cricket.fixture.result!==null)break
 await p.keyboard.press('Space');await p.waitForTimeout(882);await p.keyboard.press('Space')
 await p.waitForFunction(()=>!document.querySelector('#timing'))
 }
 const match=(await journal()).cricket.fixture
 assert(match.result!==null);log.chase=match.innings[0].runs;await shot('chase')
 await click('Return to city')
 await mode('Lake City Riders');await click('Cup')
 for(let i=0;i<3;i++){
 await p.keyboard.down('w')
 // Same 60 Hz simulation with extra ticks between rendered frames for the long Cup test.
 await p.evaluate(async()=>{
 for(let f=0;f<300&& !lake.s.journal.race.result;f++){
 for(let i=0;i<30;i++)lake.layer.tick()
 await new Promise(requestAnimationFrame)
 }
 })
 await p.keyboard.up('w')
 const r=(await journal()).race
 assert.equal(r.rounds.length,i+1);assert.equal(r.riders[0].sector,8)
 await shot('cup-'+i)
 if(i<2)await click('Next circuit')
 else log.rounds=r.rounds
 }
 await click('Return to city');assert.equal(await p.evaluate(()=>lake.s.mode),0)
 assert.deepEqual(log.errors,[])
}catch(e){
 log.failure=e.message.slice(0,500);console.log(log.failure,await p.locator('#task').innerText().catch(()=>''))
 await p.screenshot({path:'tmp/branch-error.jpg'}).catch(()=>{});process.exitCode=1
}finally{fs.writeFileSync(dir+'results.json',JSON.stringify(log,null,2));await browser.close();server.close()}
