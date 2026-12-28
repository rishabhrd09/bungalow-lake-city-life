import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fresh,decode,storage} from '../src/game/save.js'
import {score,innings,match,finish,tournament,progressCup,delivery,outcome} from '../src/activities/cricket.js'
import {grid,raceStep,profile,nextRound} from '../src/activities/riders.js'
import {act,sim,trial,experiments} from '../src/activities/days.js'
import {advanceDay,routine} from '../src/actors/household.js'
import {visits,visit} from '../src/activities/visits.js'
import files from '../desktop/files.cjs'
const copy=x=>JSON.parse(JSON.stringify(x))
test('migrate and reject malformed saves, corrupt primary falls back',()=>{
 const mem={},db=storage({slot:(k,v)=>v===undefined?mem[k]:mem[k]=v})
 const s=fresh();s.version=1;delete s.photos;assert.equal(decode(JSON.stringify(s)).version,2)
 db.put('auto',fresh());db.put('auto',{...fresh(),day:2});mem.auto='{'
 assert.equal(db.get('auto').day,1)
 for(const patch of [{id:'other'},{pose:[0]},{version:9},{day:-1},{mode:20}])assert.throws(()=>decode(JSON.stringify({...fresh(),...patch})))
})
test('no escapes from web root',()=>{
 for(const file of ['../package.json','%2e%2e/package.json','/%2Fetc/passwd','../../reference/LICENSE','\\..\\.git/config'])assert.equal(files.read('dist/web',file),null)
})
test('fifth feed survives reload and the final knock belongs to Ira',()=>{
 let s=fresh();s.mode=2
 for(let i=0;i<13;i++)act(s,0)
 for(let n=0;n<5;n++){act(s,0);for(let i=0;i<74;i++)sim(s,true)}
 assert.equal(s.journal.feeds,5);assert.equal(s.journal.promised,true)
 s=decode(JSON.stringify(s));act(s,1);assert.equal(s.journal.lastBall,'Zoya')
 for(let n=0;n<4;n++)act(s,0)
 assert.equal(s.journal.knocks,3);assert.equal(s.day,2)
})
for(const late of [0,1])test('one sweets box and '+(late?'late':'early')+' invitation',()=>{
 let s=fresh();s.mode=5
 for(let i=0;i<3;i++)act(s,0)
 for(let i=0;i<720;i++){if(i===479||i===481)s=decode(JSON.stringify(s));sim(s,false);assert.equal(s.journal.box,i>=479?'Zoya':'Ira')}
 act(s,late);act(s,0);act(s,0);act(s,0)
 assert.equal(s.journal.album.length,2);assert.match(s.journal.letter,late?/drawing/:/print/)
})
test('a guest and their memory persist after dinner',()=>{
 const s=fresh();s.mode=1;for(let i=0;i<4;i++)act(s,0)
 assert.equal(s.journal.guest,'Zoya')
 act(s,0);act(s,0);assert.equal(s.journal.lastMeal,'Zoya')
 assert.equal(routine(s,'Zoya',true)[0],'school')
})
for(const [i,[label]] of visits.entries())test(label+' · return on a later day',()=>{
 let s=fresh();visit(s,i);visit(s,i);assert.equal(s.journal.visits[i].stage,1)
 s=decode(JSON.stringify(s));advanceDay(s);visit(s,i);visit(s,i)
 assert.equal(s.journal.visits[i].stage,2);assert.equal(s.journal.album.length,1)
})
test('science · 42 repeatable illustrative trials',()=>{
 for(const k in experiments)for(let i=0;i<6;i++){assert(Number.isFinite(trial(k,i,21)));assert.equal(trial(k,i,21),trial(k,i,21))}
})
test('wide and no-ball, strike reversal, wicket, boundary terminates chase',()=>{
 const a=innings(0)
 for(const extra of ['Wd','Nb'])score(a,{extra})
 assert.equal(a.runs,2);assert.equal(a.balls,0)
 score(a,{runs:1});assert.equal(a.striker,1)
 for(let i=0;i<4;i++)score(a,{})
 score(a,{runs:1});assert.equal(a.striker,1)
 score(a,{out:'Caught'});assert.equal(a.striker,2)
 const m=match('Chase')
 finish(m,{runs:4});finish(m,{runs:6});finish(m,{runs:6})
 assert.equal(m.result,0);assert.equal(m.innings[0].runs,10)
})
for(const style of ['League','Cup'])test('mid-fixture '+style+' save through final',()=>{
 let c=tournament(style)
 while(c.champion===null){
 for(let i=0;i<12&&c.fixture.result===null;i++){
 const m=c.fixture;finish(m,{runs:m.innings.at(-1).team?0:4})
 if(i===3){const s=fresh();s.journal.cricket=c;c=decode(JSON.stringify(s)).journal.cricket}
 }
 progressCup(c);assert(c.stage<=4)
 }
 assert.equal(c.champion,0);assert.equal(c.stage,style==='League'?4:2)
})
test('50 overs, two innings and repeatable outcome',()=>{
 const m=match('Match',50)
 const d=delivery(m,false);assert.deepEqual(outcome(m,d,0),outcome(copy(m),copy(d),0))
 for(let i=0;i<600;i++)finish(m,{runs:i<300?1:0})
 assert.deepEqual(m.innings.map(a=>a.balls),[300,300]);assert.equal(m.result,0)
})
test('wet grip, no repeated finish, save mid-cup, three complete events',()=>{
 let r=grid('Cup',0,0,true)
 const dry=grid('Cup'),p=profile(0)
 for(let i=0;i<480;i++)for(const a of [r,dry])raceStep(a,p,{up:true})
 assert.notEqual(dry.riders[0].d,r.riders[0].d)
 const s=fresh();s.journal.race=r;r=decode(JSON.stringify(s)).journal.race
 for(let i=0;i<3;i++){
 const t=profile(i)
 while(!r.result&&r.frame<15000)raceStep(r,t,{up:true})
 assert(r.result);assert.equal(r.riders[0].sector,8)
 const points=r.points.slice()
 raceStep(r,t,{up:true});assert.deepEqual(points,r.points)
 r=nextRound(r)
 }
 assert.equal(r.rounds.length,3)
})
test('rig exports contain skins, morphs and named actions',()=>{
 for(const n of ['Ira','Zoya','Nani','Neil','Sen','Ananya','Aarav','Meera','Rohan','Devraj']){
 const buf=fs.readFileSync('content/life/'+n+'.glb')
 const gltf=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)))
 assert(gltf.skins[0].joints.length>=30);assert(gltf.animations.find(a=>a.name==='Listen'));assert(gltf.meshes.some(a=>a.primitives[0].targets?.length>=8))
 }
})
import {swap} from '../src/game/controls.js'
test('Custom bindings survive export and keep all previous commands reachable',()=>{
 const s=fresh(),k=s.settings.keys
 swap(k,'KeyE','KeyW');swap(k,'KeyW','Digit1')
 assert.equal(k.KeyW,'KeyE');assert.equal(k.Digit1,'KeyW')
 assert.deepEqual(decode(JSON.stringify(s)).settings.keys,k)
 k.KeyA='ControlLeft';assert.throws(()=>decode(JSON.stringify(s)))
})
import {remember,plan,reconsider} from '../src/actors/memory.js'
import {people} from '../src/actors/household.js'
import {toss,rotateBowler} from '../src/activities/cricket.js'
import {standings,poseAt} from '../src/activities/riders.js'
test('weather replans a promised match, preserves the scorecard and allocates unique seats',()=>{
 let s=fresh();s.journal.feeds=5;visit(s,8);plan(s,people,routine,false)
 reconsider(s,true);plan(s,people,routine,true)
 assert.equal(s.journal.plans.Neil.where,'school')
 assert.equal(s.journal.visits[8].savedFeeds,5)
 const seats=Object.values(s.journal.plans).map(p=>p.seat).filter(k=>k&&k!=='waiting')
 assert.equal(seats.length,new Set(seats).size)
 s=decode(JSON.stringify(s));advanceDay(s);visit(s,8)
 assert.equal(s.journal.restoredScore,5)
})
test('deduplicate witnessed promises and let trust influence after school plans',()=>{
 const s=fresh()
 for(const id of ['lunch','drive','drive','invite'])remember(s,'Zoya',id,id,1)
 s.tick=500*360;plan(s,people,routine,false)
 assert.equal(s.journal.notebook.Zoya.trust,3)
 assert.match(s.journal.plans.Zoya.action,/first turn/)
})
test('opposite coin calls and a captain changing bowler only between overs',()=>{
 assert.notEqual(toss(356,true).won,toss(356,false).won)
 const m=match('Match',3,1)
 rotateBowler(m);assert.equal(m.bowler,7);finish(m,{runs:0});rotateBowler(m);assert.equal(m.bowler,7)
})
test('countback, pose interpolation and suspension survive the export',()=>{
 const r=grid('Cup'),p=profile(1)
 for(let i=0;i<35;i++)raceStep(r,p,{up:true})
 assert.notEqual(r.riders[0].spring,0)
 assert(Math.abs(poseAt(r.trace,.5)[0][0]-(r.trace[0][0][0]+r.trace[1][0][0])/2)<1e-9)
 r.rounds=[{times:[11,10,13,16],order:[1,0,2,3]}]
 assert.equal(standings(r)[0],1)
 const s=fresh();s.journal.race=r
 assert.deepEqual(decode(JSON.stringify(s)).journal.race.trace,r.trace)
})
import {follow} from '../src/actors/companion.js'
import {Vector3} from 'three'
test('companion follows the grounded trace around a corner and across a save boundary',()=>{
 const s=fresh()
 let q=s.journal.escort={points:[]},mark
 for(let i=0;i<=200;i++){
 const p=new Vector3(Math.min(i/20,5),.19,Math.max(0,i/20-5))
 mark=follow(q,p,1/60,()=>.23)
 if(mark){assert(mark.feet.x===5||mark.feet.z===0);assert.equal(mark.feet.y,.23)}
 if(i===110)q=decode(JSON.stringify(s)).journal.escort
 }
 assert(mark.feet.z>3&&mark.feet.z<4)
 assert.equal(follow(q,new Vector3(94,-.22,-26),1/60,()=>0),null)
})
