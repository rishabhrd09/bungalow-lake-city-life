import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
import {materials} from './materials.mjs'
const candidate=process.argv.includes('--candidate')
const server=serve(0,'/',candidate?'tmp/candidate':'dist/web')
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const dir=candidate?'tmp/terrace/':'evidence/glide/'
try{
 const page=await browser.newPage({viewport:{width:1200,height:750}})
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
 await materials(page)
 await page.getByRole('button',{name:'Walk together',exact:true}).click()
 const k=page.keyboard
 const rows=[]
 for(const lead of ['Neil','Rohan']){
 if(lead==='Rohan')await k.press('p')
 await page.evaluate(()=>{lake.place(2.63,-3.56,-.56,0)})
 await page.waitForTimeout(390)
 await page.evaluate(()=>{
 const g=lake,w=g.viewer.walker
 const a=g.city.lifeActors.leads.find(x=>x.native===g.city.avatar),b=g.layer.family.cast[a.name==='Neil'?'Rohan':'Neil']
 const samples=[]
 window.trail=samples
 function track(){
 if(window.trail!==samples)return
 const pos=bone=>bone.getWorldPosition(w.position.clone())
 const wrist=actor=>['handL','handR'].map(k=>{
 const v=pos(actor.bones[k])
 return Math.min(.5,...w.surfaces.map(mesh=>mesh.closestPointToPoint(v,{},0,.5)?.distance??.5))
 })
 samples.push({tick:g.s.tick,lead:a.name,p:w.position.toArray(),yaw:w.yaw,partner:b.scene.position.toArray(),visible:b.scene.visible,wrists:[...wrist(a),...wrist(b)]})
 requestAnimationFrame(track)
 }
 track()
 })
 await k.down('w')
 await page.waitForFunction(()=>lake.viewer.walker.position.z< -1.14,null,{timeout:15000})
 await k.up('w')
 await page.waitForTimeout(360)
 await k.down('ArrowLeft')
 await page.waitForFunction(()=>lake.viewer.walker.yaw>1.54,null,{timeout:5000})
 await k.up('ArrowLeft')
 await k.down('w');await page.waitForTimeout(620);await k.up('w')
 const samples=await page.evaluate(()=>{const s=window.trail;window.trail=null;return s})
 const end=samples.at(-1)
 const minWrist=Math.min(...samples.filter(s=>s.visible).flatMap(s=>s.wrists))
 const hidden=samples.filter(s=>!s.visible).length
 console.log(lead,Math.round(end.yaw*180/Math.PI),'degrees',end.p,'minimum wrist to surface',minWrist,'hidden frames',hidden)
 rows.push({lead,end,minWrist,hidden,samples})
 await page.screenshot({path:dir+'turn-'+lead+'.jpg'})
 assert.equal(lead,end.lead)
 assert.equal(hidden,0)
 assert(end.yaw>1.48&&end.yaw<1.8&&end.p[2]<0)
 }
 writeFileSync(dir+'threshold.json',JSON.stringify(rows))
}finally{await browser.close();server.close()}
