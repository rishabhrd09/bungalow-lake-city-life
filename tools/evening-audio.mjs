// Home, 48 kHz. Original plucked strings and dish / clay-lamp transients.
// Only the listening copy gets a soundtrack. Leave the silent edit untouched.
import {execFileSync as run} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir='films/Home/',rate=48000,seconds=30,length=rate*seconds
const project=JSON.parse(fs.readFileSync(dir+'master-project.json'))
assert.equal(project.build,JSON.parse(fs.readFileSync('dist/web/build.json')).id)
const stereo=new Float32Array(length*2),events=[]
let seed=112806
const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1)
const tau=2*Math.PI
function tone(at,hz,volume,duration,pan,kind){
 events.push({at,hz,kind,volume,duration,pan})
 const from=Math.round(at*rate),end=Math.min(length,from+Math.floor(duration*rate))
 const string=kind==='string'
 let colour=0
 for(let i=from;i<end;i++){
 const t=(i-from)/rate
 colour+=.31*(noise()-colour)
 const w=hz*t*tau
 const amp=volume*Math.exp(-t*5/duration)*Math.min(1,t*(string?122:1800))
 const harmonics=string?
 Math.sin(w+.004*Math.sin(w*.003))+.46*Math.sin(2.002*w)*Math.exp(-3*t)+.21*Math.sin(w*3.01)*Math.exp(-2*t)+.15*Math.sin(4.008*w)*Math.exp(-8*t)+.21*colour*Math.exp(-50*t):
 .65*Math.sin(w)+.32*Math.sin(w*2.684)+.17*Math.sin(w*4.823)+1.28*colour*Math.exp(-71*t)
 const s=amp*harmonics
 stereo[i*2]+=s*(1-pan);stereo[i*2+1]+=s*(1+pan)
 }
}
for(let channel=0;channel<2;channel++){
 let low=0,high=0
 for(let i=0;i<length;i++){
 const t=i/rate,n=noise(),outside=Math.max(0,Math.min(1,(t-14.5)*2))
 low+=.012*(n-low);high+=.14*(n-high)
 const air=(.071*low+.011*high)*(.82+.16*Math.sin(t*1.8+channel))
 const crickets=.0028*Math.pow(Math.max(0,Math.sin(t*31)),6)*Math.sin(tau*3175*t+Math.sin(11*t))*outside
 stereo[2*i+channel]=air+crickets
 }
}
// Roti, katori and a steel tumbler at the table.
for(const [time,n,side] of [[.57,914,-.35],[1.99,1410,.28],[2.08,1830,.28],[4.31,996,-.44],[5.85,1282,.39],[7.22,1550,-.2],[9.28,864,.28],[10.54,999,-.13],[13.21,1811,.35],[13.32,1335,.35]]){
 tone(time,n,.074,.47,side,'steel')
 tone(time+.027,n*.59,.044,.14,side,'ceramic')
}
for(let i=0;i<7;i++)tone(15.64+i*.24,315+i*14,.026,.12,(i-3)*.16,'wick')
// A soft answer on the veranda, with a separate held bass voice.
const note=(at,midi,gain=.102,d=2.38,pan=.13)=>tone(at,440*2**((midi-69)/12),gain,d,pan,'string')
for(const [t,n] of [[0,50],[3.75,45],[7.5,47],[11.25,45],[15,50],[18.75,43],[22.5,45],[26.25,50]]){
 note(t,n,.104,4.3,-.25);note(t+.024,n+12,.055,3.1,.19)
}
for(const [t,n] of [[.3,69],[.92,71],[1.54,74],[2.84,76],[3.49,74],[4.06,71],[5.22,69],[6.49,66],[7.94,64],[8.44,66],[9.69,69],[11.55,71],[12.22,69],[13.48,64],[15.1,62],[16.35,66],[16.96,69],[17.58,74],[18.89,79],[19.5,78],[20.13,76],[21.4,74],[22.66,71],[23.3,69],[23.9,66],[25.17,64],[26.38,62],[26.44,69],[26.51,74]])note(t,n,.11,2.93)
for(const [ms,level] of [[43,.14],[83,.103],[157,.072],[236,.04]]){
 const delay=Math.round(ms*rate/1000)*2
 for(let i=delay;i<stereo.length;i++)stereo[i]+=level*stereo[(i-delay)^1]
}
const buffer=Buffer.alloc(4*length)
let peak=0
for(let i=0;i<stereo.length;i++){
 const t=i/(rate*2),sample=Math.tanh(1.66*stereo[i])*Math.min(1,t*3,(seconds-t)*1.2)
 peak=Math.max(peak,Math.abs(sample));buffer.writeInt16LE(Math.round(32767*sample),2*i)
}
assert(peak<.96&&peak>.1)
const encode=(args,input)=>run('ffmpeg',['-v','error','-y',...args],{input})
encode(['-f','s16le','-ar','48000','-ac','2','-i','pipe:0','-c:a','flac',dir+'evening.flac'],buffer)
if(process.argv.includes('--mix'))process.exit()
encode(['-i',dir+'master.mp4','-i',dir+'evening.flac','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',dir+'review.mp4'])
const streams=JSON.parse(run('ffprobe',['-v','error','-of','json','-show_streams',dir+'review.mp4'])).streams
assert.equal(streams.length,2)
assert.equal(streams[1].sample_rate,'48000');assert.equal(streams[1].channels,2)
assert.equal(+streams[0].nb_frames,900)
assert(streams.every(s=>Math.abs(+s.duration-30)<.02))
encode(['-xerror','-i',dir+'review.mp4','-f','null','-'])
fs.writeFileSync(dir+'foley.json',JSON.stringify({build:project.build,rate,seconds,peak,events,streams},null,2))
console.log(events.length,'events, peak',peak)
