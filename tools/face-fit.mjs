// Scale the measured excursion from neutral for each half of the face.
// Only normalized expression curves are required by the game.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=n=>JSON.parse(readFileSync('art/facial/'+n+'.json'))
const sm=read('smiling'),bl=read('blinking')
assert.equal(sm.frames.length,100);assert.equal(bl.frames.length,175)
const clamp=x=>Math.min(1,Math.max(0,x))
const channels=['mouthSmileLeft','mouthSmileRight','mouthDimpleLeft','mouthDimpleRight','mouthPressLeft','mouthPressRight','eyeSquintLeft','eyeSquintRight','browDownLeft','browDownRight','mouthShrugLower','jawOpen']
const tracks=channels.map(name=>{
 const j=sm.channels.indexOf(name)
 assert(j!==-1)
 const a=sm.frames.map(r=>r[j])
 const samples=a.map((v,i)=>[1,2,3,2,1].reduce((s,w,k)=>s+w*a[Math.max(0,Math.min(99,i+k-2))],0)/9)
 const min=Math.min(...samples),max=Math.max(...samples)
 assert(max>min)
 return samples.map((v,i)=>Math.round(1000*clamp((v-min)/(max-min))*clamp(i/14)*clamp((99-i)/10)))
})
const smiles=sm.frames.map((_,i)=>tracks.map(t=>t[i]))
const centers=[39,69,79,90,99,157]
const blinks=centers.map(center=>{
 const seq=bl.frames.slice(center-4,center+6)
 return seq.map((r,i)=>['eyeBlinkLeft','eyeBlinkRight'].map(side=>{
 const j=bl.channels.indexOf(side),peak=Math.max(...seq.map(a=>a[j]))
 const baseline=seq[0][j]+(seq.at(-1)[j]-seq[0][j])*i/9
 return Math.round(1000*clamp((r[j]-baseline)/(peak-baseline)))
 }))
})
writeFileSync('src/actors/expressions.json',JSON.stringify({credit:'Clément Bucco-Lechat · Smiling and Blinking (2014) · CC BY-SA 3.0 · normalized motion curves',channels,centers,smiles,blinks}))
