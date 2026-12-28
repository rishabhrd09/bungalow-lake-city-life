// Two brothers by the lake. Original score and synthesized outdoor foley.
// Only the listening copy gets a soundtrack. Leave the silent edit untouched.
import {execFileSync as run} from 'node:child_process'
import {strideFor} from '../src/actors/walk.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const terrace=process.argv.includes('--terrace')
const promenade=process.argv.includes('--promenade')
const dir=terrace?'films/takes/terrace/Brothers/':promenade?'films/takes/promenade/Brothers/':'films/Brothers/',rate=48000,seconds=30,length=rate*seconds
const project=JSON.parse(fs.readFileSync(dir+'master-project.json'))
assert.equal(project.build,JSON.parse(fs.readFileSync('dist/web/build.json')).id)
const stereo=new Float32Array(length*2),events=[]
let seed=terrace?161207:promenade?121606:112806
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
// Place sounds at the actual alternating heel strikes in each five-second
// movement. The close-up reverse cut keeps the same gait phase at 12.5.
function step(at,child,pan,stone){
 const gain=(child?.052:.070)*(1+.15*noise())
 events.push({at,kind:child?'Neil footfall':'Rohan footfall',gain,pan})
 let low=0,mid=0
 for(let i=0;i<10800;i++){
 const f=Math.round(at*rate)+i
 if(f>=length)break
 const t=i/rate,n=noise()
 low+=.043*(n-low)
 mid+=.23*(n-mid)
 const contact=Math.exp(-44*t)*(1-Math.exp(-t*1400))
 const scuff=Math.exp(-(((t-.081)/.034)**2))
 const heel=tau*(child?123:86)*t*(1.13-1.2*t)
 const sound=gain*((.79*Math.sin(heel)+1.91*low+mid*(stone?.77:.51))*contact+.31*mid*scuff)
 stereo[2*f]+=sound*(1-pan);stereo[2*f+1]+=sound*(1+pan)
 }
}
for(const [i,speed] of [1.09,1.23,1.07,1.17,1.06,1.12].entries()){
 for(const [name,first] of [['Neil',.103],['Rohan',.701]]){
 if(terrace&&(i===0||i===5)){
 // The tread phase reaches a new support 0.54 steps before midstance.
 const dir=i===0?1:-1,sign=name==='Neil'?-1:1
 const q=dir*((i===0?.525:3.575)-1.866)/.30-sign*.083/.30+.54
 for(let n=Math.ceil(q);;n++){
 const t=(n-q)*.30/.618
 if(t>=5)break
 step(5*i+t,name==='Neil',sign*dir*.24,true)
 }
 continue
 }
 const stride=strideFor(name,speed),offset=first+i*.26
 for(let n=Math.ceil(offset*2);;n++){
 const t=(n/2-offset)*stride/speed
 if(t>=5)break
 const side=(name==='Neil'?-1:1)*([1,5].includes(i)?-1:1)
 step(t+5*i,name==='Neil',side*.265,i===3)
 }
 }
}
// Distant bird phrases and reflected water. Leave space between them.
for(const [start,pan,pitch] of [[.65,-.4,1],[5.66,.48,.94],[9.14,-.35,1.07],[21.14,-.52,.95],[26.38,.27,1.14]]){
 events.push({at:start,kind:'bird',pan,pitch})
 for(const [delay,hz,sweep] of [[0,2110,2640],[.16,2340,2020],[.37,2590,-3800]]){
 for(let i=0;i<7590;i++){
 const t=i/rate,f=Math.floor((start+delay)*rate)+i
 const v=.012*Math.sin(i*Math.PI/7590)**2*Math.sin(tau*pitch*t*(hz+sweep*t)+.83*Math.sin(61*t))
 stereo[2*f]+=v*(1-pan);stereo[2*f+1]+=v*(1+pan)
 }
 }
}
const note=(at,midi,gain=.081,d=2.54,pan=.13)=>tone(at,440*2**((midi-69)/12),gain,d,pan,'string')
for(const [i,n] of [45,43,40,48,45,41,43,40,41,43,45,45].entries()){
 const at=i*2.5
 note(at,n,.076,3.7,-.18)
 note(at+.039,n+12,.035,2.39,.22)
 if(i!==11)note(at+1.25,n+19,.038,2.6,-.13)
}
// A and E recur on the way out of the garden and again at sunset.
for(const [t,n] of [[.20,64],[.79,69],[1.73,72],[2.72,71],[3.61,67],[4.23,64],[5.57,62],[6.21,64],[7.77,67],[8.38,72],[9.03,76],[10.24,74],[11.12,72],[12.04,69],[13.94,72],[14.55,69],[15.24,67],[15.86,71],[16.78,74],[17.74,76],[18.64,74],[19.24,71],[20.19,72],[21.44,69],[22.72,67],[23.45,64],[24.33,62],[25.35,64],[26.23,69],[27.51,64],[27.59,69],[27.65,72]])note(t,n,.066+.018*noise(),2.65)
if(terrace){
 // A quieter high-string answer under the homecoming.
 for(const [t,n] of [[1.13,76],[2.41,74],[3.59,72],[7.19,71],[8.12,67],[11.92,67],[13.76,64],[18.16,79],[21.15,76],[22.09,74],[25.53,76],[26.71,72],[28.14,69]])note(t,n,.022,2.01,-.26)
}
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
encode(['-f','s16le','-ar','48000','-ac','2','-i','pipe:0','-c:a','flac',dir+'stroll.flac'],buffer)
if(process.argv.includes('--mix'))process.exit()
encode(['-i',dir+'master.mp4','-i',dir+'stroll.flac','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',dir+'review.mp4'])
const streams=JSON.parse(run('ffprobe',['-v','error','-of','json','-show_streams',dir+'review.mp4'])).streams
assert.equal(streams.length,2)
assert.equal(streams[1].sample_rate,'48000');assert.equal(streams[1].channels,2)
assert.equal(+streams[0].nb_frames,900)
assert(streams.every(s=>Math.abs(+s.duration-30)<.02))
encode(['-xerror','-i',dir+'review.mp4','-f','null','-'])
fs.writeFileSync(dir+'foley.json',JSON.stringify({build:project.build,rate,seconds,peak,events,streams},null,2))
console.log(events.length,'events, peak',peak)
