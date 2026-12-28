// Optional portrait blocking on top of the packaged performance. Actor and
// serving dish are turned together in world metres so skin contact is retained.
// Three middle chairs are centred at 8.16, 8.96 and 9.76. Their backs are
// at world Z -12.865. Give Nani and the guest separate 34 cm passages.
export function dinnerTake(){
 const {viewer:v,layer:l}=lake,cast=l.family.cast
 const start=l.director.draw
 const ease=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*x*(10+x*(6*x-15))}
 l.director.draw=t=>{
 start(t)
 const plate=l.land.root.getObjectByName('Nani serving plate'),n=cast.Nani.scene
 const guest=cast[lake.s.journal.guest==='Zoya'||lake.s.journal.lastMeal==='Zoya'?'Zoya':'Neil']
 const serve=ease(t,14.5,18.23),angle=.77*serve,turn=ease(t,18.99,20.55)
 const targetX=8.56,targetZ=-13.33+.77*serve
 const px=plate.position.x-(8.6+.36*serve),pz=plate.position.z-(-13.33+.64*serve)
 plate.position.x=targetX+px*Math.cos(angle)+pz*Math.sin(angle)
 plate.position.z=targetZ-px*Math.sin(angle)+pz*Math.cos(angle)
 plate.rotation.y=angle
 n.position.x=targetX-.09*ease(t,20.1,20.65)
 n.position.z=targetZ-.77*turn
 n.rotation.y+=angle-.34*turn
 cast.Nani.bones.head.rotation.x+=.21*serve*(1-turn)
 cast.Nani.bones.head.rotation.y-=.59*turn
 cast.Nani.bones.head.rotation.z-=.06*turn
 const boy=guest.scene
 if(t>=14.8){
 const round=ease(t,18.82,19.86),along=ease(t,19.92,20.9),slide=ease(t,20.89,21.78)
 boy.position.x=9.5242-.1642*round-.4*slide
 boy.position.z=-13.53+.9*along-.03*slide
 boy.rotation.y=-1.9867*(1-round)-.12*slide
 }
 // Relax the elbows after sitting. Leave the chin clear and turn towards the host.
 const sit=ease(t,21.4,22.14)
 for(const side of ['L','R']){
 const b=guest.bones
 const mix=(j,x,y,z)=>{const q=j.quaternion.clone();j.rotation.set(x,y,z);j.quaternion.slerp(q,1-sit)}
 mix(b['uarm'+side],.1,0,side==='L'?-.16:.16)
 mix(b['farm'+side],-1.22,0,0)
 }
 guest.bones.head.rotation.y-=.47*ease(t,22.4,24.7)
 guest.bones.head.rotation.x-=.44*ease(t,22.4,24.7)
 const i=Math.min(5,Math.floor(t/5)),u=ease(t%5,0,5)
 let eye,aim,fov
 if(i===0){
 eye=[9.61-.12*u,1.19-.16*u,-11.62-.19*u];aim=[8.96,.81,-12.671];fov=48
 }else if(i===1){
 eye=[9.93+.65*u,1.15,-11.58-.31*u]
 aim=[boy.position.x,1.03,boy.position.z];fov=62
 }else if(i===2){
 eye=[8.79+.11*u,1.28+.02*u,-11.78-.21*u];aim=[8.6,1.235,-13.16];fov=50
 }else if(i===3){
 eye=[9.55+.02*u,1.29-.049*u,-11.65-.095*u]
 aim=[plate.position.x-.025,plate.position.y+.114,plate.position.z];fov=56
 }else if(i===4){
 eye=[9.18-.04*u,1.23-.13*u,-11.48-.035*u];aim=[boy.position.x,1.04,-12.65];fov=59
 }else{
 eye=[9.63-.18*u,1.36-.04*u,-11.28-.11*u];aim=[8.744,1.125,-12.69];fov=54
 }
 const cam=v.camera
 cam.position.set(...eye);cam.lookAt(...aim);cam.fov=fov;cam.updateProjectionMatrix()
 v.updateLights(true);v.renderer.shadowMap.needsUpdate=true;v.composer.render(1/30)
 }
}
