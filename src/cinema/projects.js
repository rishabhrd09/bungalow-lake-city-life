import marks from './marks.json' with {type:'json'}
const short=(title,frames,pick)=>({title,frames:900,fps:30,cuts:frames.map((s,i)=>[s*30,(frames[i+1]??30)*30-1]),pick})
export const projects={
 Brothers:{...short('Two brothers by the lake',[0,5,10,12.5,15,20,25],677),wide:true},
 Home:{...short('An evening at Aurelia',[0,5,10,15,20,25],540),wide:true},
 Portraits:short('Faces by the lake',[0,3,6,9,12,15,18,21,24,27],796),
 Gulmohar:{...short('Under the arches',[0,5,10,15,21,25],785),wide:true},
 Breeze:short('The breeze reaches the boat',[0,5,10,15,20,25],682),
 Supper:short('Room for one more',[0,5,10,15,20,25],739),
 Chase:short('One ball left',[0,4,9,14,20,25],480),
 Pilot:{title:'Kal Bhi? · Winter pilot',frames:5760,fps:24,cuts:marks,pick:2890},
 Fold:short('Can paper carry all six?',[0,5,10,15,20,25],699),
 Tomorrow:short('One more knock',[0,5,10,15,20,25],750)
}
export {marks}
