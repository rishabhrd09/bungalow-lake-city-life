import test from 'node:test'
import assert from 'node:assert/strict'
import {everyday} from '../src/game/day.js'
import {fresh,decode} from '../src/game/save.js'
import {remember} from '../src/actors/memory.js'
import {clock} from '../src/game/cadence.js'

test('school sketch survives reload and rejects coordinates outside the board',()=>{
 const s=everyday(fresh())
 s.life.chalk=[[1,0,0,960,400]]
 assert.deepEqual(decode(JSON.stringify(s)).life,s.life)
 s.life.chalk[0][2]=401
 assert.throws(()=>decode(JSON.stringify(s)),/family/)
})
test('a classmate remembers a greeting only once per game day',()=>{
 const s=everyday(fresh())
 for(let i=0;i<2;i++)remember(s,'Zoya','greeting','Hello',1)
 assert.equal(s.journal.notebook.Zoya.trust,1)
 s.day++
 remember(s,'Zoya','greeting','Hello',1)
 assert.equal(s.journal.notebook.Zoya.trust,2)
})
test('interactive render deadlines are independent of physics ticks',()=>{
 const draw=clock()
 assert.equal(draw(0,30),true)
 assert.equal(draw(10,30),false)
 assert.equal(draw(34,30),true)
})
