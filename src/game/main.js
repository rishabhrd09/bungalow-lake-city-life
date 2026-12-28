import {loadIndices} from '../actors/distance.js'
import {Group} from 'three'
import {campusSteps} from '../world/campus.js'
import {cadence} from './cadence.js'
import {staged,nextTask,prepareTrees} from './startup.js'
import {residentFiles} from '../actors/household.js'
import {everyday,available} from './day.js'
import {bindings} from './controls.js'
import {FloorForgeViewer} from '../../vendor/viewer/src/index.js'
import {fresh,modes,storage,decode} from './save.js'
import {lifeLayer} from './life.js'
const $=id=>document.getElementById(id), canvas=$('city'),panel=$('panel')
const saves=storage(), g={s:saves.get('auto')||fresh(),$,save,place,toast,button,row,menu,resume,choose,card}
let viewer,lc,layer,flash,loaded=false,shouldDraw
const controls=bindings(g,settings)
function toast(text){
 clearTimeout(flash);$('toast').textContent=text;$('toast').hidden=false
 flash=setTimeout(()=>$('toast').hidden=true,3200)
}
function button(p,text,fn,cls=''){
 const b=document.createElement('button');b.textContent=text;b.className=cls;b.onclick=()=>{try{fn()}catch(e){toast(e.message);console.error(e)}};p.append(b);return b
}
function row(p,css='row'){const r=document.createElement('div');r.className=css;p.append(r);return r}
function place(x,y,z=-.54,yaw=0){
 g.s.pose=[x,y,z,yaw]
 if(!lc.avatarMode||lc.boating||lc.ridingActiva||lc.ridingTram||lc.seated){lc.exitAllInteractive();lc.toggleAvatar()}
 const w=viewer.walker
 w.teleport(w.position.clone().set(x,z,-y),yaw,0)
 lc.avatar.snapPose(w.position,yaw);lc._avatarRoot.copy(w.position);lc._snapOtsCam(w.position,yaw)
 lc.water.invalidateReflection()
}
function save(k='auto'){
 if(!loaded||g.capturing)return
 const s=g.s,w=viewer.walker,p=w.position
 if(lc.avatarMode&&!lc.boating&&!lc.ridingActiva&&!lc.ridingTram&&!lc.seated&&w.onGround)s.pose=[p.x,-p.z,p.y,w.yaw]
 s.world={grade:viewer.gradeName,rain:lc.rainTarget>.5,...lc.getWinterSnowState(),diwali:lc.getDiwaliState().enabled,cam:lc.avatarCam}
 try{saves.put(k,s);g.lastSave=Date.now();if(k!=='auto')toast('Saved to '+k)}catch(e){toast('Could not save · '+e.message);throw e}
}
function restore(s){
 g.s=everyday(s)
 const a=s.world
 viewer.setQuality(s.settings.quality)
 lc.setWinterSnowCityMode(!!a.citySnowMode,{instant:true,withChristmas:!!a.christmasDecor})
 for(const [id,v] of Object.entries(a.frozenLakes||{}))if(id in lc.getLakeFrozenState())lc.setLakeFrozen(id,!!v,{instant:true})
 lc.setWinterSnowfall(!!a.snowfall);lc.setDiwaliMode(!!a.diwali,{applyTwilight:false,instant:true});lc.setRain(!!a.rain);viewer.setGrade(a.grade)
 place(...s.pose)
 lc.cycleAvatarCamera(a.cam||'ots')
 layer?.reset()
}
function card(title,sub='Life by the Lake'){
 viewer.paused=true;layer?.pause();viewer.keys.clear();document.exitPointerLock?.();document.body.classList.remove('clean','showTools')
 panel.hidden=false;panel.innerHTML='<div class="card"><small></small><h2></h2></div>'
 const el=panel.firstChild
 el.firstChild.textContent=sub;el.lastChild.textContent=title
 return el
}
function resume(){requestFrame();controls.clear();panel.hidden=true;viewer.paused=!!g.inVenue;canvas.focus();viewer.lastTick=g.last=performance.now();layer?.resume?.()}
function choose(i){if(!available.includes(i)||g.s.classic&&i!==0)return;if(i===9&&(lc.ridingActiva||lc.boating||lc.ridingTram||lc.seated||lc._seatSeq)){toast('Return to walking before the race');return}if(i>=8&&g.s.mode<8)g.s.returnMode=g.s.mode;layer?.leave();g.s.mode=i;resume();layer?.start(i);save()}
function menu(){
 const p=card('Life by the Lake','Bungalow Lake City  ·  Day '+g.s.day)
 const a=row(p)
 button(a,'Continue',resume,'hot');button(a,'Save & load',slots);button(a,'Settings',settings)
 const r=row(p,'grid')
 for(const i of g.s.classic?[0]:layer.modes)button(r,modes[i],()=>choose(i))
 const b=row(p)
 button(b,g.s.classic?'Enable Life':'Classic city',()=>{g.s.classic=!g.s.classic;choose(0);layer.reset()})
 button(b,'New game',()=>{if(confirm('Replace autosave? Manual slots will stay.')){load(fresh())}})
 button(b,'Controls',help)
}
function help(){
 const p=card('Controls')
 for(const line of ['WASD to walk · Shift to run · arrows to turn · drag to look · Space to jump · Ctrl to crouch','V switches walking and orbit · C cycles shoulder, first person, portrait and foot views · P switches brothers · J opens Places · F operates doors · E interacts','G rides the Activa as Rohan · H headlight · L horn · B boat · T tram','I glacier · N aurora · R rain · K Diwali · City controls opens all 38 views, weather, lanterns and residents','M pauses · Esc exits the current city action · U hides and restores controls'])p.append(Object.assign(document.createElement('p'),{textContent:line}))
 button(p,'Back',menu)
}
function load(s){layer.leave();restore(s);resume();layer.start(s.mode,true);save()}
function slots(){
 const p=card('Saved days')
 for(const k of ['one','two','three']){
 const s=saves.get(k),r=row(p)
 button(r,'Save '+k,()=>{if(!s||confirm('Overwrite slot '+k+'?')){save(k);slots()}})
 if(s)button(r,'Day '+s.day+' · '+modes[available.includes(s.mode)?s.mode:0]+' →',()=>load(s))
 }
 const r=row(p)
 button(r,'Export game',()=>{
 save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(g.s)],{type:'application/json'}));a.download='Lake-City-day-'+g.s.day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 })
 button(r,'Import…',()=>{
 const f=document.createElement('input');f.type='file';f.accept='.json'
 f.onchange=async()=>{try{const s=decode(await f.files[0].text());if(confirm('Load day '+s.day+' and replace autosave? Manual saves stay intact.'))load(s)}catch(e){alert(e.message)}}
 f.click()
 })
 button(p,'Back',menu)
}
function settings(){
 requestFrame()
 const p=card('Settings'),s=g.s.settings
 const heading=label=>p.append(Object.assign(document.createElement('small'),{textContent:label}))
 heading('Frame rate')
 const rate=row(p)
 for(const [label,value] of [['Adaptive · 60 fps',false],['Battery saver · 30 fps',true]]){
 const b=button(rate,label,()=>{s.battery=value;save();settings()},!!s.battery===value?'hot':'')
 b.setAttribute('aria-pressed',String(!!s.battery===value))
 }
 p.append(Object.assign(document.createElement('p'),{textContent:'Slows down when you stand still. Both modes keep full detail and 4K film quality.'}))
 heading('Graphics')
 const a=row(p)
 for(const q of ['performance','balanced','high'])button(a,q,()=>{viewer.setQuality(q);s.quality=q;settings()},s.quality===q?'hot':'')
 for(const [key,label,min,max] of [['volume','City sound',0,1],['sensitivity','Look sensitivity',.25,2],['scale','Caption scale',.8,1.5]]){
 const l=document.createElement('label'),f=document.createElement('input')
 f.type='range';f.min=min;f.max=max;f.step=.05;f.value=s[key];f.oninput=()=>{s[key]=Number(f.value)}
 l.append(label,f);p.append(l)
 }
 button(p,s.hindi?'Captions · हिन्दी + English':'Captions · English',()=>{s.hindi=!s.hindi;layer.render();settings()})
 button(p,'Keys & controller',controls.show)
 button(p,s.motion?'Reduce movement':'Restore movement',()=>{s.motion=!s.motion;settings()})
 button(p,'Back',()=>{save();menu()})
}
function pause(){if(!loaded)return;controls.clear();if(g.capturing){layer.finish()}save();if(panel.hidden)menu()}
function toggle(){if(g.capturing){layer.finish();return}if(panel.hidden)pause();else resume()}
addEventListener('keydown',e=>{
 if(!loaded||e.metaKey||e.ctrlKey||(!['KeyM','Escape','KeyU'].includes(e.code)&&e.target.matches?.('input,select,textarea')))return
 if(e.code==='KeyM'||(!panel.hidden&&e.code==='Escape')){e.stopImmediatePropagation();if(!e.repeat)toggle();return}
 if(!panel.hidden){e.stopImmediatePropagation();return}
 if(e.code==='KeyU'&&!e.repeat)document.body.classList.toggle('clean')
 if(layer.key?.(e)){e.stopImmediatePropagation();e.preventDefault()}
},true)
addEventListener('blur',pause);addEventListener('lake-pause',pause);addEventListener('lake-toggle',toggle)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
addEventListener('pagehide',()=>save())
$('pause').onclick=toggle
$('tools').onclick=()=>document.body.classList.toggle('showTools')
$('camera').onclick=()=>{if(!lc.avatarMode&&!lc.ridingActiva&&!lc.boating)lc.toggleAvatar();else window.dispatchEvent(new KeyboardEvent('keydown',{key:'c',code:'KeyC'}))}
let lastVolume,queued=false
function requestFrame(){
 if(!queued&&loaded){queued=true;requestAnimationFrame(frame)}
}
function frame(now){
 queued=false
 if(viewer.disposed)return
 controls.poll()
 const gain=lc.audio.masterGain?.gain,volume=panel.hidden&&!g.inVenue?g.s.settings.volume:0
 if(gain&&lastVolume!==volume){gain.value=volume;lastVolume=volume}
 // A paused menu is DOM only. Keep polling only if a gamepad can resume it.
 if(!panel.hidden&&!g.capturing){
 if(g.s.settings.pad)requestFrame()
 return
 }
 requestFrame()
 if(document.hidden||!shouldDraw(now))return
 const diff=Math.max(0,Math.min(.25,(now-g.last)/1000)||0)
 g.last=now
 try{
 if(!viewer.paused){layer.family.detail();viewer.tick(now)}
 if(g.moment){const m=g.moment;m.time+=diff;layer.director.draw((m.festival?15:0)+m.time%15)}
 else if(g.capturing)layer.director.frame(diff)
 if(panel.hidden&&!g.capturing){
 g.acc+=diff
 while(g.acc>=1/60){g.acc-=1/60;layer.tick();if(!g.inVenue&&!g.s.classic)g.s.tick++}
 layer.frame(diff)
 const time=Math.floor(g.s.tick/360)+450
 const label=(g.s.classic?'Classic':'Day '+g.s.day+' · '+String(Math.floor(time/60)%24).padStart(2,'0')+':'+String(time%60).padStart(2,'0'))+'   /   '+modes[g.s.mode]+(Date.now()-g.lastSave<2500?'   ✓ Saved':'')
 if($('clock').textContent!==label)$('clock').textContent=label
 }
 }catch(error){
 console.error(error)
 if(g.capturing)layer.finish()
 if(g.inVenue)layer.leave()
 const p=card('Activity interrupted')
 p.append(Object.assign(document.createElement('p'),{textContent:error.message}))
 button(p,'Return to Explore',()=>choose(0))
 button(p,'Save & load',slots)
 }
 viewer.lookSensitivity=g.s.settings.sensitivity;viewer.reducedMotion=!g.s.settings.motion
 const size=g.s.settings.scale+'em'
 if($('task').style.fontSize!==size)$('task').style.fontSize=size
}
function problem(e){
 console.error(e);$('loading').hidden=false;$('status').textContent=e.message
 button($('loading'),'Reload',()=>location.reload())
}
async function init(){
 const meter=document.querySelector('progress')
 meter.max=18
 g.boot=[]
 function stage(label){
 $('status').textContent=label
 meter.value=Math.min(meter.max-1,meter.value+1)
 g.boot.push([label,Math.round(performance.now())])
 }
 const fetchJson=async name=>{const r=await fetch('./'+name+'.json');if(!r.ok)throw Error('Missing '+name);return r.json()}
 const plan=Promise.all(['city/scene','city/building','build'].map(fetchJson))
 const trees=prepareTrees()
 g.cache=trees.hits
 g.indices=loadIndices()
 g.files=residentFiles(g.s.pose)
 viewer=g.viewer=new FloorForgeViewer(canvas,{manualFrames:true,quality:g.s.settings.quality,onStatus:t=>{if(loaded&&panel.hidden&&!g.capturing&&!g.muting)toast(t)}})
 viewer.lifeHomes=true
 const [s,b,build]=await plan
 await staged(viewer.sceneSteps(s,b,trees),stage)
 lc=g.city=viewer.lakeCity
 if(!lc)throw Error('City failed to load')
 stage('Opening Discovery School…')
 await nextTask()
 layer=g.layer=lifeLayer(g,await staged(campusSteps(g),stage))
 restore(g.s)
 layer.land.frame(0)
 const r=viewer.renderer
 // Match the linear offscreen target used by the actual scene pass. Kick off
 // compilation while local textures and the rest of the household are prepared.
 viewer.resize()
 const compile=(part,all=false)=>{
 // Compile lit objects with the real light list. Include the offscreen school
 // cast in the second batch so the first visit can reuse their programs.
 const visible=new Group(),rt=r.getRenderTarget()
 const collect=o=>{if(o.isMesh||o.isPoints||o.isLine)visible.children.push(o)}
 if(all)part.traverse(collect)
 else part.traverseVisible(collect)
 try{r.setRenderTarget(viewer.composer.inputBuffer);return r.compileAsync(visible,viewer.camera,viewer.scene)}
 finally{r.setRenderTarget(rt)}
 }
 stage('Matching light and reflections…')
 const shaders=compile(viewer.scene)
 await Promise.all([lc.assetPackReady,layer.family.ready,shaders])
 stage('Welcoming the family…')
 await nextTask()
 layer.family.frame(0)
 const finish=Promise.all([compile(lc.avatar.group),compile(layer.land.root,true)])
 await lc.compressedTexturesReady
 while(lc.compressedTextures.getStats().pending){lc.compressedTextures.update();await nextTask()}
 await finish
 delete g.files;delete g.indices
 const pack=lc.assetPack
 if(!pack.loaded.dem||pack.mode!=='http-hybrid')throw Error('City asset pack unavailable · check city/assets/manifest.json and terrain.')
 if(pack.loaded.textures.length<3||pack.loaded.skyPMREMs.length<3)toast('Asset fallback · '+JSON.stringify(pack.loaded))
 stage('Stepping outside…')
 g.build=build.id;g.acc=0
 shouldDraw=cadence(g)
 layer.start(g.s.mode,true)
 await nextTask()
 viewer.lastTick=performance.now()-16
 if(!viewer.paused)viewer.tick()
 meter.value=meter.max
 $('loading').hidden=true;loaded=true;g.last=g.loaded=performance.now()
 window.lake=g
 setInterval(()=>{if(panel.hidden&&!g.capturing)save()},20000)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();problem(Error('Graphics context lost. Reload to resume.'))})
 requestFrame()
}
init().catch(problem)
