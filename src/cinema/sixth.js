import {wardrobe} from '../actors/wardrobe.js'
import {actFace} from '../actors/performance.js'
import * as T from 'three'
import {createCricketBat,createCricketBall} from '../../vendor/viewer/src/bungalow-live/cricket.js'
export const sixthTitle='Kal Bhi? · Sixth ball'
export const beats=[
 [0,4,'One left',[-55.9,.42,157.48],[-56.26,.35,157.56],[-56.62,.15,157.7],32],
 [4,9,'The rehearsal',[-54.31,.59,157.01],[-54.71,.42,157.54],[-57.03,.24,158.13],45],
 [9,14,'Aakhri waali teri',[-56.08,.73,157.04],[-56.31,.68,157.53],[-57.12,.44,158.41],42],
 [14,20,'Handoff',[-55.59,.39,158.23],[-55.36,.32,157.95],[-57.07,.27,158.28],42],
 [20,26,'A nick',[-54.98,.54,155.23],[-54.36,.345,157.32],[-57,.07,159.05],42],
 [26,30,'Six',[-56.09,.23,157.63],[-55.04,.56,157.24],[-57.12,.38,158.43],48]
]
const smooth=(t,a,b)=>{const u=T.MathUtils.clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
const vec=(...a)=>new T.Vector3(...a)
export function performanceTake(g){
 const {land,family}=g.layer,group=new T.Group(),cam=g.viewer.camera
 group.name='Sixth ball • story props';land.root.add(group)
 const bat=createCricketBat(),ball=createCricketBall()
 bat.scale.setScalar(.77);ball.scale.setScalar(1.16);group.add(bat,ball)
 const fill=new T.DirectionalLight(0xfff3d8,1.8)
 fill.position.set(-53,4,155);fill.target.position.set(-57,.5,158);group.add(fill,fill.target)
 const brass=new T.MeshStandardMaterial({color:0xf5be56,roughness:.36,metalness:.35})
 const wood=new T.MeshStandardMaterial({color:0x7e3924,roughness:.71})
 const board=new T.Mesh(new T.BoxGeometry(.24,.032,.52),wood)
 board.position.set(-56.62,.121,157.7);group.add(board)
 for(const dx of [-.08,.08])for(const dz of [-.18,.18]){
 const leg=new T.Mesh(new T.BoxGeometry(.032,.66,.032),wood)
 leg.position.set(-56.62+dx,-.219,157.7+dz);group.add(leg)
 }
 const buttons=Array.from({length:6},(_,i)=>{
 const a=new T.Mesh(new T.CylinderGeometry(.021,.021,.007,24),brass)
 a.position.set(-56.67,.142,157.55+i*.061);group.add(a)
 for(const x of [-.006,.006]){
 const hole=new T.Mesh(new T.CylinderGeometry(.003,.003,.001,8),wood)
 hole.position.set(x,.004,0);a.add(hole)
 }
 return a
 })
 const bank=new T.Group();group.add(bank)
 for(let i=0;i<18;i++){
 const snow=new T.Mesh(new T.SphereGeometry(.32,14,10),new T.MeshStandardMaterial({color:0xe4efff}))
 snow.position.set(-59.5+.5*(i%9),-.58,161.09+.38*(i%2))
 snow.scale.set(1,.5+.34*Math.sin(i*6.8)**2,1);bank.add(snow)
 }
 group.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 const orig=Object.values(family.cast).flatMap(c=>{
 const arr=[]
 c.scene.traverse(o=>arr.push([o,o.position.clone(),o.quaternion.clone(),o.morphTargetInfluences?.slice()]))
 return arr
 })
 const prev=[land.ball.visible,land.net.visible,land.stumps.visible]
 function draw(t){
 const beat=beats.find(([a,b])=>t>=a&&t<b)||beats[5]
 const [a,b,,from,to,target,fov]=beat,u=smooth(t,a,b)
 const offer=smooth(t,9.5,13),take=smooth(t,15.6,18.7),move=smooth(t,18.1,21.1)
 const rehearsal=smooth(t,5.15,6.45)-smooth(t,6.62,7.93),swing=smooth(t,22.62,23.38)-smooth(t,24.4,25.65)
 const laugh=smooth(t,26.7,27.6)
 land.ball.visible=land.net.visible=false;land.stumps.visible=true
 const counter=smooth(t,26.34,26.91)
 buttons[5].position.x=-56.56-.11*counter
 const hinge=vec(-56.92-.154*offer+.262*move,.33+.012*offer+.08*swing,158.64-.421*offer+.761*move)
 bat.position.copy(hinge)
 bat.rotation.set(0,Math.PI/2,-.74+.78*offer-.34*move+1.17*swing,'ZXY')
 const contact=vec(-56.71,-.045,158.98)
 if(t<23){
 const f=T.MathUtils.clamp((t-21.27)/1.73,0,1)
 ball.position.set(-47-9.71*f,f<.74?.98-1.44*(f/.74)**2:-.46+.415*(1-((1-f)/.26)**2),158.98)
 if(f>.92)ball.position.y=T.MathUtils.lerp(ball.position.y,contact.y,(f-.92)/.08)
 }else{
 const f=Math.min(1,(t-23)/1.48)
 ball.position.set(contact.x-1.09*f,-.045-.345*f+.74*4*f*(1-f),158.98+1.97*f)
 }
 for(const name of ['Ira','Zoya']){
 wardrobe(family.cast[name])
 const {scene,bones,mixer}=family.cast[name],ira=name==='Ira'
 for(const bone of Object.values(bones))bone.quaternion.identity()
 scene.visible=true;mixer.setTime(t%3)
 scene.position.set(ira?-57.13:-57.16-.65*move,-.54,ira?157.78+.112*offer+.968*move:158.68-.142*offer+1.073*move)
 const ret=smooth(t,24.1,26.03)
 if(!ira){
 scene.position.lerp(vec(-56.89,-.54,158.023),ret)
 scene.position.x-=.53*Math.sin(Math.PI*ret)
 }
 scene.rotation.y=ira?1.35-1.27*offer+1.31*move+.95*laugh:1.88+1.17*offer-.88*move+.06*ret+2.6*laugh
 const stride=Math.sin((t-18.1)*Math.PI*2.7)*Math.sin(move*Math.PI)
 actFace(family.cast[name],name,t,{smile:laugh,brow:offer-move,grip:ira?take:1-take,speak:!ira&&t>10&&t<11.35?1:laugh*.62});bones.head.rotation.x+=.055*Math.cos(t*2.4)-.15*offer+.13*move+.085*Math.sin(t*15)*laugh
 bones.head.rotation.y=(ira?.12:-.11)*offer+.03*Math.sin(t)
 bones.spine2.rotation.x=(!ira?.33:0)*(smooth(t,25.64,26.25)-smooth(t,26.95,27.9))+.08*move+.045*Math.sin(t*15)*laugh
 scene.traverse(o=>{if(o.morphTargetDictionary?.Smile!=null)o.morphTargetInfluences[o.morphTargetDictionary.Smile]=laugh})
 for(const [side,sign] of [['L',1],['R',-1]]){
 bones['thigh'+side].rotation.x=sign*.33*(stride+(!ira?Math.sin(t*9.1)*Math.sin(ret*Math.PI):0))
 bones['uarm'+side].rotation.set(0,0,0)
 bones['farm'+side].rotation.set(0,0,0)
 const p=vec(0,-.115+(ira?1:-1)*.059+sign*.024,0).applyQuaternion(bat.quaternion).add(hinge)
 p.z+=(ira?-1:1)*(.058*(1-move));p.x-=move*.06
 if(ira&&t<9){
 const reach=vec(-56.78,.15+rehearsal*.28,157.81+sign*.028+.22*rehearsal)
 family.reach(bones,side,reach,smooth(t,4.23,5.25)-smooth(t,7,8.4))
 }else if(!ira&&side==='R'&&t>25){
 family.reach(bones,side,buttons[5].position.clone().add(vec(-.04,.032,0)),smooth(t,25.65,26.22)-smooth(t,26.95,27.56))
 }else family.reach(bones,side,p,ira?smooth(t,14.13,16.17):1-smooth(t,16.5,17.74))
 }
 }
 const goal=vec(...target)
 cam.position.lerpVectors(vec(...from),vec(...to),u)
 if(a===20){
 const pan=smooth(t,23,24.45)
 goal.lerp(ball.position,pan);cam.position.z+=3.42*pan;cam.position.y-=.38*pan
 }
 if(a===26){
 const lift=smooth(t,26.88,28.51)
 goal.lerp(vec(-56.62,.15,157.7),1-lift)
 cam.position.z+=.73*lift
 }
 cam.fov=fov;cam.lookAt(goal);cam.updateProjectionMatrix()
 }
 function dispose(){
 for(const [o,pos,rot,morph] of orig){o.position.copy(pos);o.quaternion.copy(rot);if(morph)o.morphTargetInfluences.splice(0,morph.length,...morph)}
 ;[land.ball.visible,land.net.visible,land.stumps.visible]=prev
 group.removeFromParent();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }
 return {draw,dispose,group,bat,ball,buttons}
}
