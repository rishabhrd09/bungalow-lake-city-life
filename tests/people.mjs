import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome'})
const p=await browser.newPage({viewport:{width:1440,height:980}}),errors=[]
const report={build:JSON.parse(fs.readFileSync('dist/web/build.json')).id,errors,checked:[]}
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,380))})
try{
 await p.goto(pathToFileURL(resolve('evidence/people.html')).href)
 const names=await p.locator('nav button').allTextContents()
 assert.equal(names.length,10)
 const paths=new Set()
 for(const target of ['web','mac']){
 await p.locator('select').selectOption(target)
 for(const [i,n] of names.entries()){
 await p.getByRole('button',{name:n,exact:true}).click()
 for(const id of ['face','attire']){
 await p.locator('#'+id).click()
 const loaded=await p.evaluate(async()=>{
 const all=Array.from(document.images)
 await Promise.all(all.map(img=>img.decode()))
 return all.map(img=>[img.getAttribute('src'),img.naturalWidth,img.naturalHeight])
 })
 assert(loaded[1][0].startsWith(target+'/'+id+'-'))
 for(const [url,w,h] of loaded){
 assert.deepEqual([w,h],[680,820]);paths.add(url)
 }
 if(i===0&&id==='face'&&target==='web')await p.screenshot({path:'evidence/book.jpg',quality:90})
 }
 report.checked.push([target,n])
 }
 }
 assert.equal(paths.size,76)
 report.stills=paths.size
 await p.getByRole('button',{name:'Rohan'}).click()
 await p.locator('#shot').click()
 await p.waitForFunction(()=>{const v=document.querySelector('video');return v.paused&&Math.abs(v.currentTime-14.96)<.06},null,{timeout:12000})
 await p.locator('#all').click()
 await p.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&v.currentTime<2&&v.currentTime>.12})
 await p.setViewportSize({width:390,height:800})
 await p.getByRole('button',{name:'Neil'}).click()
 await p.locator('#face').click()
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.screenshot({path:'evidence/book-phone.jpg',quality:90,fullPage:true})
 assert.deepEqual(errors,[])
 console.log('All 76 images, 20 resident selections, shot, full playback start and narrow layout verified')
}finally{fs.writeFileSync('evidence/book.json',JSON.stringify(report,null,2));await browser.close()}
