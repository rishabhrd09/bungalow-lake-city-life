import {keepPlay,recordedAt,timeline} from './highlights.js'
import {toss,rotateBowler,lineup,match,tournament,progressCup,clubs,shots,bowls,delivery,outcome,finish} from './cricket.js'
import {standings,liveries,poseAt,bikes,courses,riders,grid,nextRound,raceStep} from './riders.js'
import {venue} from './venue.js'

export function sports(g){
 const {$,button,row,save,toast}=g,ui=$('task')
 let arena,kind,keys={},play=null,replay=null,cr=null,r=null,scoreboard=false,lap=false,overs=1,course=0,bike=0,wet=false,prev=0,format='Match',reverse=false,tossed=null,difficulty=1,livery=0
 const text=(str,tag='p')=>{const e=document.createElement(tag);e.textContent=str;ui.append(e);return e}
 function btn(p,t,fn,hot=false){return button(p,t,()=>{fn();render();save()},hot?'hot':'')}
 function home(){g.choose(g.s.returnMode||0)}
 function load(){
 arena?.dispose();keys={};replay=play=null;scoreboard=lap=false
 const j=g.s.journal
 cr=kind==='bat'?j.cricket?.fixture:null;r=kind==='race'?j.race:null
 arena=venue(g,kind,r||cr||{...grid("Practice",course,bike,wet),livery,field:0,aim:0})
 render()
 }
 function setup(){
 const j=g.s.journal
 btn(row(ui),'Opponents · '+['Gentle','Club','Expert'][difficulty],()=>difficulty=(difficulty+1)%3)
 if(kind==='bat'){
 text('Lake City Cricket','small');text('Aurelia Oval','h3')
 text('Choose a format, then choose who bats first. Space starts a delivery. Press again at contact or release.')
 const a=row(ui)
 for(const f of ['Nets','Chase','Match','Two players','League','Cup'])btn(a,f,()=>format=f,format===f)
 if(!['Nets','Chase'].includes(format)){
 const b=row(ui);for(const n of [1,3,5,10,20,50])btn(b,n+' ov',()=>overs=n,overs===n)
 }
 function begin(first){
 const n=['Nets','Chase'].includes(format)?1:overs
 const seed=g.s.seed+g.s.day*37+(j.season||0)
 if(['Nets','Chase'].includes(format))first=0
 delete j.overFilm;delete j.lastDelivery;j.cricket=tournament(format,n);j.cricket.fixture=match(format,n,first,1,seed)
 j.cricket.fixture.difficulty=difficulty;j.cricket.fixture.toss=tossed;tossed=null
 j.season=(j.season||0)+1;load()
 }
 if(!['Nets','Chase'].includes(format)){
 if(!tossed){
 const calls=row(ui)
 for(const side of ['Heads','Tails'])btn(calls,'Call '+side,()=>{tossed=toss(g.s.seed+g.s.day*37+(j.season||0),side==='Heads')})
 }else{
 text(tossed.side+' · '+(tossed.won?'You won the toss.':clubs[1]+' chose to '+(tossed.first?'bat.':'bowl.')))
 if(!tossed.won){btn(row(ui),'Start match',()=>begin(tossed.first),true);return}
 }
 }
 const b=row(ui)
 btn(b,'Bat first',()=>begin(0),true)
 if(!['Nets','Chase'].includes(format))btn(b,'Bowl first',()=>begin(1))
 }else{
 text('Lake City Riders · adult events','small');text(courses[course],'h3')
 const a=row(ui)
 for(const [i,n] of courses.entries())btn(a,n,()=>{course=i;load()},course===i)
 const b=row(ui)
 for(const [i,o] of bikes.entries())btn(b,o.name,()=>{bike=i;load()},i===bike)
 btn(b,liveries[livery]+' paint',()=>{livery=(livery+1)%4;load()})
 btn(b,wet?'Wet track':'Dry track',()=>{wet=!wet;load()})
 text('W throttle · A/D steer · S front brake · Space rear · C view. Brake into bends. Cup starts at Sereno.')
 const d=row(ui)
 for(const n of ['Scenic','Practice','Sprint','Laps','Trial','Qualifying','Cup'])btn(d,n,()=>{j.race=grid(n,n==='Cup'?0:course,bike,wet);j.race.livery=livery;j.race.difficulty=difficulty;load()},n==='Sprint')
 }
 }
 function render(){
 ui.replaceChildren();ui.hidden=false
 const j=g.s.journal
 if(replay){
 text((replay.cuts?.length>1?'Recent deliveries · ':'Replay · ')+replay.rate+'×','small')
 if(replay.cuts)text(replay.cuts.map(c=>c.play.label??c.play.e.runs).join('   ·   '))
 if(replay.cuts?.length>1)text('','small').id='reviewBall'
 const f=document.createElement('input');f.type='range';f.min=0;f.max=1000;f.value=0;f.id='scrub'
 f.oninput=()=>{replay.t=replay.end*f.value/1000;replay.hold=true}
 ui.append(f)
 const a=row(ui);button(a,'Play / pause',()=>replay.hold=!replay.hold)
 button(a,'Camera',cam)
 button(a,'Speed',()=>{replay.rate=replay.rate===1?.25:replay.rate*2;render()})
 button(a,'Return',endReplay)
 return
 }
 if(!cr&&!r)setup()
 if(cr){
 const a=cr.innings.at(-1),opp=clubs[cr.opp],bat=a.team===0||cr.format==='Two players'
 text(cr.format+' · '+clubs[0]+' v '+opp,'small')
 text(clubs[a.team]+'   '+a.runs+' / '+a.outs,'h3')
 text(Math.floor(a.balls/6)+'.'+a.balls%6+' of '+cr.overs+' ov  ·  '+(a.target?'Need '+Math.max(0,a.target-a.runs)+' from '+(cr.overs*6-a.balls):'First innings')+'  ·  '+lineup(cr,a.team)[a.striker]+' *')
 if(play){
 text(bat?'Press Space as the ball reaches the crease.':'Press Space when the marker reaches the middle.')
 const m=text('','meter');m.id='timing';m.max=1
 button(row(ui),bat?'Swing':'Release',hit,'hot')
 if(bat&&!play.e)button(ui,'Call / cancel run',()=>{if(play.e)return;play.call=!play.call;toast(play.call?'Run!':'Stay!')})
 return
 }
 const last=j.lastDelivery
 if(last)text((last.e.out||last.e.extra||last.e.runs+' runs')+' · '+(last.e.quality>.8?'Clean strike':last.e.quality>.35?'Off centre':'Beaten'))
 if(last?.e.margin!=null)text('Throw to the '+(last.e.returnBall.z>0?'keeper':'bowler')+' · '+Math.abs(last.e.margin).toFixed(2)+' s '+(last.e.margin<0?'before':'after')+' the runner','small')
 if(cr.result!==null){
 text(cr.format==='Nets'?'Practice complete':clubs[cr.result]+' win','h3')
 if(['League','Cup'].includes(j.cricket.kind)&&j.cricket.champion===null){
 btn(row(ui),'Confirm result',()=>{progressCup(j.cricket);j.cricket.fixture.difficulty=cr.difficulty??1;if(j.cricket.fixture!==cr){delete j.lastDelivery;delete j.overFilm};load()},true)
 }
 if(j.cricket.champion!==null)text('Champions · '+clubs[j.cricket.champion])
 }else{
 const b=row(ui)
 btn(b,bat?shots[cr.shot]:bowls[cr.bowl],()=>{if(bat)cr.shot=(cr.shot+1)%6;else cr.bowl=(cr.bowl+1)%6})
 btn(b,'Aim '+['left','straight','right'][Math.round(cr.aim)+1],()=>cr.aim=cr.aim>.5?-.75:cr.aim+.75)
 if(bat){
 btn(b,['Auto feet','Front foot','Back foot'][(cr.foot||0)===-1?2:cr.foot||0],()=>cr.foot=!cr.foot?1:cr.foot===1?-1:0)
 if(!a.history.length&&a.team===0)btn(b,'Rotate order',()=>cr.order.push(cr.order.shift()))
 }else{
 if(a.balls%6===0)btn(b,'Bowler · '+cr.order[cr.bowler],()=>rotateBowler(cr))
 btn(b,'Length · '+['Short','Stock','Full'][(cr.length||0)+1],()=>cr.length=!cr.length?1:cr.length===1?-1:0)
 btn(b,'Field '+(cr.field+1),()=>cr.field=(cr.field+1)%4)
 btn(b,cr.pace?'Fast':'Stock pace',()=>cr.pace=1-cr.pace)
 }
 btn(b,cr.assisted?'Assisted':'Advanced',()=>cr.assisted=!cr.assisted)
 btn(b,bat?'Face ball · Space':'Run up · Space',hit,true)
 }
 const d=row(ui)
 btn(d,'Scorecard',()=>scoreboard=!scoreboard)
 if(last)btn(d,'Replay',()=>review())
 if(j.overFilm?.length>1)btn(d,'Last six',()=>review(j.overFilm.slice(-6)))
 if(j.lastBallFilm?.length)btn(d,'Saved finish',()=>review(j.lastBallFilm))
 if(scoreboard){
 for(const i of cr.innings){text(clubs[i.team]+' '+i.runs+'/'+i.outs+' · extras '+i.extras+' · '+i.history.map(e=>e.out?'W':e.extra||e.runs).join(' '));text(lineup(cr,i.team).map((name,k)=>name+' '+i.scores[k]).join(' · '))}
 text('Standings · '+j.cricket.points.map((n,i)=>clubs[i]+' '+n).join(' / '))
 const plot=document.createElement('canvas');plot.width=310;plot.height=136;ui.append(plot)
 const ctx=plot.getContext('2d');ctx.strokeStyle='#eed6a7';ctx.strokeRect(196,9,72,118);ctx.beginPath();ctx.arc(78,68,64,0,7);ctx.stroke()
 for(const e of a.history){ctx.strokeStyle=e.out?'salmon':'#89eacd';ctx.beginPath();ctx.moveTo(78,68);ctx.lineTo(78+Math.sin(e.angle)*e.distance*.62,68-Math.cos(e.angle)*e.distance*.62);ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(232+e.line*35,21+(e.bounce??[.71,.67,.73,.68,.944,.47][e.type])*98,4,4)}
 }
 btn(d,'New fixture',()=>{if(cr.result!==null||confirm('End this fixture?')){delete j.cricket;delete j.lastDelivery;load()}})
 }
 if(r){
 text(courses[r.course]+' · '+r.event,'small')
 text('On the grid','h3').id='speed'
 text('','p').id='splits'
 if(r.result){
 text(r.result.map((i,k)=>(k+1)+'. '+riders[i]+' '+r.riders[i].done.toFixed(3)+' s').join('  ·  '))
 text('Your gates · '+r.riders[0].times.join(' / '))
 if(r.event==='Cup'){
 text('Points  '+r.points.map((p,i)=>riders[i]+' '+p).join('   '))
 if(r.course<2)btn(row(ui),'Next circuit',()=>{j.race=nextRound(r);load()},true)
 else text('Cup winner · '+riders[standings(r)[0]],'h3')
 }
 }else text('W accelerate · S brake · A/D steer · Space rear brake · C camera')
 const a=row(ui)
 btn(a,['Chase','Helmet','Trackside','Broadcast'][r.cam],cam)
 btn(a,r.assist?'Assist on':'Assist off',()=>r.assist=!r.assist)
 if(r.trace.length>5)btn(a,'Replay',review)
 btn(a,'Paddock',()=>{if(r.result||confirm('Retire from this event?')){delete j.race;load()}})
 }
 button(row(ui),'Return to city',home)
 }
 function cam(){if(r)r.cam=(r.cam+1)%4;else reverse=!reverse}
 function endReplay(){
 if(replay&&r)r.cam=replay.camera
 if(replay)reverse=replay.reverse
 replay=null;render()
 }
 function review(records){
 const context={rate:.25,camera:r?.cam,reverse}
 if(r)replay={...context,t:Math.max(0,r.trace.length-140),end:r.trace.length-1}
 else replay={...context,...timeline(records||[g.s.journal.lastDelivery]),t:0}
 }
 function hit(){
 if(replay||!cr||cr.result!==null)return
 if(!play){
 const d=delivery(cr,g.city.rainTarget>.5)
 play={d,time:0,call:true};render();return
 }
 if(play.swing!=null||play.e)return
 play.swing=play.time
 }
 function tick(){
 if(replay){if(!replay.hold)replay.t=Math.min(replay.end,replay.t+replay.rate*(r?10:1)/60);return}
 if(play){
 const d=play.d
 play.time+=1/60
 if(!play.e&&play.time>=d.seconds+.055){
 play.e=outcome(cr,d,(play.swing??2.5)-(d.batting?d.seconds:d.seconds/2),play.call)
 }
 if(play.time>d.seconds+(play.e?.duration??.62)){
 finish(cr,play.e);g.s.journal.lastDelivery=play;keepPlay(g.s,cr,play)
 if(cr.result!==null){
 const j=g.s.journal
 j.matchDay=g.s.day;j.clubResult=clubs[cr.result]+' · '+cr.innings.map(i=>i.runs+'/'+i.outs).join(' vs ')
 if(j.waiting)j.spectator='Neil kept the scorecard. '+j.clubResult
 }
 play=null;save();render()
 }
 }
 if(r&&!r.result&&(keys.up||r.frame)){
 raceStep(r,arena.track,keys)
 if(r.result){
 const j=g.s.journal,a=r.riders[0],key='ghost'+r.course
 if(r.event==='Trial'&&(!j[key]||a.done<j[key].time))j[key]={time:a.done,trace:r.trace}
 j.raceDay=g.s.day;j.raceResult=courses[r.course]+' · '+(r.result.indexOf(0)+1)+' of '+r.riders.length;save();render()
 }else if(r.frame===60)render()
 }
 }
 function frame(){
 if(replay&&$('scrub'))$('scrub').value=1000*replay.t/replay.end
 if(kind==='bat'){
 if(play&&$('timing'))$('timing').value=play.time/play.d.seconds
 const frame=replay?recordedAt(replay,replay.t):play
 if(replay&&$('reviewBall'))$('reviewBall').textContent='Ball '+frame.balls+' · '+frame.score+' runs'
 arena.draw(frame,reverse)
 }else{
 if(r&&$('speed')){
 const a=r.riders[0]
 $('speed').textContent=Math.round(a.v*3.6)+' km/h · G'+a.gear+' · Lap '+Math.min(r.laps,Math.floor(a.sector/4)+1)+'/'+r.laps
 $('splits').textContent=(a.done||r.frame/60).toFixed(2)+' s　 '+a.sector+' gates　 +'+a.penalty+' s'
 }
 arena.draw(replay?poseAt(r.trace,replay.t):null,!!replay)
 }
 }
 const map={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Space:'rear',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}
 addEventListener('keyup',e=>{if(map[e.code])keys[map[e.code]]=false})
 addEventListener('blur',()=>keys={})
 return {stopInput(){keys={}},start(mode){kind=mode===8?'bat':'race';g.inVenue=true;g.viewer.paused=true;document.body.classList.add('venue');wet=g.city.rainTarget>.5;load()},
 leave(){if(replay){if(r)r.cam=replay.camera;reverse=replay.reverse;replay=null}arena?.dispose();arena=null;play=null;r=cr=null;g.inVenue=false;g.viewer.paused=false;document.body.classList.remove('venue')},
 tick,frame,key(e){
 if(e.code==='KeyU')return true
 if(e.code==='Escape'){if(replay)endReplay();else home();return true}
 if(e.repeat)return true
 if(e.code==='KeyC'){cam();render()}
 if(cr&&e.code==='Space')hit()
 if(r&&!replay&&map[e.code])keys[map[e.code]]=true
 return true
 }}
}
