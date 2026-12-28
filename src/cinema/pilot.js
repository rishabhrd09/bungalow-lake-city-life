import {carryTin,tinSize,knockOnDoor} from '../actors/grip.js'
import * as T from 'three'
import {createCricketBall,createCricketBat} from '../../vendor/viewer/src/bungalow-live/cricket.js'
import {performanceTake} from './sixth.js'
import {aisle,V,pulse,ease} from './rehearse.js'
import {marks} from './projects.js'
export const versions={Fold:[10,11,12,13,14,30],Tomorrow:[3,19,20,31,34,35]}
export const dialogue=[
 [19,22,'वहाँ बेल नहीं बजाते थे।','Back there they never rang the bell.'],
 [51,55,'आज शाम महल में क्या दिखाएँगे?','What will we show at the palace tonight?'],
 [58,61,'एक पन्ना। सारे छह?','One sheet. All six?'],
 [79,81,'इधर भी?','This side too?'],[99,100.5,'ज़ोया!','Zoya!'],[104.4,106.6,'मैं गिन लूँ?','Shall I count?'],
 [124.3,126.6,'आख़िरी वाली तेरी।','The last one’s yours.'],[201,203,'कल भी?','Tomorrow too?'],[228,229.2,'चल?','Coming?'],[230,231.4,'हाँ।','Yes.']]
