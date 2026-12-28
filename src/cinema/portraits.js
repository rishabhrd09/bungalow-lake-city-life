import {aisle,V,pulse,ease} from './rehearse.js'
import {DirectionalLight} from 'three'

// Shot, location, yaw, camera angle, field height, outfit and walking speed.
const cast=[
 ['Neil',-62.55,-.52,144.24,.36,-.09,.66,'school'],
 ['Sen',-65.2,-.52,144.72,-.39,.01,.77],
 ['Ira',2.36,-.55,6.2,0,.29,1.42,'daily',1.02],
 ['Zoya',-57.8,-.54,157.5,-.13,-.52,.69,'festival'],
 ['Rohan',2.7,-.55,8,0,.46,.86,'daily',1.29],
 ['Meera',-54.56,.5,109,.49,.2,.68],
 ['Devraj',-53.32,.5,109,-.61,-.21,.87],
 ['Aarav',2.84,-.55,9,-.28,.06,.81,'daily'],
 ['Ananya',2.19,-.55,8.8,.4,.08,.65],
 ['Nani',2.67,0,-1.03,-.13,.15,.72]
]
export function portraits(g,group){
 const {point,person}=aisle(g,group)
 group.children.find(c=>c.isDirectionalLight).intensity=.69
 const edge=new DirectionalLight(0xffe7c6,1.27)
 group.add(edge,edge.target)
 return {draw(t){
 const i=Math.min(9,Math.floor(t/3)),u=t/3-i,k=ease(u,.08,.74)
 const [name,x,base,z0,yaw,angle,h,outfit,speed=0]=cast[i]
 const walk=speed*3*u,z=z0+walk
 const y=base===-.55?(g.viewer.walker.groundHeight(V(x,base,z),.5)??base):base
 const turn=(angle-yaw)*.71*k+(i%2?-.15:.15)*(1-k)
 const nod=pulse(u,.58,.101)-.37*pulse(u,.69,.08)
 const actor=person(name,t,[x,y,z],yaw,{walk,speed,cadence:i===2?6.46:5.14,outfit,relaxed:true,
 look:turn,down:(i===0?.21:i===1?.18:i===9?.13:.1)*(1-k)+(i===0?-.12:i===1?.13:0)*k,
 smile:.18+.66*ease(u,.27,.68),brow:pulse(u,.435,.14)*.43,nod:nod*(i%3?.091:.043)})
 const centre=actor.bones.head.getWorldPosition(V(0,0,0))
 const frame=h*(1.16-.36*ease(u,0,1))
 const theta=angle+(.5-u)*(i%2?.28:-.31)
 const distance=frame*1.78
 const target=[centre.x,centre.y+.046-(frame-.41)*.31,centre.z+.055]
 point([target[0]+distance*Math.sin(theta),target[1]+.063+.031*k,target[2]+distance*Math.cos(theta)],target,31.4)
 edge.position.set(x-1.6,y+2.6,z-1.4);edge.target.position.copy(centre)
 }}
}
