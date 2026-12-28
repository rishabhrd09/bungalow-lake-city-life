import {materials} from './materials.mjs'
import {chromium} from 'playwright'
import {serve} from '../tools/serve.mjs'
import fs from 'node:fs'
const srv=serve(0),browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await browser.newPage()
 p.on('pageerror',e=>console.log(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
 await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.lake,null,{timeout:90000})
 await materials(p)
 const a=await p.evaluate(()=>{
 const {director:d,family:f}=lake.layer,cam=lake.viewer.camera
 d.begin('Kal Bhi? · Sixth ball',960,640)
 const arr=[]
 for(const t of [5,12,28]){
 d.draw(t)
 const actor=f.cast[t===5?'Ira':'Zoya']
 const focus=actor.bones.head.getWorldPosition(cam.position.clone());cam.position.set(.03,.016,.67).applyQuaternion(actor.scene.quaternion).add(focus)
 cam.lookAt(focus);cam.fov=33;cam.updateProjectionMatrix();lake.viewer.composer.render(.043)
 arr.push(lake.viewer.canvas.toDataURL('image/jpeg',.96).split(',')[1])
 }
 const mats=[];f.cast.Ira.scene.traverse(o=>{if(o.isMesh)mats.push([o.name,o.material.name,!!o.material.map])})
 d.end();return {arr,mats}
 })
 console.log(a.mats)
 a.arr.forEach((s,i)=>fs.writeFileSync('tmp/portrait'+i+'.jpg',Buffer.from(s,'base64')))
}finally{await browser.close();srv.close()}