export function pilot(g,group,version){
 const {land,family}=g.layer,v=g.viewer,cam=v.camera
 const {box,disc,person,point,prop}=aisle(g,group)
 const sixth=performanceTake(g)
 const small=versions[version]
 const tin=disc(tinSize.r,tinSize.half*2,0x92acbd,.56)
 tin.name='Ira tin'
 const ring=(r,tube,y,metal,color)=>{
 const seam=prop(new T.TorusGeometry(r,tube,10,72),color,metal,tin)
 seam.rotation.x=Math.PI/2;seam.position.y=y
 }
 ring(.0688,.0017,-.031,.68,0xbcc9d3)
 ring(.072,.0018,.031,.65,0xbcc9d3)
 ring(.0712,.0011,.016,.55,0x286a70)
 ring(.0707,.0011,.011,.55,0x286a70)
 const lid=disc(.074,.012,0xb1c0bb,.61,tin);lid.position.y=.039
 const badge=disc(.015,.004,0xe9b756,.54,lid)
 for(const dx of [-.003,.003])disc(.0018,.0006,0x61422e,0,badge).position.set(dx,.002,0)
 ring(.062,.0009,.045,.59,0x96aca8)
 const sleeves=['L','R'].map(side=>{
 const sleeve=prop(new T.CylinderGeometry(.022,.039,.186,30,6),0x982a2c)
 const joint=prop(new T.SphereGeometry(.039,24,14),0x982a2c,0,sleeve);joint.position.y=-.091
 for(let i=0;i<12;i++){
 const rib=prop(new T.TorusGeometry(.0222+i*.000255,.00145,6,30),i===3||i===7?0xcb8241:0x902829,0,sleeve)
 rib.position.y=.092-i*.0028;rib.rotation.x=Math.PI/2
 }
 return sleeve
 })
 function wool(b){
 for(const [i,side] of ['L','R'].entries()){
 const wrist=b['hand'+side].getWorldPosition(V(0,0,0)),elbow=b['farm'+side].getWorldPosition(V(0,0,0))
 const sleeve=sleeves[i]
 sleeve.visible=true;sleeve.position.lerpVectors(elbow,wrist,.516)
 sleeve.quaternion.setFromUnitVectors(V(0,1,0),wrist.sub(elbow).normalize())
 }
 }
 const paratha=disc(.102,.016,0xcc8a35)
 const pack=box(.38,.093,.246,0xb57543)
 const mound=Array.from({length:3},()=>prop(new T.SphereGeometry(1,24,14),0xe6f6ff))
 const paper=prop(new T.BoxGeometry(.328,.007,.147,24,1,1),0xffefc4)
 const base=paper.geometry.attributes.position.array.slice()
 const jamb=box(.065,2.3,.286,0x773d1e)
 const latch=disc(.029,.093,0xbb8836,.57)
 const satchel=box(.207,.272,.13,0x325373)
 const stamp=box(.148,.019,.012,0xc16b52,satchel);stamp.position.set(0,-.033,-.073)
 const dots=new T.Group();group.add(dots)
 for(let i=0;i<6;i++)disc(.014,.004,0xe4af4f,.42,dots).position.set((i-2.5)*.029,0,0)
 const rims=[-1,1].map(()=>box(.328,.035,.006,0xf8c373))
 const pins=Array.from({length:6},()=>{
 const pin=disc(.016,.006,0xf7c455,.49)
 for(const dx of [-.005,.005])disc(.0026,.0008,0x694126,0,pin).position.set(dx,.0031,0)
 return pin
 })
 const ball=createCricketBall(),bat=createCricketBat();group.add(ball,bat);bat.scale.setScalar(.74)
 const books=[0x267478,0xc04f3b].map(c=>box(.204,.044,.212,c))
 const plinth=box(.99,.77,.47,0x8d5236)
 const bootMarks=Array.from({length:20},()=>prop(new T.SphereGeometry(1,12,8),0xbccbd7))
 const props=[...sleeves,dots,jamb,latch,satchel,tin,paratha,pack,...mound,paper,...rims,...pins,ball,bat,...books,plinth,...bootMarks]
 const at=(o,x,y,z)=>{o.visible=true;o.position.set(x,y,z);return o}
 const surface=(x,z,y)=>{const h=v.walker.groundHeight(V(x,y,z),1.1);return h!=null&&Math.abs(h-y)<.54?h:y}
 const actor=(n,t,x,y,z,rot=0,o={})=>person(n,t,[x,y,z],rot,o)
 function draw(seconds){
 const idx=small?Math.floor(seconds/5):marks.findIndex(([,end])=>seconds<(end+1)/24)
 const k=small?small[idx]:idx+1,[first,last,,,lens]=marks[k-1]
 const u=small?(seconds%5)/5:(seconds*24-first)/(last-first+1),f=ease(u,0,1)
 const t=(first+u*(last-first+1))/24,talk=dialogue.some(([a,b])=>t>=a&&t<b)?1:0
 const grade=k===31?'aurora':k===32?'night':k>=27&&k<=30?'dusk':k>=5&&k<16?'day':'golden'
 if(v.gradeName!==grade)v.setGrade(grade)
 const onCourt=k>=17&&k<=23
 sixth.group.visible=onCourt;land.net.visible=land.ball.visible=false;land.stumps.visible=onCourt
 for(const o of props){o.visible=false;o.rotation.set(0,0,0)}
 const near=(eye,look,fov=2*Math.atan(10.125/lens)*180/Math.PI)=>point(eye,look,small?Math.min(80,fov*1.45):fov)
 const tap=pulse(u,.18,.041)+pulse(u,.31,.041)+pulse(u,.73,.051)
 if([1,2,32,33,34].includes(k)){
 const walk=k===2?ease(u,0,.8):1
 const x=2.32,z=-1.58+.898*walk
 const h=k===1?.845:k===34?.91:.84
 const hand=V(x-.018,h+.038+.004*Math.sin(2.72*t)+(k===33?.036*(ease(u,0,.21)-1):0),z+.236)
 const react=k===34?ease(u,.44,.75):0
 const knock=k===34?pulse(u,.24,.047):k===1?Math.min(1,tap+ease(u,.84,.98)):k===33?1-ease(u,0,.21):1
 const shake=k===1?[.18,.31,.73].reduce((a,hit)=>{const d=(u-hit)*5;return a+(d>=0?.004*Math.abs(Math.sin(d*64))*Math.exp(-13*d):0)},0):0
 badge.position.set(-.028,.008+shake,.028)
 if(k===33||k===34){at(jamb,2.602,1.15,-.318);at(latch,2.548,.917,-.42);latch.rotation.z=1.57}
 const ira=actor('Ira',t,x,0,z,.18,{down:k===34?0:k===33?.42*(1-ease(u,.36,.58)):.43,smile:react,speak:k===34?react*.25:0,grip:0,walk:walk*.9,speed:walk===1?0:.66,hands:k===34?{R:[x+.182+.066*knock,1.104,z+.196]}:{}})
 carryTin(ira,tin,hand,t,knock,k===34)
 if(k===34)knockOnDoor(ira,knock,ease(u,.46,.8))
 wool(ira.bones)
 at(pack,3.29,.12,-.66);pack.scale.set(1,2.6,1)
 at(bat,3.34,.67,-.62);bat.rotation.z=.28
 if(k===1)near([2.405,1.121,-.028],[2.304,.918,-.449],36)
 else if(k===2)near([1.38,.85,.72-.2*f],[2.5,.77,z],54)
 else if(k===32){actor('Nani',t,3.42,0,-1.38,-.29,{lean:.2*f});near([1.48,1.2,.63],[2.68,.87,-.69],51)}
 else near([2.183,1.29,.418],[2.37,1.09,-.546],k===34?30:43)
 }else if(k===3||k===35){
 // Intentionally identical doorway lens, start, end and timing curve.
 if(k===35){
 const y=surface(2.67,3.44,-.55)
 actor('Zoya',t,2.67,y,3.44,Math.PI,{smile:.4+.6*ease(u,.32,.7),speak:talk,look:.11,nod:.14*pulse(u,.53,.08),hands:{L:[2.89,y+.84,3.22]}})
 at(satchel,2.46,y+.773,3.4);at(ball,2.89,y+.861,3.168);ball.scale.setScalar(1.36)
 }
 near([2.62,1.13,-.54+.32*f],[2.65,.39,4.09],38)
 }else if(k===4){
 actor('Nani',t,2.13,0,-8.79,Math.PI,{down:.47,lean:.27,hands:{R:[1.99,.865,-9.23],L:[2.27,.889,-9.23]}})
 actor('Ira',t,3.12,0,-8.82,-2.8,{down:.25,look:f*.52,speak:talk,hands:{L:[2.918,.865,-9.27]}})
 at(tin,2.836,.806,-9.27);at(paratha,2.154,.779,-9.27);paratha.scale.x=1-.39*f
 near([2.71,1.31,-10.61],[2.58,1.05,-8.93],49)
 }else if(k===5||k===36){
 const dist=k===5?4.2*u:Math.min(1,u*1.44)*12
 for(const [n,x,d] of [['Ira',2.31,0],['Zoya',3.05,.35]]){
 const z=k===5?(n==='Zoya'?5.8+dist:2.85):2.7+dist+d
 actor(n,t,x,surface(x,z,-.54),z,0,{speed:k===5&&n==='Ira'?0:k===5?1:2.4,walk:dist+d,look:n==='Ira'?.27:-.12})
 }
 if(k===5)near([1.33,.63,10.94],[2.76,.42,5.47+3.77*f],53)
 else {
 for(const [i,o] of bootMarks.entries()){
 const d=(i%10)*.57
 if(d>dist)continue
 at(o,(i<10?2.31:3.05)+(i%2?.07:-.07),-.535,3+d)
 o.scale.set(.049,.009,.106)
 }
 near([2.58,1.06,.09],[2.73,.41,8],48)
 }
 }else if([6,7,8,28].includes(k)){
 const x=({6:10,7:15,8:10,28:-54})[k],z=({6:33,7:66,8:113,28:126})[k]+(k===28?-1:1)*u*7
 const ref=({6:.53,7:-.24,8:.58,28:.48})[k]
 const y=surface(x,z,ref),back=k===28
 for(const [i,n] of (back?['Ira','Zoya','Nani']:k===7?['Zoya','Ira']:['Ira','Nani']).entries()){
 const dx=back?[-.35,.35,.02][i]:k===6?.18*i:(i-.5)*.59
 const dz=back?(i===2?1.43:0):k===7?-1.22*i:1.36*i
 const ey=surface(x+dx,z+dz,y)
 const h=[x,ey+.854,z-.29]
 actor(n,t,x+dx,ey,z+dz,back?Math.PI:0,{speed:1.1,walk:7*u+i*.34,down:k===6?.32:.09,hands:back&&i<2?{[i?'R':'L']:h}:{}})
 }
 if(k===6)for(const [i,o] of bootMarks.entries()){
 const zz=33-2.1+i*.525
 if(zz>z+1.25)continue
 at(o,10.183+(i%2?.071:-.071),surface(10.18,zz,.5)+.015,zz)
 o.scale.set(.054,.01,.12)
 }
 if(back){at(pack,x,y+.863,z-.329);pack.scale.set(1.58,1,1);near([x+.19,y+1.27,z-3.04],[x,y+.94,z],47)}
 else if(k===7)near([x+2.35,y+1.02,z+.86],[x,y+.92,z-.38],51)
 else if(k===6)near([x+.54,y+.94,z-2.84],[x,y+.68,z],44)
 else near([x-.41,y+1.45,z+3.48],[x,y+.53+.61*f,z],56)
 }else if(k>=9&&k<=15||k===27||k===29||k===30){
 const palace=k===29||k===30
 const x=palace?-54.78:-62.45,z=palace?109.1:143.39,y=palace?1.281:.216,h=palace?.5:-.51
 if(palace)at(plinth,x,h+.385,z)
 const fold=k===13?f:k>13?1:0
 const height=y+.049,sz=k===10?ease(u,.14,.85):1
 if(k!==27){
 for(const [i,book] of books.entries())at(book,x+(i?1:-1)*.177,y+.022,z)
 if(k!==9){
 at(paper,x+.34*(1-sz),height,z)
 const pos=paper.geometry.attributes.position
 const sag=k===11?.035*ease(u,0,.87):k===14?.003*f:0
 const offsetAt=x=>sag*Math.max(0,1-(x/.074)**2)
 for(let j=0;j<pos.count;j++)pos.setY(j,base[j*3+1]-offsetAt(pos.getX(j)))
 pos.needsUpdate=true;paper.geometry.computeVertexNormals()
 for(const [i,r] of rims.entries()){at(r,x,height+.018,z+(i?-.071:.071));r.scale.y=fold;r.visible=fold>.01}
 const count=k===11||k===14||k===30?Math.min(6,Math.floor(u*8)):k>14?6:0
 for(const [i,pin] of pins.entries()){
 if(i<count){at(pin,x+(i%3-1)*.044,height+.006-offsetAt((i%3-1)*.044)+(1-ease(u,i/8,(i+1)/8))*.055,z+(i<3?-.026:.026))}
 else at(pin,x+(i-2.5)*.043,y+.004,z+.16)
 if(k===11&&i===5&&u>.7)at(pin,x+.103*f,y+.052-.046*ease(u,.74,.92),z+.105*f)
 }
 }
 }
 const offset=k===27?f:0
 if(k===27){at(pack,x+.23-.38*f,y+.36,z-.53);pack.scale.set(1,1,1)}
 const hz=z-.421
 const loading=k===11||k===14||k===30
 const place=loading?Math.sin(Math.min(u*8,6)*Math.PI)**2:0
 const placeX=x+(Math.min(5,Math.floor(u*8))%3-1)*.044
 actor('Ira',t,x-.337,h,hz,.44,{down:.44,lean:.21+.17*place,smile:k>13?.5:.1,brow:k===12?.72:0,speak:k===13?talk:0,hands:{R:[loading?placeX-.05:x-.093,height+.115-.079*place,z-.131+.077*place],L:[x-.455,height+.056,z-.19]}})
 actor(k===27?'Sen':'Zoya',t,x+.37,h,hz,-.52,{down:.39,lean:.08,smile:.32,nod:k===13?.21*pulse(u,.78,.09):0,look:k===12?-.48:0,hands:{L:[x+.089,height+.065,z-.094],R:[x+.262,height+.118,z-.11]}})
 if(k===9||k===27||palace)actor(k===9?'Sen':'Nani',t,x-.21,h,z-1.35,.15,{speak:k===9?talk:0,smile:.42,down:.21})
 if(k===15){at(paratha,x,y+.022,z+.07);paratha.position.x+=.39*f-.19}
 if([10,11,13,14,30].includes(k)){
 const lift=k===14||k===30?ease(u,.71,1):0
 near([x+.117-f*.18,y+.494+.17*lift,z+.562+.54*lift],[x,y+.071+.322*lift,z-.32*lift],k===11?26:42)
 }else near([x+.49-.52*f,y+.68,z+1.214],[x,y+.286,z-.38],k===9?51:44)
 }else if(k===16){
 const z=149.1+3.36*f
 for(const [i,n] of ['Ira','Zoya'].entries())actor(n,t,-54.4+i*.78,-.55,z,.1,{walk:f*3.36,speed:1.13})
 at(bat,-53.4,.13,z+.121)
 near([-53.76,.54,z+2.32],[-54,.23,z],51)
 }else if(onCourt){
 const beat={17:[0,4],18:[0,4],19:[4,9],20:[9,17.5],21:[17.5,21.22],22:[21.22,26],23:[26,30]}[k]
 sixth.draw(beat[0]+u*(beat[1]-beat[0]))
 if(k===17)for(const b of sixth.buttons)b.position.x=-56.56
 if(k===18){
 const progress=u*5,step=progress%1
 sixth.ball.position.set(-50-Math.min(1,step/.86)*6.81+Math.max(0,step-.86)*7,-.15+.45*Math.sin(Math.PI*step),158.72)
 sixth.bat.rotation.z+=.8*pulse(step,.865,.083)
 const hitter=family.cast.Zoya
 for(const side of ['L','R'])family.reach(hitter.bones,side,sixth.bat.position.clone().add(V(-.04,-.06,side==='L'?.03:-.03)),1)
 sixth.buttons.forEach((b,i)=>b.position.x=i<Math.floor(progress)?-56.67:-56.56)
 near([-54.95,.62,157.67],[-57,.13,158.47],51)
 }
 if(small){cam.fov=75;cam.updateProjectionMatrix()}
 }else if(k>=24&&k<=26){
 const x=-49,z=148,y=-.497
 const narrow=k===26?f:0,slump=k===25?ease(u,.58,.87):0
 const lift=k===26?ease(u,.31,.67):k===25?1-ease(u,.23,.54):0
 for(const [i,o] of mound.entries()){
 const side=i===2?0:i?1:-1
 at(o,x+side*(.254-.096*narrow),y+(side?.11:.321-.18*slump+(k===26?-.18*(1-lift):.11*lift)),z)
 if(k===24&&i===2)o.visible=false
 o.scale.set(side?.16:.29,side?.155:.067,.14)
 if(!side)o.rotation.z=-.29*slump
 }
 at(ball,x-.13+.27*f,y+.041+(k===24?.32*f:0),z+.13)
 for(const [i,n] of ['Ira','Zoya'].entries()){
 const a=actor(n,t,x+(i?.366:-.366),y-.254,z-.452,i?-.41:.49,{down:.44,lean:.51,smile:.42})
 for(const side of ['L','R']){
 a.bones['thigh'+side].rotation.x=-.91;a.bones['shin'+side].rotation.x=1.82;a.bones['foot'+side].rotation.x=-.91
 }
 family.reach(a.bones,i?'L':'R',V(x+(i?.146:-.146),y+.383+.081*lift,z-.054),1)
 }
 near([x+.36-.61*f,y+.6+(k===24?.29:0),z+1.37],[x,y+.35,z],k===26?32:48)
 }else if(k===31){
 actor('Zoya',t,-53.56,.51,108.57,2.46,{down:-.29,smile:.58})
 actor('Ira',t,-54.32,.51,108.57,-2.85,{down:-.28,look:-.63*f,speak:talk,smile:.52})
 actor('Nani',t,-55,.51,108.81,-2.91,{down:-.16})
 near([-53.06,1.6,106.19],[-54,1.78+.72*f,108.96],56)
 }
 return k
 }
 return {draw,dispose:()=>sixth.dispose()}
}
