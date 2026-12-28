import {remember} from './memory.js'
export const clock=s=>450+Math.floor(s.tick/360)
const cap=x=>Math.min(100,Math.max(0,x))
export function house(s){
 const j=s.journal
 return j.house??={v:1,day:s.day,minute:450,stock:4,plates:0,washed:0,book:0,moisture:38,steamUntil:0,notes:[],log:[],companions:{},done:{}}
}
function note(s,text){
 const h=house(s)
 h.notes.unshift({day:s.day,minute:clock(s),text});h.notes.length=Math.min(h.notes.length,5)
 return text
}
export function need(s,name){
 const h=house(s),n=name.length+(name.charCodeAt(0)%9)
 return h.companions[name]??={energy:84+n,appetite:13+n,skill:0,rested:0}
}
function shift(s,n,amount){
 const p=need(s,n);p.appetite=cap(p.appetite+amount)
}
// Events are applied once at each crossing, even if travel skips several hours.
export function updateHome(s,wet,names){
 const j=s.journal,h=house(s),now=clock(s)
 if(h.day!==s.day){
 h.day=s.day;h.done={};h.minute=450;h.steamUntil=0
 for(const p of Object.values(h.companions)){p.energy=94;p.appetite=23}
 if(h.plates){h.plates=0;h.prepared=null}
 h.moisture=cap(h.moisture-18)
 }
 const elapsed=now-h.minute
 if(elapsed<0){h.minute=now;return}
 if(elapsed>0){
 h.moisture=cap(h.moisture+elapsed*(wet?.31:-.039))
 for(const n of names){
 const p=need(s,n)
 p.appetite=cap(p.appetite+elapsed*.084)
 p.energy=cap(p.energy-elapsed*(n==='Nani'?.081:.069))
 if(h.minute<790&&now>=790){
 if(['Zoya','Neil','Ira'].includes(n))p.appetite=cap(p.appetite-32)
 if(n==='Aarav'&&h.stock<3){h.stock+=3;note(s,'Aarav left fresh vegetables beside the sink.');remember(s,n,'market','I picked up the vegetables on my way back.')}
 }
 if(p.energy<38&&p.rested!==s.day){p.rested=s.day;p.energy+=24;p.restUntil=now+18}
 }
 if(h.minute<950&&now>=950&&j.spare==='Zoya'&&!j.flower){
 h.moisture=wet?100:88;j.plant=true
 remember(s,'Zoya','pots-after-class',wet?'I moved the small pot out of the rain.':'I watered your marigolds after class.',1)
 note(s,wet?'Zoya brought the little pot indoors.':'Zoya watered the marigolds after class.')
 }
 if(h.minute<1110&&now>=1110&&!h.plates&&h.stock){
 h.stock--;h.plates=3;h.prepared='dal';note(s,'Ananya kept three bowls of dal warm.')
 }
 }
 h.minute=now
 if(j.waiting&&j.visits?.[8]?.delayed&&!wet&&!h.offer&&j.visits[8].stage===1){
 h.offer=true;note(s,'Neil saved the scorecard. The court is dry again.')
 }
}
export function endHomeDay(s){
 const h=house(s),j=s.journal
 if(h.invited&&!h.served){
 const who=h.invited
 h.tomorrow=who
 note(s,who+' left a note. “I can stop by for breakfast.”')
 remember(s,who,'missed-dinner','I missed dinner. Save me a place tomorrow.')
 }
 h.invited=null;h.served=false
 if(h.prep){h.prep.paused=true;note(s,'The covered bowl is still in the kitchen.')}
}
export function invitation(s,who){
 const h=house(s)
 h.invited=who;h.served=false
 if(who)note(s,who+' is coming for dinner.')
}
export function serveMeal(s,guest){
 const h=house(s),j=s.journal
 const food=h.prepared||j.meal||'dal'
 const who=guest||'Nani'
 for(const n of new Set(['Ira','Nani',who]))shift(s,n,-55)
 h.last={day:s.day,food,who,story:j.matchDay===s.day?j.clubResult:j.raceDay===s.day?j.raceResult:null}
 h.dishes=(h.dishes||0)+(guest?3:2);h.plates=0;h.prepared=null;h.served=true
 const memory=who+' shared '+food+'.'+(h.last.story?' We talked about '+h.last.story+'.':'')
 note(s,memory);remember(s,who,'at-table',memory,1)
}
export function homeAction(s,key,wet,names){
 const j=s.journal,h=house(s)
 let time=5,reply=''
 const advance=()=>{s.tick=Math.max(s.tick,Math.min(345599,s.tick+time*360));updateHome(s,wet,names);return note(s,reply)}
 if(key==='shop'){
 if(h.stock>=8)return 'The pantry is full.'
 h.stock=Math.min(h.stock+3,9);time=24;reply='Fresh coriander and vegetables for tomorrow.'
 }else if(key==='cook'){
 if(h.prep){
 const dish=h.prep.dish
 h.prepared=dish;h.prep=null;h.plates=4;time=12
 need(s,'Ira').skill++
 reply='Four portions of '+dish+' are ready.'
 }else{
 if(h.plates)return 'Share the meal on the table first.'
 if(!h.stock)return 'Pick up groceries first.'
 h.stock--;h.prep={dish:h.book%2?'lemon rice':'vegetable pulao',paused:false}
 reply='The vegetables are chopped. Finish cooking whenever you like.'
 }
 }else if(key==='share'){
 if(!h.plates)return 'There is no meal ready yet.'
 serveMeal(s,h.tomorrow||h.invited||j.guest)
 if(h.tomorrow){remember(s,h.tomorrow,'breakfast','We made time for breakfast together.',1);h.tomorrow=null}
 time=21;reply='The plates are by the sink.'
 }else if(key==='fixture'){
 if(wet||!h.offer)return 'The court is still wet.'
 j.feeds=j.visits[8].savedFeeds||0;j.step4=1;j.feeding=0;h.offer=false
 j.visits[8].stage=2
 remember(s,'Neil','restart','We resumed at ball '+(j.feeds+1)+'.',1);reply='Neil brought the old scorecard.'
 }else if(key==='washed'){
 h.dishes=0;h.washed=s.day;reply='The dishes are drying on the rack.'
 }else if(key==='chai'){
 if(!h.stock)return 'Pick up groceries first.'
 h.stock--;time=9;h.steamUntil=clock(s)+time+15
 need(s,'Nani').energy=cap(need(s,'Nani').energy+12);reply='Nani turned the handle of your cup towards you.'
 remember(s,'Nani','tea','We talked over chai.',1)
 }else if(key==='books'){
 h.book++;time=16;reply='Nani marked page '+(h.book*4+1)+' for next time.'
 remember(s,'Ira','chapter','Nani read the last paragraph twice.',1)
 }else if(key==='watered'){
 h.moisture=100;j.plant=true;reply='A drop clings to the first leaf.'
 }else if(key==='wait'){
 time=90;reply='An hour and a half has passed.'
 }else return
 h.done[key]=s.day
 return advance()
}
