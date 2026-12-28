import {venue} from '../activities/venue.js'
import {position} from '../activities/ball.js'
import {lastOver} from './final-over.js'
import {aisle,ease,pulse} from './rehearse.js'
export function chase(g,group){
 const {point,person,disc,box}=aisle(g,group)
 const {m,plays}=lastOver(),final=plays.at(-1),arena=venue(g,'bat',m)
 const cam=arena.cam
 const board=box(.69,.045,.23,0x743e2c)
 board.position.set(8.96,.834,-12.24)
 for(let i=0;i<6;i++){
 const token=disc(.032,.007,0xfac762,.34)
 token.position.set(8.725+.093*i,.862,-12.24+(i===5?-.057:.041))
 }
 let field=false
 function draw(t){
 field=t>=4&&t<9||t>=14&&t<25
 if(!field){
 const cheer=ease(t,25,26.13),suspense=ease(t,8.9,11)
 for(const [i,n] of ['Ira','Neil','Nani'].entries()){
 const x=8.16+.8*i
 person(n,t,[x,0,-12.65],(1-i)*.19,{seat:1,look:.29*Math.sin(t*1.48+i)*cheer,down:.18-.3*cheer,lean:suspense*.18-.25*cheer,smile:cheer*.92,cheer:cheer*(i===2?.31:.88+.085*Math.sin(t*7+i)),brow:suspense,nod:.08*Math.sin(t*13)*cheer})
 }
 if(t<4)point([8.78,1.16,-11.79],[8.96,.85+ease(t,1,4)*.24,-12.29],58)
 else if(t<14)point([8.43,1.22,-11.14-.25*ease(t,9,14)],[8.18,1,-12.66],57)
 else point([8.79,1.29,-11.17+.4*cheer],[8.56,1.12,-12.65],62)
 return
 }
 const a=final.d.seconds
 const clock=t<9?(t-4)*(a-.16)/5:t<20?a-.16+(t-14)*.044:a+.104+(t-20)*(final.e.fieldTime-.104)/4.72
 const p=position(final.d,final.e,clock)
 arena.pose({...final,time:clock})
 cam.aspect=g.viewer.camera.aspect
 if(t<9)point([.74,2.42,15.66-(t-4)*.24],[0,.87,6.55],56,cam)
 else if(t<20)point([4.6,1.31,9.5-(t-14)*.28],[p.x-.15,.85,8.9+(p.z-8.84)*.29],63,cam)
 else {
 const cut=ease(t,22.7,24.46)
 point([p.x+2.48,2.48+Math.sin((t-20)*.64)*1.56+cut*1.37,p.z+4.8-4.5*cut],[p.x,p.y,p.z-.24],47,cam)
 }
 }
 function render(){
 if(!field)return false
 g.viewer.renderer.setRenderTarget(null);g.viewer.renderer.render(arena.scene,cam)
 return true
 }
 return {draw,render,dispose:()=>arena.dispose()}
}
