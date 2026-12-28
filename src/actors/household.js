import {skinDetail} from './distance.js'
import {hairDetail} from './grooming.js'
import {nextTask} from '../game/startup.js'
import {faceSurface} from './complexion.js'
import {pathFocus} from './focus.js'
import {ground} from './ground.js'
import {players} from './portrait.js'
import {poise} from './presence.js'
import {groom} from './locks.js'
import {wardrobe} from './wardrobe.js'
import {outing,books} from '../activities/galleria.js'
import {walkingCast,brothers,outfit} from './brothers.js'
import {endHomeDay,updateHome} from './home.js'
import {finishSkin,actFace} from './performance.js'
import {remember} from './memory.js'
import {shoulder,strollPose} from './walk.js'
import {follow} from './companion.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export const people={
 Ira:['school','Counting brass buttons','quiet'],Zoya:['court','Practising a drive','quick'],Nani:['home','Folding a corner of the napkin','patient'],
 Ananya:['home','Setting bowls','welcoming'],Aarav:['market','Checking the terrace lights','precise'],Rohan:['alley','Scouting a portrait','playful'],
 Meera:['palace','Reading the labels','curious'],Devraj:['palace','Saving a page in the guest book','observant'],
 'Ms Sen':['school','Sorting fresh sheets','attentive'],Neil:['cafe','Sketching a window','shy']
}
export function routine(s,name,wet){
 const [base,habit]=people[name],j=s.journal,minute=450+Math.floor(s.tick/360)
 if(minute>=1200)return [name===j.guest?'home':'indoors',name===j.guest?'Asking for another paratha':'Ready for bed']
 if(name==='Meera'&&j.exhibit)return ['palace','I remember your '+j.window+' window.']
 if(name==='Neil'&&j.neil)return ['home',j.neil==='early'?'I brought Nani a second print.':'Did you find my sketch?']
 if(name==='Zoya'&&j.promised&&!wet)return ['court','You still have the last ball.']
 if(wet&&['alley','court','market'].includes(base))return ['school','Waiting out the rain']
 if(minute<530&&['Ira','Ananya','Aarav','Nani'].includes(name))return ['home','Preparing breakfast']
 const gift=j.galleria?.gift
 if(gift?.open&&gift.day===s.day-1&&books[gift.book][1]===name&&minute<910){
 return ['school',['Sketching the banyan shadow','Folding a second boat','Drawing a crease by the tamarind tree'][gift.book]]
 }
 if(minute<910&&['Ira','Zoya','Neil'].includes(name))return ['school','Comparing paper bridges']
 return [base,habit]
}
export function advanceDay(s){
 const j=s.journal
 endHomeDay(s);s.day++;s.tick=0;updateHome(s,false,Object.keys(people));delete j.plans;delete j.escort
 if(j.galleria)outing(s)
 if(j.guest){if(!j.house.tomorrow)j.lastMeal=j.guest;j.guest=null}
 if(j.plant)j.growth=(j.growth||0)+1
 if(j.neil)j.letter=j.neil==='late'?'Neil left a drawing of the bungalow, every window glowing.':'Neil brought a print for Nani. His sleeve is a blur.'
 if(j.waiting)j.promiseDay=s.day
 if(j.spare)j.flower='A first marigold, photographed for '+j.spare+'.'
}
const smooth=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
export function owner(t){return t>=8?'Zoya':'Ira'}
// Start the leads and nearby household while the city is still being built.
// The remaining resident group loads after those bytes have arrived.
export function residentFiles(pose){
 const loader=new GLTFLoader(),files=new Map()
 const near=Math.abs(pose[1]+145)<36?['Ira','Sen','Zoya']:Math.abs(pose[1]+109)<25?['Meera','Devraj','Nani']:['Ananya','Aarav','Ira']
 const load=name=>Promise.all([loader.loadAsync('./life/'+name+'.glb'),faceSurface(name)])
 const priority=['Neil','Rohan',...near]
 for(const name of priority)files.set(name,load(name))
 let pending=Promise.all(files.values()).catch(()=>null)
 for(const key of Object.keys(people)){
 const name=key==='Ms Sen'?'Sen':key
 if(files.has(name))continue
 const resident=pending.then(()=>load(name))
 files.set(name,resident)
 pending=resident.catch(()=>null)
 }
 for(const f of files.values())f.catch(()=>{})
 return files
}
export function household(g,root){
 const useClassic=players(g.city)
 const details=[]
 const cast={}
 const ready=(async()=>{
 for(const [name,assets] of g.files){
 const [{scene,animations},atlas]=await assets
 await nextTask()
 scene.name=name;scene.visible=false;root.add(scene)
 const bones={}
 scene.traverse(o=>{if(o.isBone)bones[o.name]=o;finishSkin(o,g.city,name,atlas)})
 const mixer=new T.AnimationMixer(scene)
 mixer.clipAction(animations[0]).play()
 cast[name]={scene,bones,mixer,clips:animations.map(a=>a.name)}
 const outfits=[]
 scene.traverse(o=>{if(o.userData.wear)outfits.push(o)})
 cast[name].outfits=outfits
 groom(cast[name],name)
 wardrobe(cast[name],name==='Neil'?'school':'daily')
 }
 const roster=walkingCast(g,cast)
 const data=await g.indices
 for(const [name,a] of Object.entries(cast)){
 const adjust=skinDetail(name,a.scene,data)
 if(adjust)details.push(adjust)
 }
 for(const a of Object.values(cast))a.shadow=ground(a)
 for(const a of [...Object.values(cast),...roster])details.push(hairDetail(a.scene))
 return roster
 })()
 const doubles=new Map()
 for(const name of Object.keys(people)){
 const root=g.city.diwaliAvatars.group.getObjectByName('vlc-diwali-avatar-'+name.toLowerCase())
 if(root?.children[0])doubles.set(name,root.children[0])
 }
 const sweets=new T.Group();root.add(sweets)
 sweets.visible=false
 // CCD keeps the reach target in world space as the torso shifts between the two hands.
 const a=new T.Vector3(),b=new T.Vector3(),o=new T.Vector3(),q=new T.Quaternion(),inv=new T.Quaternion()
 function reach(bones,side,target,amount){
 if(!amount)return
 const hand=bones['hand'+side]
 for(let i=0;i<5;i++)for(const part of ['farm','uarm']){
 const bone=bones[part+side];bone.getWorldPosition(o);hand.getWorldPosition(a).sub(o).normalize()
 b.copy(target).sub(o).normalize();q.setFromUnitVectors(a,b)
 bone.parent.getWorldQuaternion(inv).invert()
 q.premultiply(inv).multiply(inv.invert()).multiply(bone.quaternion);bone.quaternion.slerp(q,amount*.75)
 }
 }
 const home={Ira:[2.21,0,-8.72,2.9],Rohan:[3.24,0,-8.71,-2.64],Ananya:[1.3,0,-9.44,1.35],Aarav:[3.92,0,-9.62,-1.3],Neil:[2.99,0,-8.72,-2.81]}
 const school={Ira:[-62.5,-.51,145.74,.94],Zoya:[-61.04,-.51,145.47,-1.32],Sen:[-65.1,-.51,144,1.28],Neil:[-63.05,-.51,144.45,1.18]}
 const visits={Meera:[-55.34,.5,109,.97],Devraj:[-52.91,.5,109,-1.15],Nani:[-52,.5,110,-2.93]}
 const porch={Ira:[1.44,0,-1.1,.53],Rohan:[3.71,0,-1.19,-.39],Neil:[3.08,0,-1.26,-.53],Ananya:[2.22,0,-1.7,.1],Aarav:[3.04,0,-1.85,-.25]}
 let trace={points:[]},hello,nearest
 function greet(){
 if(!nearest)return
 const {who}=nearest
 hello={who,start:g.s.tick}
 remember(g.s,who,'greeting','We stopped to say hello.',1)
 }
 function frame(dt=1/60){
 const {s,city:c}=g,w=g.viewer.walker,t=s.tick/60,p=w.position
 useClassic(s.classic)
 if(g.capturing)return
 nearest=null
 const young=s.life.lead==='Neil',other=brothers[young?1:0]
 const minute=450+Math.floor(t/6),fest=c.getDiwaliState().enabled
 const inside=g.layer.land.neighbours.inside()
 const positions={...visits,...home}
 if(minute>=450&&minute<=935&&!fest)Object.assign(positions,school)
 else if(minute<480||minute<1100)Object.assign(positions,{Sen:school.Sen,Zoya:school.Zoya})
 if(fest||minute>=1060)Object.assign(positions,porch)
 if(inside)positions[inside.name==='Neil'?'Meera':'Zoya']=[...inside.visitor,inside.yaw-.88]
 const together=s.life.company&&!s.classic&&c.avatarMode&&!c.boating&&!c.ridingActiva&&!c.ridingTram&&!c.seated
 if(!together)trace={points:[]}
 const trail=together&&follow(trace,w.onGround?p:trace.points.length?new T.Vector3(...trace.points.at(-1)):p,Math.min(.1,dt),x=>w.groundHeight(x,.44),.19)
 const mark=together&&shoulder(trace,trail,w,Math.min(.1,dt),other)
 for(const [name,actor] of Object.entries(cast)){
 const {scene,bones,mixer}=actor,spot=positions[name],walking=together&&name===other
 scene.visible=!s.classic&&name!==s.life.lead&&(walking?!!mark:!!spot&&Math.hypot(spot[0]-p.x,spot[2]-p.z)<32)
 if(!scene.visible){actor.locks={};continue}
 for(const bone of Object.values(bones))bone.quaternion.identity()
 mixer.setTime((t+name.length*.173)%3)
 if(walking){
 if(mark.feet.distanceTo(p)<.43){scene.visible=false;continue}
 strollPose(actor,mark,t)
 if(mark.speed<.05)poise(actor,t)
 }else{
 actor.locks={}
 scene.position.set(...spot);scene.rotation.y=spot[3]
 }
 const dx=p.x-scene.position.x,dz=p.z-scene.position.z,d=Math.hypot(dx,dz)
 if(d<.43&&Math.abs(p.y-scene.position.y)<1){scene.visible=false;continue}
 const a=Math.atan2(dx,dz)-scene.rotation.y,angle=Math.atan2(Math.sin(a),Math.cos(a))

 const near=(1-smooth(d,1.3,3.9))*(walking?0:1-smooth(Math.abs(angle),.81,1.42))
 const look=.25*Math.sin(t*.72+scene.position.z)*(1-near)+near*angle
 if(d<3.5&&Math.abs(scene.position.y-p.y)<.72&&(!nearest||d<nearest.d))nearest={d,who:name}
 const elapsed=hello?.who===name?(s.tick-hello.start)/60:-1
 const wave=smooth(elapsed,0,.43)-smooth(elapsed,1.39,2.01)
 const height=['Ira','Neil','Zoya'].includes(name)?1.18:1.54
 const down=.14*(1-near)+near*Math.atan2(scene.position.y+height-p.y-(young?1.13:1.59),Math.max(.9,d))
 actor.shadow(walking?mark.feet.y-scene.position.y:0)
 const classroom=Math.hypot(scene.position.x+62.5,scene.position.z-145)<10
 wardrobe(actor,outfit(name,fest,classroom))
 if(!walking)poise(actor,t,look)
 if(wave>0){
 bones.uarmL.rotation.z-=.91*wave
 bones.farmL.rotation.x-=1.72*wave
 bones.farmL.rotation.z-=.68*wave
 bones.handL.rotation.z+=wave*Math.sin(12*elapsed)*.33
 }
 const face=walking?pathFocus(name,t):{smile:.22+.4*near,brow:.15*near,down,look}
 actFace(actor,name,t,{...face,smile:face.smile+.32*wave,brow:face.brow+.14*wave,
 look:face.look+wave*(walking?.18:.44)*Math.max(-1,Math.min(1,angle))})
 }
 for(const [k,rig] of doubles)rig.visible=s.classic||(!cast[k]?.scene.visible&&k!==s.life.lead)
 }
 return {ready,cast,detail(film=false){
 let reduced=0
 for(const select of details)if(select(g.viewer.camera,g.viewer.canvas.height,film))reduced++
 return reduced
 },frame,sweets,reach,greet,get nearby(){return nearest?.who},reset(){nearest=hello=null;trace={points:[]};for(const a of Object.values(cast))a.locks={}}}
}
