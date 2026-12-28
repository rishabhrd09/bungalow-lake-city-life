// Exercise the reflected playable rig and the follower with actual W and P
// inputs. This is a straight bridge walk. It excludes scripted greetings.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
import {materials} from './materials.mjs'
const server=serve(0)
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await browser.newPage({viewport:{width:1140,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await materials(p)
 await p.getByRole('button',{name:'Walk together',exact:true}).click()
 const reports=[]
 for(const lead of ['Neil','Rohan']){
 if(lead==='Rohan')await p.keyboard.press('p')
 await p.evaluate(()=>lake.place(10,-34.4,.68,Math.PI))
 await p.waitForTimeout(350)
 await p.keyboard.down('w')
 const r=await p.evaluate(async()=>{
 const g=lake,w=g.viewer.walker,active=g.city.lifeActors.leads.find(x=>x.native===g.city.avatar)
 const guest=g.layer.family.cast[active.name==='Neil'?'Rohan':'Neil']
 const samples=[],vec=()=>w.position.clone()
 const measures=(a,b)=>{
 const centre=a.bones.head.getWorldPosition(vec())
 const dir=a.bones.eyeL.getWorldDirection(vec()).add(a.bones.eyeR.getWorldDirection(vec())).normalize()
 const rel=b.bones.head.getWorldPosition(vec()).sub(centre)
 return {partner:+(dir.angleTo(rel)*180/Math.PI).toFixed(2),forward:+dir.z.toFixed(3)}
 }
 const start=performance.now()
 while(performance.now()-start<10500&&w.position.z<49){
 await new Promise(requestAnimationFrame)
 if(w.position.z>35)samples.push({z:w.position.z,visible:guest.scene.visible,active:measures(active,guest),guest:measures(guest,active)})
 }
 return {lead:active.name,id:g.build,end:w.position.toArray(),samples}
 })
 await p.keyboard.up('w')
 reports.push(r)
 const min=role=>Math.min(...r.samples.map(s=>s[role].partner))
 console.log(r.id,r.lead,r.end,r.samples.length,min('active'),min('guest'))
 await p.screenshot({path:'evidence/glide/bridge-'+lead+'.jpg'})
 }
 writeFileSync('evidence/glide/playing.json',JSON.stringify(reports))
 assert.deepEqual(errors,[])
 assert.deepEqual(reports.map(r=>r.lead),['Neil','Rohan'])
 for(const r of reports){
 assert(r.end[2]>=47&&r.samples.length>15)
 assert(r.samples.every(s=>s.visible&&s.active.partner>25&&s.guest.partner>25&&s.active.forward>.74&&s.guest.forward>.74))
 }
}finally{await browser.close();server.close()}
