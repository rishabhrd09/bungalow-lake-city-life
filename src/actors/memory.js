// Only witnessed events enter a resident's notebook. Recent observations are bounded per save.
export function remember(s,who,id,note,trust=0){
 const book=s.journal.notebook??={}
 const r=book[who]??={trust:0,recent:[]}
 const key=s.day+'|'+id
 if(r.recent.some(x=>x.key===key))return
 r.recent.unshift({key,day:s.day,minute:450+Math.floor(s.tick/360),note})
 r.recent.length=Math.min(6,r.recent.length)
 r.trust=Math.max(-3,Math.min(8,r.trust+trust))
}
export function witness(s,step,choice){
 const j=s.journal
 if(s.mode===1&&step===3&&j.guest)remember(s,j.guest,'dinner','I promised to come for dinner.',1)
 if(s.mode===1&&step===4){
 remember(s,'Nani','meal','We shared '+(j.meal||'a meal')+' with '+(j.guest||'Ira')+'.',1)
 if(j.guest)remember(s,j.guest,'meal','Nani set a place for me at dinner.',1)
 }
 if([2,3].includes(s.mode)&&j.exhibit&&choice==='Sign beside Zoya')remember(s,'Meera','window-'+j.window,'I saw a '+j.window+' window at the show.',1)
 if(s.mode===2&&step===6)remember(s,'Zoya','lunch','We shared '+j.lunch+'.',1)
 if([2,4].includes(s.mode)&&j.feeds===6&&step===(s.mode===2?7:1)){
 remember(s,'Zoya','ball','The last ball was '+j.lastBall+'’s.',1)
 remember(s,'Ira','ball',j.lastBall==='Ira'?'Zoya noticed my practice swing.':'Zoya played the drive.')
 }
 if(s.mode===5&&step===3)remember(s,'Neil','portrait',j.neil==='early'?'I set the timer.':'I missed the first picture.',j.neil==='early'?1:0)
 if(s.mode===5&&step===6&&choice==='Retake with Neil')remember(s,'Neil','retake','We took another photo in the morning.',1)
}
// Distant timetable. Seats belong to one person per interval. A free alternate follows each full spot.
export function plan(s,people,routine,wet){
 const claims={},plans={},j=s.journal
 for(const name of Object.keys(people)){
 let [where,action]=routine(s,name,wet)
 const old=j.plans?.[name],minutes=450+Math.floor(s.tick/360)
 if(j.waiting===name&&minutes<970){
 where=wet?'school':'court';action=wet?'Keeping the scorecard dry':'Waiting at the crease'
 }else if(j.guest===name&&minutes>=1110){where='dining';action='Bringing an extra steel bowl'}
 else if(name==='Zoya'&&j.spare==='Zoya'&&!j.flower&&minutes>=930){where=wet?'home':'garden';action=wet?'Checking the covered pots':'Watering the marigolds'}
 else if(name==='Zoya'&&minutes>=910&&minutes<1030&&j.notebook?.Zoya?.trust>=3&&!wet){where='court';action='Saving you the first turn'}
 const state=j.house?.companions[name]
 if(state?.restUntil>minutes&&state.rested===s.day){
 where='home';action='Resting in the reading chair'
 }else if(j.house?.tomorrow===name&&minutes<600){where='dining';action='Stopping by for the breakfast we missed'}
 else if(minutes>=1110&&minutes<1230&&['Nani','Ira','Aarav','Ananya'].includes(name)){
 where='dining';action=j.house?.dishes?'Clearing the table':state?.appetite>62?'Serving the dal':'Folding napkins'
 }else if(name==='Ira'&&j.house?.prep&&minutes<530){where='home';action='Finishing the '+j.house.prep.dish}
 let seat=null
 if(['school','dining','court'].includes(where)){
 const places=where==='school'?['workbench 1','workbench 2','reading seat','window stool']:where==='dining'?['window chair','end chair','spare chair','bench left','bench right','table end']:['crease','scorer’s bench']
 const free=places.find(p=>!claims[p])
 if(free){claims[free]=name;seat=free}else{action='Waiting by the path';seat='waiting'}
 }
 const changed=old&&old.where!==where,eta=changed?minutes+(where==='dining'?4:12):old?.eta??minutes
 plans[name]={where,action,seat,eta}
 if(j.house&&(!old||changed||old.action!==action)){
 const log=j.house.log
 log.unshift({day:s.day,minute:minutes,name,where,action,eta,why:wet?'rain':j.guest===name?'invited':state?.restUntil>minutes?'rest':'schedule'})
 log.length=Math.min(24,log.length)
 }
 }
 j.plans=plans;j.claims=claims;j.weather=wet?'rain':'clear'
}
export function reconsider(s,wet){
 const j=s.journal
 for(const [id,rec] of Object.entries(j.visits||{})){
 if(rec.stage!==1)continue
 if(id==='7'&&wet&&!rec.covered){
 rec.covered=true;rec.update='The storm watered the open beds. Check the two pots under the roof.'
 remember(s,j.spare||'Ira','pots','Only the pots under the roof stayed dry.')
 }
 if(id==='8'&&wet&&!rec.delayed){
 rec.delayed=true;rec.update='Neil saved the scorecard. Resume when the grass is dry.'
 rec.savedFeeds=j.feeds||0;remember(s,'Neil','rain','I have the unfinished scorecard.',1)
 }
 if(id==='10'&&wet)rec.update='The picnic moved indoors. Bring the mangoes to dinner.'
 }
}
