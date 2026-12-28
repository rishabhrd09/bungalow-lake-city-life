import {onStairs,approach} from './stairs.js'
import {capture,retarget} from './capture.js'
import {Vector3,MathUtils} from 'three'
const {clamp,smoothstep}=MathUtils, tau=2*Math.PI
export function strideFor(name,speed){
 const child=name==='Neil'
 return (child?.78:1.02)+(child?.19:.245)*Math.min(1.8,speed)+smoothstep(speed,1.78,4.3)*(child?.62:.85)
}
// phase measures distance in strides, with left heel contact at zero. The
// ankle rolls around the supporting heel, then the forefoot. Between these
// arcs the whole sole is stationary while the pelvis travels over it.
export function footCycle(phase,speed,stride,scale=1){
 const f=phase-Math.floor(phase)
 const walk=smoothstep(speed,.015,.8),run=smoothstep(speed,1.78,3.7)
 const stance=.587-.223*run,v=clamp((f-stance)/(1-stance),0,1)
 const arc=Math.sin(v*Math.PI),end=f<stance
 const heel=end?1-smoothstep(f,0,.104):smoothstep(v,.61,.997)
 const toe=end?smoothstep(f,stance-.143,stance):1-smoothstep(v,.08,.78)
 const pitch=(toe*(.42+.37*run)-heel*.212)*walk
 const pivot=(pitch>0?.198:-.066)*scale,heelHeight=.093*scale
 const height=arc*arc*(.055+.126*run)*scale*walk
 const lift=pivot*Math.sin(pitch)+heelHeight*(Math.cos(pitch)-1)+height
 const z=stride*walk*(stance/2-f+v*v*(3-2*v))+heelHeight*Math.sin(pitch)+pivot*(1-Math.cos(pitch))
 return {z,lift,pitch,stance:end,pivot}
}
export function strollPose(actor,{yaw,feet,phase,speed,ground,stride=strideFor(actor.scene.name,speed)},time){
 const {scene,bones:b}=actor,kid=scene.name==='Neil',scale=b.hips.position.y/.9313
 const amount=smoothstep(speed,.015,.8),run=smoothstep(speed,1.78,3.7)
 const cs=Math.cos(yaw),sn=Math.sin(yaw)
 const weight=Math.sin(phase-.14)*amount
 const track=capture(scene.name,phase),mix=amount*(1-run)
 const sway=(track[0]*mix*.83-weight*(.008+.007*run))*scale
 scene.position.copy(feet)
 scene.rotation.set(0,yaw,0)
 scene.position.x+=cs*sway;scene.position.z-=sn*sway
 const legs=[]
 // The mid-stance vault is constrained by the longer of the two reaches.
 // Anticipate heel strike. An envelope just above maximum extension
 // avoids a snap to a locked knee as the new stance leg accepts weight.
 const dip=.5+.5*Math.cos(2*phase+.335)
 const reach=.044*stride*stride/scale
 let drop=amount*(.012*scale+dip*reach*(1-.72*run)+.031*scale*run)
 // Soften the upper part of the vault while preserving reach at heel strike.
 drop+=mix*scale*(.003+(1-dip)*(kid?.013:.019)-.15*track[1])
 for(const [side,k] of [['L',-1],['R',1]]){
 const thigh=b['thigh'+side],shin=b['shin'+side],ankle=b['foot'+side]
 const x=thigh.position.x,L=-shin.position.y,M=-ankle.position.y
 const beat=phase/tau+(k===1?.5:0)
 let {z,lift,pitch,stance}=footCycle(beat,speed,stride,scale)
 if(!stance){
 // Use the recorded asymmetric swing path only between contacts. Its
 // influence and first derivative are zero at both ends of the swing.
 const f=beat-Math.floor(beat),start=.587-.223*run
 const w=mix*Math.sin(Math.PI*(f-start)/(1-start))**2
 const j=k<0?10:17
 z+=w*.51*(track[j]*.829*scale-z)
 lift+=w*scale*(.12*track[j+1]+.012*track[j+2])
 }
 const X=-sway-k*.03*scale*amount
 const probe=new Vector3(feet.x+cs*(x+X+sway)+sn*z,feet.y,feet.z-sn*(x+X+sway)+cs*z)
 const base=ground?.(probe)
 // Match the sole to the ramp beneath it. A stair riser is not a
 // continuous slope. Ignore an abrupt step when pitching the ankle.
 const nose=base!=null?ground(probe.clone().addScaledVector(new Vector3(sn,0,cs),.155*scale)):null
 const slope=nose!=null&&Math.abs(nose-base)<.048*scale?Math.atan2(nose-base,.155*scale):0
 const h=lift+(base!=null&&Math.abs(base-feet.y)<.225?base-feet.y:0)+.093*scale*(1-Math.cos(slope))
 drop=Math.max(drop,L+M-h-Math.sqrt(Math.max(0,(L+M-.0008)**2-X*X-z*z)))
 legs.push({thigh,shin,ankle,L,M,X,z,h,pitch:pitch-slope,side,k})
 }
 drop=Math.min(drop,.14*scale)
 scene.position.y-=drop
 const twist=Math.cos(phase-.32)*amount
 b.spine.rotation.set(.014+.04*run,-twist*.049,weight*.031)
 b.spine1.rotation.set(-.023,-twist*.044,-.017*weight)
 b.spine2.rotation.set(.031+.019*amount+.091*run+.009*Math.sin(time*2.22),-twist*.021,-.028*weight)
 b.neck.rotation.set(-.039*amount-.084*run,.094*twist,.009*weight)
 for(const {thigh,shin,ankle,L,M,X,z,h,pitch,side,k} of legs){
 const down=L+M-h-drop
 const D=clamp(Math.hypot(down,X,z),.01,L+M-.000001)
 const knee=Math.acos(clamp((D*D-L*L-M*M)/(2*L*M),-1,1))
 const hip=-Math.atan2(z,Math.hypot(down,X))-Math.atan2(M*Math.sin(knee),L+M*Math.cos(knee))
 const roll=Math.atan2(X,down)
 thigh.rotation.set(hip,0,roll,'ZXY')
 shin.rotation.set(knee,0,0)
 ankle.rotation.set(pitch-knee-hip,k*.044,-roll,'XZY')
 const drive=-k*Math.cos(phase-.29)*amount,lag=-k*Math.cos(phase-.67)*amount
 b['clav'+side].rotation.set(.006,-.022*k*drive,-k*.019)
 b['uarm'+side].rotation.set(.079+drive*((kid?.277:.231)+.266*run),-k*.089,k*(.105+.058*run+.016*lag))
 b['farm'+side].rotation.set(-.212-.056*amount-.79*run+(kid?.15:.125)*lag,k*.07,-k*(.022+.05*run))
 b['hand'+side].rotation.set(.085*lag-.034,k*(.097-.06*drive),k*(.03+.033*lag))
 }
 retarget(actor,track,mix)
 if(onStairs(actor,feet,yaw,speed))return feet.y-scene.position.y
 return drop
}

