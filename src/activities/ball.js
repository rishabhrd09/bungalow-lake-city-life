import {firstRun,secondRun} from './return-view.js'
// Metres, seconds and gravity. The ball centre is 36 mm above the playing surface.
const g=9.81,ground=.06
export function incoming(d,t){
 const u=Math.max(0,t/d.seconds),hit=d.seconds*d.bounce
 const initial=(ground-1.96)/hit+g*hit/2
 const bounceSpeed=(g*hit-initial)*(d.wet?.47:d.type===3?.56:.63)
 const since=Math.max(0,t-hit)
 const y=since===0?1.96+initial*t-.5*g*t*t:ground+bounceSpeed*since-.5*g*since*since
 const spin=d.type===3&&u>d.bounce
 const x=d.line+d.curve*(d.type===3?(spin?(u-d.bounce)/(1-d.bounce):0):u*u)
 return {x,y:Math.max(ground,y),z:-10+18.8*u}
}
export function fieldSpot(i,field){
 const a=i*2*Math.PI/9+field*.3,r=i%2?29:54
 return {x:Math.sin(a)*r,z:Math.cos(a)*r}
}
export const fieldSpeed=i=>6.64+.42*Math.sin(i*3)
const reach=(t,i)=>.66+Math.max(0,t-.24)*fieldSpeed(i)
export function flight(d,e,limit=5.2){
 const start=incoming(d,d.seconds)
 const sx=Math.sin(e.angle),sz=-Math.cos(e.angle)
 const field=Array.from({length:9},(_,j)=>fieldSpot(j+2,e.field||0))
 let x=start.x,y=start.y,z=start.z,time=0,fallen=false,dist=0,rolling=false,impact=0
 let vx=e.power,vy=e.power*(e.loft?.443:e.shot===1?-.27:.057)
 const end=(reason,fielder)=>({x,y,z,time,reason,fielder,distance:dist,fallen,impact})
 for(let i=0;time<limit-1e-9&&i<680;i++){
 const dt=Math.min(1/120,limit-time)
 const air=.0058*vx*vx
 const drag=rolling?(d.wet?5.16:3.1):air
 const raw=Math.max(0,vx-drag*dt),step=(vx+raw)*.5*dt
 const old=dist
 dist+=step;x=start.x+sx*dist;z=start.z+sz*dist
 vx=raw;time+=dt
 if(!rolling){
 y+=vy*dt-.5*g*dt*dt;vy-=g*dt
 if(y<=ground){
 y=ground;fallen=true;impact++;vy=-vy*(d.wet?.27:.39);vx*=d.wet?.72:.84
 if(vy<.6)rolling=true
 }
 }
 if(x*x+z*z>=68*68){
 // Interpolate the crossing so the boundary check cannot miss a thin rope.
 const a=start.x*sx+start.z*sz
 dist=Math.sqrt(a*a+68**2-start.x**2-start.z**2)-a
 time-=dt*(1-(dist-old)/Math.max(step,.00001));x=start.x+sx*dist;z=start.z+sz*dist
 return end(fallen?'four':'six')
 }
 if(y<2.12)for(const [k,f] of field.entries()){
 if(Math.hypot(x-f.x,z-f.z)>reach(time,k+2))continue
 if(!fallen&&e.extra)continue
 return end(fallen?'gather':'catch',k+2)
 }
 if(vx<.01&&rolling)return end('stop')
 }
 return end('rolling')
}
// Pick-up and release are separate phases of a single return. The release point,
// flight time and crease are stored on the delivery for frame-independent review.
export function returnPlan(d,path){
 const z=path.z>=0?10.06:-10.06
 const distance=Math.hypot(path.x,path.z-z)
 const gather=path.time
 const release=gather+(d.wet?.52:.39)
 const arrival=release+Math.max(.12,distance/(d.wet?23.8:26))
 return {from:[path.x,path.y,path.z],gather,release,arrival,z}
}
export function returnAt(plan,dt){
 const {from:[x,y,z],gather,release,arrival}=plan
 if(dt<=release){
 const u=Math.max(0,(dt-gather)/(release-gather))
 return {x,y:y+(1.75-y)*u*u*(3-2*u),z}
 }
 const duration=arrival-release
 const u=Math.max(0,Math.min(1,(dt-release)/duration))
 return {x:x*(1-u),y:1.75-1.27*u+.5*g*duration**2*u*(1-u),z:z+(plan.z-z)*u}
}
export function resolveHit(d,e,call){
 const path=flight(d,e)
 Object.assign(e,{distance:path.distance,fieldTime:path.time,flightEnd:path.reason,fielder:path.fielder,bounces:path.impact})
 if(path.reason==='catch')e.out='Caught'
 else if(path.reason==='four'||path.reason==='six')e.runs=path.reason==='four'?4:6
 else if(call&&e.distance>10){
 const back=Math.min(Math.hypot(path.x,path.z+10.06),Math.hypot(path.x,path.z-10.06))
 if(path.reason==='gather')e.returnBall=returnPlan(d,path)
 const arrival=e.returnBall?.arrival??path.time+.39+back/26
 if(e.returnBall)e.margin=arrival-firstRun
 if(arrival<firstRun)e.out='Run out'
 else e.runs=arrival>secondRun?2:1
 }
 e.duration=Math.max(.82,(e.returnBall?.arrival??path.time)+.18,e.runs===2?5.9:e.runs===1||e.out==='Run out'?2.95:0)
 return e
}
export function position(d,e,t){
 if(t<=d.seconds||!e)return incoming(d,Math.min(t,d.seconds))
 const dt=t-d.seconds
 if(e.returnBall&&dt>=e.returnBall.gather)return returnAt(e.returnBall,dt)
 if(e.power)return flight(d,e,Math.min(dt,e.fieldTime))
 if(e.distance>0){
 const a=Math.min(1,dt/1.95),r=e.distance*a
 return {x:d.line+d.curve+Math.sin(e.angle)*r,y:.06+.42*(1-a)+Math.sin(Math.PI*a)*(e.loft?10:.64),z:8.8-Math.cos(e.angle)*r}
 }
 return incoming(d,d.seconds+Math.min(dt,e.out==='Bowled'?.065:.22))
}
