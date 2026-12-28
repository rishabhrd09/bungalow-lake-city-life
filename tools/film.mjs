import {chromium} from 'playwright'
import {serve} from './serve.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {cuts} from '../src/cinema/director.js'
const qa=process.argv.includes('proof'),full=process.argv.includes('master')
const w=full?2160:360,h=full?3840:640
const server=serve(0),browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const run=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit'})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))})
 page.on('pageerror',e=>console.error(e.message.slice(0,500)))
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
 await page.waitForFunction(()=>window.lake,null,{timeout:90000})
 await page.evaluate(()=>lake.city.compressedTexturesReady)
 for(const [idx,name] of Object.keys(cuts).entries()){
 if(process.argv.includes('one')&&idx||process.argv.includes('two')&&!idx)continue
 const folder='films/'+(idx?'Northern':'Cozy'),base=folder+'/'+(qa?'proof':full?'master':'motion')
 const dir=base+'-frames/'
 fs.mkdirSync(dir,{recursive:true})
 await page.evaluate(([name,w,h])=>lake.layer.director.begin(name,w,h),[name,w,h])
 try{
 for(let i=0;i<900;i++){
 if(qa&&![0,37,75,112,149].includes(i%150))continue
 const file=dir+String(i).padStart(4,'0')+'.jpg'
 if(fs.existsSync(file))continue
 const img=await page.evaluate(([i,full])=>{lake.layer.director.draw(i/30);return lake.viewer.canvas.toDataURL('image/jpeg',full?.98:.91).split(',')[1]},[i,full])
 fs.writeFileSync(file,Buffer.from(img,'base64'))
 if(i%150===0)console.log(name,i)
 }
 }finally{await page.evaluate(()=>lake.layer.director.end())}
 const stills=fs.readdirSync(dir).filter(f=>f.endsWith('.jpg')&&[0,37,75,112,149].includes(parseInt(f)%150)).map(f=>dir+f)
 run('magick',['montage','-font','/System/Library/Fonts/Helvetica.ttc',...stills,'-tile','5x6','-geometry','180x320+1+1',base+'-sheet.jpg'])
 if(!qa){
 run('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',dir+'%04d.jpg','-an','-c:v','libx264','-preset','fast','-crf',full?'15':'19','-pix_fmt','yuv420p','-movflags','+faststart',base+'.mp4'])
 const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',base+'.mp4']))
 fs.writeFileSync(base+'.json',JSON.stringify(probe,null,2))
 const [s]=probe.streams
 if(probe.streams.length!==1||s.codec_type!=='video'||s.width!==w||s.height!==h||s.nb_frames!=='900'||s.r_frame_rate!=='30/1')throw Error('Film verification failed')
 }
 }
}finally{await browser.close();server.close()}
