import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fresh,decode} from '../src/game/save.js'
import {house,updateHome,invitation,homeAction,need} from '../src/actors/home.js'
import {advanceDay,routine,people} from '../src/actors/household.js'
import {plan,reconsider} from '../src/actors/memory.js'
import {visit} from '../src/activities/visits.js'
import {lastOver} from '../src/cinema/final-over.js'
import {projects} from '../src/cinema/projects.js'
import {delivery,match,outcome,finish} from '../src/activities/cricket.js'
import {incoming,position,flight} from '../src/activities/ball.js'
import {grid,raceStep,profile} from '../src/activities/riders.js'
const cast=Object.keys(people),action=(s,name)=>homeAction(s,name,false,cast),load=s=>decode(JSON.stringify(s))
test('missed guest, cooking, overnight save and breakfast callback',()=>{
 let s=fresh();invitation(s,'Neil');action(s,'cook')
 const stock=house(s).stock
 advanceDay(s);s=load(s)
 const h=house(s);assert.equal(h.tomorrow,'Neil');assert(h.prep.paused)
 plan(s,people,routine,false);assert.equal(s.journal.plans.Neil.where,'dining')
 action(s,'cook');assert.equal(h.stock,stock);assert.equal(h.plates,4)
 action(s,'share');assert.equal(h.last.who,'Neil');assert.equal(h.tomorrow,null)
 assert.equal(h.plates,0);assert.equal(h.dishes,3);assert.equal(need(s,'Ira').skill,1)
 action(s,'washed');assert.equal(h.dishes,0)
 assert.match(s.journal.notebook.Neil.recent[0].note,/breakfast/)
 h.stock=-1;assert.throws(()=>load(s))
})
test('errands and late-day seat assignments survive an hour jump without duplicate updates',()=>{
 const s=fresh(),h=house(s);h.stock=0
 visit(s,7,1);s.tick=735*360
 for(let k=0;k<3;k++){updateHome(s,false,cast);plan(s,people,routine,false)}
 assert.equal(h.stock,2);assert.equal(h.plates,3)
 assert.equal(h.notes.filter(n=>n.text.includes('vegetables')).length,1)
 assert(s.journal.plant);assert(h.moisture>60);assert(h.log.length<=24)
 assert(load(s).journal.house.log.some(r=>r.where==='dining'))
})
test('a postponed over restarts at the saved ball after rain',()=>{
 let s=fresh();s.journal.feeds=5;visit(s,8);reconsider(s,true);updateHome(s,true,cast)
 s=load(s);updateHome(s,false,cast);assert(house(s).offer)
 action(s,'fixture');assert.equal(s.journal.feeds,5);assert.equal(s.journal.step4,1);assert.equal(s.journal.visits[8].stage,2)
})
test('contact, bounce and measured last-ball crossing are independent of review frame rate',()=>{
 const {m,plays}=lastOver();assert.equal(m.result,0);assert.equal(m.innings[0].history[4].score,4)
 assert.equal(m.innings[0].history[5].score,8)
 const {d,e}=plays.at(-1)
 assert.equal(e.flightEnd,'four')
 const incomingAt=incoming(d,d.seconds),struck=position(d,e,d.seconds+1e-7)
 assert(Math.hypot(incomingAt.z-struck.z,incomingAt.y-struck.y)<.0001)
 assert(Math.abs(incoming(d,d.seconds*d.bounce).y-.06)<1e-5)
 for(const hz of [30,60,120]){
 const path=position(d,e,Math.ceil((d.seconds+e.fieldTime)*hz)/hz)
 assert(Math.abs(Math.hypot(path.x,path.z)-68)<1e-6)
 }
 assert(e.bounces>0);assert(e.distance>68)
})
test('wet grass changes travel and a caught loft cannot become a boundary',()=>{
 const {plays}=lastOver(),{d,e}=plays.at(-1)
 assert.notEqual(flight(d,e).distance,flight({...d,wet:true},e).distance)
 let catches=0
 for(let i=0;i<200;i++){
 const m=match('Match',1,0,1,3+i);m.shot=5;m.aim=Math.sin(i)
 const a=outcome(m,delivery(m,false),.09)
 if(a.out==='Caught'){assert(!a.bounces);assert.equal(a.runs,0);catches++}
 }
 assert(catches>0)
})
test('braking loads front wheel and controls physical replay across a mid-race save',()=>{
 const r=grid('Trial'),p=profile(0)
 for(let i=0;i<95;i++)raceStep(r,p,{up:true})
 const unloaded=r.riders[0].frontLoad
 raceStep(r,p,{down:true});assert(r.riders[0].frontLoad>unloaded)
 const s=fresh();s.journal.race=r
 const b=load(s).journal.race
 for(let k=0;k<120;k++)for(const a of [r,b])raceStep(a,p,{up:true,left:k%3===0})
 assert.deepEqual(r,b)
})
test('edit timelines are contiguous with the planned 36 pilot setups',()=>{
 assert.equal(projects.Pilot.cuts.length,36)
 for(const p of Object.values(projects)){
 let next=0
 for(const [a,b] of p.cuts){assert.equal(a,next);next=b+1}
 assert.equal(next,p.frames)
 }
})
test('facial shapes stay independent and within 15 mm of rest',()=>{
 const models=fs.readdirSync('content/life').filter(n=>n.endsWith('.glb'))
 assert(models.includes('Neil.glb')&&models.includes('Rohan.glb')&&models.length>=10)
 for(const n of models){
 const b=fs.readFileSync('content/life/'+n)
 const g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
 const m=g.meshes.find(m=>m.extras?.targetNames?.includes('Blink'))
 assert(m);for(const a of m.primitives[0].targets){
 const p=g.accessors[a.POSITION]
 assert([...p.min,...p.max].every(v=>Math.abs(v)<.015))
 }
 }
})
import {keepPlay,timeline,recordedAt} from '../src/activities/highlights.js'
test('six deliveries persist with independent camera time and no duplicate outcome',()=>{
 const {plays}=lastOver(),m=match('Chase',1,0,1,81331),s=fresh()
 for(const play of plays){finish(m,play.e);keepPlay(s,m,play)}
 const j=load(s).journal,clips=timeline(j.lastBallFilm)
 const before=JSON.stringify(j)
 assert.equal(clips.cuts.length,6)
 assert.equal(recordedAt(clips,clips.end).score,8)
 assert.equal(recordedAt(clips,0).score,0)
 assert.equal(JSON.stringify(j),before)
})

