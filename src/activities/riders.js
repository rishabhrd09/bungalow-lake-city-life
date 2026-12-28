export const courses=['Sereno sunset','Cedar climb','Festival lights']
export const bikes=[
 {name:'Myna 320',mass:151,power:1550,drag:.69,grip:1.03,brake:10,gears:5,color:0xe86334},
 {name:'Monsoon 500',mass:188,power:2100,drag:.72,grip:.97,brake:11,gears:6,color:0x188880},
 {name:'Kite 250',mass:134,power:1290,drag:.74,grip:1.12,brake:9.5,gears:5,color:0xe3b235}]
export const riders=['Rohan','Mira','Shaan','Tara']
export function track(index,t){
 const a=2*Math.PI*t,r=78+[10,16,14][index]*Math.sin(3*a)+7*Math.cos(2*a)
 return [Math.cos(a)*r,Math.sin(2*a)*[1.2,6,2][index],Math.sin(a)*r*.85]
}
export function profile(index){
 const samples=[0],p=[]
 for(let i=0;i<=720;i++){
 const a=track(index,i/720);p.push(a)
 if(i)samples.push(samples[i-1]+Math.hypot(...a.map((x,k)=>x-p[i-1][k])))
 }
 const length=samples.at(-1)
 function sample(d){
 const s=(d%length+length)%length
 let i=Math.min(719,Math.floor(s/length*720))
 while(i>0&&samples[i]>s)i--
 while(i<719&&samples[i+1]<s)i++
 const f=(s-samples[i])/(samples[i+1]-samples[i])
 const a=p[i],b=p[i+1],yaw=Math.atan2(b[0]-a[0],b[2]-a[2])
 return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,z:a[2]+(b[2]-a[2])*f,yaw}
 }
 return {length,sample}
}
export function grid(event='Sprint',course=0,bike=0,wet=false){
 const count=['Practice','Trial','Scenic','Qualifying'].includes(event)?1:4
 return {event,course,bike,wet,livery:0,difficulty:1,laps:['Cup','Laps'].includes(event)?2:1,frame:0,assist:true,cam:0,trace:[],points:[0,0,0,0],rounds:[],riders:Array.from({length:count},(_,i)=>({d:-Math.floor(i/2)*3,lane:i%2?1.25:-1.25,v:0,lean:0,spring:0,damp:0,penalty:0,sector:0,times:[],done:0,gear:1}))}
}
export function raceStep(r,p,keys){
 if(r.result)return
 const dt=1/60,L=p.length
 r.frame++
 for(const [i,a] of r.riders.entries()){
 if(a.done)continue
 const me=p.sample(a.d),ahead=p.sample(a.d+10)
 const bend=Math.atan2(Math.sin(ahead.yaw-me.yaw),Math.cos(ahead.yaw-me.yaw))/10
 const bike=bikes[i?(i+1)%3:r.bike],grip=bike.grip*(r.wet?.71:1)
 const safe=Math.sqrt(9.81*grip/Math.max(.006,Math.abs(bend)))
 const gap=b=>(b.d-a.d+3*L)%L
 const front=r.riders.filter(b=>b!==a&&!b.done&&gap(b)>0&&gap(b)<9&&Math.abs(b.lane-a.lane)<1.2).sort((a,b)=>gap(a)-gap(b))[0]
 const target=i?(front?(front.lane>0?-2:2):Math.sin(a.d/38+i)*1.3):0
 const level=[.81,1,1.055][r.difficulty??1]
 const caution=i&&Math.sin(a.d*.069+i*114)>.972?.9:1
 const speedGoal=(i?[0,.89,.96,.94][i]*level*caution:r.assist?1.06:1.65)*safe
 const throttle=i?a.v<speedGoal:keys.up&&!keys.down
 const brake=i?a.v>speedGoal+1:keys.down
 const steer=i?Math.max(-1,Math.min(1,(target-a.lane)*.8)):Number(keys.left||0)-Number(keys.right||0)
 const limit=r.event==='Scenic'?13:50
 const drag=bike.drag*a.v*a.v+26
 const rpm=a.v/7.8%1, torque=1-.12*(rpm-.53)**2
 const rear=!i&&keys.rear,assistBrake=!i&&r.assist&&a.v>speedGoal
 const gravity=9.81,limitG=gravity*grip
 const grade=(ahead.y-me.y)/10
 const request=(throttle&&!assistBrake?bike.power*torque/bike.mass:0)-(brake||assistBrake?bike.brake:0)-(rear?3.9:0)
 // Combined tyre demand. Reserve some lateral grip under braking and allow the
 // suspension to load the front contact patch before clamping the rear.
 const corner=a.v*a.v*bend
 const reserve=Math.min(.88,Math.abs(corner)/limitG)
 const traction=limitG*Math.sqrt(1-reserve*reserve)
 const drive=Math.max(-traction,Math.min(traction,request))
 const lateral=Math.sqrt(Math.max(0,limitG*limitG-drive*drive))
 const accel=drive-drag/bike.mass-gravity*grade
 a.v=Math.max(0,Math.min(limit,a.v+dt*accel))
 a.frontLoad=Math.max(.12,Math.min(.89,.49-.54*accel/(1.38*gravity)))
 a.ax=accel
 const load=(a.frontLoad-.49)*.088+.014*Math.sin(a.d*1.04)*(r.course===1?1:.21)
 a.damp=(a.damp||0)+dt*(159*(load-(a.spring||0))-17*(a.damp||0))
 a.spring=(a.spring||0)+dt*a.damp
 const slip=Math.max(0,Math.abs(corner)-lateral)
 const targetLateral=steer*Math.min(5.9,a.v*.48)*grip-Math.sign(bend)*slip*.39
 a.vSide=(a.vSide||0)+(targetLateral-(a.vSide||0))*(1-Math.exp(-(rear?4.1:8.6)*dt))
 a.lane+=dt*a.vSide
 a.lean+=(Math.atan2(a.v*a.v*bend+steer*3,9.81)-a.lean)*.13
 a.gear=Math.min(bike.gears,1+Math.floor(a.v/7.8))
 if(Math.abs(a.lane)>5.1){a.lane=Math.sign(a.lane)*4.6;a.v*=.57;a.vSide=0;a.penalty+=1.5}
 if(front&&gap(front)<2.35&&Math.abs(front.lane-a.lane)<1.07)a.v=Math.min(a.v,front.v*.96)
 const prev=a.d;a.d+=Math.max(0,a.v*(1-a.lane*bend))*dt
 if(a.d>=(a.sector+1)*L/4){a.sector++;a.times.push(+(r.frame/60+a.penalty).toFixed(3))}
 if(a.sector===4*r.laps&&a.d>=r.laps*L)a.done=(r.frame-1+(r.laps*L-prev)/(a.d-prev))/60+a.penalty
 }
 separate(r,L)
 if(r.frame%6===0||r.riders.every(a=>a.done)){
 r.trace.push(r.riders.map(a=>[+a.d.toFixed(3),+a.lane.toFixed(3),+a.lean.toFixed(3),+a.spring.toFixed(4)].map(n=>n||0)))
 if(r.trace.length>2400)r.trace.shift()
 }
 if(r.riders.every(a=>a.done)){
 r.result=r.riders.map((a,i)=>i).sort((a,b)=>r.riders[a].done-r.riders[b].done||a-b)
 r.result.forEach((i,place)=>r.points[i]+=[12,9,6,4][place])
 r.rounds.push({course:r.course,order:r.result,times:r.riders.map(a=>a.done)})
 }
}
export function nextRound(r){
 if(!r.result||r.event!=='Cup'||r.course===2)return r
 return {...grid('Cup',r.course+1,r.bike,r.wet),points:[...r.points],rounds:r.rounds.slice(),assist:r.assist,livery:r.livery||0,difficulty:r.difficulty??1}
}
export const liveries=['Club','Saffron','Sea green','Indigo']
export const paint=[null,0xf59729,0x27b39d,0x6268ba]
export function standings(r){
 // Countback on wins, then total classified time, then rider ID for an exact tie.
 const wins=i=>r.rounds.filter(k=>k.order[0]===i).length
 const total=i=>r.rounds.reduce((n,k)=>n+k.times[i],0)
 return r.riders.map((_,i)=>i).sort((a,b)=>r.points[b]-r.points[a]||wins(b)-wins(a)||total(a)-total(b)||a-b)
}
export function poseAt(trace,t){
 const x=Math.min(trace.length-1,Math.max(0,t)),i=Math.floor(x)
 return trace[i].map((p,n)=>p.map((a,k)=>a+(trace[Math.min(i+1,trace.length-1)][n][k]-a)*(x-i)))
}

