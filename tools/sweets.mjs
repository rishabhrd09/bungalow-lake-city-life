// Three continuous camera tests of the same 12-second interaction. Render with
// the bundled actors and the game clock. No change to installed user saves.
import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {serve} from './serve.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync as run} from 'node:child_process'
const root=resolve(process.argv.includes('--candidate')?'tmp/candidate':'dist/web')
const server=serve(0,'/',root)
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const p=await browser.newPage({viewport:{width:1280,height:720}})
const proof=process.argv.includes('proof')
const errors=[]
try{
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.waitForFunction(()=>window.lake,null,{timeout:90000})
 const build=await p.evaluate(async()=>{
 const {layer:l,viewer:v,city:c}=lake
 await c.compressedTexturesReady
 l.go('home');lake.choose(5);lake.menu()
 c.setPhotorealCinemaMode(true)
 c.diwaliAvatars.group.visible=false
 v.renderer.setPixelRatio(1);v.renderer.setSize(1920,1080,false);v.composer.setSize(1920,1080);v.camera.aspect=16/9
 return lake.build
 })
 const out='films/Transfer/'+build+'/'
 for(const grade of ['day','golden','dusk']){
 const dir=out+grade+'/'
 fs.mkdirSync(dir,{recursive:true})
 await p.evaluate(grade=>{
 const {s,viewer:v}=lake
 s.journal={exchange:0,box:'Ira',step5:2,host:false,shadow:13}
 s.tick=0;v.setGrade(grade)
 },grade)
 const marks=[0,60,125,190,222,240,254,285,340,359]
 const samples=[]
 for(let i=0;i<360;i++){
 const name=dir+String(i).padStart(3,'0')+'.jpg'
 const need=(!proof||marks.includes(i))&&!fs.existsSync(name)
 const frame=await p.evaluate(([i,need])=>{
 const {s,layer:l,viewer:v,city:c}=lake
 const timer=i*2
 while(s.tick<timer){l.tick();s.tick++}
 const time=i/30,u=Math.min(1,Math.max(0,(time-3)/4))
 const focus=u*u*(3-2*u)
 v.time=15+time
 const cam=v.camera
 cam.position.set(2.75-.42*focus,1.22-.095*focus,.82-.62*focus)
 cam.fov=38
 cam.lookAt(2.76-.116*focus,1.035-.002*focus,-1.02)
 cam.updateProjectionMatrix()
 c.syncForCapture(v.time)
 c.diwaliAvatars.group.visible=false
 l.family.frame(1/30)
 if(need){
 v.updateLights(true);v.renderer.shadowMap.needsUpdate=true;v.composer.render(1/30)
 }
 return {i,owner:s.journal.box,tick:s.journal.exchange,center:l.family.sweets.position.toArray(),eye:cam.position.toArray(),jpg:need?v.canvas.toDataURL('image/jpeg',.946).split(',')[1]:null}
 },[i,need])
 if(frame.jpg)fs.writeFileSync(name,Buffer.from(frame.jpg,'base64'))
 delete frame.jpg
 assert.equal(frame.owner,i<240?'Ira':'Zoya')
 assert.equal(frame.tick,2*i)
 samples.push(frame)
 }
 run('magick',['montage',...marks.map(i=>dir+String(i).padStart(3,'0')+'.jpg'),'-font','/System/Library/Fonts/Helvetica.ttc','-tile','5x2','-geometry','335x+1+1',out+grade+'.jpg'])
 if(!proof){
 const mp4=out+grade+'.mp4'
 run('ffmpeg',['-v','error','-y','-framerate','30','-i',dir+'%03d.jpg','-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',mp4])
 const data=JSON.parse(run('ffprobe',['-v','error','-show_streams','-of','json',mp4]))
 assert.equal(data.streams.length,1)
 const [s]=data.streams
 assert.deepEqual([s.width,s.height,+s.nb_frames,+s.duration],[1920,1080,360,12])
 run('ffmpeg',['-v','error','-xerror','-i',mp4,'-f','null','-'])
 fs.writeFileSync(out+grade+'.json',JSON.stringify({build,grade,samples,streams:data.streams},null,2))
 }
 console.log(build,grade,proof?'proof':'decoded')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}