test('last ball in a completed innings belongs to the team that faced it',()=>{
 const s=fresh(),m=match()
 for(let n=0;n<6;n++){
 const d=delivery(m,false),e={runs:1,distance:15}
 finish(m,e);keepPlay(s,m,{d,e})
 }
 const last=load(s).journal.overFilm.at(-1)
 assert.equal(m.innings.length,2)
 assert.equal(last.score,6)
 assert.equal(last.balls,6)
 assert.equal(last.innings,1)
 assert.equal(last.snapshot.team,0)
})
test('a missed contact has no phantom swing in the six-ball film',()=>{
 const {plays}=lastOver()
 assert.deepEqual(plays.map(x=>x.swing!=null),[false,true,false,false,false,true])
 assert(plays.filter(x=>x.swing==null).every(x=>x.e.quality===0&&x.e.distance===0))
})

test('close throw follows the same gather, release and wicket in the saved replay',()=>{
 for(const seed of [0,1]){
 const m=match('Match',1,0,1,seed),d=delivery(m,false)
 m.aim=Math.sin(seed)
 const e=outcome(m,d,.13)
 assert(e.returnBall)
 const {gather,release,arrival,z,from}=e.returnBall
 assert(gather<release&&release<arrival)
 assert.equal(e.out==='Run out',arrival<2.92)
 const s=fresh();finish(m,e);keepPlay(s,m,{d,e})
 const stored=load(s).journal.overFilm[0]
 for(const [dt,expected] of [[gather,from],[release,[from[0],1.75,from[2]]],[arrival,[0,.48,z]]]){
 const pt=position(stored.d,stored.e,d.seconds+dt)
 assert(Math.hypot(pt.x-expected[0],pt.y-expected[1],pt.z-expected[2])<1e-6)
 }
 }
})

