import {chromium,_electron} from 'playwright'
import {resolve} from 'node:path'
import {serve} from '../tools/serve.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mac=process.argv.includes('mac')
const server=mac?null:serve(0)
const browser=mac?await _electron.launch({executablePath:resolve('release/mac-arm64/Bungalow Lake City Life.app/Contents/MacOS/Bungalow Lake City Life'),args:['--lake-test-profile']}):await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1340,height:808}})
const dir='evidence/'+(mac?'mac':'web')+'/',r={walks:[],errors:[]}
try{
 p.on('pageerror',e=>{console.error(e.message);r.errors.push(e.message)})
 if(server)await p.goto('http://127.0.0.1:'+server.address().port+'/')
 const ready=async()=>p.waitForFunction(()=>window.lake,null,{timeout:90000})
 const click=async name=>p.getByRole('button',{name,exact:true}).click({timeout:11000})
 const shot=async name=>{await p.waitForTimeout(445);await p.screenshot({path:dir+name+'.jpg'})}
 await ready()
 r.build=await p.evaluate(()=>{lake.s.classic=false;lake.layer.reset();lake.choose(0);lake.s.journal={};lake.s.day=1;lake.s.tick=0;lake.layer.go('home');return lake.build})
 await p.keyboard.press('j');await click('Neighbours')
 for(const [name,gift] of [['Neil','Paper star'],['Zoya','Marigold']]){
 await click('Visit '+name)
 await shot(name+'-porch')
 const walk=await p.evaluate(name=>{
 const {viewer:v,layer:l,city:c}=lake,w=v.walker,n=l.land.neighbours,h=n.homes.find(h=>h.name===name)
 const track=[]
 const run=(u,z)=>{
 const goal=w.position.clone().set(h.cx+u*h.cs-z*h.sn,h.floor,-h.cy-u*h.sn-z*h.cs)
 let dist
 for(let i=0;i<465;i++){
 n.frame(1/60)
 const dx=goal.x-w.position.x,dz=goal.z-w.position.z
 dist=Math.hypot(dx,dz);if(dist<.11)break
 w.yaw=Math.atan2(-dx,-dz)
 c._stepGroundedWalk(w,1/60,{forward:1,strafe:0,turn:0,run:false,jump:false,crouch:false},c.sampler.surfaceAt(w.position.x,-w.position.z,w.position.y),true)
 c._enforceSafeWalkFooting(w)
 if(i%20===0)track.push([...w.position.toArray(),h.open])
 }
 return dist
 }
 const first=run(h.stU,1.57),room=n.inside()?.name
 w.yaw=h.yaw-1.12;c.camPitch=.19
 l.render()
 return {name,door:h.stU,front:h.bodyV0,hw:h.hw,hd:h.hd,first,room,track,floor:h.floor}
 },name)
 console.log(name,walk.first,walk.room,walk.track.at(-1))
 r.walks.push(walk)
 await shot(name+'-room')
 assert(walk.first<.12&&walk.room===name)
 await click(gift);await click('Look at the window');await shot(name+'-gift')
 await click('Next morning');await shot(name+'-return')
 assert(await p.getByText(name==='Neil'?'A tiny paper roof fits over the star.':'The first bud has opened.').isVisible())
 }
 await p.evaluate(()=>lake.save())
 await p.reload();await ready()
 r.gifts=await p.evaluate(()=>lake.s.journal.neighbours)
 assert.equal(r.gifts.Neil.gift,'Paper star');assert.equal(r.gifts.Zoya.gift,'Marigold')
 r.classic=await p.evaluate(()=>{
 const {land}=lake.layer
 lake.s.classic=true;lake.layer.reset()
 const outside=!land.neighbours.inside(),closed=lake.city.villas.classic.visible
 lake.s.classic=false;lake.layer.reset();lake.layer.go('home');lake.save()
 return {outside,closed}
 })
 assert.deepEqual(r.classic,{outside:true,closed:true})
 assert.deepEqual(r.errors,[])
 console.log(r.classic,r.gifts)
}catch(e){r.failure=e.message;console.log(e);process.exitCode=1}
finally{fs.writeFileSync(dir+'houses.json',JSON.stringify(r,null,2));await browser.close();server?.close()}
