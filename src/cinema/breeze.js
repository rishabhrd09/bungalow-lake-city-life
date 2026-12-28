import * as T from 'three'
import {sampleWindGust} from '../../vendor/viewer/src/lake-city/physics.js'
export const views=[
 [[-7.97,.01,14.37],[-7.5,.13,14.95],[-8.54,.08,15.75],59],
 [[-10.28,.37,14.56],[-9.5,.59,15.1],[-6.75,.18,17.04],65],
 [[-6.62,.83,20.13],[-6.48,.7,21.67],[-6,-.42,30.5],62],
 [[-5.66,.28,25.1],[-5.77,.19,27.94],[-6,-.66,35.5],54],
 [[-10.54,-.62,31.63],[-9.95,-.74,32.86],[-6,-1.15,35.5],59],
 [[-5.37,-.82,39.85],[-4.9,-.89,40.7],[-6,-.94,35.5],68]]
const vec=p=>new T.Vector3(...p)
export function breeze(g,group){
 const {city:c,viewer:v}=g
 const green=[0x384e22,0x5a8228,0x748e34],pink=[0xd05773,0xe9ad43,0xe9876c]
 const sphere=new T.SphereGeometry(1,10,7)
 const mats=[...green,...pink,0xffbc47].map(color=>new T.MeshStandardMaterial({color,roughness:.68}))
 function petal(parent,x,y,z,w,h,d,k){
 const a=new T.Mesh(sphere,mats[k]);a.position.set(x,y,z);a.scale.set(w,h,d);parent.add(a);a.castShadow=true;return a
 }
 const stems=[]
 for(let i=0;i<29;i++){
 const a=new T.Group()
 const height=.41+Math.sin(i*4.91)**2*.44
 a.position.set(-8.88+Math.sin(i*4.12)*.64,-.592,14.99+i*.025)
 group.add(a);stems.push(a)
 petal(a,0,height*.5,0,.006,height*.52,.006,i%3)
 for(let j=0;j<6;j++){
 const side=j%2?1:-1
 const leaf=petal(a,side*.051,height*(.27+.103*j),0,.083,.017,.034,j%3)
 leaf.rotation.z=side*.51;leaf.rotation.y=j*.12
 }
 const head=new T.Group();head.position.y=height;a.add(head);head.rotation.set(-.4,i*.92,.38)
 for(let j=0;j<16;j++){
 const t=j*2.4,b=j<8?.047:.032
 const p=petal(head,Math.sin(t)*b,j<8?0:.014,Math.cos(t)*b,.021,.008,.044,i%3+3);p.rotation.set(j<8?-.12:-.43,t,0,'YXZ')
 }
 petal(head,0,.023,0,.03,.017,.03,6)
 }
 const particles=Array.from({length:31},(_,i)=>petal(group,0,0,0,.018,.008,.032,3+i%3))
 function draw(t){
 const index=Math.floor(t/5),[from,to,target,fov]=views[index],u=T.MathUtils.smootherstep(t%5,0,5),cam=v.camera
 cam.position.lerpVectors(vec(from),vec(to),u);cam.lookAt(vec(target));cam.fov=fov;cam.updateProjectionMatrix()
 for(const [i,stem] of stems.entries()){
 const {x,z}=stem.position,w=sampleWindGust(x,z,15+t)
 const pulse=Math.exp(-((t-2.3-(z-15.5)*.42)**2)*.62)
 stem.rotation.x=(.075*w.gust+.24*pulse)*Math.sin(t*4+i*.12)+.31*pulse
 stem.rotation.z=-.16*pulse+.063*w.gust*Math.sin(t*5+i)
 }
 particles.forEach((leaf,i)=>{
 const age=t-2.31-i*.065,d=age/19.1
 leaf.visible=d>=0&&d<1.21
 const x=-8.61+2.88*d+Math.sin(i*2.5)*(1.3*d+.16)+.21*Math.sin(age*2.72+i*.7)
 const z=15.67+20*d+.27*Math.sin(i*3.92)
 const w=sampleWindGust(x,z,15+t)
 const y=.19+Math.sin(Math.min(1,d)*Math.PI)*1.26+Math.sin(age*2+i*.6)*(.07+.26*w.gust)-1.61*Math.max(0,d)**3
 leaf.position.set(x,Math.max(-1.307,y),z);leaf.rotation.set(y< -1.28?0:age*5+i,age*1.21,y< -1.28?0:age*3)
 })
 }
 function after(t){
 const pulse=Math.exp(-((t-21.6)**2)/5.6)
 c.sharedUniforms.uWindStrength.value=.85+.9*pulse
 c.boats.updateIdle(t+15,0)
 }
 return {draw,after}
}
