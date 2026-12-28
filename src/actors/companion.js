import {Vector3} from 'three'

// Walk the player's accepted trace a little over a metre later. Keep the corners in the
// trace instead of pointing at the player through furniture or across a bridge railing.
export function follow(trace,point,dt,ground,lag=1.04){
 const last=trace.points.at(-1)
 const distance=last?Math.hypot(last[0]-point.x,last[2]-point.z):Infinity
 if(distance>2.2||Math.abs(last[1]-point.y)>1.65){
 trace.points=[[point.x,point.y,point.z,0]]
 trace.cursor=trace.phase=trace.speed=trace.stride=trace.offset=0;delete trace.actual;delete trace.pass;delete trace.yaw;delete trace.lane;delete trace.pace
 return null
 }
 if(distance>(lag<1?.018:.07))trace.points.push([point.x,point.y,point.z,last[3]+distance])
 const end=trace.points.at(-1)[3]
 if(end<lag+.01)return null
 const gap=end-trace.cursor
 const wanted=Math.min(4.5,Math.max(0,(gap-lag)*(lag<1?15:8)))
 trace.speed+=(wanted-trace.speed)*(1-Math.exp(-(lag<1?19:9)*dt))
 const step=Math.min(Math.max(0,gap-lag+.03),trace.speed*dt)
 trace.cursor+=step
 while(trace.points.length>2&&trace.points[1][3]<trace.cursor)trace.points.shift()
 const [a,b]=trace.points
 const f=Math.max(0,Math.min(1,(trace.cursor-a[3])/(b[3]-a[3])))
 const feet=new Vector3(a[0],a[1],a[2]).lerp(new Vector3(b[0],b[1],b[2]),f)
 const y=ground(feet)
 if(y!=null&&Math.abs(y-feet.y)<.28)feet.y=y
 const head=Math.atan2(b[0]-a[0],b[2]-a[2]),angle=head-(trace.yaw??head)
 trace.yaw=(trace.yaw??head)+Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-14*dt))
 trace.phase=(trace.phase+step*Math.PI/(.53+.113*trace.speed))%(2*Math.PI)
 return {feet,speed:trace.speed,phase:trace.phase,yaw:trace.yaw}
}

