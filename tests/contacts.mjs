import {serve} from '../tools/serve.mjs'
import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const server=serve(0),browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await browser.newPage()
 p.on('pageerror',console.log)
 await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>window.lake,null,{timeout:90000})
 const trace=JSON.parse(fs.readFileSync('evidence/companion-walk.json')).hist
 const data=await p.evaluate(trace=>{
 const {viewer:v,city:c,layer:l}=lake,results=[]
 lake.choose(1);l.go('home')
 for(const who of ['Nani','Zoya']){
 const snow=who==='Zoya',j=lake.s.journal,w=v.walker,a=l.family.cast[who]
 c.setWinterSnowCityMode(snow,{instant:true});c.cycleAvatarCamera(snow?'fp':'ots')
 j.step1=2;j.companion=who;delete j.escort
 const marks=[...trace,...trace.slice().reverse()]
 let worstStep,atJump,n=0,error=[],worst=0,mind=20,maxJump=0,prior
 for(let i=1;i<marks.length;i++){
 for(let k=1;k<=12;k++){
 const pos=w.position
 pos.set(...marks[i-1].slice(1,4)).lerp(pos.clone().set(...marks[i].slice(1,4)),k/12)
 w.onGround=true;l.family.frame(1/48);n++
 if(i===110&&k===3){lake.save('contacts');j.escort=JSON.parse(JSON.stringify(j.escort))}
 if(!a.arrival)continue
 if(prior&&prior.distanceTo(a.scene.position)>maxJump){maxJump=prior.distanceTo(a.scene.position);atJump=[i,k,prior.toArray(),a.scene.position.toArray()]}
 prior=a.scene.position.clone()
 if(i>6&&i<marks.length-6)mind=Math.min(mind,pos.distanceTo(prior))
 for(const side of ['L','R']){
 const anchor=a.locks?.[side]
 if(!anchor)continue
 const ankle=a.bones['foot'+side].getWorldPosition(pos.clone())
 const delta=Math.hypot(ankle.x-anchor.x,ankle.z-anchor.z)
 if(!Number.isFinite(delta))throw Error('bad pose')
 error.push(delta)
 if(delta>worst){
 worst=delta
 worstStep={side,frame:n,trace:i,substep:k,anchor:anchor.toArray(),ankle:ankle.toArray(),root:prior.toArray(),speed:a.arrival.speed,yaw:a.arrival.yaw,phase:a.arrival.phase}
 }
 }
 }}
 error.sort((a,b)=>a-b)
 results.push({who,snow,frames:n,contacts:error.length,p95HorizontalM:error[Math.floor(error.length*.95)],worstM:worst,worstStep,over25mm:error.filter(d=>d>.025).length,atJump,maxJump,mind,end:prior.toArray(),travel:j.escort.travel})
 }
 return {build:lake.build,results}
 },trace)
 console.log(JSON.stringify(data))
 fs.writeFileSync('evidence/contacts.json',JSON.stringify(data,null,2))
 for(const d of data.results){assert(d.contacts>3000);assert(d.p95HorizontalM<.025);assert(d.maxJump<.34);assert(Math.hypot(d.end[0]-2.63,d.end[2]-2)<3)}
}finally{await browser.close();server.close()}
