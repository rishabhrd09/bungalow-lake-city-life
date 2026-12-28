import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,decode} from '../src/game/save.js'
import {everyday,available} from '../src/game/day.js'
import {outfit} from '../src/actors/brothers.js'
test('retired activities resume in town without deleting the journal',()=>{
 for(const mode of [1,2,3,4,5,8]){
 const s=fresh()
 s.mode=mode;s.returnMode=4;s.journal={lastBall:'Ira',step2:7}
 const old=structuredClone(s.journal)
 const now=everyday(decode(JSON.stringify(s)))
 assert.equal(now.mode,0);assert.equal(now.returnMode,0)
 assert.equal(now.life.lead,'Neil');assert.deepEqual(now.journal,old)
 assert(!available.includes(mode))
 }
})
test('family state and a classroom sketch round-trip, invalid records are rejected',()=>{
 const s=everyday(fresh()),read=life=>decode(JSON.stringify({...s,life}))
 Object.assign(s.life,{lead:'Rohan',dinner:1,diwali:1,company:true,chalk:[[0,0,1,959,399],[2,550,242]]})
 assert.deepEqual(read(s.life).life,s.life)
 for(const change of [{lead:'Ira'},{dinner:2},{diwali:-1},{company:0},{chalk:[[4,92,99]]},{chalk:[[0,12]]},{chalk:[[0,4,401]]},{chalk:new Array(97).fill([1,2,3])}]){
 assert.throws(()=>read({...s.life,...change}),/family/)
 }
})
test('clothes follow the venue, with priority for the family celebration',()=>{
 assert.equal(outfit('Neil',false,true),'school')
 assert.equal(outfit('Neil',true,true),'festival')
 assert.equal(outfit('Rohan',false,false),'daily')
 assert.equal(outfit('Aarav',false,false),'weekday')
})