export function escort(g,dt){
 const s=g.s,j=s.journal,w=g.viewer.walker
 const name=s.mode===1&&j.step1===2?j.companion:s.mode===2&&j.step2===1?'Zoya':null
 if(!name||g.capturing||!g.city.avatarMode)return
 const trace=j.escort??={points:[]}
 const last=trace.points.at(-1)
 const point=!w.onGround&&last?new Vector3(...last):w.position
 const mark=follow(trace,point,Math.min(.08,dt),p=>w.groundHeight(p,.48))
 if(mark){
 // Yield sideways to a returning walker. Remember which side until the pass is over.
 const delta=mark.feet.clone().sub(point),gap=delta.length()
 if(gap<.96&&!trace.pass)trace.pass=mark.yaw
 if(gap>1.12)delete trace.pass
 const pass=trace.pass
 const side=pass==null?0:Math.min(.74,Math.max(0,1.09-gap)*1.52)
 trace.offset=(trace.offset||0)+(side-(trace.offset||0))*(1-Math.exp(-14*dt))
 const pos=mark.feet.clone()
 if(trace.offset>.001){
 const y=pass??trace.passYaw??mark.yaw
 pos.x+=trace.offset*Math.cos(y);pos.z-=trace.offset*Math.sin(y)
 trace.passYaw=y
 }
 const old=trace.actual&&new Vector3(...trace.actual)
 if(old&&old.distanceTo(pos)<2.6){
 const maxStep=Math.max(.025,dt*4.85)
 if(old.distanceTo(pos)>maxStep)pos.sub(old).setLength(maxStep).add(old)
 }
 const correction=w.collide(pos)
 pos.x+=correction[0];pos.z+=correction[1]
 const h=w.groundHeight(pos,.5)
 if(h!=null&&Math.abs(h-mark.feet.y)<.31)pos.y=h
 else pos.copy(mark.feet)
 // Corrections on a riser or a close wall must not skip an entire stride.
 if(old&&old.distanceTo(pos)<2.6){
 const gap=old.distanceTo(pos)
 if(gap>dt*5.3)pos.lerpVectors(old,pos,dt*5.3/gap)
 }
 if(old&&old.distanceTo(pos)<1){
 const d=Math.hypot(pos.x-old.x,pos.z-old.z)
 trace.travel=(trace.travel||0)+d
 trace.stride=((trace.stride||0)+d*Math.PI/((name==='Zoya'?.455:.525)+.076*mark.speed))%(Math.PI*2)
 }
 trace.actual=pos.toArray()
 return {name,...mark,phase:trace.stride||0,feet:pos,ground:p=>w.groundHeight(p,.48)}
 }
 if(Math.hypot(point.x-2.63,point.z-2)<4){
 const feet=point.clone().set(name==='Zoya'?3.34:1.73,0,1.41)
 feet.y=w.groundHeight(feet,1)??0
 trace.actual=feet.toArray()
 return {name,feet,yaw:0,phase:0,speed:0}
 }
}
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))
// Solve each leg in the vertical plane through hip and ankle. A stance target stays in
// world metres across root movement. Swing only begins after the loaded foot takes over.
export function stepPose(actor,mark){
 const {scene,bones:b}=actor,{yaw,feet,phase,ground}=mark
 const speed=clamp(mark.speed/1.25,0,1),run=clamp((mark.speed-1.7)/2.4,0,1)
 scene.position.copy(feet);scene.rotation.y=yaw
 const cs=Math.cos(yaw),sn=Math.sin(yaw),locks=actor.locks??={}
 const legs=[]
 let drop=.008*speed
 for(const [side,dir] of [['L',1],['R',-1]]){
 const thigh=b['thigh'+side],shin=b['shin'+side],ankle=b['foot'+side]
 const x=thigh.position.x,L=-shin.position.y,M=-ankle.position.y
 const f=((phase/(2*Math.PI)+(dir<0?.5:0))%1+1)%1
 const stance=.52-.14*run,v=clamp((f-stance)/(1-stance),0,1)
 const toe=(.23+.07*run)*speed
 const z=f<stance?toe*(1-2*f/stance):toe*(2*v*v*(3-2*v)-1)
 const swing=Math.sin(Math.PI*v)*speed
 let goal=new Vector3(feet.x+cs*x+sn*z,feet.y,feet.z-sn*x+cs*z)
 let plant=locks[side]
 if(f>=stance||!speed||!ground||plant&&plant.distanceTo(goal)>.27)plant=locks[side]=null
 if(plant)goal=plant
 else if(ground){
 const y=ground(goal)
 if(y!=null&&Math.abs(y-feet.y)<.245)goal.y=y
 if(f<stance&&speed>.27)locks[side]=goal.clone()
 }
 const dx=goal.x-feet.x,dz=goal.z-feet.z,X=cs*dx-sn*dz-x,Z=sn*dx+cs*dz
 const h=goal.y-feet.y+swing*(.086+.116*run)
 drop=Math.max(drop,L+M-h-Math.sqrt(Math.max(0,(L+M-.001)**2-X*X-Z*Z)))
 legs.push({X,Z,h,L,M,side,thigh,shin,ankle,swing,z})
 }
 drop=clamp(drop,0,.132)
 scene.position.y-=drop
 b.spine2.rotation.x=.105*run+.052*speed
 const child=['Ira','Zoya','Neil'].includes(scene.name)
 const swingRate=child?1.08:1
 b.spine.rotation.set(.018*run,.053*speed*Math.cos(phase-.24),.027*speed*Math.sin(phase))
 b.spine1.rotation.y=.098*speed*Math.cos(phase-.18)
 b.neck.rotation.set(-.036*speed,-.083*speed*Math.cos(phase-.29),-.023*speed*Math.sin(phase))
 b.spine2.rotation.z=.024*Math.cos(phase)*speed
 for(const {X,Z,h,L,M,side,thigh,shin,ankle,swing,z} of legs){
 const down=L+M-h-drop
 const D=clamp(Math.hypot(down,X,Z),.01,L+M-.00001)
 const pitch=-Math.atan2(Z,Math.hypot(down,X)),roll=Math.atan2(X,down)
 const knee=Math.acos(clamp((D*D-L*L-M*M)/(2*L*M),-1,1))
 const hip=pitch-Math.atan2(M*Math.sin(knee),L+M*Math.cos(knee))
 thigh.rotation.set(hip,0,roll,'ZXY')
 shin.rotation.set(knee,0,0);ankle.rotation.set(-knee-hip+.31*swing,0,-roll,'XYZ')
 const k=side==='L'?-1:1
 const drive=-k*speed*Math.cos(phase-.24),lag=-k*speed*Math.cos(phase-.55)
 // Upper arm trails the opposite heel, forearm flexes as it returns.
 b['clav'+side].rotation.set(0,.044*drive*k,-.025*k)
 b['uarm'+side].rotation.set(.091+drive*(.29+.18*run)*swingRate,-k*.076,k*(.092+.055*run))
 b['farm'+side].rotation.set(-.235-.18*speed-.67*run+.112*lag,.11*k,-.038*k)
 b['hand'+side].rotation.set(.089*lag-.038,.072*k,.036*k)
 }
}
