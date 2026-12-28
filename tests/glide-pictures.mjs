import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {serve} from '../tools/serve.mjs'
import {materials} from './materials.mjs'
const earlier=process.argv.includes('--before'),test=process.argv.includes('--candidate')
const dir='evidence/glide/'+(earlier?'before':test?'test':'after')+'/'
fs.mkdirSync(dir,{recursive:true})
const s=serve(0,'/',earlier?'checkpoints/a35d45229b47/web':test?'tmp/candidate':'dist/web')
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errs=[]
 p.on('pageerror',e=>{errs.push(e.message);console.error(e.message)})
 await p.goto('http://127.0.0.1:'+s.address().port+'/')
 await materials(p)
 await p.evaluate(()=>lake.layer.family.ready.then(()=>true))
 const info=await p.evaluate(battery=>{if(battery)lake.s.settings.battery=true;lake.layer.director.begin('Brothers',3840,2160);return {id:lake.build,hits:lake.cache,boot:lake.boot,loaded:lake.loaded,battery:!!lake.s.settings.battery}},!earlier)
 const marks={}
 for(const n of [75,210,337,412,520,675,825]){
 const {image,cam}=await p.evaluate(n=>{
 lake.layer.director.draw(n/30)
 const v=lake.viewer,c=v.camera
 return {image:v.canvas.toDataURL('image/jpeg',.977).split(',')[1],cam:[v.canvas.width,v.canvas.height,...c.position.toArray(),...c.quaternion.toArray(),c.fov]}
 },n)
 assert.deepEqual(cam.slice(0,2),[3840,2160])
 marks[n]=cam
 fs.writeFileSync(dir+n+'.jpg',Buffer.from(image,'base64'))
 }
 await p.evaluate(()=>lake.layer.director.end())
 assert.deepEqual(errs,[])
 fs.writeFileSync(dir+'shots.json',JSON.stringify({...info,marks},null,2))
 console.log(info)
 if(!earlier)assert.deepEqual(marks,JSON.parse(fs.readFileSync('evidence/glide/before/shots.json')).marks)
}finally{await browser.close();s.close()}
