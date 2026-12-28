// Original synthesized sound effects for the timing review. No sampled voices or recordings.
import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'
const out='films/Pilot/',rate=48000,seconds=240
const samples=new Float32Array(rate*seconds*2)
let seed=81294
function noise(){
 seed=(1664525*seed+1013904223)>>>0
 return seed/2147483648-1
}
const events=[]
function ring(at,volume,freq,tail,pan,kind){
 events.push({at,volume,freq,tail,pan,kind})
 const count=Math.min(Math.floor(tail*6*rate),samples.length/2-Math.round(at*rate))
 let avg=0
 for(let n=0;n<count;n++){
 const t=n/rate,a=freq*Math.PI*2*t
 avg+=.45*(noise()-avg)
 const hit=avg*Math.exp(-t*93)*1.66
 const body=Math.sin(a)+.32*Math.sin(a*2.71)+.13*Math.sin(a*4.12)
 const x=(hit+body*Math.exp(-t/tail))*volume*Math.min(1,t*850)
 const i=Math.round(at*rate+n)*2
 samples[i]+=x*(1-pan);samples[i+1]+=x*(1+pan)
 }
}
const tap=(at,pan=.08)=>{ring(at,.132,247,.059,pan,'teak');ring(at,.046,776,.042,pan,'tap')}
for(const t of [.90,1.55,3.65]){ring(t,.074,1130,.129,-.11,'tin');ring(t,.043,2273,.079,.11,'button')}
for(const t of [213.26,214.17,220.44])tap(t)
for(let i=0;i<6;i++){
 ring(63.45+i*.825,.049,1280,.06,-.23,'brass')
 ring(83.54+i*.99,.054,1110,.078,.18,'brass')
 ring(190.56+i*.99,.05,1390,.064,-.11,'brass')
}
for(let i=0;i<5;i++)ring(108+1.6*(i+.86),.132,208,.062,-.17,'soft feed')
ring(139.35,.118,337,.039,.11,'edge')
ring(143.36,.049,1484,.14,.17,'sixth button')
for(const t of [166,202.9])for(const [freq,level,damp] of [[432,.05,1.62],[1083,.019,1.44],[1352,.013,1.16]])ring(t,level,freq,damp,-.19,'tower bell')
for(const [start,end,interval,pan] of [[5.3,9.4,.65,-.1],[24.2,29.88,.42,.22],[30,48,.49,-.14],[30.23,48,.59,.17],[97.53,102.4,.51,.2],[129.7,133.6,.53,-.2],[174,181.82,.53,.18],[174.13,181.7,.52,-.17],[233,237.93,.35,.17],[233.2,237.51,.34,-.17]]){
 for(let at=start;at<end;at+=interval)ring(+at.toFixed(4),.028+noise()*.004,88+noise()*17,.049,pan,'footfall')
}
for(const [i,title] of ['contacts','air'].entries()){
 if(i){
 samples.fill(0)
 for(const channel of [0,1]){
 let bass=0,treble=0
 for(let n=0;n<samples.length/2;n++){
 const t=n/rate,white=noise()
 bass+=.018*(white-bass);treble+=.24*(white-treble)
 const outside=t>=24&&t<=50||t>=97&&t<=206||t>225
 const wind=.62+.25*Math.sin(t*1.28)+.13*Math.sin(t*.42+channel*.1)
 const level=(outside?.051:.014)*Math.min(1,t*.53,(240-t)*.52)
 samples[n*2+channel]=(bass*2.1+treble*.083)*wind*level
 }
 }
 }
 const pcm=Buffer.alloc(samples.length*2)
 for(let n=0;n<samples.length;n++)pcm.writeInt16LE(Math.round(Math.tanh(samples[n])*32767),n*2)
 run('ffmpeg',['-v','error','-y','-f','s16le','-ar',String(rate),'-ac','2','-i','pipe:0','-c:a','flac',out+title+'.flac'],{input:pcm})
}
fs.writeFileSync(out+'foley.json',JSON.stringify({rate,seconds,seed:81294,events},null,2))
