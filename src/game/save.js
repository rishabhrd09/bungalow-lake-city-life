import {validLife} from './day.js'
import {validOuting} from "../activities/galleria.js"
export const id='bungalow-lake-city-life'
export const modes=['Explore','Family day','Story','Discovery school','Play club','Festival evening','Season walks','Director & album','Lake City Cricket','Lake City Riders']
export function fresh(){
 return {id,version:2,seed:81294,day:1,tick:0,mode:0,classic:false,pose:[2.63,-14.3,-.54,0],world:{grade:'golden'},journal:{},photos:[],settings:{quality:'balanced',motion:true,scale:1,volume:.6,sensitivity:1,keys:{}},saved:0}
}
function check(value,depth=0){
 if(depth>18||typeof value==='number'&&!Number.isFinite(value))throw Error('Invalid save data')
 if(value&&typeof value==='object')for(const [k,v] of Object.entries(value)){
 if(['__proto__','prototype','constructor'].includes(k))throw Error('Invalid save field')
 check(v,depth+1)
 }
}
export function decode(raw){
 if(typeof raw!=='string'||raw.length>8000000)throw Error('Save missing or too large')
 const s=JSON.parse(raw)
 check(s)
 if(s?.id!==id||![1,2].includes(s.version))throw Error('Unknown game or version')
 if(s.version===1){s.version=2;s.photos??=[];s.classic??=false}
 if(!Number.isInteger(s.mode)||!modes[s.mode]||![s.day,s.tick,s.seed].every(Number.isSafeInteger)||s.day<1||s.tick<0||
 !Array.isArray(s.pose)||s.pose.length!==4||s.pose.some((n,i)=>!Number.isFinite(n)||Math.abs(n)>[179,190,30,1e5][i])||
 !['performance','balanced','high'].includes(s.settings?.quality)||!['golden','day','sunset','dusk','night','aurora','overcast','morning','noon','evening','winter'].includes(s.world?.grade)||
 !Array.isArray(s.photos)||!s.journal||typeof s.journal!=='object')throw Error('Incomplete save')
 if(s.life!=null&&!validLife(s.life,s.day))throw Error('Invalid family save')
 const j=s.journal
 if(j?.galleria!=null&&!validOuting(j.galleria,s.day))throw Error("Invalid Galleria save")
 const finite=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)
 const valid=(v,low,high)=>Number.isFinite(v)&&v>=low&&v<=high
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
 if(s.returnMode!=null&&(!Number.isInteger(s.returnMode)||!valid(s.returnMode,0,7)))throw Error('Invalid return mode')
 const keys=s.settings.keys||{}
 const keyOK=k=>/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ArrowLeft|ArrowRight)$/.test(k)
 if(!obj(keys)||!Object.entries(keys).every(([a,b])=>keyOK(a)&&keyOK(b)&&Object.hasOwn(keys,b))||new Set(Object.values(keys)).size!==Object.keys(keys).length)throw Error('Invalid bindings')
 if(!obj(j)||!obj(s.settings)||!valid(s.settings.volume,0,1)||!valid(s.settings.scale,.8,1.5)||!valid(s.settings.sensitivity,.25,2)||
 (s.settings.battery!=null&&typeof s.settings.battery!=='boolean')||typeof s.classic!=='boolean'||s.classic&&s.mode!==0||s.photos.length>14||s.photos.some(p=>!finite(p.eye,3)||!finite(p.quat,4)||!valid(p.fov,10,140)||!/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(p.thumb))||
 (j.lab&&(!Array.isArray(j.lab.values)||j.lab.values.length>6||!['Paper bridge','Pendulum','Rebound','Foil boat','Wind ribbon','Ruler song','Paper window'].includes(j.lab.k)))||
 (j.album&&!Array.isArray(j.album))||(j.visits&&!obj(j.visits)))throw Error('Invalid album, settings or activity')
 if(j.escort&&(!Array.isArray(j.escort.points)||j.escort.points.length>800||j.escort.actual&&!finite(j.escort.actual,3)||[j.escort.stride,j.escort.yaw,j.escort.pass,j.escort.passYaw,j.escort.travel,j.escort.offset].some(v=>v!=null&&!Number.isFinite(v))||j.escort.points.some(p=>!finite(p,4))||j.escort.points.length&&!finite([j.escort.speed,j.escort.phase,j.escort.cursor],3)))throw Error('Invalid walking trace')
 if(j.notebook&&(!obj(j.notebook)||Object.values(j.notebook).some(m=>!obj(m)||!Array.isArray(m.recent)||m.recent.length>6||!valid(m.trust,-3,8)||m.recent.some(e=>!obj(e)||typeof e.note!=='string'))))throw Error('Invalid resident memory')
 if(j.visits&&Object.entries(j.visits).some(([k,v])=>!valid(+k,0,10)||!obj(v)||![1,2].includes(v.stage)||!Number.isSafeInteger(v.day)))throw Error('Invalid visit')
 if(j.neighbours&&(!obj(j.neighbours)||Object.entries(j.neighbours).some(([name,r])=>!['Neil','Zoya'].includes(name)||!obj(r)||!['Paper star','Marigold'].includes(r.gift)||!valid(r.day,1,s.day)||!valid(r.count,1,s.day)||typeof r.response!=='string')))throw Error('Invalid home visit')
 const h=j.house
 if(h!=null&&(!obj(h)||h.v!==1||!valid(h.day,1,s.day)||!valid(h.minute,450,2400)||!valid(h.stock,0,9)||!valid(h.plates,0,4)||!valid(h.moisture,0,100)||
 !obj(h.companions)||!obj(h.done)||!Array.isArray(h.log)||h.log.length>24||!Array.isArray(h.notes)||h.notes.length>5||
 h.notes.some(n=>!obj(n)||typeof n.text!=='string')||Object.values(h.companions).some(p=>!obj(p)||!valid(p.energy,0,100)||!valid(p.appetite,0,100)||!valid(p.skill,0,1e7))||
 h.prep&&!['lemon rice','vegetable pulao'].includes(h.prep.dish)))throw Error('Invalid household')
 for(const clips of [j.overFilm,j.lastBallFilm])if(clips&&(!Array.isArray(clips)||clips.length>12||clips.some(p=>!obj(p)||!obj(p.e)||!obj(p.d)||!valid(p.d.seconds,.2,2)||!valid(p.d.bounce,.1,.999)||!valid(p.e.distance,0,160)||!valid(p.e.duration??1,0,12))))throw Error('Invalid replay')
 for(const p of [...j.overFilm||[],...j.lastBallFilm||[],j.lastDelivery]){
 const r=p?.e?.returnBall
 if(r&&(!finite(r.from,3)||!valid(r.gather,0,6)||!valid(r.release,r.gather+.01,7)||!valid(r.arrival,r.release+.01,12)||Math.abs(r.z)!==10.06))throw Error('Invalid fielding return')
 }
 const race=j.race,series=j.cricket
 if(race&&(!Array.isArray(race.rounds)||!valid(race.frame,0,1e9)||!valid(race.laps,1,2)||!Array.isArray(race.points)||race.rounds.some(a=>!Array.isArray(a.order)||!Array.isArray(a.times))||race.result&&!Array.isArray(race.result)))throw Error('Damaged race results')
 if(race&&(![0,1,2].includes(race.difficulty??1)||![0,1,2,3].includes(race.cam)||![0,1,2].includes(race.bike)||![0,1,2].includes(race.course)||!Array.isArray(race.riders)||![1,4].includes(race.riders.length)||
 race.riders.some(a=>!finite([a.d,a.lane,a.v,a.sector,a.penalty,a.lean,a.done],7)||!Array.isArray(a.times))||!finite(race.points,4)||!Array.isArray(race.trace)||race.trace.some(frame=>!Array.isArray(frame)||frame.length!==race.riders.length||frame.some(mark=>!finite(mark,3)&&!finite(mark,4)))))throw Error('Damaged race')
 if(series){
 const m=series.fixture
 if(!m||![1,2,3].includes(m.opp)||![0,1,2].includes(m.difficulty??1)||![1,3,5,10,20,50].includes(m.overs)||!Array.isArray(m.order)||m.order.length!==11||!Array.isArray(m.innings)||!m.innings.length||!finite(series.points,4)||m.innings.some(a=>!finite(a.scores,11)||!Array.isArray(a.history)||!valid(a.striker,0,10)||!valid(a.other,0,10)||!valid(a.outs,0,10)||!valid(a.balls,0,300)))throw Error('Damaged fixture')
 }
 return s
}
export function storage(disk=window.lakeDisk){
 const slot=disk?disk.slot:(k,v)=>v===undefined?localStorage.getItem(id+k):(localStorage.setItem(id+k,v),true)
 function read(k){try{return decode(slot(k))}catch{return null}}
 return {get:k=>read(k)||read(k+'.bak'),put(k,s){
 const raw=JSON.stringify({...s,saved:Date.now()})
 decode(raw)
 const good=read(k)
 if(good&&!slot(k+'.bak',JSON.stringify(good)))throw Error('Backup failed')
 if(!slot(k,raw))throw Error('Save failed')
 }}
}
