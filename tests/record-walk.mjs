import {chromium} from 'playwright'
import fs from 'node:fs'
import {serve} from '../tools/serve.mjs'
import {execFileSync} from 'node:child_process'
const server=serve(0),browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
const win=process.argv.includes('snow')
const escort=process.argv.includes('companion')
const file='evidence/'+(process.argv.includes('second')?'second-':'')+(escort?'companion':win?'snow':'dry')+'-walk'
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>console.error(e.message));p.on('console',m=>console.log(m.text().slice(0,160)))
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.waitForFunction(()=>window.lake,null,{timeout:80000})
 await p.evaluate(()=>lake.city.compressedTexturesReady)
 await p.evaluate(([win,escort])=>{
 lake.choose(escort?1:3);lake.layer.go('home')
 if(escort){lake.s.journal.step1=2;lake.s.journal.companion='Nani';lake.layer.render()}
 lake.city.cycleAvatarCamera(win?'fp':'ots')
 if(win)lake.city.setWinterSnowCityMode(true,{instant:true})
 lake.viewer.walker.yaw=Math.PI
 lake.viewer.setGrade(escort?'golden':'day')
 },[win,escort])
 await p.waitForTimeout(1300)
 const out=fs.createWriteStream(file+'.webm')
 await p.exposeFunction('writeVideo',s=>out.write(Buffer.from(s,'base64')))
 await p.evaluate(()=>{
 const v=document.getElementById('city'),ctx=document.createElement('canvas').getContext('2d')
 ctx.canvas.width=1280;ctx.canvas.height=720
 const r=window.rec=new MediaRecorder(v.captureStream(24),{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:5200000})
 window.flushed=Promise.resolve()
 r.ondataavailable=e=>{window.flushed=window.flushed.then(async()=>{const reader=new FileReader();return new Promise(done=>{reader.onload=async()=>{await writeVideo(reader.result.split(',')[1]);done()};reader.readAsDataURL(e.data)})})}
 window.hist=[]
 window.logTimer=setInterval(()=>{const w=lake.viewer.walker;hist.push([performance.now(),...w.position.toArray(),w.yaw,...lake.layer.family.cast.Nani.scene.position.toArray()]);if(hist.length%24===0)console.log(JSON.stringify(hist.at(-1)))},250)
 r.start(1500)
 })
 try{
 const btn=name=>p.getByRole('button',{name,exact:true})
 const act=name=>btn(name).click({timeout:5000})
 await act('Walk the path')
 await btn('Hang the school bag').waitFor({timeout:180000})
 await p.waitForTimeout(2200)
 if(escort){
 await p.waitForTimeout(1600)
 const pos=await p.evaluate(()=>lake.layer.family.cast.Nani.scene.position.toArray())
 console.log('Companion at school',pos)
 if(Math.hypot(pos[0]+60,pos[2]-145)>3)throw Error('Companion missing')
 }else{
 for(const n of ['Hang the school bag','Open the tin','Fold a U-channel',...Array(6).fill('Set down a button'),'Lotus']){await act(n);await p.waitForTimeout(220)}
 await act('Walk the path')
 await btn('Sign beside Zoya').waitFor({timeout:80000})
 await p.waitForTimeout(2800)
 await act('Sign beside Zoya')
 console.log('Palace reached')
 }
 }finally{
 const info=await p.evaluate(async()=>{clearInterval(logTimer);await new Promise(done=>{rec.onstop=done;rec.stop()});await window.flushed;return {build:lake.build,hist,exhibit:lake.s.journal.exhibit}})
 fs.writeFileSync(file+'.json',JSON.stringify(info,null,2));await new Promise(r=>out.end(r))
 execFileSync('ffmpeg',['-v','error','-y','-i',file+'.webm','-vf','fps=24,scale=1280:720','-crf','19','-preset','fast','-pix_fmt','yuv420p','-an','-movflags','+faststart',file+'.mp4'])
 }
}finally{await browser.close();server.close()}
