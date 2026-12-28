import {shadow} from '../actors/ground.js'
import * as T from 'three'
import {aisle,V,pulse,ease} from './rehearse.js'
import {placeSetting} from './supper.js'
import {placeHand} from '../actors/grip.js'

// The short film and the interactive moments use the same seats, props,
// actions and cameras. A take has no authority to advance the saved day.
const seats=[
 ['Ira',8.16,-12.65,.22],['Neil',8.96,-12.65,.04],['Rohan',9.76,-12.65,-.19],
 ['Ananya',8.96,-11.22,3.05],['Aarav',9.76,-11.22,-2.89]
]
const angles=[
 [[7.25,1.48,-11.88],[8.98,1.05,-12],60],
 [[8.55,1.24,-11.66],[9.14,1.04,-12.6],49],
 [[8.44,1.27,-12.15],[9.38,1.09,-11.27],54],
 [[2.58,1.21,2.54],[2.63,1.07,-1.32],39],
 [[1.45,1.23,.32],[2.15,1.24,-1.28],44],
 [[2.32,1.37,.18],[2.66,1.36,-1.68],42]
]
function bite(actor,x,z,yaw,wave,food){
 const b=actor.bones
 const r=new T.Quaternion().setFromAxisAngle(V(0,1,0),yaw)
 const point=(a,h,d)=>V(a,h,d).applyQuaternion(r).add(V(x,0,z))
 const mouth=b.head.localToWorld(V(.004,-.027,.117*(actor.scene.name==='Neil'||actor.scene.name==='Ira'?.77:1)))
 const target=point(-.079,.856,.342).lerp(mouth,wave)
 target.z+=Math.cos(yaw)*Math.sin(wave*Math.PI)*.095
 const hand=r.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-1.27-1.05*wave,.18+1.39*wave,-.12+.1*wave,'YXZ')))
 const length=b.handR.position.length()*.41
 const tip=V(0,-length,0).applyQuaternion(hand)
 const wrist=target.clone().sub(tip)
 const grasp=placeHand(b,'L',wrist,hand)
 // Lay the free hand along the edge of the table, palm facing down.
 const rest=r.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-1.51,-.41,-.075,'YXZ')))
 placeHand(b,'R',point(.194,.843,.253),rest)
 food.position.copy(grasp).add(tip)
 food.rotation.set(.2+wave*.56,-yaw,.26)
 food.scale.setScalar(1-ease(wave,.81,.997))
}
export function home(g,group){
 const kit=aisle(g,group),{point,person,disc,prop}=kit
 const table=new T.Group(),porch=new T.Group()
 group.add(table,porch)
 // Match the existing city light budget, avoiding a full shader recompile on entry.
 const fill=group.children.find(c=>c.isDirectionalLight)
 group.remove(fill,fill.target)
 const food=[]
 for(const [,x,z] of seats){
 const plate=placeSetting(kit,table)
 plate.position.set(x,.796,z< -12?-12.26:-11.62)
 if(z> -12)plate.rotation.y=Math.PI
 shadow(plate,.455,.455,.55).position.y=-.001
 // Toasted chapati surface, set just above the steel rim.
 const roti=plate.children[2]
 roti.material.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 dough;').replace('#include <begin_vertex>','#include <begin_vertex>\ndough=position;')
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 dough;').replace('#include <color_fragment>', `#include <color_fragment>
 vec2 p=dough.xz*112.;
 float grain=fract(sin(dot(floor(p*13.),vec2(123.23,57.41)))*152.33);
 float freckle=sin(p.x+sin(p.y*3.))*cos(1.4*p.y+sin(p.x*2.5));
 diffuseColor.rgb*=.94+.25*grain-.45*smoothstep(.45,.98,freckle);
 `)
 }
 food.push(disc(.018,.01,0xebae5d,0,table))
 }
 for(const x of [8.29,9.65]){
 disc(.105,.077,0xaf7e43,.53,table).position.set(x,.834,-11.94)
 disc(.096,.012,x<9?0xd59133:0xa13921,.03,table).position.set(x,.868,-11.94)
 for(let k=0;k<11;k++)disc(.007,.003,0x718231,0,table).position.set(x+.074*Math.sin(k*16),.875,-11.94+.05*Math.cos(k*4.27))
 }
 const flames=[]
 for(let i=0;i<7;i++){
 const x=1.38+.41*i,z=-.68+.076*Math.cos(i*2)
 const earthen=prop(new T.CylinderGeometry(.078,.049,.047,38),0xb95528,.12,porch)
 earthen.position.set(x,.024,z)
 disc(.071,.004,0xf6a832,.46,porch).position.set(x,.049,z)
 shadow(porch,.29,.26,.7).position.set(x,.006,z)
 const flame=prop(new T.SphereGeometry(1,14,10),0xffe288,0,porch)
 flame.position.set(x,.091,z+.048)
 flame.material.emissive.setHex(0xffaf26);flame.material.emissiveIntensity=4
 flames.push(flame)
 }
 let last
 return {draw(t){
 const m=g.moment,festival=m?m.festival:t>=15
 const clock=m?m.time:t,span=m?clock%5:t%5
 const i=m?m.camera+(festival?3:0):Math.min(5,Math.floor(t/5))
 if(last!==festival){
 g.city.setDiwaliMode(festival,{instant:true,applyTwilight:false})
 g.viewer.setGrade(festival?'night':'golden')
 last=festival
 }
 table.visible=!festival;porch.visible=festival
 const [eye,to,fov]=angles[i],slide=m?0:ease(span,0,5)-.5
 point([eye[0]+slide*.18,eye[1]-.07*slide,eye[2]-.11*slide],to,fov-3*slide)
 if(!festival){
 for(const [k,[name,x,z,yaw]] of seats.entries()){
 const q=m&&name===g.s.life.lead?clock-m.action:(clock+([3.7,5.6,.75,1.29,7.3][k]))%9
 const lift=ease(q,.22,1.38)-ease(q,1.87,3.04)
 const glance=.5+.5*Math.sin(clock*1.23+k*1.738)
 const sign=Math.cos(yaw)>0?1:-1
 const actor=person(name,clock,[x,0,z],yaw,{
 seat:1,look:(.22*Math.sin(clock*.93+k*2)-.59*(x-8.95)*sign)*(1-lift),down:.23+.21*lift-.31*glance,
 smile:.2+.51*glance*(1-lift),lean:.09+.2*lift,nod:.063*Math.sin(6*q)*pulse(q,2.4,.42),grip:.13,
 speak:.26*pulse(q,1.5,.25)
 })
 bite(actor,x,z,yaw,lift,food[k])
 }
 return
 }
 const elapsed=m?(m.action<0?-1:clock-m.action):t-15.6


 for(const [k,f] of flames.entries()){
 const a=ease(elapsed,k*.24,k*.24+.22)
 f.visible=a>0
 f.scale.set(.014*a,(.036+.004*Math.sin(17*clock+k*23))*a,.014*a)
 f.rotation.z=.13*Math.sin(11*clock+k)
 }

 const positions=[['Ira',1.74,-1.19,.34],['Neil',2.57,-1.13,.07],['Rohan',3.54,-1.45,-.49],['Ananya',2.1,-1.91,.36],['Aarav',2.88,-1.92,-.19]]
 for(const [k,[name,x,z,yaw]] of positions.entries()){
 const gaze=elapsed>0?ease(elapsed,1.8+.25*k,3.4+.25*k):0
 const smile=.25+.45*gaze+.1*Math.sin(clock*1.8+k)
 const neighbour=ease(elapsed,5+k*.57,6.6+k*.57)-ease(elapsed,10.3+k*.65,12.5+k*.65)
 const turn=neighbour*(k===1?.65:k===2?-.5:k===4?-.62:.42)
 const actor=person(name,clock,[x,0,z],yaw+.44*turn,{outfit:'festival',look:.15*Math.sin(clock+k)+.31*(2.6-x)*(1-gaze)+.71*turn,
 down:.6-.97*gaze+neighbour*(k===2?.74:.34),nod:.07*Math.sin(clock*4+k)*pulse(elapsed,2+.4*k,1.32),smile,relaxed:true})
 actor.shadow()
 const salute=ease(elapsed,2.6+k*.43,3.8+k*.43)-ease(elapsed,6.1+k*.8,7.28+k*.8)
 if(salute>0&&k!==2){
 const b=actor.bones,r=new T.Quaternion().setFromAxisAngle(V(0,1,0),yaw)
 for(const [side,dir] of [['L',-1],['R',1]]){
 const joints=['uarm','farm','hand'].map(key=>b[key+side]),old=joints.map(j=>j.quaternion.clone())
 const wrist=V(dir*.029,b.hips.position.y*1.31,.219*b.hips.position.y).applyQuaternion(r).add(V(x,0,z))
 placeHand(b,side,wrist,r.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-2.94,0,.12*dir))))
 joints.forEach((j,i)=>j.quaternion.slerp(old[i],1-salute))
 }
 }
 }
 }}
}
