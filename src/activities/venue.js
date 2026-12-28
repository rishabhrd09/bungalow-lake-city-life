import {motorist} from '../actors/motorist.js'
import {returnView,runProgress,firstRun,secondRun} from './return-view.js'
import {fieldSpot,fieldSpeed,incoming,position as ballPosition} from './ball.js'
import * as T from 'three'
import {createCricketBat,createCricketBall,createWicketSet} from '../../vendor/viewer/src/bungalow-live/cricket.js'
import {bikes,paint,profile,roadPose} from './riders.js'
import {ridges,conifers} from './landscape.js'
import {rand} from './cricket.js'

const ink=0x182735,white=0xfff5e0
function mesh(p,geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.62,side:T.DoubleSide}))
 m.position.set(x,y,z);p.add(m);return m
}
function box(p,c,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
function oval(p,c,x,y,z,w,h,d){
 const m=mesh(p,new T.SphereGeometry(1,16,12),c,x,y,z);m.scale.set(w,h,d);return m
}
function bar(p,c,a,b,r){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),o=mesh(p,new T.CylinderGeometry(r,r*1.1,A.distanceTo(B),10),c,0,0,0)
 o.position.lerpVectors(A,B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o
}
function shadow(p,w,d){
 const m=oval(p,0x172327,0,.019,0,w,.006,d)
 m.material.transparent=true;m.material.opacity=.44
}
function motor(c,actor){
 const p=new T.Group(),wheels=[]
 for(const z of [-.69,.69]){
 const rim=mesh(p,new T.TorusGeometry(.267,.075,12,32),0x10161b,0,.341,z);rim.rotation.y=Math.PI/2
 const hub=mesh(p,new T.TorusGeometry(.21,.019,8,32),c,0,.341,z);hub.rotation.y=Math.PI/2
 const spoke=new T.Group();spoke.position.set(0,.341,z);p.add(spoke);wheels.push(spoke)
 for(let j=0;j<5;j++)box(spoke,0xabb3b3,0,0,0,.042,.419,.018).rotation.x=j*Math.PI/5
 for(const x of [-.11,.11])bar(p,0x9d9788,[x,.34,z],[x,.86,z*.51],.034)
 }
 const frameStart=p.children.length
 box(p,ink,0,.51,-.02,.38,.41,.8)
 oval(p,c,0,.785,.24,.245,.2,.46)
 box(p,ink,0,.78,-.36,.37,.11,.58)
 box(p,c,0,.74,-.68,.38,.24,.31).rotation.x=.18
 const tail=box(p,0xf03018,0,.81,-.85,.22,.075,.04);tail.material.emissive.setHex(0xff1f09)
 oval(p,white,0,.855,.68,.152,.096,.07).material.emissive.setHex(0xffde99)
 bar(p,ink,[-.38,.99,.43],[.38,.99,.43],.024)
 // Foot rests, exhaust guards, fork heads and a tinted windscreen.
 for(const k of [-1,1]){
 bar(p,0x75818b,[k*.07,.4,-.16],[k*.34,.4,-.16],.027)
 bar(p,0x434751,[k*.19,.32,-.07],[k*.235,.52,-.75],.066)
 bar(p,0x949ea5,[k*.235,.51,-.68],[k*.24,.54,-.79],.061)
 bar(p,0x161b22,[k*.26,.99,.43],[k*.38,.99,.43],.032)
 box(p,c,.184*k,.63,.21,.086,.38,.52).rotation.x=.38
 }
 const shield=oval(p,0x364759,0,1.019,.544,.183,.17,.056)
 shield.rotation.x=-.52;shield.material.transparent=true;shield.material.opacity=.76
 p.userData.pose=motorist(p,actor,c)
 const sprung=new T.Group()
 for(const c of p.children.slice(frameStart))sprung.add(c)
 sprung.position.y=.68
 for(const c of sprung.children)c.position.y-=.68
 p.add(sprung);p.userData.sprung=sprung
 shadow(p,.55,1.23)
 p.userData.wheels=wheels;return p
}
function player(color,n){
 const p=new T.Group(),limbs=[]
 for(const x of [-.11,.11]){
 const leg=new T.Group(),arm=new T.Group()
 p.add(leg,arm)
 leg.position.set(x,.89,0);arm.position.set(x*1.81,1.38,0)
 limbs.push({leg,arm,side:Math.sign(x)})
 bar(leg,ink,[0,0,0],[x*.46,-.77,.035],.092)
 oval(leg,white,x*.46,-.815,-.04,.088,.073,.17)
 bar(arm,color,[0,0,0],[x*.79,-.29,-.02],.081)
 bar(arm,0x995934,[x*.79,-.29,-.02],[-x*.01,-.47,-.21],.062)
 oval(arm,0xa96851,0,-.465,-.222,.057,.081,.066)
 }
 oval(p,color,0,1.144,0,.235,.383,.174);oval(p,0xa6694c,0,1.58,0,.118,.161,.135)
 oval(p,color,0,1.69,0,.142,.095,.154)
 box(p,color,0,1.683,-.14,.207,.02,.189)
 box(p,white,0,1.22,.165,.11,.125,.02)
 p.userData.stride=(distance,speed=0,throwArm=0,stop=0)=>{
 for(const {arm,leg,side} of limbs){
 const step=side*speed*Math.sin(distance*3.22)
 leg.rotation.x=.59*step
 arm.rotation.x=-.67*step+.79*stop+(side>0?throwArm:0)
 }
 }
 shadow(p,.41,.36);p.scale.setScalar(.96+rand(n)*.07);return p
}
export function venue(g,kind,game){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.045,580),renderer=g.viewer.renderer
 const track=kind==='race'?profile(game.course):null
 const night=track&&game.course===2,hills=track&&game.course===1
 const sky=night?0x152443:game.wet?0x879aa7:track&&!hills?0xffc19a:0xa9d7eb
 scene.background=new T.Color(sky);scene.fog=new T.FogExp2(sky,track?.0075:.005)
 scene.add(new T.HemisphereLight(night?0xc9dcff:0xfff5da,0x626861,night?1.3:2.05))
 const sun=new T.DirectionalLight(night?0xf9cda1:0xffedcb,night?1.6:2.2);sun.position.set(45,70,-48);scene.add(sun)
 box(scene,track?0x478c98:0x47794b,0,track?-8.55:-.18,0,510,.3,510)
 ridges(scene,night,track&&!hills&&!game.wet)
 const grove=[]
 let draw
 if(track){
 const {length:L,sample}=track
 function road(d,lane=0){
 const s=sample(d);return new T.Vector3(s.x+Math.cos(s.yaw)*lane,s.y,s.z-Math.sin(s.yaw)*lane)
 }
 function band(left,right,color,height){
 const pos=[],indices=[]
 for(let i=0;i<=480;i++){
 for(const x of [left,right]){const p=road(i*L/480,x);pos.push(p.x,p.y+height,p.z)}
 const a=i*2;if(i)indices.push(a-2,a-1,a,a,a-1,a+1)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals()
 return mesh(scene,geo,color,0,0,0)
 }
 band(-5.6,5.6,game.wet?0x293d4a:0x505358,0)
 for(const sign of [-1,1]){
 band(5.6*sign,(hills?36:13)*sign,hills?0x436340:0x768947,-.03)
 band(4.86*sign,5*sign,white,.012)
 }
 for(let i=0;i<144;i++){
 const d=i*L/144,side=i%2?1:-1
 const p=road(d,side*5.55)
 box(scene,i%4<2?0xd75835:white,p.x,p.y+.08,p.z,.68,.17,L/143).rotation.y=sample(d).yaw
 if(i%2===0||hills){
 const tree=road(d,side*(8+rand(i)*4))
 const h=4+rand(i+1)*7
 grove.push([tree.x,tree.y-.2,tree.z,h])
 }
 if(i%6===0){
 const root=road(d,i%12?6.3:-6.3)
 box(scene,ink,root.x,root.y+2.4,root.z,.09,4.8,.09)
 const lamp=oval(scene,0xffda7c,root.x,root.y+4.83,root.z,.3,.45,.3)
 lamp.material.emissive.setHex(night?0xffac44:0x967752)
 }
 }
 for(let j=0;j<4;j++){
 const gate=new T.Group(),s=sample(j*L/4)
 scene.add(gate);gate.position.set(s.x,s.y,s.z);gate.rotation.y=s.yaw
 for(const x of [-5.7,5.7])box(gate,ink,x,2.6,0,.28,5.2,.38)
 box(gate,night?0xfd832c:0x184954,0,5.18,0,11.6,.83,.42)
 for(let k=0;k<20;k++)box(gate,k%2?ink:white,-4.75+k*.5,.018,0,.5,.022,.53)
 }
 const machines=game.riders.map((_,i)=>{const p=motor(i?[0,0x477dd4,0xd62f42,0xeab946][i]:paint[game.livery]||bikes[game.bike].color,g.layer.family.cast.Rohan);scene.add(p);return p})
 const ghost=motor(0xb6f9fe,g.layer.family.cast.Rohan);scene.add(ghost);ghost.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=.23}})
 const position=(m,[d,lane,lean,spring=0])=>{
 const pose=roadPose(track,d,lane,lean)
 m.position.set(pose.x,pose.y,pose.z)
 m.rotation.set(pose.pitch,pose.yaw,-lean,'YXZ')
 m.userData.pose(lean,spring)
 m.userData.sprung.rotation.x=spring
 m.userData.sprung.position.y=.68-.35*Math.abs(spring)
 m.userData.wheels.forEach(o=>o.rotation.x=d/.341)
 }
 draw=(frame,replay=false)=>{
 const cars=frame||game.riders.map(a=>[a.d,a.lane,a.lean,a.spring])
 cars.forEach((a,i)=>position(machines[i],a))
 const mark=g.s.journal['ghost'+game.course]?.trace[Math.floor(game.frame/6)]
 ghost.visible=!!mark&&!replay&&game.event==='Trial'
 if(ghost.visible)position(ghost,mark[0])
 const [d,x,z]=cars[0],mode=game.cam
 machines[0].visible=mode!==1
 const eye=road(d+[-5.25,.44,12,-12][mode],mode===2?6:mode===3?x-4:x)
 eye.y+=[2.64,1.6,1,7.5][mode]
 const aim=road(d+[5,12,0,7][mode],x);aim.y+=.97
 cam.position.copy(eye);cam.lookAt(aim);if(mode===1&&g.s.settings.motion)cam.rotateZ(z*.26)
 }
 }else{
 for(let i=0;i<15;i++)box(scene,i%2?0x528c51:0x629853,0,-.034,i*10-70,152,.06,10)
 box(scene,0xc59f6e,0,0,0,3.05,.025,20.12)
 for(const z of [-10.06,10.06]){
 const wk=createWicketSet(new T.MeshStandardMaterial({color:white}),new T.MeshStandardMaterial({color:0xa96c41}))
 scene.add(wk.root);wk.root.position.z=z
 for(const v of [z,z-Math.sign(z)*1.22])box(scene,white,0,.018,v,3,.01,.045)
 for(const x of [-1.32,1.32])box(scene,white,x,.018,z-Math.sign(z)*.58,.05,.011,1.25)
 }
 const rope=mesh(scene,new T.TorusGeometry(68,.059,8,320),white,0,.026,0)
 rope.rotation.x=Math.PI/2
 for(let i=0;i<72;i++){
 const a=i*Math.PI/36,x=Math.sin(a),z=Math.cos(a)
 box(scene,i%2?0x168686:0xffca6b,x*70,.42,z*70,6.12,.84,.19).rotation.y=a
 if(i%3)for(let j=0;j<5;j++)box(scene,j%2?0x165e67:0xe29f68,x*(73+j),.65+j*.93,z*(73+j),6.3,1,1.7).rotation.y=a
 else{
 grove.push([x*82,-1,z*82,11+rand(i)*7])
 if(i%9===0){
 box(scene,ink,x*79,10,z*79,.45,20,.45)
 const lamps=box(scene,white,x*79,20,z*79,7.8,2.8,.5)
 lamps.rotation.y=a;lamps.material.emissive.setHex(0xfff3d5)
 for(let j=-3;j<=3;j++)box(scene,ink,x*79+j*Math.cos(a),20,z*79-j*Math.sin(a),.08,2.86,.65).rotation.y=a
 }
 }
 }
 const field=Array.from({length:11},(_,i)=>{const m=player(0x1b6577,i);scene.add(m);return m})
 const batter=player(0xe77633,18),mate=player(0xe77633,19)
 batter.position.set(-.38,0,9.13);mate.position.set(-1.64,0,-8.84);mate.rotation.y=Math.PI
 const bat=createCricketBat(),ball=createCricketBall()
 scene.add(batter,mate,bat,ball);ball.scale.setScalar(1.6)
 draw=(play,reverse=false)=>{
 const t=play?.time||0,d=play?.d,e=play?.e,phase=d?t/d.seconds:0
 for(const [i,f] of field.entries()){
 const {x,z}=fieldSpot(i,e?.field??play?.snapshot?.field??game.field)
 if(!i)f.position.set(.42,0,-11.2-Math.max(0,1-phase*3)*4)
 else if(i===1)f.position.set(0,0,13.5)
 else f.position.set(x,0,z)
 f.userData.stride(!i?Math.min(4,phase*12):0,!i&&phase>0&&phase<.333?1:0)
 f.rotation.y=Math.atan2(f.position.x,f.position.z)
 }
 const stroke=(d&&!d.batting?d.seconds:play?.swing)??10,sw=Math.max(0,Math.min(1,(t-stroke+.125)/.31))
 const hitX=(d?.line||0)+(d?.curve||0)
 const foot=d?.batting?(e?.foot??game.foot??0):0
 const move=Math.min(1,phase*1.37)
 const run=e?.runs>0&&e.runs<4||e?.out==='Run out'
 const since=t-(d?.seconds||0)
 const cross=run?runProgress(since,e.runs===2?2:1):0
 const running=run&&since>.18&&since<(e.runs===2?secondRun:firstRun)
 const footZ=9.13-.16*foot*move
 batter.position.set(-.38+hitX*move,.035*Math.abs(Math.sin(cross*30)),footZ-cross*(footZ+8.84))
 mate.position.set(-1.64,.035*Math.abs(Math.sin(cross*30)),-8.84+cross*17.68)
 batter.rotation.y=-(e?.aim??game.aim??0)*.65*move
 batter.rotation.x=-.15*Math.sin(Math.PI*sw)
 for(const o of [batter,mate])o.rotation.z=.045*Math.sin(cross*30)
 for(const runner of [batter,mate])runner.userData.stride(cross*18,running?1:0)
 if(e?.distance>5||e?.fielder!=null){
 const targetX=hitX+Math.sin(e.angle)*e.distance,targetZ=8.8-Math.cos(e.angle)*e.distance
 const best=field[e.fielder]||field.slice(2).sort((a,b)=>Math.hypot(a.position.x-targetX,a.position.z-targetZ)-Math.hypot(b.position.x-targetX,b.position.z-targetZ))[0]
 const to=new T.Vector3(targetX,0,targetZ).sub(best.position)
 const time=t-d.seconds,runTo=Math.max(0,to.length()-.39)
 const travelled=Math.min(runTo,fieldSpeed(field.indexOf(best))*Math.max(0,time-.24))
 const f=e.fieldTime||time,collect=Math.min(1,Math.max(0,(time-f+.21)/.21))
 const rise=Math.max(0,Math.min(1,(time-f)/.29))
 const back=e.returnBall,release=back?Math.max(0,Math.min(1,(time-back.release+.27)/.42)):0
 const arm=back?rise*(2.19+1.57*release):0
 best.position.addScaledVector(to,travelled/Math.max(.01,to.length()))
 best.position.y=e.flightEnd==='gather'?-.39*collect*(1-rise):0
 best.rotation.y=Math.atan2(-to.x,-to.z)
 if(back){
 const delta=Math.atan2(best.position.x,best.position.z-back.z)-best.rotation.y
 best.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*rise
 }
 best.userData.stride(travelled,travelled>0&&travelled<runTo?1:0,arm,collect*(1-rise))
 if(back&&time>=back.gather){
 const receiver=field[back.z>0?1:0],progress=Math.min(1,(time-back.gather)/(back.arrival-back.gather))
 receiver.position.lerp(new T.Vector3(.22,0,back.z+Math.sign(back.z)*.4),progress)
 receiver.rotation.y=Math.atan2(receiver.position.x-targetX,receiver.position.z-targetZ)
 }
 }
 
 const contact=d?incoming(d,d.seconds):{y:.48}
 bat.position.set(batter.position.x+.38,Math.max(.72,contact.y+.51),batter.position.z-.33+.16*foot*move)
 bat.rotation.set(-1.06+sw*2.64,(e?.aim??game.aim)*.67,.025)
 const pos=d?ballPosition(d,e,t):{x:0,y:1.96,z:-10}
 ball.position.set(pos.x,pos.y,pos.z)
 ball.rotation.x=t*29
 if(e?.returnBall&&since>=e.returnBall.gather-.1){
 const view=returnView(e.returnBall,reverse)
 cam.position.set(...view.eye);cam.lookAt(...view.focus)
 }else if(phase>1.08&&e?.distance>9){
 const x=ball.position.x,z=ball.position.z
 cam.position.set(x*.58+(reverse?-5:5),7,z*.68+(reverse?-12:12));cam.lookAt(ball.position)
 }else{
 const end=reverse?-1:1
 cam.position.set(1.46*end,2.7,15.5*end);cam.lookAt(0,.82,5*end)
 }
 }
 }
 conifers(scene,grove)
 return {track,cam,scene,pose:draw,draw(...args){
 const v=g.viewer
 if(v.resized)v.resize()
 cam.aspect=v.canvas.clientWidth/v.canvas.clientHeight;cam.updateProjectionMatrix()
 draw(...args);renderer.setRenderTarget(null);renderer.render(scene,cam)
 },dispose(){scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}}
}
