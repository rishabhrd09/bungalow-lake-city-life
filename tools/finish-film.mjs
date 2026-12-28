// Render a fixed-step replay of the W-held Festival Cup final. The recorded order and
// each interpolated crossing time must agree with the actual game result.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync as run} from 'node:child_process'
import {chromium} from 'playwright'
import {serve} from './serve.mjs'
import {raceStep,grid,profile,nextRound} from '../films/Finish/recorded/riders.js'
const dir='films/Finish/',proof=process.argv.includes('proof'),full=process.argv.includes('master')
const base=dir+(proof?'proof':full?'master':'motion'),folder=base+'-frames/'
const w=full?2160:360,h=full?3840:640
fs.mkdirSync(folder,{recursive:true})
const event=JSON.parse(fs.readFileSync('films/Finish/recorded/results.json'))
const frames=[]
let game=grid('Cup',0,0,false)
const track=profile(2)
for(let round=0;round<3;round++){
 const circuit=profile(round)
 while(!game.result&&game.frame<6000){
 raceStep(game,circuit,{up:true})
 if(round===2)frames.push(game.riders.map(a=>[a.d,a.lane,a.lean,a.spring]))
 }
 assert.deepEqual(game.result,event.rounds[round].order)
 game.riders.forEach((a,i)=>assert(Math.abs(a.done-event.rounds[round].times[i])<1e-8))
 if(round!==2)game=nextRound(game)
}
// Race clock in seconds and camera offset along centreline, laterally and vertically.
// The final shot is an independent fixed camera perpendicular to the timing stripe.
const cuts=[
 [13,18,-6,1.5,1.5,1,58],
 [18,23,8,2,1.3,1,52],
 [23,29,-10,-.9,4.25,2,55],
 [29,35,-8.4,-.6,2.3,2,53],
 [35,43.77,-8,-1,3.2,1,54],
 [43.77,44.045,0,-5.5,5.4,1,56]
]
const path=(d,x,h)=>{
 const m=track.sample(d)
 return [m.x+Math.cos(m.yaw)*x,m.y+h,m.z-Math.sin(m.yaw)*x]
}
function sample(i){
 const k=Math.floor(i/150),u=(i%150)/150
 const [start,end,fore,offset,height,subject,fov]=cuts[k]
 const s=(start+(end-start)*u)*60-1,at=Math.floor(s)
 const poses=frames[at].map((p,n)=>p.map((v,j)=>v+((frames[at+1]||frames[at])[n][j]-v)*(s-at)))
 // The scoring kernel stops integrating a classified rider. Continue the wheels past
 // the line for the camera only, without changing a gate, time, penalty or position.
 poses.forEach((p,n)=>{
 const rider=game.riders[n],elapsed=(s+1)/60-(rider.done-rider.penalty)
 if(elapsed>0){
 p[0]=track.length*2+Math.max(0,rider.v*elapsed-.65*elapsed*elapsed)
 p[2]*=Math.exp(-elapsed*1.8)
 }
 })
 const [d,x]=poses[subject]
 const line=2*track.length
 const eye=k===5?path(line+1.8,offset,height):path(d+fore,x+offset,height)
 const target=k===5?path(line-.58,.2,.68):path(d+(k===1?-.3:.72),x,.86)
 return {poses,eye,target,fov}
}
const review=cuts.flatMap((_,i)=>[0,37,75,112,149].map(n=>n+150*i))
const server=serve(0),browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.waitForFunction(()=>window.lake,null,{timeout:90000})
 await p.evaluate(([r,w,h])=>{
 lake.s.journal.race=r;lake.choose(9);lake.card('Offline replay')
 const v=lake.viewer,render=v.renderer.render.bind(v.renderer)
 v.resized=false;v.renderer.setPixelRatio(1);v.renderer.setSize(w,h,false)
 v.renderer.render=(scene,cam)=>{
 const m=window.shot
 cam.aspect=w/h;cam.position.set(...m.eye);cam.lookAt(...m.target);cam.fov=m.fov;cam.updateProjectionMatrix()
 render(scene,cam)
 }
 },[game,w,h])
 const build=await p.evaluate(()=>lake.build)
 const file=i=>folder+String(i).padStart(4,'0')+'.jpg'
 for(let i=0;i<900;i++){
 if(proof&&!review.includes(i))continue
 if(!proof&&fs.existsSync(file(i)))continue
 const data=await p.evaluate(sample=>{
 window.shot=sample
 const r=lake.s.journal.race
 sample.poses.forEach(([d,lane,lean,spring],k)=>Object.assign(r.riders[k],{d,lane,lean,spring}))
 lake.layer.frame(0)
 return lake.viewer.canvas.toDataURL('image/jpeg',.976).split(',')[1]
 },sample(i))
 fs.writeFileSync(file(i),Buffer.from(data,'base64'))
 if(i%150===0)console.log(i)
 }
 run('magick',['montage','-font','/System/Library/Fonts/Helvetica.ttc',...review.map(file),'-tile','5x6','-geometry','145x258+1+1',base+'-sheet.jpg'])
 fs.writeFileSync(dir+'project.json',JSON.stringify({title:'Nine hundredths at the line',build,cuts,source:event.build,postFinish:'Cinematic coast beyond recorded crossing only, 1.3 m/s² deceleration',controls:'W held, dry track, Myna 320, default assist',rounds:game.rounds,review},null,2))
 if(!proof){
 run('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',folder+'%04d.jpg','-an','-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',base+'.mp4'])
 const probe=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',base+'.mp4']))
 fs.writeFileSync(base+'.json',JSON.stringify(probe,null,2))
 const [stream]=probe.streams
 assert(probe.streams.length===1&&stream.width===w&&stream.height===h&&stream.r_frame_rate==='30/1'&&stream.nb_frames==='900'&&+stream.duration===30)
 if(full)fs.copyFileSync(file(251),dir+'thumbnail.jpg')
 }
}finally{await browser.close();server.close()}
