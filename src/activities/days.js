import {invitation,serveMeal} from '../actors/home.js'
import {advanceDay} from '../actors/household.js'
import {witness} from '../actors/memory.js'
export const places={
 home:['Villa Aurelia',2.63,-2,0],kitchen:['Kitchen',3.96,11.47,2.59],dining:['Dining hall',7.03,10.55,-.75],school:['Discovery School',-59.2,-145,1.57],court:['South Lawn',-59.7,-157.6,-2],yard:['Snow yard',-51,-148,-1.57],palace:['Raj Niwas',-54,-108.5,Math.PI],cafe:['Bellagio Loggia',-38,-10,0],glade:['Reading glade',10,99,0],tram:['Sakura halt',-18,115,0],lotus:['East Lotus',96.65,26.45,1.56],glass:['Conservatory',-72,-54,0],stage:['Amphitheatre',24,-18,Math.PI],alley:['Via del Tramonto',-18,-12,0],lake:['Island bridge',10,-20,Math.PI],garden:['Garden',3,-8,0]
}
export const experiments={
 'Paper bridge':['Flat','U-fold','mm sag · 15 cm span, six identical buttons',[12,3],'A raised edge gives the sheet depth.'],
 'Pendulum':['25 cm','50 cm','seconds for ten swings',[10,14.19],'The longer string takes longer.'],
 'Rebound':['Turf','Stone','cm from a 1 m drop',[28,67],'The turf absorbed more energy.'],
 'Foil boat':['Shallow','Deep','dry counters · same foil',[5,8],'The rim kept water out longer.'],
 'Wind ribbon':['North end','South end','cm drift · same serve',[44,21],'Try changing ends.'],
 'Ruler song':['8 cm free','12 cm free','Hz · same bend',[152,68],'The shorter free end sings higher.'],
 'Paper window':['Near LED','Far LED','cm of shadow',[24,13],'Move the cutout closer to enlarge the window.']
}
export function trial(kind,i,seed){
 const base=experiments[kind][3][Math.floor(i/3)]
 return +(base*(1+.04*Math.sin(seed+i*37))).toFixed(2)
}
export function steps(mode,s){
 const j=s.journal
 const node=(where,line,actions,fx)=>({where,line,actions,fx})
 const bag=node('school','Ms Sen saved a hook by the open door.',['Hang the school bag'],()=>{j.bag=true})
 const tin=node('school','A dent in the lid fits your thumb.',['Open the tin'],()=>{j.tin=true;j.load=0})
 const fold=node('school','“Idhar bhi?” · Fold this side too?',['Fold a U-channel','Leave it flat'],i=>{j.fold=i?'flat':'U'})
 const load=node('school','Brass buttons on the sheet · '+(j.load||0)+' / 6',['Set down a button'],()=>++j.load===6)
 const pack=node('school','Save one window on the model for tomorrow.',['Lotus','Jasmine'],i=>{j.window=i?'Jasmine':'Lotus';j.load=0;j.fold=null;j.packed=true})
 const exhibit=node('palace','The model stays. All six buttons come home.',['Sign beside Zoya'],()=>{j.exhibit=true;j.packed=false;j.album??=[];j.album.push('Raj Niwas · '+j.window)})
 const over=node('court',(j.feeds||0)===5?'“Aakhri waali teri.” · The last one’s yours.':'Soft ball · '+(j.feeds||0)+' / 6',j.feeds===5?['Play the drive','Offer Zoya the turn']:['Feed','Keep score','Practise a drive','Watch'],(i,label)=>{
 if(j.feeding)return false
 j.feeding=.001;j.feeds=(j.feeds||0)+1;j.role=label
 if(j.feeds===6){j.lastBall=i?'Zoya':'Ira';return true}return false
 })
 const snow=node('yard','Two sets of prints end by a red ball.',['Build a narrow arch','Try a wide arch'],i=>{j.arch=i?'It slumped. Try a shorter span.':'The arch held.';return !i})
 const share=node('school','The paratha breaks unevenly.',['Give Zoya the bigger piece','Share the pickle'],i=>{j.lunch=i?'pickle':'paratha';j.feeds=0})
 const knock=node('home','Tap, tap. The path outside is empty.',['Pack Nani’s tin'],()=>{j.knocks=2;j.exhibit=false;j.bag=false})
 if(mode===1)return [
 node('kitchen','Nani holds out the steel tiffin.',['Pack poha','Pack paratha'],i=>{j.meal=i?'paratha':'poha';j.bag=false}),
 node('home','Who’s walking to school with you?',['Nani','Zoya'],(_,l)=>{j.companion=l}),bag,
 node('school','A folded note at lunch. Who should come to dinner?',['Invite Zoya','Invite Neil','Just us'],i=>{j.guest=['Zoya','Neil',null][i];invitation(s,j.guest);s.tick=360*735}),
 node('dining',j.guest?'There’s another plate for '+j.guest+'.':'Nani kept the last piece warm.',['Share dinner'],()=>{j.dinner=j.guest||'Nani';serveMeal(s,j.guest)}),
 node('home','Leave damp boots on the mat.',['Sleep until morning'],()=>advanceDay(s))]
 if(mode===2)return [knock,bag,tin,fold,load,pack,share,over,snow,exhibit,
 node('palace','“Kal bhi?” · Tomorrow, too?',['Listen for the bell'],()=>{advanceDay(s);j.knocks=2}),
 node('home','Tap, tap. This time someone is waiting.',['Answer with the third knock'],()=>{j.knocks=3;j.promise='Chal? · Haan.'})]
 if(mode===3)return [bag,tin,fold,load,pack,exhibit,node('school','Meera left a note. “I remember your '+(j.window||'little')+' window.”',['Keep the note'],()=>{j.note=j.window})]
 if(mode===4)return [node('court','A dry crease and six brass buttons.',['Start an over'],()=>{j.feeds=0;j.badminton=false}),over,snow]
 if(mode===5)return [
 node('home','The veranda is just beginning to glow.',['Host · lay a rangoli','Visit · bring sweets'],i=>{j.host=!i;j.exchange=null;j.box='Ira';j.neil=null}),
 node('home','A tiny paper street. Try the window against the diffused light.',['Near · 24 cm shadow','Far · 13 cm shadow'],i=>{j.shadow=i?13:24}),
 node('home','Zoya comes up the path. Hold the tin until her hands are steady.',['Share the sweets'],()=>{j.exchange??=0;return false}),
 node('home','“Ek khidki aur?” · One more window?',['Call Neil before the photo','Visit after the portrait'],i=>{j.neil=i?'late':'early';j.album??=[];j.album.push(i?'Six on the veranda':'Seven · Neil sets the timer')}),
 node('palace','One LED behind the smallest window.',['Light the paper street'],()=>{j.street=true}),
 node('home',j.neil==='late'?'Neil is still by his door.':'Neil asks for an extra print.',['Deliver the window and sleep'],()=>advanceDay(s)),
 node('home',j.letter||'The morning after Diwali.',['Retake with Neil','Keep the first portrait'],i=>{if(!i)j.album.push('Seven · next morning')})]
 return []
}
export function act(s,i){
 const j=s.journal,k='step'+s.mode,idx=j[k]||0,n=steps(s.mode,s)[idx]
 if(!n||!n.actions[i])return
 if(n.fx(i,n.actions[i])!==false){j[k]=idx+1;witness(s,idx,n.actions[i])}
}
export function sim(s,wet){
 const j=s.journal
 if(s.mode===5&&j.exchange!=null&&j.exchange<720){j.exchange++;if(j.exchange===480)j.box='Zoya';if(j.exchange===720)j.step5=3}
 if(j.feeding){j.feeding+=1/69;if(j.feeding>=1)j.feeding=0}
 if(wet&&j.feeds===5)j.promised=true
 if(j.feeds===6)j.promised=false
 if(s.tick>=345600)advanceDay(s)
}
