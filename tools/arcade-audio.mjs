// Local listening copy. Re-simulate the two carrom shots for board-synchronous
// contact times, with original room sounds and footsteps. No external samples.
import {execFileSync as run} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {rack,aimAt,shoot,physics,hz} from '../src/activities/galleria.js'
const dir='films/Gulmohar/',rate=48000,seconds=30,length=rate*seconds
const project=JSON.parse(fs.readFileSync(dir+'master-project.json'))
assert.equal(project.build,JSON.parse(fs.readFileSync('dist/web/build.json')).id)
const stereo=new Float32Array(length*2),events=[]
let seed=81294
const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1)
function hit(at,frequency,decay,gain,pan,type){
 events.push({at,frequency,pan,type,gain})
 const i=Math.round(at*rate)
 for(let n=0;n<Math.min(length-i,decay*rate*6);n++){
 const t=n/rate,phase=2*Math.PI*frequency*t
 const sum=(Math.sin(phase)+.43*Math.sin(2.53*phase)+.12*Math.sin(3.97*phase))*.74+.63*noise()*Math.exp(-t*153)
 const x=gain*Math.min(1,2200*t)*Math.exp(-t/decay)*sum
 stereo[2*(i+n)]+=x*(1-pan);stereo[2*(i+n)+1]+=x*(1+pan)
 }
}
for(let channel=0;channel<2;channel++){
 let low=0,high=0
 for(let i=0;i<length;i++){
 const t=i/rate,n=noise()
 low+=.017*(n-low);high+=.2*(n-high)
 const outside=Math.max(0,Math.min(1,6-t,t+1))+Math.max(0,Math.min(1,t-24))
 const bed=(.018+.055*outside)*(.81+.17*Math.sin(t*1.69)+.11*Math.sin(t*3.34+.08*channel))
 stereo[i*2+channel]=(low*1.77+high*.093)*bed
 }
}
for(let i=0;i<2;i++){
 const stride=i?.733*1.03:1.14,phase=i?1.568:1.56
 let distance=0,last=0
 for(let j=0;j<19.6*rate;j++){
 const t=j/rate,a=t*.105+phase
 distance+=.105*Math.hypot(10.36*Math.cos(a),.72*Math.sin(a))/rate
 const step=Math.floor(distance*2/stride)
 if(step!==last&&t>13.72)hit(t-9,(i?138:89)+noise()*6,.042+(i?0:.011),.052+.008*noise(),i?.27:-.19,'terrazzo')
 last=step
 }
}
for(const t of [2.87,10.1,24.92])for(const [f,g] of [[921,.018],[2080,.008],[2896,.005]])hit(t,f,.35,g,-.29,'door bells')
for(const t of [21.14,22.05,22.21,24.32])for(const f of [1198,1591])hit(t,f,.089,.014,.26,'bowls')
const r=rack();aimAt(r,-.25)
for(let frame=0;frame<180;frame++){
 if(frame===35||frame===113){
 const first=frame===35
 assert(shoot(r,first?-.25:0,first?2:0,first?66:85))
 hit(15+frame/30,461,.032,.15,first?-.22:0,'strike')
 }
 for(let k=0;k<hz/30;k++)physics(r,(f,force)=>{
 if(force<.058)return
 const t=15+frame/30+(k+1)/hz
 hit(t,f,f===182?.068:.022,.156*Math.min(force,1),Math.max(-.45,Math.min(.45,r.coins.at(-1).x)),f===182?'pocket':f===347?'rail':'coin')
 })
}
assert(events.some(x=>x.type==='pocket'))
const buffer=Buffer.alloc(4*length)
let peak=0
for(let i=0;i<stereo.length;i++){
 const t=i/(rate*2)
 const value=Math.tanh(1.41*stereo[i])*Math.min(1,t*2,(30-t)*2.2)
 peak=Math.max(peak,Math.abs(value));buffer.writeInt16LE(Math.round(32767*value),2*i)
}
assert(peak<.96&&peak>.1)
const encode=(args,input)=>run('ffmpeg',['-v','error','-y',...args],{input})
encode(['-f','s16le','-ar','48000','-ac','2','-i','pipe:0','-c:a','flac',dir+'arcade.flac'],buffer)
encode(['-i',dir+'master.mp4','-i',dir+'arcade.flac','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',dir+'review.mp4'])
const streams=JSON.parse(run('ffprobe',['-v','error','-of','json','-show_streams',dir+'review.mp4'])).streams
assert.equal(streams.length,2)
assert.equal(streams[1].sample_rate,'48000');assert.equal(streams[1].channels,2)
assert.equal(+streams[0].nb_frames,900)
assert(streams.every(s=>Math.abs(+s.duration-30)<.02))
encode(['-xerror','-i',dir+'review.mp4','-f','null','-'])
fs.writeFileSync(dir+'foley.json',JSON.stringify({build:project.build,rate,seconds,peak,events,streams},null,2))
console.log(events.length,'events, peak',peak)
