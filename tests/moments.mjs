import {chromium,_electron} from 'playwright'
import {resolve} from 'node:path'
import {serve} from '../tools/serve.mjs'
import {lastOver,chaseInputs} from '../src/cinema/final-over.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mac=process.argv.includes('mac')
const server=mac?null:serve(0)
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1380,height:800}})
const dir='evidence/'+(mac?'mac':'web')+'/',report={date:new Date(),errors:[]}
try{
 p.on('pageerror',e=>report.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,180))})
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 const button=name=>p.getByRole('button',{name,exact:true})
 const click=name=>button(name).click({timeout:55000})
 const shot=async name=>{await p.waitForTimeout(420);await p.screenshot({path:dir+name+'.jpg'});console.log(name)}
 const ready=async()=>p.waitForFunction(()=>window.lake,null,{timeout:90000})
 await ready()
 report.build=await p.evaluate(()=>{lake.s.journal={};lake.s.tick=0;lake.s.day=1;lake.s.classic=false;lake.layer.reset();lake.choose(0);lake.layer.go('home');return lake.build})
 await p.keyboard.press('j');await click('At home');await click('Chop vegetables');await click('Read together');await click('Next morning')
 await p.evaluate(()=>lake.save());await p.reload();await ready()
 await p.keyboard.press('j');await click('At home')
 if(await button('Travel to Villa Aurelia').isVisible())await click('Travel to Villa Aurelia')
 await click('Finish cooking');await shot('overnight')
 await click('Share the meal');await click('Wash up');await click('Make chai');await click('Water the marigolds')
 report.home=await p.evaluate(()=>lake.s.journal.house)
 assert.equal(report.home.last.food,'vegetable pulao');assert.equal(report.home.dishes,0)
 await click('Close')
 await p.evaluate(()=>{lake.s.day=1;lake.s.tick=0;lake.s.journal={};lake.city.setRain(false);lake.choose(8)})
 await click('Chase');await click('Bat first')
 report.saved=await p.evaluate(inputs=>{
 const key=()=>lake.layer.key({code:'Space'})
 for(const [tick,call] of inputs){
 key()
 if(!call)Array.from(document.querySelectorAll('button')).find(o=>o.textContent==='Call / cancel run').click()
 for(let i=0;i<tick;i++)lake.layer.tick()
 key()
 for(let i=0;i<445&&document.querySelector('#timing');i++)lake.layer.tick()
 }
 lake.save()
 return lake.s.journal.lastBallFilm
 },chaseInputs)
 assert.equal(report.saved?.length,6);assert.deepEqual(report.saved.map(c=>c.score),[0,4,4,4,4,8])
 for(const [i,live] of report.saved.entries()){
 const scripted=lastOver().plays[i]
 for(const k of ['swing','e','call','d'])assert.deepEqual(JSON.stringify(live[k]),JSON.stringify(scripted[k]))
 }
 report.sameSixDeliveries=true
 await shot('last-ball-result')
 await p.reload();await ready()
 const before=await p.evaluate(()=>JSON.stringify(lake.s.journal.cricket))
 await click('Saved finish');await click('Speed');await click('Camera')
 await p.locator('#scrub').evaluate(e=>{e.value='830';e.dispatchEvent(new Event('input'))})
 await shot('six-replay');await click('Return')
 assert.equal(await p.evaluate(()=>JSON.stringify(lake.s.journal.cricket)),before)
 report.unchanged=true
 await click('Return to city')
 report.throws=[]
 for(const tick of [39,40]){
 await p.evaluate(()=>{lake.s.day=1;lake.s.tick=0;lake.s.journal={};lake.city.setRain(false);lake.choose(8)})
 await click('Chase');await click('Bat first')
 const play=await p.evaluate(tick=>{
 const key=()=>lake.layer.key({code:'Space'})
 key()
 for(let i=0;i<tick;i++)lake.layer.tick()
 key()
 for(let i=0;i<650&&document.querySelector('#timing');i++)lake.layer.tick()
 return lake.s.journal.lastDelivery
 },tick)
 const {e,d}=play
 if(tick===39)assert.equal(e.runs,1)
 else assert.equal(e.out,'Run out')
 assert.equal(e.margin<0,tick===40)
 const state=()=>p.evaluate(()=>JSON.stringify(lake.s.journal.cricket))
 const before=await state()
 await click('Replay')
 for(const [angle,t] of [e.returnBall.arrival,e.returnBall.arrival].entries()){
 if(angle)await click('Camera')
 await p.locator('#scrub').evaluate((el,n)=>{el.value=String(n);el.dispatchEvent(new Event('input'))},Math.round(1000*(d.seconds+t)/(d.seconds+e.duration)))
 await shot('throw-'+tick+'-'+angle)
 }
 await click('Return');assert.equal(await state(),before)
 report.throws.push({tick,margin:e.margin,result:e.out||e.runs,returnBall:e.returnBall})
 await click('Return to city')
 }
 await p.evaluate(()=>lake.choose(7))
 await click('Kal Bhi? · Winter pilot')
 await p.locator('#timeline').evaluate(e=>{e.value='1468';e.dispatchEvent(new Event('input'))})
 await shot('pilot-school')
 await p.locator('#timeline').evaluate(e=>{e.value='5500';e.dispatchEvent(new Event('input'))})
 await shot('doorway')
 await click('Finish')
 assert(!await p.evaluate(()=>lake.capturing))
 assert.deepEqual(report.errors,[])
}catch(e){report.failure=e.message;console.log(e);process.exitCode=1}
finally{fs.writeFileSync(dir+'moments.json',JSON.stringify(report,null,2));await browser.close();server?.close()}
