import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {express,lidPair,response} from '../src/actors/reactions.js'
test('Tracking records include both source takes and retain blink and smile asymmetry',()=>{
 for(const [take,count] of [['smiling',100],['blinking',175]]){
 const track=JSON.parse(readFileSync('art/facial/'+take+'.json'))
 assert.equal(track.frames.length,count)
 assert.equal(track.fps,30)
 assert(track.frames.every(r=>r.length===25&&r.every(x=>x>=0&&x<=10000)))
 }
 for(const name of ['Neil','Rohan']){
 let blink=0,side=0,max=0,press=0
 for(let i=0;i<900;i++){
 const t=i/30,lids=lidPair(name,t),shape={Smile:0,LipCornerL:0,LipCornerR:0,LipPress:0,CheekL:0,CheekR:0,BrowL:0,BrowR:0,Squint:0,Ah:0}
 express(shape,name,t,0,lids)
 assert(Object.values(shape).every(Number.isFinite))
 assert(Math.abs(shape.Blink+shape.BlinkL-lids[0])<1e-8&&Math.abs(shape.Blink+shape.BlinkR-lids[1])<1e-8)
 blink=Math.max(blink,shape.Blink)
 side=Math.max(side,shape.BlinkL,shape.BlinkR)
 if((name==='Neil'?t>=10&&t<12.5:t>=12.5&&t<15)){
 max=Math.max(max,shape.Smile);press=Math.max(press,shape.LipPress)
 }
 }
 assert(blink>.96&&side>.03&&max>.22&&press>.16)
 }
 assert(response('Neil',11.1)&&!response('Rohan',11.1))
})
