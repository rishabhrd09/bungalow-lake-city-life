import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {path,palace} from '../src/world/campus.js'
import {serve} from '../tools/serve.mjs'
const server=serve(0),browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 p.on('pageerror',e=>console.error(e.message));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.waitForFunction(()=>window.lake,null,{timeout:80000})
 const result=await p.evaluate(points=>{
 const {viewer:v,place,layer,city}=lake,w=v.walker
 const run=(height,points)=>{
 w.s.height=height
 const log=[]
 place(...points[0],points[0][1]>-10?0:1)
 for(const [x,y] of points.slice(1)){
 let n=0,dist=Infinity
 while(n++<2000){
 const dx=x-w.position.x,dy=y+w.position.z
 dist=Math.hypot(dx,dy);if(dist<.32)break
 w.yaw=Math.atan2(-dx,dy)
 const input={forward:1,strafe:0,turn:0,run:true,jump:false,crouch:false}
 city._stepGroundedWalk(w,1/60,input,city.sampler.surfaceAt(w.position.x,-w.position.z,w.position.y),true)
 city._enforceSafeWalkFooting(w)
 }
 log.push({target:[x,y],position:w.position.toArray(),dist,n})
 if(n>2000)break
 }
 return log
 }
 return {id:lake.build,survey:layer.land.survey,traces:[run(1.78,points),run(1.36,points),run(1.78,points.toReversed())]}
 },[...path,...palace])
 console.log(result.survey,result.traces.map(l=>l.at(-1)))
 fs.writeFileSync('evidence/route.json',JSON.stringify(result,null,2))
 for(const trace of result.traces){assert.equal(trace.length,path.length+palace.length-1);assert(trace.every(a=>a.dist<.32))}
 for(const [name,x,y,yaw] of [['arrival',-54,-152,.66],['class',-58,-145,1.57],['garden',-54,-133,0]]){
 await p.evaluate(([x,y,yaw])=>{lake.place(x,y,-.5,yaw);lake.city.cycleAvatarCamera('fp');document.body.classList.add('clean')},[x,y,yaw])
 await p.waitForTimeout(650);await p.screenshot({path:'evidence/'+name+'.jpg'})
 }
}finally{await browser.close();server.close()}
