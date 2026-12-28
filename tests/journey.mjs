import {chromium,_electron} from 'playwright'
import {resolve} from 'node:path'
import {serve} from '../tools/serve.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mac=process.argv.includes('mac'),target=mac?'mac':'web'
const folder='evidence/'+target+'/'
fs.mkdirSync(folder,{recursive:true})
const app=resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life')
let browser,page,server
const report={date:new Date(),target,errors:[],steps:[]}
const collect=(msg)=>{console.log(msg);report.errors.push(msg)}
try{
 if(mac){
 browser=await _electron.launch({executablePath:app,args:['--lake-test-profile'],timeout:50000})
 page=await browser.firstWindow()
 }else{
 server=serve(0)
 browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
 page=await browser.newPage({viewport:{width:1440,height:900}})
 }
 page.on('pageerror',e=>collect(e.stack.slice(0,350)))
 page.on('console',m=>{if(m.type()==='error')collect(m.text().slice(0,350))})
 page.on('response',r=>{if(r.status()>=400)collect(r.url().slice(0,200))})
 if(!mac)await page.goto('http://127.0.0.1:'+server.address().port+'/')
 await page.waitForFunction(()=>window.lake,null,{timeout:95000})
 await page.evaluate(()=>lake.city.compressedTexturesReady)
 report.id=await page.evaluate(()=>lake.build)
 const wait=ms=>page.waitForTimeout(ms)
 const press=code=>page.keyboard.press(code)
 const shot=async name=>{
 await wait(450)
 await page.screenshot({path:folder+name+'.jpg'})
 report.steps.push(name);console.log(name)
 }
 const act=async label=>{
 const btn=page.getByRole('button',{name:label,exact:true})
 await btn.click({timeout:5000})
 }
 const mode=async name=>{await press('m');await act(name);await wait(180)}
 const task=()=>page.locator('#task').innerText()
 await page.evaluate(()=>{lake.s.journal={};lake.s.tick=0;lake.s.day=1;lake.s.classic=false;lake.layer.reset();lake.choose(0);lake.place(2.63,-14.3);lake.city.cycleAvatarCamera('ots')})
 await shot('explore')
 await press('m');await shot('menu');await act('Family day')
 await shot('kitchen')
 await act('Pack poha');await act('Travel to Villa Aurelia');await act('Nani')
 await act('Travel to Discovery School');await shot('school')
 await act('Hang the school bag');await act('Invite Zoya');await act('Travel to Dining hall');await shot('guest')
 await act('Share dinner');await act('Travel to Villa Aurelia');await act('Sleep until morning')
 assert.equal(await page.evaluate(()=>lake.s.day),2)
 await mode('Discovery school');await act('Travel to Discovery School')
 for(const name of ['Hang the school bag','Open the tin','Fold a U-channel',...Array(6).fill('Set down a button'),'Lotus'])await act(name)
 await act('Travel to Raj Niwas');await shot('exhibit');await act('Sign beside Zoya');await act('Travel to Discovery School');await act('Keep the note')
 assert.equal(await page.evaluate(()=>lake.s.journal.note),'Lotus')
 await mode('Story')
 await act('Pack Nani’s tin');await act('Travel to Discovery School')
 for(const name of ['Hang the school bag','Open the tin','Leave it flat',...Array(6).fill('Set down a button'),'Jasmine','Share the pickle','Travel to South Lawn'])await act(name)
 for(let i=0;i<5;i++){await act('Feed');await wait(1220)}
 await page.evaluate(()=>lake.save())
 await shot('fifth')
 const raw=await page.evaluate(()=>JSON.stringify(lake.s))
 fs.writeFileSync(folder+'mid-story.json',raw)
 await page.reload()
 await page.waitForFunction(()=>window.lake,null,{timeout:95000})
 assert.equal(await page.evaluate(()=>lake.s.journal.feeds),5)
 await act('Play the drive')
 for(const name of ['Travel to Snow yard','Build a narrow arch','Travel to Raj Niwas','Sign beside Zoya','Listen for the bell','Travel to Villa Aurelia','Answer with the third knock'])await act(name)
 await shot('reply')
 await mode('Play club');await act('Set up badminton');await shot('court')
 await mode('Festival evening');await act('Host · lay a rangoli');await act('Near · 24 cm shadow');await act('Share the sweets')
 await wait(6700);await shot('sweets')
 await page.waitForFunction(()=>lake.s.journal.box==='Zoya')
 await act('Call Neil before the photo')
 await act('Travel to Raj Niwas');await act('Light the paper street');await act('Travel to Villa Aurelia');await act('Deliver the window and sleep');await act('Retake with Neil')
 await shot('letter')
 await mode('Season walks');await act('Aurora');await act('Island bridge');await shot('winter')
 await mode('Director & album');await act('Take clean photo');await act('Cozy Christmas Walk');await shot('director');await act('Finish')
 await mode('Lake City Cricket');await shot('cricket-setup');await act('Bat first');await shot('cricket')
 for(let i=0;i<40;i++){
 const match=await page.evaluate(()=>lake.s.journal.cricket.fixture)
 if(match.result!==null){report.match=match.innings.map(a=>[a.runs,a.outs,a.balls]);break}
 await press('Space')
 await wait(match.innings.at(-1).team===0?920:460)
 await press('Space')
 await page.waitForFunction(()=>!document.querySelector('#timing'),null,{timeout:8000})
 }
 assert(report.match);await shot('result')
 await act('Replay');await wait(1000);await shot('review');await act('Return')
 await act('Return to city')
 await mode('Lake City Riders');await act('Sprint');await shot('race')
 await page.keyboard.down('w');await wait(3800);await shot('corner')
 await page.waitForFunction(()=>lake.s.journal.race.result,null,{timeout:110000})
 await page.keyboard.up('w')
 await shot('finish')
 report.order=await page.evaluate(()=>lake.s.journal.race.result)
 await act('Replay');await shot('photo-finish');await act('Return')
 await act('Return to city');await shot('back')
 assert.equal(await page.evaluate(()=>lake.s.mode),7)
 await mode('Explore');assert.equal(await page.evaluate(()=>lake.s.mode),0)
 assert.deepEqual(report.errors,[])
} catch(e){
 console.error(e.message.slice(0,550));process.exitCode=1
 if(page&&!page.isClosed()){
 console.log(await page.locator('#task').innerText().catch(()=>''));await page.screenshot({path:folder+'interrupted.jpg'}).catch(()=>{})
 }
 report.failure=e.message.slice(0,600)
}finally{fs.writeFileSync(folder+'journey.json',JSON.stringify(report,null,2));await browser?.close();server?.close()}