import {roadPose} from '../src/activities/riders.js'
test('hill climb contact patches follow both wheel stations under lean',()=>{
 const p=profile(1)
 for(const lean of [-.91,0,.91])for(let d=0;d<p.length;d+=1.2){
 const pose=roadPose(p,d,1.4,lean)
 for(const [axle,sign] of [[pose.front,1],[pose.rear,-1]]){
 const actual=pose.y-sign*.69*Math.sin(pose.pitch)+Math.cos(pose.pitch)*(.341-.267)*Math.cos(lean)-.075
 assert(Math.abs(actual-axle.y)<.014)
 }
 }
})
test('a side-by-side pass across the start line keeps the bikes apart',()=>{
 const r=grid('Laps'),p=profile(0)
 Object.assign(r.riders[0],{d:p.length-.14,lane:.29,v:8,sector:3})
 Object.assign(r.riders[1],{d:.03,lane:.061,v:8})
 for(let i=0;i<40;i++){
 raceStep(r,p,{up:true})
 const [a,b]=r.riders
 if(Math.abs(a.d-b.d-p.length)<2.1)assert(Math.abs(a.lane-b.lane)>1.04)
 }
})
import {leaveGift,localRoom,mark} from '../src/world/homes.js'
test('house coordinates invert at every corner and a guest leaves one gift per home per day',()=>{
 const s=fresh()
 for(const yaw of [.05,-.04]){
 const h={cx:44,cy:57.5,cs:Math.cos(yaw),sn:Math.sin(yaw),floor:1.2}
 for(const u of [-8.9,8.9])for(const v of [-7,7]){
 const xyz=mark(h,u,v),[x,y]=localRoom(h,xyz[0],xyz[2])
 assert(Math.hypot(u-x,v-y)<1e-7)
 }
 }
 leaveGift(s,'Neil','Paper star')
 leaveGift(s,'Neil','Marigold')
 assert.equal(load(s).journal.neighbours.Neil.gift,'Paper star')
 advanceDay(s);leaveGift(s,'Neil','Marigold')
 assert.equal(load(s).journal.neighbours.Neil.count,2)
 s.journal.neighbours.Neil.day=8;assert.throws(()=>load(s))
})
test('plated meals do not silently become fresh groceries the following morning',()=>{
 const s=fresh();action(s,'cook');action(s,'cook')
 const h=house(s),stock=h.stock
 advanceDay(s)
 assert.equal(h.stock,stock);assert.equal(h.plates,0);assert.equal(h.prepared,null)
})
import {returnView,runProgress,firstRun,secondRun} from '../src/activities/return-view.js'
test('wicket view holds the identical arrival, with the cameras on opposite sides',()=>{
 for(const z of [-10.06,10.06]){
 const a=returnView({z},false),b=returnView({z},true)
 assert.deepEqual(a.focus,b.focus)
 assert((a.eye[2]-z)*(b.eye[2]-z)<0)
 assert.equal(runProgress(firstRun,1),1)
 assert(runProgress(firstRun-.001,1)<1)
 assert.equal(runProgress(secondRun,2),0)
 }
})

test('Face atlases are distinct JPEG crops at the UV dimensions used by the shader',()=>{
 const atlases=['freckles','complexion'].map(file=>{
 const bytes=fs.readFileSync('content/life/'+file+'.jpg')
 assert.equal(bytes.readUInt16BE(0),0xffd8)
 const sof=bytes.indexOf(Buffer.from([255,192]))
 assert(sof>=2)
 assert.equal(bytes.readUInt16BE(sof+5),960)
 assert.equal(bytes.readUInt16BE(sof+7),576)
 return bytes
 })
 assert(!atlases[0].equals(atlases[1]))
})
