import {chromium,_electron} from 'playwright'
import {writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
import {materials} from './materials.mjs'
const mac=process.argv.includes('mac'),candidate=process.argv.includes('--candidate')
const server=mac?null:serve(0,'/',candidate?'tmp/candidate':'dist/web')
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const saver=process.argv.includes('--battery')
const dir=candidate?'tmp/terrace/':'evidence/glide/'+(saver?'battery-':'')+(mac?'mac':'web')+'/'
mkdirSync(dir,{recursive:true})
try{
 const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1190,height:740}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await materials(p)
 if(mac){
 p.on('dialog',d=>d.type()==='confirm'&&/^Replace autosave/.test(d.message())?d.accept():d.dismiss())
 if(await p.locator('#panel').isHidden())await p.keyboard.press('m')
 await p.getByRole('button',{name:'New game',exact:true}).click()
 await p.waitForFunction(()=>lake.s.tick<2000&&lake.s.mode===0&&lake.s.day===1)
 }
 await p.evaluate(()=>{
 const g=lake
 g.s.classic=false;g.s.life.company=true;g.layer.reset();g.choose(0)
 g.city.setWinterSnowCityMode(false,{instant:true});g.city.setDiwaliMode(false,{instant:true})
 })
 if(saver)await p.evaluate(()=>{lake.s.settings.battery=true})
 for(const [lead,up] of [['Neil',true],['Neil',false],['Rohan',true],['Rohan',false]]){
 const key=lead+(up?'-up':'-down')
 await p.evaluate(([name,up])=>{
 const g=lake

 g.place(2.63,up?-4.32:-.13,up?-.56:.012,up?0:Math.PI)
 },[lead,up])
 if((await p.evaluate(()=>lake.s.life.lead))!==lead)await p.keyboard.press('p')
 await p.waitForTimeout(430)
 await p.keyboard.down('w')
 const data=await p.evaluate(async up=>{
 const g=lake,w=g.viewer.walker
 const active=g.city.lifeActors.leads.find(a=>a.native===g.city.avatar),guest=g.layer.family.cast[g.s.life.lead==='Neil'?'Rohan':'Neil']
 const vector=()=>w.position.clone()
 const actors=[active,guest].map(a=>{
 const sole=a.scene.getObjectByName('soles'),verts=sole.geometry.attributes.position
 const indices=[]
 for(let i=0;i<verts.count;i++)if(verts.getY(i)<.007)indices.push(i)
 return ()=>{a.scene.updateWorldMatrix(true,true);sole.updateMatrixWorld(true);const h=a.bones.head.getWorldPosition(vector()),low=[1,1]
 if(h.z>1.1&&h.z<2.98)for(const j of indices){
 const v=sole.localToWorld(sole.getVertexPosition(j,vector())),k=Number(verts.getX(j)>0)
 const ground=v.z<1.42?.012:v.z<1.716?-.15:v.z<2.016?-.30:v.z<2.316?-.45:-.562
 low[k]=Math.min(low[k],v.y-ground)
 }
 const wrist=['handL','handR'].map(n=>a.bones[n].getWorldPosition(vector()).toArray())
 return {head:h.toArray(),low,wrist,visible:a.scene.visible,root:a.scene.getWorldPosition(vector()).toArray(),ankle:['footL','footR'].map(n=>a.bones[n].getWorldPosition(vector()).toArray())}
 }
 })
 const frames=[],start=performance.now()
 while(performance.now()-start<9500&&(up?w.position.z>-.84:w.position.z<4.35)){
 await new Promise(requestAnimationFrame)
 frames.push({tick:g.s.tick,p:w.position.toArray(),poses:actors.map(m=>m())})
 }
 return {id:g.build,lead:g.s.life.lead,frames}
 },up)
 await p.keyboard.up('w')
 writeFileSync(dir+key+'.json',JSON.stringify(data))
 const results=[0,1].map(j=>{
 const steps=data.frames.map(f=>f.poses[j]).filter(a=>a.low[0]<.85)
 const gap=steps.map(a=>Math.min(...a.low))
 return [steps.length,Math.min(...gap),Math.max(...gap)]
 })
 console.log(key,data.lead,data.frames.at(-1).p,results)
 assert.equal(data.lead,lead)
 assert(up?data.frames.at(-1).p[2]<-.7:data.frames.at(-1).p[2]>4.29)
 assert(results.every(([n,min,max])=>n>=12&&min>-.013&&max<.014))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();server?.close()}
