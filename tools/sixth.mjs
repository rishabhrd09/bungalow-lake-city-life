import {chromium} from 'playwright'
import {serve} from './serve.mjs'
import {execFileSync as run} from 'node:child_process'
import {beats,sixthTitle} from '../src/cinema/sixth.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const proof=process.argv.includes('proof'),dir='films/Sixth/',size=proof?[640,360]:[1920,1080]
const folder=dir+(proof?'draft':'frames')+'/'
const server=serve(0),browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
fs.mkdirSync(folder,{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>console.error(e.message));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,250))})
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.waitForFunction(()=>window.lake,null,{timeout:90000})
 await p.waitForFunction(()=>lake.city.compressedTextures.getStats().adopted===60)
 const build=await p.evaluate(()=>lake.build)
 const state=()=>p.evaluate(()=>[lake.s.mode,JSON.stringify(lake.s.journal),lake.viewer.gradeName,lake.city.getWinterSnowState().citySnowMode,lake.capturing||false])
 const before=await state()
 await p.evaluate(([name,w,h])=>lake.layer.director.begin(name,w,h),[sixthTitle,...size])
 const sample=beats.flatMap(([a,b])=>[0,.25,.5,.75,1].map(x=>Math.floor(a*24+((b-a)*24-1)*x)))
 const critical=[...Array(11)].map((_,i)=>547+i).concat([...Array(44)].map((_,i)=>381+i))
 const file=i=>folder+String(i).padStart(4,'0')+'.jpg'
 try{
 for(let i=0;i<720;i++){
 if(proof&&!sample.includes(i)&&!critical.includes(i))continue
 if(!proof&&fs.existsSync(file(i)))continue
 const img=await p.evaluate(i=>{lake.layer.director.draw(i/24);return lake.viewer.canvas.toDataURL('image/jpeg',.96).split(',')[1]},i)
 fs.writeFileSync(file(i),Buffer.from(img,'base64'))
 }
 }finally{await p.evaluate(()=>lake.layer.director.end())}
 assert.deepEqual(await state(),before)
 const sheet=(frames,cols,name,width)=>run('magick',['montage','-font','/System/Library/Fonts/Helvetica.ttc',...frames.map(file),'-tile',cols+'x','-geometry',width+'x+1+1',dir+name+'.jpg'])
 sheet(sample,5,proof?'preview':'sheet',256)
 sheet(critical,11,'contacts',134)
 fs.writeFileSync(dir+'shots.json',JSON.stringify({build,beats,critical,frames:720,fps:24,restored:true},null,2))
 if(!proof){
 run('ffmpeg',['-v','error','-y','-framerate','24','-i',folder+'%04d.jpg','-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',dir+'rehearsal.mp4'])
 const probe=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',dir+'rehearsal.mp4']))
 fs.writeFileSync(dir+'rehearsal.json',JSON.stringify(probe,null,2));assert.equal(probe.streams.length,1);assert.equal(probe.streams[0].nb_frames,'720')
 }
}finally{await browser.close();server.close()}
