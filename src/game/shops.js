import {order,outing,books,buy,toppings,serve,marketBag} from '../activities/galleria.js'
import {carromCard} from '../activities/club.js'
import {stops} from '../world/galleria.js'
export const shopLabels={books:'Kāgaz Books',club:'Carrom club',chaat:'Imli Chaat'}
export function shops(g,{text,add,mall,walk,stop,render,home,close,busy}){
 const ui=g.$('task'),s=g.s,o=outing(s),here=mall.here()
 ui.classList.add('gul')
 text('Gulmohar   /   Day '+s.day+'   ·   ₹'+o.balance,'small')
 const result=message=>{if(message)g.toast(message)}
 if(busy){
 text('Walking the arcade','h3')
 text('Move to take over or wait until you reach the shop.')
 add(g.row(ui),'Stop walking',stop)
 return
 }
 if(!here){
 text('Gulmohar Galleria','h3')
 text('Take the south promenade for chaat, books and a six-shot game of carrom.')
 add(g.row(ui),'Visit the Galleria',()=>mall.arrive(),true)
 }else if(here==='plaza'){
 text('Under the arches','h3')
 text('Earn a stamp at each shop to take home a Galleria postcard. Your family adds ₹150 each morning, up to ₹600.')
 for(const [id,title] of Object.entries(shopLabels)){
 const row=g.row(ui)
 add(row,title,()=>mall.arrive(id),true)
 const [x,z]=mall.where()
 if(Math.abs(x)<2&&z>=6||Math.abs(x)<11&&z>4.4&&z<6.2)add(row,'Walk to '+title,()=>walk(stops[id]))
 }
 }else if(here==='books'){
 text('Kāgaz Books','h3')
 text('Choose one book a day for ₹90. Your reader will reply tomorrow.')
 for(let i=0;i<books.length;i++){
 const [title,name,excerpt]=books[i]
 if(o.library.includes(i)){text(title,'strong');text(excerpt)}
 else{
 const b=add(g.row(ui),title+' · '+name,()=>result(buy(s,i)),true)
 b.disabled=o.balance<90||o.gift?.day===s.day
 }
 }
 if(o.gift?.open)text(books[o.gift.book][1]+' · '+books[o.gift.book][3])
 }else if(here==='chaat'){
 const [name,...recipe]=order(s)
 text('Imli Chaat','h3')
 if(!o.served){
 text(name+'’s dahi puri · ₹60')
 text(recipe.map(i=>toppings[i]).join('   →   '))
 text(o.mix.length?o.mix.map(i=>toppings[i]).join('   /   '):'Tap three toppings in order.','small')
 const row=g.row(ui)
 toppings.forEach((name,i)=>{
 add(row,name,()=>o.mix.push(i)).disabled=o.mix.includes(i)||o.mix.length===3
 })
 const a=g.row(ui)
 add(a,'Serve '+name,()=>result(serve(s)),true).disabled=o.mix.length!==3||o.balance<60
 add(a,'Start over',()=>o.mix=[])
 }else text('One plate, two spoons. '+name+' saved you the last puri. A new order comes tomorrow.')
 add(g.row(ui),'Kitchen supplies · ₹45',()=>result(marketBag(s)||'Your pantry is full.')).disabled=o.balance<45
 }else{
 text('The Carrom Room','h3')
 text('Six shots to pocket a coin. Win ₹40 once a day. Best score · '+o.best)
 add(g.row(ui),o.round&&!o.round.done?'Resume carrom':'Play carrom',()=>{
 if(o.round?.done)o.round=null
 carromCard(g,render)
 },true)
 }
 if(here&&here!=='plaza'){
 const r=g.row(ui)
 for(const [key,title] of Object.entries(shopLabels))if(here!==key)add(r,title,()=>mall.arrive(key))
 add(r,'Arcade',()=>mall.arrive())
 }
 text(o.postcard?'Postcard collected · Three stamps':o.stamps.length+' / 3 stamps   '+o.stamps.join('   ·   '),'p').className='seal'
 if(o.notes.length)text(o.notes[0])
 const row=g.row(ui)
 add(row,'Back home',home);add(row,'Close',close)
}
