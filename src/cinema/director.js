import {projects} from './projects.js'
import {staging} from './stage.js'

import * as T from 'three'
// [camera start, camera finish, focus point, vertical FOV] in plan metres
export const cuts={
 'Cozy Christmas Walk':[
 [[2.68,-12.1,1.15],[2.64,-9.8,1.06],[2.9,0,2.75],67],
 [[-2,-11,1.23],[-3,-10,1.26],[-5,-4,2.5],70],
 [[-17.1,-13,1.04],[-16.6,-10.3,1.03],[-15.4,-4,2.5],73],
 [[-16.6,1,1.1],[-17.44,4,1.18],[-20,12,3.2],68],
 [[-56,-147,1.02],[-55,-144,1.06],[-60,-122,5.1],66],
 [[-53,-134,1.05],[-54,-132.6,1.1],[-53,-104,8.1],65]],
 'Deep Snow & Northern Lights':[
 [[9,84,2],[9.4,87,2.2],[12,112,8.9],72],
 [[-54,-127,1.72],[-54,-123.5,2.11],[-54,-109,4],69],
 [[7,89,1.92],[6,91.5,2.03],[1,110,7.2],67],
 [[2.62,-7,1.14],[2.6,-5.9,1.1],[2.65,0,1.9],65],
 [[-59,-134,1.12],[-57,-134,1.17],[-54,-100,11],69],
 [[-30,-131,1.04],[-32,-131,1.06],[-49,-99,8.4],65]]
}
const programme=['Brothers','Home','Portraits','Gulmohar','Breeze',...Object.keys(cuts)]
const pt=([x,y,h])=>new T.Vector3(x,h,-y)
export function director(g){
 const v=g.viewer,c=g.city,cam=v.camera,ui=g.$('task')
 let duration=30,rate=30
 let guide,take,prev,shot,playing=false,t=0,recording=false
 function clearGuide(){guide?.remove();guide=null}
 function snapshot(){
 return {eye:cam.position.toArray(),quat:cam.quaternion.toArray(),fov:cam.fov,aspect:cam.aspect,grade:v.gradeName,rain:c.rainTarget,snow:c.getWinterSnowState(),diwali:c.getDiwaliState().enabled,pose:[...g.s.pose],day:g.s.day,time:v.time,focus:cam.getWorldDirection(new T.Vector3()).multiplyScalar(8).add(cam.position).toArray(),
 marks:Object.fromEntries(Object.entries(g.layer.family.cast).filter(([,a])=>a.scene.visible).map(([k,a])=>[k,[...a.scene.position.toArray(),...a.scene.quaternion.toArray()]])),
 revision:g.build,seed:g.s.seed,red:c.santoriniPaverMode}
 }
 function hide(){
 for(const a of c.avatars)a.group.visible=false
 for(const o of prev.hidden)o.visible=false
 }
 function begin(name,w,h){
 if(name&&!programme.includes(name))throw Error('This take is in the previous release archive.')
 if(prev)end()
 clearGuide();g.save()
 g.layer.family.detail(true)
 const hidden=[]
 v.scene.traverse(o=>{if(/vlc-(life-residents|life-peacock|swans|chai-|contact-shadow|v3-horse|v3-carriage|life-umbrellas|life-hand-lantern)|bird|gull|butterfl|fish|rider|wildlife|firefl|lantern-hand|animal|peafowl/i.test(o.name))hidden.push(o)})
 hidden.push(...g.layer.land.lesson,g.layer.land.table.root,c.activa.group,c.diwaliAvatars.group,c.market.group,...Object.values(g.layer.family.cast).map(a=>a.scene),g.layer.family.sweets)
 prev={...snapshot(),hidden,visible:new Map(),paused:v.paused,ratio:v.renderer.getPixelRatio()}
 v.scene.traverse(o=>{if(o.name||o.isGroup||hidden.includes(o))prev.visible.set(o,o.visible)})
 g.capturing=true;v.paused=true;shot=cuts[name];t=0
 g.layer.land.mall.frame(0)
 rate=projects[name]?.fps??30
 duration=projects[name]?projects[name].frames/rate:30
 if(projects[name])take=staging(g,name)
 if(shot){
 c.setDiwaliMode(false,{instant:true});c.setRain(false);c.setWinterSnowCityMode(true,{instant:true,withChristmas:true})
 c.setLakeFrozen('lago-sereno',false,{instant:true});c.setSantoriniPaverMode('red');v.setGrade('aurora')
 }
 c.setPhotorealCinemaMode(true);hide()
 if(w&&h){v.renderer.setPixelRatio(1);v.renderer.setSize(w,h,false);v.composer.setSize(w,h);cam.aspect=w/h}
 cam.updateProjectionMatrix()
 }
 function draw(seconds=0){
 if(!prev)return
 t=Math.min(duration-.0001,Math.max(0,seconds))
 if(shot){
 const idx=Math.floor(t/5),[a,b,look,fov]=shot[idx],u=t/5-idx
 cam.position.lerpVectors(pt(a),pt(b),u*u*(3-2*u))
 cam.fov=fov;cam.lookAt(pt(look));cam.updateProjectionMatrix()
 }
 const time=shot||take?15+t:prev.time
 v.time=time;hide();take?.draw(t)
 const on=Object.values(g.layer.family.cast).filter(a=>a.scene.visible)
 c.syncForCapture(time);hide()
 for(const actor of on)actor.scene.visible=true
 take?.after?.(t)
 if(take?.render?.(t))return
 v.updateLights(true);v.renderer.shadowMap.needsUpdate=true;v.composer.render(1/rate)
 }
 function end(){
 if(!prev)return
 const a=prev
 try{
 c.setPhotorealCinemaMode(false)
 if(shot||take){
 take?.dispose();take=null
 c.setWinterSnowCityMode(a.snow.citySnowMode,{instant:true,withChristmas:a.snow.christmasDecor})
 for(const [k,on] of Object.entries(a.snow.frozenLakes))c.setLakeFrozen(k,on,{instant:true})
 c.setWinterSnowfall(a.snow.snowfall);c.setDiwaliMode(a.diwali,{instant:true,applyTwilight:false})
 c.setSantoriniPaverMode(a.red);c.setRain(a.rain);v.setGrade(a.grade)
 }
 v.time=a.time;cam.position.fromArray(a.eye);cam.quaternion.fromArray(a.quat);cam.fov=a.fov;cam.aspect=a.aspect;cam.updateProjectionMatrix()
 for(const [o,visible] of a.visible)o.visible=visible
 v.renderer.setPixelRatio(a.ratio);v.resize();c.syncForCapture(a.time);c.water.invalidateReflection()
 }finally{g.capturing=false;v.paused=a.paused;prev=shot=null;playing=false;v.dirty=true;document.body.classList.remove('clean')}
 }
 function photo(label='Lake City',story=false){
 clearGuide();const data=snapshot()
 try{
 if(!story){begin();draw()}else v.composer.render(.016)
 const el=document.createElement('canvas');el.width=396;el.height=Math.round(396/cam.aspect)
 el.getContext('2d').drawImage(v.canvas,0,0,el.width,el.height)
 g.s.photos.push({...data,label,thumb:el.toDataURL('image/jpeg',.78)})
 if(g.s.photos.length>14)g.s.photos.shift()
 }finally{if(!story)end()}
 g.save()
 }
 function show(){
 ui.hidden=false;ui.replaceChildren()
 const r=g.row(ui)
 if(prev){
 const slider=document.createElement('input');slider.type='range';slider.setAttribute('aria-label','Film timeline');slider.max=duration*rate-1;slider.value=Math.round(t*rate);slider.id='timeline'
 slider.oninput=()=>{playing=false;draw(+slider.value/rate)}
 ui.append(slider)
 const beat=document.createElement('small')
 beat.id='beat';ui.append(beat)
 const describe=()=>{beat.textContent=Math.floor(t/60)+'m '+(t%60).toFixed(1)+'s / '+duration+'s · '+rate+' fps'}
 describe()
 const scrub=slider.oninput
 slider.oninput=()=>{scrub();describe()}
 g.button(r,'Play / pause',()=>playing=!playing)
 g.button(r,'Clean · U',()=>document.body.classList.toggle('clean'))
 g.button(r,'Finish',()=>{end();show()})
 return
 }
 g.button(r,'Take clean photo',()=>{photo();show()},'hot')
 g.button(r,'With people',()=>{photo('City life',true);show()})
 for(const name of programme)g.button(g.row(ui),projects[name]?.title||name,()=>{try{begin(name);draw();show()}catch(e){end();show();throw e}})
 const photos=g.row(ui)
 for(const p of g.s.photos.slice().reverse()){
 const im=document.createElement('img');im.src=p.thumb;im.width=88;im.alt=p.label;im.title='Revisit · '+p.label
 const b=g.button(photos,'',()=>{
 clearGuide()
 guide=document.createElement('img');guide.className='alignment';guide.alt='';guide.src=p.thumb
 document.body.append(guide)
 guide.addEventListener('animationend',clearGuide,{once:true})
 c.exitToOrbit();v.setGrade(p.grade);cam.position.fromArray(p.eye);cam.quaternion.fromArray(p.quat);cam.fov=p.fov;cam.updateProjectionMatrix()
 const target=cam.getWorldDirection(new T.Vector3()).multiplyScalar(8).add(cam.position)
 v.controls.target.copy(target);v.controls.update();g.toast(p.revision===g.build?'View restored':'City revision changed · check framing')
 });b.append(im)
 }
 g.button(g.row(ui),'Back to the city',()=>g.choose(0))
 }
 return {play(){playing=true},clearGuide,begin,draw,end,photo,show,get active(){return !!prev},frame(dt){if(playing){try{draw(t+dt);if(g.$('timeline'))g.$('timeline').value=t*rate;if(g.$('beat'))g.$('beat').textContent=Math.floor(t/60)+'m '+(t%60).toFixed(1)+'s / '+duration+'s · '+rate+' fps';if(t>=duration-.01)playing=false}catch(e){end();throw e}}}}
}
