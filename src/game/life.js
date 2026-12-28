import {shops} from './shops.js'
import {chalkboard} from '../world/chalk.js'
import {updateHome,need} from '../actors/home.js'
import {remember} from '../actors/memory.js'
import {brothers,familyNames} from '../actors/brothers.js'
import {path,palace} from '../world/campus.js'
import {household,advanceDay} from '../actors/household.js'
import {director} from '../cinema/director.js'
import {sports} from '../activities/sport.js'
import {places} from '../activities/days.js'
import {available} from './day.js'
export function lifeLayer(g,land){
 const family=household(g,land.root),film=director(g),sport=sports(g)
 const v=g.viewer,c=g.city,w=v.walker,ui=g.$('task')
 const chalk=chalkboard(g,land.root)
 let page='',auto=null,old='',timer=0
 const distance=([x,y])=>Math.hypot(x-w.position.x,y+w.position.z)
 const near=k=>distance(places[k].slice(1))<(k==='court'?11:k==='school'?5.7:4.3)
 const text=(str,tag='p')=>{const el=document.createElement(tag);el.textContent=str;ui.append(el);return el}
 function add(parent,label,fn,hot=false){return g.button(parent,label,()=>{fn();g.save();render()},hot?'hot':'')}
 function go(k){
 const [,x,y,yaw]=places[k];stopWalk()
 const height=({kitchen:0,dining:0,palace:.53,home:0,glade:.95,tram:1.65,lotus:-.22,stage:-.15})[k]
 g.place(x,y,height??(c.sampler.landHeight(x,y)+.08),yaw)
 c.cycleAvatarCamera(['kitchen','dining'].includes(k)?'fp':'ots');c.camPitch=k==='kitchen'?.38:.12;page=''
 }
 function weather(label){
 g.muting=true
 const winter=['Christmas','Glacier','Aurora'].includes(label)
 c.setRain(label==='Monsoon')
 c.setWinterSnowCityMode(winter,{instant:true,withChristmas:label==='Christmas'})
 c.setDiwaliMode(label==='Diwali',{instant:true})
 if(label==='Aurora')c.setLakeFrozen('lago-sereno',false,{instant:true})
 v.setGrade(({Christmas:'dusk',Glacier:'day',Monsoon:'overcast',Aurora:'aurora',Diwali:'dusk',Spring:'day',Dusk:'sunset'})[label]||'golden');g.muting=false;g.toast(label)
 }
 function route(k){
 const seq=[...path,...palace]
 const closest=seq.slice(0,path.length).reduce((best,p,i)=>distance(p)<distance(seq[best])?i:best,0)
 if(k==='school'&&distance(seq[closest])<7)return path.slice(closest)
 if(k==='palace'&&(near('school')||near('yard')||near('court')||near('palace')))return palace.slice()
 if(k==='home'&&distance(seq[closest])<7)return path.slice(0,closest+1).reverse()
 }
 function stopWalk(){auto=null;v.touchMove=null;v.keys.delete('ShiftLeft')}
 function walk(dt){
 if(!auto)return
 if(!c.avatarMode||!auto.length||timer>28){stopWalk();render();return}
 const [x,y]=auto[0],d=distance(auto[0])
 if(d<.59){auto.shift();timer=0;return}
 timer+=dt
 const diff=Math.atan2(w.position.x-x,y+w.position.z)-w.yaw,angle=Math.atan2(Math.sin(diff),Math.cos(diff))
 w.yaw+=Math.sign(angle)*Math.min(Math.abs(angle),dt*2.65)
 v.touchMove={forward:Math.abs(angle)<.38?1:0,strafe:0}
 if(d>3&&Math.abs(angle)<.18)v.keys.add('ShiftLeft');else v.keys.delete('ShiftLeft')
 }
 function gallery(){
 shops(g,{text,add,mall:land.mall,stop:stopWalk,render,busy:!!auto,
 walk:([x,z])=>{
 c.cycleAvatarCamera('fp');c.camPitch=.06
 const [u,h]=land.mall.where()
 auto=[...(h>6?[[40,-143.65]]:[]),[40-x,-143.65],[40-x,z-149]]
 timer=0
 },
 close:()=>{page='';stopWalk()},home:()=>{go('home')}})
 }
 const header=document.querySelector('header')
 const role=g.button(header,'',()=>switchRole(),'lead')
 const guide=g.button(header,'Places · J',()=>browse('Places'))
 const familyButton=g.button(header,'Family',()=>browse('Family'))
 const walkButton=g.button(header,'Walk together',()=>{free();company();render();g.save()},'company')
 function company(){
 const l=g.s.life
 l.company=!l.company;family.reset();page=''
 g.toast(l.company?(l.lead==='Neil'?'Rohan':'Neil')+' will walk with you.':'Walking on your own.')
 }
 const mallButton=g.button(header,'Galleria',()=>browse('Galleria'),'arcade')
 function free(){
 if(g.capturing)finish()
 if(g.s.mode!==0)g.choose(0)
 stopWalk()
 }
 function browse(next){
 free();page=page===next?'':next
 if(page==='Galleria'&&!land.mall.here())land.mall.arrive()
 document.body.classList.remove('showTools')
 render();g.save()
 }
 function switchRole(){
 if(g.inVenue||g.capturing)return
 if(c.switchAvatar()){family.reset();g.save();render()}
 }
 function tomorrow(){
 advanceDay(g.s);weather('Spring');family.reset();go('home')
 }
 function location(){
 if(!c.avatarMode||c.boating||c.ridingActiva||c.ridingTram||c.seated)return ''
 if(land.mall.here())return land.mall.here()
 if(Math.hypot(w.position.x+62.5,w.position.z-145)<6.3)return 'school'
 if(Math.hypot(w.position.x-8.96,w.position.z+11.94)<3.8&&w.position.y<1.75)return 'table'
 return ''
 }
 function signature(){
 return [g.s.mode,g.s.classic,g.s.life.lead,page,location(),family.nearby,!!auto].join('|')
 }
 function render(){
 if(g.inVenue||g.capturing)return
 old=signature()
 const s=g.s,l=s.life,brother=l.lead==='Neil'?'Rohan':'Neil',here=location()
 role.textContent=l.lead+'  ⇄  '+brother+' · P'
 role.title='Play as '+brother
 for(const b of [role,guide,mallButton,familyButton])b.hidden=s.classic
 walkButton.hidden=s.classic||s.mode!==0
 walkButton.textContent=l.company?'Together ✓':'Walk together'
 walkButton.title=l.company?'Walk alone':'Invite '+brother+' to walk with you'
 walkButton.setAttribute('aria-pressed',String(l.company))
 ui.hidden=s.classic;ui.classList.remove('gul','atlas','brief');ui.replaceChildren()
 if(s.classic)return
 if(s.mode===7){film.show();return}
 if(s.mode===6){
 text('Light and weather','h3')
 const r=g.row(ui)
 for(const label of ['Spring','Monsoon','Glacier','Christmas','Aurora','Dusk','Diwali'])add(r,label,()=>weather(label))
 add(r,'Red paving',()=>c.setSantoriniPaverMode('red'))
 g.button(g.row(ui),'Explore',()=>g.choose(0),'hot');return
 }
 if(page==='Galleria'){gallery();return}
 if(page==='Places'){
 ui.classList.add('atlas')
 text('Bungalow Lake City','small');text('Where to?','h3')
 const grid=g.row(ui,'grid')
 for(const key of ['home','school','dining','kitchen','palace','garden','glass','glade','stage','tram','cafe','lotus','alley','lake','court','yard'])
 add(grid,places[key][0],()=>go(key),key==='home'||key==='school')
 for(const h of land.neighbours.homes)add(grid,h.title,()=>{land.neighbours.visit(h);page=''})
 const r=g.row(ui)
 for(const k of ['school','home'])if(!near(k)&&route(k))add(r,'Walk to '+(k==='school'?'school':'home'),()=>{auto=route(k);timer=0;page=''})
 add(r,'Close',()=>page='')
 return
 }
 if(page==='Family'){
 text('Villa Aurelia','small');text('At home','h3')
 text('Neil and his elder brother Rohan live here with their sister Ira, Mummy and Appa.')
 const r=g.row(ui)
 add(r,l.company?'Walk alone':'Walk with '+brother,company,true)
 add(r,'Go home',()=>go('home'))
 const a=g.row(ui)
 add(a,'Dinner together',()=>moment(false),true)
 add(a,'Diwali at home',()=>moment(true),true)
 if(l.dinner===s.day||l.diwali===s.day)text([l.dinner===s.day?'Ate together':'',l.diwali===s.day?'Lit the diyas':''].filter(Boolean).join(' · '),'small')
 const b=g.row(ui)
 if(s.tick<540*360)add(b,'Late afternoon',()=>{s.tick=540*360;weather('Dusk');updateHome(s,false,Object.keys(familyNames));go('home')})
 add(b,'Next morning',tomorrow);add(b,'Close',()=>page='')
 return
 }
 ui.classList.add('brief')
 if(auto)add(ui,'Stop walking',stopWalk)
 else if(here==='school')add(ui,'Draw on the chalkboard',chalk.open)
 else if(here==='table')add(ui,'Dinner together',()=>moment(false))
 else if(here)add(ui,here==='plaza'?'Browse Galleria':'Browse this shop',()=>page='Galleria')
 else ui.hidden=true
 if(family.nearby&&!auto){
 ui.hidden=false
 const who=family.nearby
 add(ui,'Greet '+(familyNames[who]||(who==='Sen'?'Ms Sen':who)),family.greet)
 }
 }
 function moment(festival){
 stopWalk();page=''
 go(festival?'home':'dining')
 if(g.s.tick<630*360)g.s.tick=630*360
 weather(festival?'Diwali':'Dusk')
 updateHome(g.s,false,Object.keys(familyNames))
 v.keys.clear();document.exitPointerLock?.();g.save()
 g.moment={festival,camera:0,time:0,action:-100}
 document.body.classList.add('familyScene')
 try{film.begin('Home');film.draw(festival?15:0)}catch(e){finish();throw e}
 ui.replaceChildren();ui.className='brief';ui.hidden=false
 const r=g.row(ui)
 const action=g.button(r,festival?'Light the diyas':'Take a bite',()=>{
 const m=g.moment,l=g.s.life,tag=festival?'diwali':'dinner'
 if(m.time-m.action<3)return
 m.action=m.time
 if(l[tag]!==g.s.day){
 for(const name of Object.keys(familyNames)){
 remember(g.s,name,tag,festival?'We lit the diyas together.':'We ate together at home.',1)
 if(!festival)need(g.s,name).appetite=0
 }
 l[tag]=g.s.day
 }
 if(festival){action.disabled=true;action.textContent='Diyas lit'}
 },'hot')
 g.button(r,'Change view',()=>{g.moment.camera=(g.moment.camera+1)%3})
 g.button(r,'Get up · Esc',finish)
 }
 function finish(){
 const moment=g.moment
 film.end()
 document.body.classList.remove('familyScene','clean')
 g.moment=null
 if(moment){family.frame();render();g.save()}
 else film.show()
 }
 function tick(){
 if(g.s.classic)return
 if(g.inVenue)return sport.tick()
 if(g.s.tick>=989*360){advanceDay(g.s);weather('Spring');return}
 if(g.s.tick%360===0)updateHome(g.s,c.rainTarget>.5,Object.keys(familyNames))
 }
 function frame(dt){
 if(g.inVenue)return sport.frame()
 land.frame(dt);family.frame(dt);walk(dt)
 if(signature()!==old)render()
 }
 function start(i){
 if(!g.s.classic){
 const index=i===9?1:brothers.indexOf(g.s.life.lead)
 if(c.avatar!==c.avatars[index])c.switchAvatar(index)
 }
 c.lifeActors?.sync();family.frame()
 if(i===9){g.$('toast').hidden=true;ui.className='';return sport.start(i)}
 render()
 }
 function leave(){
 stopWalk();film.clearGuide()
 if(g.capturing)finish()
 if(g.inVenue)sport.leave()
 page='';ui.hidden=true
 }
 function key(e){
 if(g.inVenue)return sport.key(e)
 if(g.capturing){if(e.code==='Escape')finish();return true}
 if(g.s.classic)return
 if(['KeyW','KeyS','KeyD','KeyA','Escape'].includes(e.code)&&auto){stopWalk();render()}
 if(e.code==='KeyP'){if(!e.repeat)switchRole();return true}
 if(e.code==='KeyJ'){if(!e.repeat)browse('Places');return true}
 if(e.code==='Escape'&&page){page='';render();return true}
 }
 return {land,family,pause(){sport.stopInput()},director:film,modes:available,reset(){
 land.toggle();family.reset();chalk.draw();c.lifeActors?.sync();render()
 },finish,start,leave,frame,tick,key,render,go}
}
