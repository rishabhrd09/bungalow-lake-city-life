import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const catalogue=JSON.parse(fs.readFileSync('films/catalog.json'))
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1200,height:960}})
try{
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto(pathToFileURL(resolve('films/index.html')).href)
 const clips=await page.evaluate(async()=>{
  const results=[]
  for(const v of document.querySelectorAll('video')){
   await new Promise((done,fail)=>{
    const timer=setTimeout(()=>fail(Error('Timeout '+v.src)),25000)
    v.onerror=()=>fail(Error(v.src))
    v.onloadedmetadata=()=>{v.currentTime=v.duration*.52}
    v.onseeked=()=>{clearTimeout(timer);done()}
    v.preload='metadata'
    v.load()
   })
   results.push({src:v.getAttribute('src'),width:v.videoWidth,height:v.videoHeight,duration:v.duration,seek:v.currentTime})
  }
  return results
 })
 assert.equal(clips.filter(c=>Math.max(c.width,c.height)===3840).length,13)
 assert.equal(catalogue.length,clips.length)
 assert.equal(new Set(clips.map(c=>c.src)).size,catalogue.length)
 for(const clip of clips){
  const expected=catalogue.find(c=>clip.src===c.name+'/'+c.file+'.mp4')
  assert(expected,clip.src)
  assert.equal(clip.width,expected.width)
  assert.equal(clip.height,expected.height)
  assert(Math.abs(clip.duration-expected.seconds)<.05)
  assert(Math.abs(clip.seek-expected.seconds*.52)<.05)
 }
 const captions={}
 for(const label of ['हिन्दी','Off','English']){
 await page.getByRole('button',{name:label,exact:true}).click()
 captions[label]=await page.evaluate(()=>[...document.querySelector('#pilot').textTracks].filter(t=>t.mode==='showing').flatMap(t=>[...t.activeCues].map(c=>c.text)))
 }
 assert.deepEqual(captions.Off,[])
 assert.deepEqual(captions.English,['The last one’s yours.'])
 assert.deepEqual(captions['हिन्दी'],['आख़िरी वाली तेरी।'])
 const links=await page.locator('[src],a,[poster]').evaluateAll(elements=>elements.flatMap(e=>[e.src,e.href,e.poster].filter(Boolean)))
 for(const url of links){assert(url.startsWith('file:'));assert(fs.existsSync(new URL(url)),url)}
 assert.deepEqual(errors,[])
 await page.screenshot({path:'evidence/screening.jpg',quality:89})
 fs.writeFileSync('evidence/screening.json',JSON.stringify({chrome:browser.version(),errors,clips,captions,localLinks:links.length},null,2))
 console.log(clips.length+' successful seeks, '+links.length+' local files checked')
}finally{await browser.close()}
