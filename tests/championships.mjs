// Exercise the bundled venue through its own interface and tick function. Delivery
// parameters are looked up in the rule module to time the automated player's input.
// This is an accelerated format/save test. All scores come from the live fixture.
import {chromium,_electron} from 'playwright'
import {resolve} from 'node:path'
import {serve} from '../tools/serve.mjs'
import {delivery} from '../src/activities/cricket.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const mac=process.argv.includes('mac')
const server=mac?null:serve(0)
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1430,height:878}})
const dir='evidence/'+(mac?'mac':'web')+'/',report={started:new Date(),events:[],errors:[],assistance:'Calculated contact tick, accelerated simulation between deliveries. Initial practice profile reset at each format.'}
try{
 p.on('pageerror',e=>report.errors.push(e.message))
 const ready=async()=>p.waitForFunction(()=>window.lake,null,{timeout:90000})
 const button=name=>p.getByRole('button',{name,exact:true})
 const click=name=>button(name).click({timeout:30000})
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await ready()
 report.build=await p.evaluate(()=>lake.build)
 for(const [format,overs] of [['Two players',50],['League',3],['Cup',3]]){
 const entry={format,overs,results:[],deliveries:0,reloads:[]}
 report.events.push(entry)
 await p.evaluate(()=>{lake.s.classic=false;lake.s.journal={};lake.s.day=1;lake.s.tick=0;lake.layer.reset();lake.city.setRain(false);lake.choose(8)})
 await click(format);await click(overs+' ov');await click('Bat first')
 const state=()=>p.evaluate(()=>lake.s.journal.cricket)
 for(let stage=0;stage<4;stage++){
 let summary
 for(let n=0;n<720;n++){
 const setup=await p.evaluate(()=>{
 const {fixture:m}=lake.s.journal.cricket
 if(m.result!==null)return null
 const a=m.innings.at(-1)
 return {...m,innings:m.innings.map(i=>({team:i.team,history:{count:i.history.length,tail:i.history.slice(-4)}})),balls:a.balls}
 })
 if(!setup)break
 if(n===(overs===50?235:7)&&stage===0){
 const before=await state()
 await p.evaluate(()=>lake.save())
 await p.reload();await ready()
 // Saves use JSON. A missing fielder on a boundary is undefined in memory.
 assert.deepEqual(await state(),JSON.parse(JSON.stringify(before)))
 entry.reloads.push(n);console.log('Resume',format,n)
 }
 if(overs===50&&setup.balls===36&&setup.shot===0)await click('Drive')
 // Restore sparse history arrays in Node. Only their length and last four
 // directional decisions are used by the deterministic delivery generator.
 for(const i of setup.innings){
 const {count,tail}=i.history
 i.history=Array(count-tail.length).concat(tail)
 }
 const d=delivery(setup,false),tick=Math.round(60*d.seconds/(d.batting?1:2))
 const record=await p.evaluate(tick=>{
 const hit=()=>lake.layer.key({code:'Space'})
 hit();for(let i=0;i<tick;i++)lake.layer.tick();hit()
 for(let i=0;i<900&&document.getElementById('timing');i++)lake.layer.tick()
 const clip=lake.s.journal.lastDelivery
 return {seed:clip.d.seed,result:lake.s.journal.cricket.fixture.result,time:clip.time}
 },tick)
 assert.equal(record.seed,d.seed)
 entry.deliveries++
 if(record.result!=null)break
 }
 const c=await state(),m=c.fixture
 assert.notEqual(m.result,null)
 summary={stage,winner:m.result,innings:m.innings.map(a=>({team:a.team,runs:a.runs,wickets:a.outs,legal:a.balls,extras:a.extras,deliveries:a.history.length}))}
 entry.results.push(summary)
 for(const a of summary.innings){assert.equal(a.legal+a.extras,a.deliveries);assert(a.wickets<=10)}
 console.log(format,JSON.stringify(summary))
 if(overs===50){
 assert.deepEqual(summary.innings.map(a=>a.legal),[300,300])
 await p.screenshot({path:dir+'fifty.jpg'})
 break
 }
 await click('Confirm result')
 const after=await state()
 if(after.champion!=null){
 entry.champion=after.champion;entry.points=after.points
 await p.screenshot({path:dir+format+'-final.jpg'})
 break
 }
 }
 if(overs===3){assert.equal(entry.results.length,format==='Cup'?2:4);assert.equal(entry.champion,0)}
 await click('Return to city')
 assert.equal(await p.evaluate(()=>lake.inVenue),false)
 }
 assert.deepEqual(report.errors,[])
}catch(e){report.failure=e.message;console.error(e);process.exitCode=1}
finally{report.ended=new Date();fs.writeFileSync(dir+'championships.json',JSON.stringify(report,null,2));await browser.close();server?.close()}
