// Check the final eye axes after spine, neck and upper-body capture have been
// applied. The cue tests alone cannot detect a turn introduced by a parent.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
import {materials} from './materials.mjs'
const server=serve(0)
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
 await materials(page)
 const id=await page.evaluate(()=>{lake.layer.director.begin('Brothers',320,180);return lake.build})
 const samples=[]
 for(let start=0;start<900;start+=30){
 samples.push(...await page.evaluate(start=>{
 const {director,family}=lake.layer,result=[]
 const people=[family.cast.Neil,family.cast.Rohan]
 const skins=people.map(a=>{let skin;a.scene.traverse(obj=>{if(obj.morphTargetDictionary?.DimpleL)skin=obj});return skin})
 const vector=()=>lake.viewer.camera.position.clone()
 const deg=(a,b)=>+(a.angleTo(b)*180/Math.PI).toFixed(2)
 for(let i=start;i<start+30;i++){
 director.draw(i/30)
 const frames=people.map(({bones,scene},k)=>{
 const {eyeL:l,eyeR:r}=bones
 const centre=l.getWorldPosition(vector()).lerp(r.getWorldPosition(vector()),.5)
 const sight=l.getWorldDirection(vector()).add(r.getWorldDirection(vector())).normalize()
 const route=scene.getWorldDirection(vector())
 const o=skins[k],weight=n=>+o.morphTargetInfluences[o.morphTargetDictionary[n]].toFixed(5)
 const face={smile:weight('Smile'),left:weight('Blink')+weight('BlinkL'),right:weight('Blink')+weight('BlinkR'),crease:weight('DimpleL'),press:weight('LipPress')}
 return {centre,sight,route,face}
 })
 result.push(frames.map(({centre,sight,route,face},j)=>({face,
 partner:deg(sight,frames[1-j].centre.clone().sub(centre)),path:deg(sight,route)
 })))
 }
 return result
 },start))
 }
 await page.evaluate(()=>lake.layer.director.end())
 const summary=['Neil','Rohan'].map((name,j)=>({name,
 maxCloseUpSmile:Math.max(...samples.slice(j?375:300,j?450:375).map(p=>p[j].face.smile)),
 maxCloseUpCrease:Math.max(...samples.slice(j?375:300,j?450:375).map(p=>p[j].face.crease)),
 peakBlink:Math.max(...samples.map(p=>p[j].face.left)),
 minPartnerDegrees:Math.min(...samples.map(pair=>pair[j].partner)),
 maxPathDegrees:Math.max(...samples.map(pair=>pair[j].path)),
 nearPartner:samples.filter(pair=>pair[j].partner<25).length}))
 const report={id,frames:samples.length,summary,method:'3D angle in degrees between averaged world eye axes and either the other eye midpoint or the walk direction. Frame index at 30 fps, Neil then Rohan.',samples}
 writeFileSync('evidence/glide/attention.json',JSON.stringify(report))
 console.log(id,samples.length,summary)
 assert.deepEqual(errors,[])
 assert.equal(samples.length,900)
 assert(summary.every(x=>!x.nearPartner&&x.maxPathDegrees<32&&x.maxCloseUpSmile>.24&&x.maxCloseUpCrease>.11&&x.peakBlink>.98))
 assert(samples.every(pair=>!pair.every(x=>x.face.left>.5)))
}finally{await browser.close();server.close()}
