import {materials} from './materials.mjs'
// Use the game's own file input and export action. Intercept the download in memory to keep QA out of Downloads.
import {chromium,_electron} from 'playwright'
import {stage} from '../tools/stage.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
import {decode} from '../src/game/save.js'
const root=stage+'/Game Web'
const bin=stage+'/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'
const id=JSON.parse(fs.readFileSync(root+'/build.json')).id
const results={id,date:new Date(),errors:[],steps:[]}
const step=s=>{console.log(s);results.steps.push(s)}
const click=(p,label)=>p.getByRole('button',{name:label,exact:true}).click({timeout:8000})
async function slots(p){
 if(await p.locator('#panel').isHidden())await p.keyboard.press('m')
 if(!await p.getByText('Saved days').isVisible())await click(p,'Save & load')
}
async function send(p,data){
 await slots(p)
 const chooser=p.waitForEvent('filechooser')
 await click(p,'Import…')
 await (await chooser).setFiles({name:'day.json',mimeType:'application/json',buffer:Buffer.from(data)})
 await p.locator('#panel').waitFor({state:'hidden',timeout:8000})
}
async function receive(p){
 await slots(p)
 await p.evaluate(()=>{
 const orig=HTMLAnchorElement.prototype.click
 HTMLAnchorElement.prototype.click=function(){window.exported=fetch(this.href).then(r=>r.text());HTMLAnchorElement.prototype.click=orig}
 })
 await click(p,'Export game')
 return p.evaluate(()=>window.exported)
}
let browser,server,p
async function stop(){await browser?.close();browser=null;server?.close();server=null}
async function boot(mac){
 await stop()
 if(mac){browser=await _electron.launch({executablePath:bin,args:['--lake-test-profile'],timeout:65000});p=await browser.firstWindow()}
 else{
 server=serve(0,'/life/',root)
 browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
 p=await browser.newPage({viewport:{width:1366,height:768}})
 await p.route('**/*',r=>/^(http:\/\/127\.0\.0\.1:|blob:|data:)/.test(r.request().url())?r.continue():r.abort())
 }
 p.on('pageerror',e=>results.errors.push(e.message))
 p.on('dialog',d=>{if(!d.message().includes('replace autosave'))results.errors.push(d.message());d.accept()})
 p.on('console',m=>{if(m.type()==='error')results.errors.push(m.text().slice(0,100))})
 if(!mac)await p.goto('http://127.0.0.1:'+server.address().port+'/life/')
 await p.waitForFunction(()=>window.lake,null,{timeout:85000})
 await p.evaluate(()=>lake.city.compressedTexturesReady)
 if(mac)await p.evaluate(()=>{if(lake.inVenue)lake.choose(0);else lake.resume()})
 await materials(p)
 assert.equal(await p.evaluate(()=>lake.build),id)
 assert.equal(await p.evaluate(()=>!!window.lakeDisk),mac)
 step('Isolated '+(mac?'extracted app':'web under /life/')+' • '+id)
}
try{
 const five=fs.readFileSync('evidence/web/mid-story.json','utf8')
 await boot(false)
 await send(p,five)
 await p.keyboard.press('m');await click(p,'Lake City Riders');await click(p,'Cup')
 await p.keyboard.down('w');await p.waitForTimeout(4200);await p.keyboard.up('w')
 const data=await receive(p),cup=decode(data).journal.race
 assert.equal(cup.event,'Cup');assert(cup.frame>0)
 step('Chrome export at tick '+cup.frame+' with delivery six pending')
 await boot(true)
 await send(p,data)
 assert.equal(await p.evaluate(()=>lake.s.journal.feeds),5)
 await p.keyboard.down('w')
 await p.waitForFunction(()=>lake.s.journal.race.result,null,{timeout:108000})
 await p.keyboard.up('w')
 const order=await p.evaluate(()=>lake.s.journal.race.result)
 await p.screenshot({path:'evidence/championship.jpg'})
 step('Cup opening round on Mac • '+order.join(' '))
 await click(p,'Replay');await p.waitForTimeout(580);await click(p,'Return')
 assert.deepEqual(await p.evaluate(()=>lake.s.journal.race.result),order)
 await click(p,'Next circuit');await click(p,'Return to city')
 await p.keyboard.press('m');await click(p,'Story');await click(p,'Play the drive')
 await p.waitForTimeout(1450)
 const six=await receive(p)
 assert.equal(decode(six).journal.feeds,6)
 step('Mac export after the drive and opening round')
 await boot(false)
 await send(p,six)
 const j=await p.evaluate(()=>lake.s.journal)
 assert.equal(j.feeds,6);assert.equal(j.lastBall,'Ira');assert.equal(j.race.course,1)
 assert.deepEqual(j.race.rounds[0].order,order)
 await p.screenshot({path:'evidence/returned-save.jpg'})
 await slots(p);await click(p,'Save two')
 await p.reload()
 await p.waitForFunction(()=>window.lake,null,{timeout:90000})
 assert.equal(await p.evaluate(()=>lake.s.journal.race.rounds.length),1)
 step('Chrome import, manual slot and reload • Ira took the last ball • second circuit ready')
 assert.deepEqual(results.errors,[])
} catch(e){results.failure=e.message.slice(0,440);console.error(e);process.exitCode=1}
finally{fs.writeFileSync('evidence/transfer.json',JSON.stringify(results,null,2));await stop()}
