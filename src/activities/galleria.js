import {remember} from '../actors/memory.js'
import {house,need} from '../actors/home.js'

// The shops use a small, local family outing budget. All spending is fictional.
export const books=[
 ['Under the Banyan','Ira','At noon Ira measured the shadow. By tea it had reached the swing. “Same tree, different clock,” she said.','I drew the tree at three different times. Come see it at school.'],
 ['Two Paper Boats','Neil','One fold and a second. A paper boat for Neil, and an empty one drifting close behind. Who was it for?','I folded you a little boat. Race it with me next time.'],
 ['A Tamarind Summer','Zoya','Zoya chalked a crease in the lane. Nani put the bowl of imli in the shade. Whoever hit the tree had to share.','Nani remembers that lane. She played there too!']
]
export const toppings=['Coriander','Tamarind','Curd','Sev','Pomegranate','Chilli']
const cards=[['Nani',2,1,3],['Ira',2,4,0],['Zoya',1,0,5],['Neil',0,1,3]]
export function outing(s){
 const o=s.journal.galleria??={day:s.day,balance:300,library:[],plates:0,best:0,stamps:[],notes:[],mix:[],round:null}
 if(o.day<s.day){
 o.balance=Math.min(600,o.balance+150);o.day=s.day;o.mix=[];o.served=false;o.paid=false
 if(o.gift&&!o.gift.open){
 o.gift.open=true
 const [,who,,message]=books[o.gift.book]
 remember(s,who,'book-reply',message,1);record(o,who+' · '+message)
 }
 }
 return o
}
function record(o,message){o.notes.unshift(message);o.notes.length=Math.min(o.notes.length,6);return message}
function stamp(s,kind){
 const o=outing(s)
 if(!o.stamps.includes(kind))o.stamps.push(kind)
 if(o.stamps.length===3&&!o.postcard){
 o.postcard=true
 const album=s.journal.album??=[]
 album.push('A day under the arches · Gulmohar Galleria')
 remember(s,'Nani','gulmohar','We filled the little card. It’s on our shelf now.',1)
 }
}
export function buy(s,i){
 const o=outing(s)
 if(!books[i]||o.library.includes(i)||o.balance<90||o.gift?.day===s.day)return false
 o.balance-=90;o.library.push(i);o.gift={book:i,day:s.day,open:false}
 const [title,who]=books[i]
 remember(s,who,'book-gift','We picked out '+title+' together.',1)
 stamp(s,'Books')
 return record(o,'₹90 · '+title+' for '+who+'. Check for a reply tomorrow.')
}
export const order=s=>cards[(s.day-1)%cards.length]
export function serve(s){
 const o=outing(s),[who,...want]=order(s)
 if(o.served||o.balance<60||o.mix.length!==3)return false
 if(!want.every((k,i)=>k===o.mix[i])){o.mix=[];return 'Try that order again. No charge.'}
 o.balance-=60;o.plates++;o.served=true;o.mix=[]
 const person=need(s,who);person.appetite=Math.max(0,person.appetite-26)
 remember(s,who,'chaat','You got my dahi puri just right at Gulmohar.',1)
 stamp(s,'Chaat')
 return record(o,'₹60 · You shared a plate with '+who+'.')
}
export function marketBag(s){
 const o=outing(s),h=house(s)
 if(o.balance<45||h.stock>7)return false
 h.stock+=2;o.balance-=45
 return record(o,'₹45 · Two ingredients delivered to your kitchen.')
}