// Both axles sample the selected lane, including on the hill. The torus has a
// 267 mm centre radius and 75 mm section. Only the first radius tilts with lean.
export function roadPose(p,d,lane,lean){
 function axle(offset){
 const a=p.sample(d+offset)
 return {x:a.x+lane*Math.cos(a.yaw),y:a.y,z:a.z-lane*Math.sin(a.yaw)}
 }
 const front=axle(.69),rear=axle(-.69)
 const dx=front.x-rear.x,dz=front.z-rear.z
 const pitch=-Math.atan2(front.y-rear.y,Math.hypot(dx,dz))
 const yaw=Math.atan2(dx,dz)
 const lift=.075-.074*Math.cos(lean)
 return {front,rear,pitch,yaw,lift,x:(front.x+rear.x)*.5,y:(front.y+rear.y)*.5+lift,z:(front.z+rear.z)*.5}
}
// Keep parallel riders apart even at a lap boundary. Resolve a longitudinal
// approach using speed first. Sideways movement only handles the residual.
function separate(r,length){
 const gap=(a,b)=>a.d-b.d-Math.round((a.d-b.d)/length)*length
 for(let n=0;n<7;n++){
 let moved=false
 for(let i=0;i<r.riders.length;i++)for(let j=i+1;j<r.riders.length;j++){
 const a=r.riders[i],b=r.riders[j]
 if(a.done||b.done||Math.abs(gap(a,b))>=2.11)continue
 const left=a.lane<b.lane?a:b,right=left===a?b:a
 const missing=1.07-(right.lane-left.lane)
 if(missing<.0001)continue
 const x=Math.max(-5.08,Math.min(5.08-1.07,left.lane-missing*.5))
 left.lane=x;right.lane=x+1.07
 left.vSide=Math.min(left.vSide,0);right.vSide=Math.max(right.vSide,0)
 moved=true
 }
 if(!moved)break
 }
}
