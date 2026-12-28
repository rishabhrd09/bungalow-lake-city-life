import {remember} from '../actors/memory.js'
export const visits=[
 ['Travelling sketchbook','cafe','Draw half a peacock','glade','A blue wing completes your drawing.','Keep a tracing'],
 ['The long way home','tram','Ride to the ridge','tram','Winter view · line up the tree with the ridge.','Save the opposite view'],
 ['Four cups','lotus','Pour tea and share shelter','lotus','Meera has kept the fourth cup for you.','Pour for Meera'],
 ['A window garden','glass','Sketch two leaves','glass','The brighter leaf unfurled first.','Take a cutting home'],
 ['A seat for Nani','stage','Move her chair under cover','stage','Two taps from the last row.','Play the third note'],
 ['Paper street','alley','Invite the neighbours','alley','Five windows glow along the red path.','Walk at dusk'],
 ['The old photograph','home','Save the doorway','home','Turn back toward the path in winter.','Take the reverse angle'],
 ['The spare key','garden','Water before breakfast','garden','A photograph of the first flower arrived.','Keep the photograph','Ask Zoya after class'],
 ['Match before rain','court','Invite Neil for practice','court','Neil saved your scorecard through the storm.','Play the last ball','Book a later fixture'],
 ['Missing photograph','cafe','Check the bookshop','tram','The balcony in the photo lines up here.','Return at sunset','Ask the bookseller'],
 ['Sunday at the lake','lake','Picnic with Nani','dining','Nani saved the last mango.','Share the mango','Take the tram with Aarav']
]
export function visit(s,id,option=0){
 const j=s.journal,rec=(j.visits??={})[id],info=visits[id]
 if(!rec){
 if(id===7)j.spare=option?'Zoya':'Ira'
 if(id===8)j.waiting='Neil'
 if(id===10)j.guest=option?'Aarav':'Nani'
 return j.visits[id]={day:s.day,choice:option?(info[6]||'Front window'):info[2],stage:1}
 }
 if(rec.stage===1&&s.day>rec.day){
 rec.stage=2
 if(id===3)j.plant=true
 if(id===8&&rec.delayed)j.restoredScore=rec.savedFeeds
 if(id===10)j.sunday=j.raceResult||j.clubResult||rec.choice
 remember(s,['Meera','Aarav','Meera','Nani','Nani','Neil','Ira',j.spare||'Ira','Neil','Rohan','Nani'][id],'visit-'+id,rec.update||info[4],1)
 j.album??=[];j.album.push(info[0]+' · '+rec.choice+' · '+info[4])
 }
 return rec
}