// Use the same collision query as the player. Start at the open shoulder,
// then fall into single file only where the path narrows.
export function shoulder(trace,mark,w,dt,name){
 const guide=mark?.feet||new Vector3(...trace.points[0])
 const yaw=mark?.yaw??trace.yaw??(w.yaw+Math.PI)
 const side=new Vector3(Math.cos(yaw),0,-Math.sin(yaw))
 const prior=trace.actual?new Vector3(...trace.actual):null
 const goal=guide.clone()
 const ground=p=>w.groundHeight(p,.48)
 const sign=trace.lane??1
 let target
 for(const width of [sign*.725,sign*.59,-sign*.725,0]){
 const next=goal.clone().addScaledVector(side,width)
 if(approach(guide)>0)next.x+=approach(guide)*(clamp(next.x,2.108,3.152)-next.x)
 const y=ground(next)
 if(y==null||Math.abs(y-next.y)>.24)continue
 next.y=y
 const [dx,dz]=w.collide(next)
 if(Math.hypot(dx,dz)>.16)continue
 next.x+=dx;next.z+=dz
 if(next.distanceTo(w.position)<.47)continue
 if(width)trace.lane=Math.sign(width)
 target=next;break
 }
 if(!target){
 const behind=new Vector3(-Math.sin(yaw),0,-Math.cos(yaw))
 target=guide.clone().addScaledVector(behind,.57)
 if(ground(target)==null)target.copy(guide)
 }
 if(prior&&dt>0){
 const d=prior.distanceTo(target)
 if(d>0)target.lerpVectors(prior,target,Math.min(1,1-Math.exp(-17*dt),dt*4.6/d))
 }
 const [cx,cz]=w.collide(target)
 target.x+=cx;target.z+=cz
 // A clear destination can still have a blocked straight path. During an
 // inside corner walk a short arc around the player instead of crossing
 // the camera exclusion radius as the leader walks into the old lane.
 const dx=target.x-w.position.x,dz=target.z-w.position.z
 if(prior&&dx*dx+dz*dz<.49*.49&&Math.abs(target.y-w.position.y)<.35){
 const angle=Math.atan2(dx,dz)
 let best=Infinity,choice
 for(const turn of [0,.18,-.18,.38,-.38,.63,-.63,1,-1]){
 const p=target.clone()
 p.x=w.position.x+.493*Math.sin(angle+turn)
 p.z=w.position.z+.493*Math.cos(angle+turn)
 const y=ground(p)
 if(y==null||Math.abs(y-target.y)>.21)continue
 p.y=y
 const [ex,ez]=w.collide(p)
 if(Math.hypot(ex,ez)>.025)continue
 p.x+=ex;p.z+=ez
 const cost=p.distanceTo(target)+.34*p.distanceTo(prior)
 if(cost<best){choice=p;best=cost}
 }
 if(choice)target.copy(choice)
 }
 const h=ground(target)
 if(h!=null&&Math.abs(target.y-h)<.25)target.y=h
 const travel=prior?Math.hypot(target.x-prior.x,target.z-prior.z):0
 const speed=trace.pace=(trace.pace??0)+(Math.min(4.6,travel/Math.max(dt,.001))-(trace.pace??0))*(1-Math.exp(-14*dt))
 trace.stride=((trace.stride||0)+tau*travel/strideFor(name,speed))%(2*tau)
 trace.actual=target.toArray()
 return {feet:target,speed,yaw,phase:trace.stride,ground}
}
