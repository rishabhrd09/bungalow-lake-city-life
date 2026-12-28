import {dinnerTake} from './dinner-take.mjs'
import {chromium} from 'playwright'
import {serve} from './serve.mjs'
import {execFileSync as run} from 'node:child_process'
import {projects} from '../src/cinema/projects.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const [stage,...names]=process.argv.slice(2)
assert(['master','proof','motion'].includes(stage)&&names.length>0&&names.every(n=>Object.hasOwn(projects,n)))
const take=process.env.LAKE_TAKE
if(take)assert(/^[a-zA-Z0-9_-]{1,45}$/.test(take))
if(process.env.LAKE_PILOT_CHECKPOINT)assert(take)
if(process.env.LAKE_SIDE_AISLE)assert(take&&names.length===1&&names[0]==='Supper')
const checkpoint=process.env.LAKE_PILOT_CHECKPOINT?'476bf161d8a0':process.env.LAKE_WINTER_CHECKPOINT?'d210ca1ac903':null
if(checkpoint)assert(take)
const server=checkpoint?serve(0,'/','checkpoints/'+checkpoint+'/web'):serve(0,'/',process.env.LAKE_PROOF==='1'&&stage==='proof'?'tmp/candidate':'dist/web')
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const proof=stage==='proof',full=stage==='master'
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,600));console.error(errors.at(-1))}})
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
 await page.waitForFunction(expected=>window.lake&&lake.city.compressedTextures.getStats().adopted===expected,checkpoint?64:60,{timeout:100000})
 const build=await page.evaluate(()=>lake.build)
 for(const name of names){
 const pilot=name==='Pilot',project=projects[name],{frames,fps,cuts}=project
 const [w,h]=(pilot||project.wide)?(full||proof&&process.env.LAKE_UHD==='1'?(process.env.LAKE_PILOT_CHECKPOINT?[1920,1080]:[3840,2160]):[640,360]):full?[2160,3840]:[360,640]
 const dir=(take?'films/takes/'+take+'/':'films/')+name+'/',base=dir+stage,folder=base+'-frames/'
 fs.mkdirSync(folder,{recursive:true})
 const file=i=>folder+String(i).padStart(4,'0')+'.jpg'
 const critical=({Pilot:[22,37,88,5290,71,1390,2080,2870,2968,3327,3452,3697,4690,5340],Chase:[528,662,741],Supper:[441,542,680],Breeze:[55,80,647]})[name]||[]
 const contact=[...new Set(critical.flatMap(i=>Array.from({length:9},(_,n)=>i+n-4)))]
 const samples=cuts.flatMap(([a,b])=>[0,.25,.5,.75,1].map(f=>a+Math.round((b-a)*f)))
 const state=()=>page.evaluate(()=>[lake.s.mode,JSON.stringify(lake.s.journal),lake.viewer.gradeName,lake.city.getWinterSnowState().citySnowMode,lake.capturing||false,lake.viewer.camera.aspect])
 const before=await state(),config={name,...project,w,h,build,seed:81294,contact,samples}
 if(!proof&&fs.existsSync(base+'-project.json')){
 const old=JSON.parse(fs.readFileSync(base+'-project.json'))
 assert.equal(old.build,build,'Use the same build to resume');assert.equal(old.w,w);assert.equal(old.h,h)
 }
 fs.writeFileSync(base+'-project.json',JSON.stringify(config,null,2))
 await page.evaluate(([name,w,h])=>lake.layer.director.begin(name,w,h),[name,w,h])
 if(process.env.LAKE_SIDE_AISLE)await page.evaluate(dinnerTake)
 const cameras=[]
 try{
 for(let i=0;i<frames;i++){
 if(proof&&!samples.includes(i)&&!contact.includes(i))continue
 if(!proof&&fs.existsSync(file(i)))continue
 const data=await page.evaluate(([time,quality])=>{
 lake.layer.director.draw(time)
 const c=lake.viewer.camera
 return {jpg:lake.viewer.canvas.toDataURL('image/jpeg',quality).split(',')[1],cam:[...c.position.toArray(),...c.quaternion.toArray(),c.fov,lake.viewer.gradeName]}
 },[i/fps,full?.977:.9])
 if(samples.includes(i))cameras.push([i,...data.cam])
 const bytes=Buffer.from(data.jpg,'base64')
 assert(bytes.length>1500&&bytes.readUInt16BE(bytes.length-2)===0xffd9)
 fs.writeFileSync(file(i)+'.part',bytes);fs.renameSync(file(i)+'.part',file(i))
 if(i%150===0)console.log(new Date().toISOString(),build,name,stage,i)
 }
 }finally{await page.evaluate(()=>lake.layer.director.end())}
 assert.deepEqual(await state(),before);assert.deepEqual(errors,[])
 if(proof)fs.writeFileSync(base+'-cameras.json',JSON.stringify(cameras))
 const sheet=(list,n,out,width)=>run('magick',['montage','-font','/System/Library/Fonts/Helvetica.ttc',...list.map(file),'-tile',n+'x','-geometry',width+'x+1+1',out+'.jpg'])
 if(pilot){for(let i=0;i<3;i++)sheet(samples.slice(60*i,60*i+60),5,base+'-sheet'+i,225)}
 else sheet(samples,5,base+'-sheet',project.wide?278:155)
 if(contact.length)sheet(contact,9,base+'-contacts',115)
 if(!proof){
 run('ffmpeg',['-v','error','-y','-framerate',String(fps),'-i',folder+'%04d.jpg','-an','-c:v','libx264','-preset','fast','-crf',full?'15':'19','-pix_fmt','yuv420p','-movflags','+faststart',base+'.mp4'])
 const probe=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',base+'.mp4']))
 fs.writeFileSync(base+'.json',JSON.stringify(probe,null,2))
 const [s]=probe.streams
 assert(probe.streams.length===1&&s.codec_type==='video'&&s.width===w&&s.height===h&&+s.nb_frames===frames&&s.r_frame_rate===fps+'/1'&&+s.duration===frames/fps)
 if(full)fs.copyFileSync(file(project.pick),dir+'thumbnail.jpg')
 }
 console.log(name,stage,'restored and verified')
 }
}finally{await browser.close();server.close()}