// A 74 cm carrom surface, rolling slowdown and impulse collisions. The club
// plays a short pocket challenge. The red coin counts double, with no cover.
export const rail=.37,pocket=.343,hz=240
export function rack(){
 const coins=[]
 const add=(x,y,r,kind)=>coins.push({x,y,r,kind,vx:0,vy:0,out:false})
 add(0,0,.016,'red')
 for(let i=0;i<6;i++){const a=i*Math.PI/3;add(.033*Math.cos(a),.033*Math.sin(a),.016,i%2?'ivory':'black')}
 for(const x of [-.25,.25])add(x,-.205,.016,'ivory')
 add(0,.265,.021,'striker')
 return {coins,shots:0,score:0,moving:false,frame:0,points:0}
}
export function aimAt(r,x){
 const k=r.coins.at(-1)
 const clear=p=>r.coins.every(c=>c===k||c.out||Math.hypot(c.x-p,c.y-.265)>k.r+c.r+.001)
 for(let i=0;i<60;i++)for(const sign of [1,-1]){
 const a=Math.max(-.254,Math.min(.254,x+sign*i*.01))
 if(clear(a)){Object.assign(k,{x:a,y:.265,vx:0,vy:0,out:false});return}
 }
}
export function shoot(r,x,angle,power){
 if(r.moving||r.done||![x,angle,power].every(Number.isFinite))return false
 aimAt(r,x)
 const k=r.coins.at(-1),a=Math.max(-80,Math.min(80,angle))*Math.PI/180
 const speed=.35+Math.max(0,Math.min(100,power))*.022
 k.vx=Math.sin(a)*speed;k.vy=-Math.cos(a)*speed
 r.moving=true;r.shots++;r.points=0;r.frame=0
 return true
}
export function physics(r,sound){
 if(!r.moving)return
 const dt=1/hz
 r.frame++
 for(const c of r.coins){
 if(c.out)continue
 c.x+=c.vx*dt;c.y+=c.vy*dt
 const speed=Math.hypot(c.vx,c.vy),f=speed?Math.max(0,1-.64*dt/speed):0
 c.vx*=f;c.vy*=f
 if(Math.hypot(Math.abs(c.x)-pocket,Math.abs(c.y)-pocket)<.031){
 sound?.(182,1);c.out=true;c.vx=c.vy=0;r.points+=c.kind==='red'?2:c.kind==='striker'?-1:1;continue
 }
 for(const key of ['x','y'])if(Math.abs(c[key])>rail-c.r){
 sound?.(347,Math.abs(c['v'+key])*.45)
 const sign=Math.sign(c[key]);c[key]=sign*(rail-c.r)
 c['v'+key]=-sign*Math.abs(c['v'+key])*.78
 }
 }
 for(let i=0;i<r.coins.length;i++)for(let j=0;j<i;j++){
 const a=r.coins[i],b=r.coins[j]
 if(a.out||b.out)continue
 const x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y),overlap=a.r+b.r-d
 if(overlap<=0)continue
 const nx=d?x/d:1,ny=d?y/d:0
 const wa=a.kind==='striker'?.38:1,wb=b.kind==='striker'?.38:1
 const gap=overlap/(wa+wb)
 const kick=Math.max(0,((a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*1.89/(wa+wb))
 sound?.(a.kind==='striker'?680:890,kick)
 for(const [c,w] of [[a,-wa],[b,wb]]){
 c.x+=nx*gap*w;c.y+=ny*gap*w;c.vx+=nx*kick*w;c.vy+=ny*kick*w
 }
 }
 if(r.coins.every(c=>Math.hypot(c.vx,c.vy)<.0001)||r.frame>=1200){
 r.moving=false;r.score=Math.max(0,r.score+r.points)
 r.done=r.shots===6||r.coins.slice(0,-1).every(c=>c.out)
 if(!r.done)aimAt(r,0)
 }
}
export function settle(s){
 const o=outing(s),r=o.round
 if(!r?.done||r.settled)return
 r.settled=true;o.best=Math.max(o.best,r.score)
 if(r.score){
 stamp(s,'Carrom')
 if(!o.paid){o.paid=true;o.balance+=40;record(o,'Carrom prize · ₹40 towards the next outing')}
 remember(s,'Rohan','carrom','You scored '+r.score+' at the carrom club.',1)
 }
}
export function validOuting(o,day){
 const int=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 const distinct=(a,max)=>Array.isArray(a)&&new Set(a).size===a.length&&a.length<=max
 if(!o||!int(o.day,day)||o.day<1||!int(o.balance,640)||!int(o.best,10)||!int(o.plates,day)||
 ['postcard','served','paid'].some(k=>o[k]!=null&&typeof o[k]!=='boolean')||
 !distinct(o.stamps,3)||!o.stamps.every(v=>['Books','Chaat','Carrom'].includes(v))||
 !!o.postcard!==(o.stamps.length===3)||
 !distinct(o.library,3)||!o.library.every(v=>int(v,2))||
 !distinct(o.mix,3)||!o.mix.every(v=>int(v,5))||
 !Array.isArray(o.notes)||o.notes.length>6||o.notes.some(n=>typeof n!=='string'||n.length>190)||
 o.gift&&(!o.library.includes(o.gift.book)||!int(o.gift.day,day)||o.gift.day===0||typeof o.gift.open!=='boolean'))return false
 const r=o.round
 return r==null||['settled','done'].every(k=>r[k]==null||typeof r[k]==='boolean')&&!(r.done&&r.moving)&&int(r.score,10)&&int(r.shots,6)&&int(r.frame,1200)&&Number.isInteger(r.points)&&Math.abs(r.points)<=10&&typeof r.moving==='boolean'&&
 Array.isArray(r.coins)&&r.coins.length===10&&r.coins.every((c,i)=>c&&c.kind===(i===9?'striker':!i?'red':i%2&&i<7?'black':'ivory')&&c.r===(i===9?.021:.016)&&
 [c.x,c.y,c.vx,c.vy].every(Number.isFinite)&&Math.max(Math.abs(c.x),Math.abs(c.y))<=.39&&Math.max(Math.abs(c.vx),Math.abs(c.vy))<5&&typeof c.out==='boolean')
}
