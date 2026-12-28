import {chromium} from 'playwright'
import fs from 'node:fs'
import {serve} from '../tools/serve.mjs'
import {materials} from '../tests/materials.mjs'
const server=serve(0,'/','tmp/candidate'),browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await browser.newPage({viewport:{width:1180,height:700}})
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await materials(p)
 await p.getByRole('button',{name:'Walk together',exact:true}).click()
 console.log(await p.evaluate(()=>{
 const w=lake.viewer.walker,s=[]
 s.push(w.s.radius);const radius=w.s.radius;w.s.radius=0;for(const x of [2.63,2.11,3.15]){
 let prev
 for(let i=810;i<3100;i++){
 const z=i/1000,h=w.groundHeight(w.position.clone().set(x,0,z),.95)
 if(Math.abs(h-prev)>.018||prev===undefined){s.push([x,z,h]);prev=h}
 }}
 w.s.radius=radius;return s}))
}finally{await browser.close();server.close()}
