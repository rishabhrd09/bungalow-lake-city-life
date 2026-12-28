import {servePlate,servingHandles} from '../actors/plate.js'
import * as T from 'three'
import {aisle,ease,pulse} from './rehearse.js'
export const dining=[
 [[8.08,1.42,-11.5],[8.43,1.31,-11.66],[8.96,.93,-12.54],50],
 [[9.41,1.33,-11.86],[9.14,1.33,-11.97],[10.79,1.02,-11.56],64],
 [[8.27,1.34,-11.58],[8.48,1.31,-11.67],[8.69,1.23,-13.1],60],
 [[9.4,1.16,-11.8],[9.23,1.25,-11.67],[8.96,.97,-12.41],52],
 [[9.33,1.19,-11.39],[9.23,1.15,-11.48],[8.97,.97,-12.65],54],
 [[8.95,1.35,-10.32],[8.94,1.22,-10.74],[8.89,1.08,-12.59],65]]
export function placeSetting(kit,parent,food=true){
 const place=new T.Group();parent.add(place)
 const {disc}=kit
 disc(.147,.012,0xc9c3a8,.55,place)
 const lip=disc(.155,.009,0xe6dfcb,.49,place);lip.position.y=.007
 if(food){
 const roti=disc(.091,.012,0xe3a851,0,place);roti.position.set(-.034,.018,.017)
 for(let i=0;i<18;i++){
 const mark=disc(.004+(i%3)*.002,.001,0x945327,0,place)
 mark.position.set(-.034+.004*i*Math.sin(i*2.4),.0245,.017+.004*i*Math.cos(i*2.4))
 }
 for(const z of [-.041,.036]){
 const katori=disc(.036,.035,0xf5ead9,.36,place);katori.position.set(.085,.028,z)
 const dal=disc(.029,.004,z<0?0xdc7420:0x457331,0,place);dal.position.set(.085,.046,z)
 }
 }
 return place
}
export function supper(g,group){
 const kit=aisle(g,group),{point,person}=kit
 const guest=g.s.journal.guest==='Zoya'||g.s.journal.lastMeal==='Zoya'?'Zoya':'Neil'
 const plate=placeSetting(kit,group)
 servingHandles(kit,plate)
 for(const x of [8.16,9.76]){
 const p=placeSetting(kit,group);p.position.set(x,.794,-12.26)
 }
 return {draw(t){
 const i=Math.floor(t/5),[a,b,target,angle]=dining[i],u=ease(t%5,0,5);let look=target
 const eye=a.map((n,k)=>n+(b[k]-n)*u)
 if(i===1)look=[10.96-.18*ease(t,4.4,9.3),1,-10.29-3.24*ease(t,4.4,9.3)]
 if(i===5)look=[8.96-.39*u,1.08,-12.59]
 point(eye,look,angle)
 const turn=ease(t,1,3)-ease(t,9,11),sit=ease(t,20.41,21.76),serve=ease(t,14.5,18.23)
 const arrive=ease(t,4.4,9.3),move=ease(t,9.4,14.8)*.69+ease(t,19.11,20.87)*.31
 const laugh=ease(t,20.35,22.32)
 const px=8.61+.35*serve,py=1.05-.256*serve+.082*Math.sin(serve*Math.PI),pz=-12.94+.68*serve
 plate.position.set(px,py,pz)
 const pass=1-ease(t,18.96,20.05),step=ease(t,18.95,20.42)
 const nani=person('Nani',t,[8.6+.36*serve-.48*step,0,-13.33+.64*serve-.53*step],.045-.42*step,{smile:.18+.57*laugh,lean:.09+.59*serve*pass,look:.7*turn+.6*step,down:.29-.46*serve*pass,walk:.74*serve+.72*step,speed:.42*Math.sin(serve*Math.PI)+.61*Math.sin(step*Math.PI)})
 nani.bones.spine1.rotation.x=.25*serve*pass
 nani.bones.head.rotation.x-=.23*serve*pass
 servePlate(nani,plate,t)
 person('Ira',t,[8.16,0,-12.647],.19+.44*turn,{seat:1,look:.37+.54*turn,down:.13-.27*turn,smile:.2+.7*turn+.72*laugh,cheer:.37*turn,nod:pulse(t,23,.43)*.17})
 person('Ananya',t,[9.76,0,-12.65],-.19,{seat:1,look:-.43+.93*turn,smile:.36+.48*laugh,nod:.1*Math.sin(t*6)*laugh})
 // Enter on the east side of the table and take the empty middle seat.
 const x=10.96-.18*arrive-1.82*move,z=-10.29-3.24*arrive+.88*sit
 const walking=(arrive>0&&arrive<1)||(move>0&&move<1)
 person(guest,t,[x,0,z],-2.93+1.36*move+1.57*ease(t,19.6,20.85),{seat:sit,speed:walking?1:0,walk:arrive*2.9+move*1.83,look:.14,smile:arrive*.37+laugh*.53,lean:.22*pulse(t,21.05,.6),down:.4*serve,nod:.12*Math.sin(t*7)*laugh,hands:{L:[8.83,.84,-12.41,ease(t,21.68,22.97)],R:[9.09,.84,-12.41,ease(t,22.17,23.31)]}})
 }}
}
