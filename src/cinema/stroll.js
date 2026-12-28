import {mid,treadHeight} from '../actors/stairs.js'
import {trackingLens} from './lens.js'
import {pathFocus} from '../actors/focus.js'
import {aisle,V,ease} from './rehearse.js'
import {DirectionalLight} from 'three'
import {strollPose,strideFor} from '../actors/walk.js'

// Start, direction, metres per second and the ground under each tracking
// shot. Local +Z is the direction of travel. Every pose is seekable.
const paths=[
 [2.63,.525,0,.618,.012],
 [10,34.4,0,1.23,.68],
 [10,44.2,0,1.07,.68],
 [35.85,143.65,Math.PI/2,1.17,-.44],
 [-54,118.4,0,1.06,.68],
 [2.63,3.575,Math.PI,.618,.012]
]
export function stroll(g,group){
 const {point,person}=aisle(g,group)
 const lens=trackingLens(g.viewer)
 const fill=group.children.find(c=>c.isDirectionalLight)
 const edge=new DirectionalLight(0xffe9cf,1.76)
 group.add(edge,edge.target)
 let grade
 return {draw(t){
 const i=Math.min(5,Math.floor(t/5)),s=t-i*5,u=s/5,k=ease(u,0,1)
 const [x0,z0,yaw,speed,base]=paths[i],path=speed*s
 const sn=Math.sin(yaw),cs=Math.cos(yaw)
 const at=(x,y,z)=>V(x0+cs*x+sn*(z+path),y,z0-sn*x+cs*(z+path))
 const ground=p=>g.viewer.walker.groundHeight(p,1.98)??base
 const steps=i===0||i===5
 // A continuous dolly moves down the average grade. The camera never
 // inherits the instantaneous collision height of a riser.
 const y=steps?.012-.574*ease(z0+cs*path,.91,2.842):ground(at(0,base,0))
 const world=(x,h,z)=>at(x,y+h,z).toArray()
 const next=i===5?'sunset':i===1?'day':'golden'
 if(grade!==next){grade=next;g.viewer.setGrade(next)}
 fill.intensity=i===5?.36:.49
 if(i===3)g.layer.land.mall.frame(0,{time:t})
 const eyes={}
 for(const [name,side] of [['Neil',-1],['Rohan',1]]){
 const boy=side<0,stride=strideFor(name,speed)
 const phase=steps?Math.PI*(cs*(z0-mid)/.3+(path-side*.083)/.3+.54):2*Math.PI*(path/stride+(boy?.103:.701)+i*.26)
 const attention=pathFocus(name,t,true)
 const feet=at(side*(steps?.333:.405),base,steps?-side*.083:side*(-.083+.047*Math.cos(i*1.34)))
 if(steps)attention.down+=.076
 feet.y=steps?treadHeight(feet.z):ground(feet)
 const a=person(name,t,feet.toArray(),yaw,{outfit:'daily',...attention})
 const drop=strollPose(a,{yaw,feet,phase,speed,stride,ground},t)
 const b=a.bones
 b.neck.rotation.y+=.14*attention.look
 b.neck.rotation.x+=.12*attention.down
 eyes[name]=b.head.getWorldPosition(V(0,0,0))
 a.shadow(drop)
 }
 const shot=(eye,to,fov)=>point(world(...eye),world(...to),fov)
 if(i===0)shot([-1.06+.93*k,1.035+.13*k,3.42-.25*k],[0,.85+.042*k,0],37.1)
 if(i===1)shot([1.12-1.37*k,2.68-1.34*k,-3.51+.98*k],[0,1.06,.39],47)
 if(i===2){
 // Use moving three-quarter portraits. Both look out along the same route.
 const young=s<2.5,r=young?s/2.5:(s-2.5)/2.5
 const focus=eyes[young?'Neil':'Rohan'].clone()
 focus.y=.44*focus.y+.56*(y+(young?1.08:1.49))-.044;focus.x+=young?.033:.069
 const eye=focus.clone().add(V((young?.44:.54)+(young?-.29:-.22)*r,young?.092:-.047,.82+.054*r))
 point(eye.toArray(),focus.toArray(),30)
 }
 if(i===3)shot([2.98-.31*k,1.22+.22*k,2.56-.77*k],[0,.89,0],39)
 if(i===4)shot([-.49+1.07*k,1.15+.26*k,3.72-1.81*k],[.009,.963+.32*k,.038],32.1)
 if(i===5)shot([.75+.68*k,1.04+1.08*k,-3.05-1.08*k],[0,.884+.28*k,.1+.49*k],41)
 const cam=g.viewer.camera
 const target=i===2?eyes[s<2.5?'Neil':'Rohan']:eyes.Neil.clone().lerp(eyes.Rohan,.5)
 lens.set(cam.position.distanceTo(target),i===2?.0059:(i===0||i===4)?.00175:0)
 edge.target.position.set(...world(0,1.24,0));edge.position.set(...world(-2.1,3.32,-2.4))
 },dispose(){lens.dispose();g.layer.land.mall.frame(0)}}
}
