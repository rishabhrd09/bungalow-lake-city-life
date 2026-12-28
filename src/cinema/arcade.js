import {PointLight} from 'three'
import {rack,aimAt,shoot,physics,hz} from '../activities/galleria.js'
import {ease} from './rehearse.js'

// Each seek reconstructs the same shot at 240 Hz. Keep the player's rack intact.
export function arcade(g){
 const mall=g.layer.land.mall,cam=g.viewer.camera
 const world=([x,y,z])=>[40-x,y-.436,149-z]
 const rackFrames=[],r=rack()
 aimAt(r,-.25)
 for(let i=0;i<180;i++){
 if(i===35)shoot(r,-.25,2,66)
 if(i===113)shoot(r,0,0,85)
 rackFrames.push(r.coins.map(({x,y,out})=>({x,y,out})))
 for(let j=0;j<hz/30;j++)physics(r)
 }
 const bounce=new PointLight(0xffedda,0,6,1.7)
 mall.root.add(bounce)
 let grade
 return {draw(t){
 const index=t<5?0:t<10?1:t<15?2:t<21?3:t<25?4:5
 const u=ease(t,[0,5,10,15,21,25][index],[5,10,15,21,25,30][index])
 const next=index===5?'dusk':'golden'
 if(grade!==next){g.viewer.setGrade(next);grade=next}
 const coins=rackFrames[Math.max(0,Math.min(179,Math.round((t-15)*30)))]
 mall.frame(0,{time:9+t,coins})
 bounce.intensity=index===1?7:0
 let eye,target,fov
 if(index===0){
 eye=[-3.75+3.75*u,3.25-1.32*u,23.4-6.24*u];target=[0,3.34,5.84];fov=40
 }else if(index===1){
 const {x,y,z}=mall.crowd[6].actor.root.position
 bounce.position.set(x-1.85,2.54,z+1.36)
 eye=[x-2.7+.43*u,y+1.26,z+1.47];target=[x+.17,y+1.18,z];fov=41
 }else if(index===2){
 eye=[-9.62+.59*u,1.424+.15*u,.28+.39*u];target=[-9.49+.56*u,1.307+.161*u,-1.258-.65*u];fov=33
 }else if(index===3){
 eye=[.063+.21*u,1.905-.116*u,.48-.21*u];target=[0,.87,-.15];fov=48
 }else if(index===4){
 eye=[7.63+1.58*u,1.35+.31*u,-.092+.48*u];target=[8.06+.91*u,1.189+.22*u,-1.13-.7*u];fov=41
 }else{
 eye=[.31-1.83*u,1.37+1.11*u,15.67+5.57*u];target=[0,3.21,5.88];fov=47
 }
 cam.position.set(...world(eye));cam.lookAt(...world(target));cam.fov=fov;cam.updateProjectionMatrix()
 },dispose(){bounce.removeFromParent();bounce.dispose();mall.frame(0)}}
}
