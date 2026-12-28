import {printMap} from './prints.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {MeshBVH} from 'three-mesh-bvh'
import {createSculptedPerson,stepPersonPose} from '../../vendor/viewer/src/lake-city/people-kit.js'
import {boardCanvas} from '../activities/club.js'
import {rack} from '../activities/galleria.js'

// Local +Z points towards the lake. All millwork, the visitor and the physics
// floor share this transform. The old promenade continues outside the deck.
export const centre=[40,-.436,149]
export const stops={
 plaza:[0,14.8,.012],books:[-8.7,.95,.15],club:[0,1.45,.48],chaat:[8.7,.95,.15]
}
const pi=Math.PI
const colors=[0x154c4a,0x983e2d,0x286879,0xd89d47,0x642a45,0xd57b52,0x254048,0xf4d392]
const lit=0xffedbf,brass=0xb99054,plaster=0xf2d9b3,tile=0xc57052,stone=0xdbb994,wood=0x764328,teal=0x16403e,frame=0x392c25,leaf=0x42764c
function canvasMap(w,h,draw){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 draw(cv.getContext('2d'),w,h)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}
function marque(title,sub,bg){
 return canvasMap(1536,280,(c,w,h)=>{
 c.fillStyle=bg;c.fillRect(0,0,w,h)
 c.lineWidth=3;c.strokeStyle='#e4b573';c.strokeRect(15,14,w-30,h-28)
 c.fillStyle='#ffdf9b';c.font='bold 120px Georgia';c.textAlign='center'
 c.fillText(title,w/2,146,w-170)
 c.font='46px -apple-system, sans-serif';c.fillStyle='#fff2d6';c.fillText(sub,w/2,222,w-124)
 for(const x of [67,w-67])for(let i=0;i<8;i++){
 const a=i*pi/4;c.beginPath();c.ellipse(x+19*Math.cos(a),140+19*Math.sin(a),13,6,a,0,pi*2);c.fill()
 }
 })
}
function terrazzo(){
 const map=canvasMap(768,768,(c,w,h)=>{
 c.fillStyle='#d4b396';c.fillRect(0,0,w,h)
 let seed=629
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<38000;i++){
 const x=w*rand(),y=h*rand(),s=rand()**5*5+.7
 c.fillStyle=['#552d2025','#fae3c55a','#fff9e734','#47372a2e'][i%4]
 c.beginPath();c.moveTo(x,y);c.lineTo(x+s,y+s*.24);c.lineTo(x+s*.37,y+s);c.fill()
 }
 c.strokeStyle='#805b4e';c.lineWidth=2
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)c.strokeRect(i*192,j*192,192,192)
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(10,5)
 return map
}
export function* galleriaSteps(g,parent){
 const v=g.viewer,w=v.walker,c=g.city,root=new T.Group()
 root.name='Gulmohar Galleria';parent.add(root);root.position.set(...centre);root.rotation.y=pi;root.updateMatrixWorld(true)
 const solid=[],groups=new Map(),faces=[]
 const materials={
 base:new T.MeshStandardMaterial({vertexColors:true,roughness:.71}),
 metal:new T.MeshStandardMaterial({vertexColors:true,metalness:.68,roughness:.29}),
 pane:new T.MeshPhysicalMaterial({vertexColors:true,transparent:true,opacity:.23,depthWrite:false,roughness:.14,side:T.DoubleSide}),
 bulb:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
 green:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.79})
 }
 function collider(x,y,z,a,b,d){
 solid.push(new T.BoxGeometry(a,b,d).translate(x,y,z).applyMatrix4(root.matrixWorld).toNonIndexed().deleteAttribute('normal').deleteAttribute('uv'))
 }
 function mesh(geo,x,y,z,color,kind='base'){
 const geom=geo.index?geo.toNonIndexed():geo
 geom.translate(x,y,z);geom.deleteAttribute('uv');geom.deleteAttribute('uv1')
 const col=new T.Color(color),a=new Float32Array(geom.attributes.position.count*3)
 for(let i=0;i<a.length;i+=3)col.toArray(a,i)
 geom.setAttribute('color',new T.BufferAttribute(a,3))
 if(!groups.has(kind))groups.set(kind,[])
 groups.get(kind).push(geom)
 }
 const box=(x,y,z,a,b,d,col,block=false,kind='base',radius=0)=>{
 mesh(radius?new RoundedBoxGeometry(a,b,d,1,radius):new T.BoxGeometry(a,b,d),x,y,z,col,kind)
 if(block)collider(x,y,z,a,b,d)
 }
 function rod(x,y,z,r,h,col,kind='base',base=r){
 mesh(new T.CylinderGeometry(r,base,h,18),x,y,z,col,kind)
 }
 const ball=(x,y,z,r,col,kind='base')=>mesh(new T.SphereGeometry(r,10,7),x,y,z,col,kind)
 function surface(map,x,y,z,a,b,horizontal=false,glow=false){
 const m=new T.MeshStandardMaterial({map,roughness:.56,...(glow?{emissive:0xffecd4,emissiveMap:map,emissiveIntensity:.48}:{})})
 const o=new T.Mesh(new T.PlaneGeometry(a,b),m);root.add(o);o.position.set(x,y,z);o.receiveShadow=true
 if(horizontal)o.rotation.x=-pi/2
 if(glow)faces.push(m)
 return o
 }
 function plant(x,z,base,scale=1){
 const s=scale
 rod(x,base+.28*s,z,.33*s,.55*s,tile,'base',.244*s)
 rod(x,base+.55*s,z,.35*s,.07*s,stone)
 rod(x,base+.585*s,z,.319*s,.015*s,frame)
 for(let i=0;i<23;i++){
 const a=i*2.4,h=.38+.52*(i%7)/7,r=.18+.44*(i%4)/4
 const blade=new T.SphereGeometry(1,7,4).scale(s*.106,s*h*.69,s*.021).rotateX(Math.atan2(r,h)).rotateY(a)
 mesh(blade,x+s*r*Math.sin(a)*.55,base+s*(.57+h*.53),z+s*r*Math.cos(a)*.55,[leaf,0x365a36,0x758938,0x457a4f][i%4],'green')
 }
 }
 // Continuous plinth, shallow risers, terrazzo and inlay.
 box(0,-.094,1.5,27.6,.18,14.4,stone,true)
 surface(terrazzo(),0,0,1.5,27.6,14.4,true)
 for(const s of [-1,1]){
 box(0,-.128,s>0?8.94:-5.94,27.6,.102,.49,tile,true)
 for(const x of [2,2.12])box(s*x,.003,6,.052,.004,5.36,teal)
 for(const z of [3.65,7.9])box(s*7.9,.005,z,11.55,.005,.115,teal)
 for(let i=0;i<27;i++)box(s*(2.38+i*.425),.004,7.65,.19,.004,.18,tile)
 }
 box(0,-.142,12.1,4.55,.055,5.96,stone,true)
 for(let i=0;i<12;i++)box(0,-.11,9.38+i*.493,4.52,.008,.476,i%2?0xc9855e:0xba694c)
 yield
 // Three shop bays below a continuous colonnade.
 box(0,2.54,-5.56,27.1,5.08,.22,plaster,true)
 for(const x of [-13.37,-4.48,4.48,13.37]){
 box(x,2.15,-1.35,.22,4.3,8.38,plaster,true)
 for(const z of [2.92,6.95]){
 box(x,2.15,z,.54,4.3,.56,tile,true,'base',.035)
 box(x,.24,z,.76,.48,.76,teal)
 box(x,.54,z,.68,.12,.68,stone)
 for(let k=-1;k<=1;k++)box(x+k*.125,2.16,z+.289,.04,2.99,.04,brass,false,'metal')
 for(let i=0;i<3;i++)box(x,3.8+i*.15,z,.73+i*.18,.15,.73+i*.18,plaster)
 }
 }
 for(const x of [-8.92,0,8.92]){
 for(const side of [-1,1]){
 const r=x+side*3.2
 box(r,1.71,2.76,2.27,3.35,.055,0x748d8e,true,'pane')
 for(let i=0;i<=3;i++)box(r-.01+(i-1.5)*.754,1.64,2.77,.045,3.25,.085,teal)
 for(let k=0;k<2;k++)box(r,.28+k*2.6,2.77,2.27,.085,.14,brass)
 // Curved haunches and gold architrave on the north colonnade.
 for(let i=0;i<37;i++){
 const a=i/37*4.19,h=1.64*(1-Math.sqrt(1-(a/4.2)**2))
 box(x+side*(a+.057),4.77-h/2,6.95,.115,.28+h,.45,plaster)
 }
 }
 const curve=new T.EllipseCurve(x,3.01,4.22,1.62,0,pi)
 const pts=curve.getPoints(56).map(p=>new T.Vector3(p.x,p.y,7.197))
 mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),64,.037,7),0,0,0,brass,'metal')
 for(const dx of [-3,0,3]){
 rod(x+dx,3.93,5.01,.016,1.04,frame)
 rod(x+dx,3.35,5.01,.17,.28,brass,'metal',.295)
 ball(x+dx,3.21,5.01,.136,lit,'bulb')
 }
 // Shop fascias with projecting, piped cotton shades.
 const n=x<0?0:x===0?1:2
 const [store,tag,bg]=[['Kāgaz','कागज़    •    BOOKS & PRINTS','#184944'],['The Carrom Room','कैरम क्लब    •    TABLE 01','#713827'],['Imli','इमली    •    CHAAT & KULFI','#8d392b']][n]
 box(x,3.56,2.65,8.7,1.39,.33,wood)
 surface(marque(store,tag,bg),x,3.57,2.83,6.58,1.2,false,true)
 for(let k=0;k<22;k++){
 const a=x-4.05+k*.386,col=k%2?0xf6e3bd:[teal,0x964a32,0xb24c31][n]
 mesh(new T.BoxGeometry(.386,.047,.96).rotateX(.25),a,2.78,3.22,col)
 mesh(new T.CylinderGeometry(.193,.193,.036,16,1,false,pi/2,pi).rotateX(pi/2),a,2.644,3.68,col)
 }
 for(const z of [-4,-1,1.5]){
 box(x,4.04,z,8.78,.155,.18,wood)
 box(x,3.949,z,5,.038,.075,lit,false,'bulb')
 }
 box(x,4.34,-1.2,8.93,.36,8.95,plaster,true)
 box(x,4.68,4.89,8.89,.18,4.06,0xbfd1cc,false,'pane')
 for(let i=0;i<17;i++)box(x-4.15+i*.52,4.62,4.95,.084,.155,4.22,teal)
 for(const side of [-1,1]){
 const p=x+side*2.41
 plant(p,3.54,.003,.87)
 collider(p,.36,3.54,.56,.72,.57)
 }
 }
 yield
 // Crown, clerestory vents, continuous rain gutter and flower boxes.
 box(0,4.91,6.96,27.64,.23,.84,teal)
 box(0,5.08,6.96,27.76,.11,.98,brass,false,'metal')
 for(const side of [-1,1]){
 box(side*9,5.17,-1.11,9,.84,8.99,tile)
 box(side*9,5.62,-1.11,9.14,.14,9.1,teal)
 for(let i=0;i<37;i++){
 const x=side*(4.63+i*.24)
 box(x,5.13,3.44,.112,.69,.13,plaster)
 }
 box(side*9,5.28,6.93,8.39,.36,.41,wood)
 for(let i=0;i<48;i++){
 const x=side*(5.04+i*.168),y=5.39+.12*Math.sin(i*.82)
 ball(x,y,7.05,.21,leaf,'green')
 ball(x,y+.071,7.21,.086,i%3?0xe9513d:0xeea634)
 }
 }
 box(0,5.81,6.96,9.22,1.71,.46,teal)
 box(0,6.73,7,9.64,.16,.78,brass,false,'metal')
 surface(marque('GULMOHAR','गुलमोहर    •    LAKESIDE GALLERIA','#113a35'),0,5.85,7.2,8.88,1.61,false,true)
 box(0,5.09,-.96,9,1.1,9.06,wood)
 for(let i=0;i<=24;i++){
 const x=-4.68+i*.39
 box(x,5.85,5.02,.06,1.68,3.8,teal)
 }
 for(const side of [-1,1]){
 for(const z of [-1.65,5.68]){
 const x=side*12.37
 plant(x,z,0,1.17);collider(x,.42,z,.67,.84,.68)
 }
 const x=side*8.85
 box(x,.24,7.56,3.5,.48,.58,teal,true,'base',.045)
 for(let i=0;i<5;i++)box(x,.494,7.31+i*.125,3.55,.055,.112,wood)
 for(let i=0;i<2;i++)plant(x+(i?2.43:-2.43),7.55,0,.94)
 }
 yield
 // Reading wall, low stock tables and the café's clay and brass serving pieces.
 function shelf(x,z,n){
 box(x,1.27,z,3.55,2.54,.45,wood,true)
 for(let i=0;i<6;i++){
 box(x,.19+i*.39,z+.37,3.54,.052,.44,stone)
 for(let j=0;j<25;j++){
 const a=n+i*67+j*31,b=x-1.62+j*.134,h=.215+.107*(.5+.5*Math.cos(a))
 if((i+j+n)%14>11)continue
 box(b,.215+i*.39+h*.5,z+.38,.127,h,.26,colors[a%8])
 box(b,.264+i*.39,z+.513,.099,.014,.008,brass)
 }
 }
 }
 for(const x of [-10.87,-6.91])shelf(x,-5.05,x<-9?1:4)
 for(const x of [-8.88,8.88]){
 box(x,.48,-1.17,4.58,.96,.84,teal,true,'base',.042)
 box(x,.993,-1.17,4.69,.07,.95,plaster,false,'base',.028)
 for(let i=0;i<38;i++)box(x-2.21+i*.119,.49,-.737,.055,.82,.058,wood)
 box(x,.91,-.692,4.58,.055,.04,brass,false,'metal')
 box(x,.14,-.692,4.58,.03,.04,brass,false,'metal')
 box(x+1.72,1.14,-1.36,.45,.222,.21,frame)
 box(x+1.72,1.15,-1.24,.36,.157,.021,0x8bcac3)
 }
 for(const x of [-11.8,-5.95]){
 box(x,.415,.18,1.4,.83,1.5,wood,true,'base',.03)
 for(let j=0;j<8;j++){
 const z=.18+(j%2?-.33:.33),xx=x-.47+Math.floor(j/2)*.313
 for(let l=0;l<=j%4;l++){
 box(xx,.868+l*.058,z,.263,.058,.41,colors[j])
 box(xx,.865+l*.058,z+.005,.248,.04,.41,plaster)
 }
 }
 }
 for(let j=0;j<3;j++){
 const x=-9.96+j*.71
 mesh(new T.BoxGeometry(.362,.467,.069).rotateX(-.21),x,1.261,-1.06,colors[j+2])
 surface(printMap(j),x,1.269,-1.024,.354,.458,false,true).rotation.x=-.21
 }
 box(8.91,.55,-4.88,7.72,1.1,1,wood,true)
 for(let j=0;j<3;j++){
 box(8.91,1.31+j*.51,-4.95,7.79,.077,.85,wood)
 for(let i=0;i<21;i++){
 const x=5.49+i*.34,h=.23+.105*Math.sin(i*25+j)
 rod(x,1.35+j*.51+h/2,-4.7,.113,h,colors[(j*5+i)%8])
 rod(x,1.37+j*.51+h,-4.7,.125,.04,brass,'metal')
 }
 }
 for(let i=0;i<6;i++){
 const x=7.23+i*.493
 rod(x,1.08,-1.14,.216,.103,brass,'metal',.129)
 const food=[0x6c9b35,0x673425,0xf9e7cb,0xe8a235,0xb32335,0xb9351e][i]
 rod(x,1.134,-1.14,.195,.016,food)
 for(let k=0;k<25;k++){
 const r=.155*Math.sqrt(k/25)
 ball(x+r*Math.sin(k*2.4),1.148+.028*(1-r/.16),-1.14+r*Math.cos(k*2.4),.023,food)
 }
 }
 for(const x of [5.78,12.11]){
 box(x,.41,.39,1.24,.82,1.53,wood,true)
 for(let j=0;j<48;j++){
 const a=x-.45+j%6*.178,z=-.25+Math.floor(j/6)*.18
 ball(a,.889,z,.09,x<6?0xdc7831:0x84ad53)
 }
 }
 yield
 // Carrom board with the same markings and piece positions as the game.
 box(0,.805,-.15,1.03,.126,1.03,wood,true,'base',.033)
 collider(0,.4,-.15,1,.8,1)
 for(const x of [-.4,.4])for(const z of [-.55,.25])rod(x,.39,z,.059,.78,teal)
 const board=new T.CanvasTexture(boardCanvas());board.anisotropy=8;board.colorSpace=T.SRGBColorSpace
 surface(board,0,.869,-.15,.889,.889,true)
 const initial=rack().coins
 const disks=initial.map(k=>{
 const o=new T.Mesh(new T.CylinderGeometry(k.r,k.r,.009,24),new T.MeshStandardMaterial({color:({red:0xb52c21,ivory:0xfff4cd,black:0x21252b,striker:0x288d86})[k.kind]}))
 o.castShadow=true;root.add(o);return o
 })
 for(const x of [-2.6,2.6]){
 box(x,.34,-3.41,1.99,.68,.72,wood,true,'base',.045)
 box(x,.84,-3.62,1.96,.52,.26,teal)
 box(x,.58,-3.25,1.93,.145,.75,0xab6b31)
 }
 for(let i=0;i<39;i++)box(-4.09+i*.215,2,-5.38,.13,4,.24,wood)
 surface(marque('Six shots','POCKET THE RED FOR TWO','#16423b'),0,2.14,-5.184,5.33,.97,false,true)
 // Timed door lamps. Use an emissive mesh instead of a shadow map per bulb.
 for(let i=0;i<74;i++){
 const x=-13.15+i*.36
 ball(x,4.75-.18*Math.cos(x*.7),7.26,.034,lit,'bulb')
 }
 // Warm ceiling pools inside each bay. Keep the same light count as
 // the player moves between bays to avoid recompiling for every doorway.
 const pools=[]
 for(const x of [-8.9,0,8.9]){
 const light=new T.PointLight(0xffd8aa,13,6.5,1.7)
 light.position.set(x,3.19,-.25);root.add(light);pools.push(light)
 for(let i=-1;i<=1;i++){
 const dx=x+i*1.93
 rod(dx,3.61,-.46,.013,.92,brass,'metal')
 rod(dx,3.14,-.46,.16,.25,wood,'base',.286)
 ball(dx,3.01,-.46,.113,lit,'bulb')
 }
 box(x,3.19,-5.377,8.74,.156,.124,wood)
 box(x,3.081,-5.294,8.74,.027,.037,lit,false,'bulb')
 for(const sign of [-1,1]){
 const dx=x+sign*4.252
 box(dx,.23,-1.35,.154,.46,8.22,teal)
 box(dx,2.935,-1.35,.17,.18,8.22,wood)
 for(let i=0;i<19;i++)box(dx,1.63,-5.25+i*.43,.125,2.4,.045,stone)
 }
 }
 yield
 // Grounding under the two counters and planters.
 const shade=canvasMap(128,128,(ctx)=>{
 const rad=ctx.createRadialGradient(64,64,4,64,64,64)
 rad.addColorStop(0,'rgba(31,15,5,0.49)');rad.addColorStop(1,'rgba(31,15,5,0)')
 ctx.fillStyle=rad;ctx.fillRect(0,0,128,128)
 })
 const ao=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 function shadow(x,z,a,b){
 const o=new T.Mesh(new T.PlaneGeometry(a,b),ao);o.rotation.x=-pi/2;o.position.set(x,.011,z);root.add(o);return o
 }
 for(const x of [-8.88,0,8.88]){
 shadow(x,-1.2,7.7,2.24)
 for(const u of [-2.41,2.41])shadow(x+u,3.54,1.24,1.22)
 }
 for(const [kind,list] of groups){
 const o=new T.Mesh(mergeGeometries(list),materials[kind]);o.name='Gulmohar · '+kind
 o.castShadow=kind!=='pane'&&kind!=='bulb';o.receiveShadow=true;root.add(o)
 for(const geo of list)geo.dispose()
 }
 const bvh=new MeshBVH(mergeGeometries(solid)),crowd=[]
 const wardrobe=[
 ['skin_male_sober','garment_sober_jacket','hair_man_sober','#477475'],
 ['skin_female','garment_saree','hair_woman_sleek_bun','#ad4726'],
 ['skin_male_young','garment_modern_shirt','hair_man_modern','#1e706a'],
 ['skin_female','garment_kurti_jeans','hair_woman_half_up','#70476b'],
 ['skin_boy','garment_boy_casual','hair_boy_neat','#e6aa48'],
 ['skin_female','garment_sober_dress','hair_woman_waves','#327478'],
 ['skin_male_young','garment_kurta_pyjama','hair_man_modern','#bf733b'],
 ['skin_female','garment_saree','hair_woman_waves','#a14359']
 ]
 function populate(){
 wardrobe.forEach(([skinMesh,garment,hair,primary],i)=>{
 const actor=createSculptedPerson({id:'Gulmohar-'+i,skinMesh,garment,hair,primary,skinTint:['#e7c5ae','#ffebdb','#f0d2bf','#f9ddc5'][i%4],heightScale:[.965,.927,.99,.91,.733,.88,1,.931][i],accent:'#34363d',phase:i*.79},c.avatars[0],{})
 const floor=shadow(0,0,.91,.57)
 root.add(actor.root)
 crowd.push({actor,floor,walk:0})
 })
 }
 const paved=(x,z)=>(Math.abs(x-40)<13.94&&z>139.65&&z<155.35)||(Math.abs(x-40)<2.45&&z>=133.8&&z<140)
 const previous=c.atmosphere.lifeHomes
 c.atmosphere.lifeHomes=(x,y,z)=>previous?.(x,y,z)||parent.visible&&Math.abs(x-40)<13.42&&z>142&&z<154.5&&y<4.2
 const where=()=>{
 const p=w.position;return [40-p.x,149-p.z]
 }
 function here(){
 if(!parent.visible||!c.avatarMode||c.boating||c.ridingActiva||c.ridingTram)return ''
 const [x,z]=where()
 if(Math.abs(x)>13.55||z>16.8||z<-5.5)return ''
 if(z<=2.75&&z>=-2.2)return x<-4.48?'books':x>4.48?'chaat':'club'
 return 'plaza'
 }
 function arrive(id='plaza'){
 const [x,z,pitch]=stops[id]
 g.place(40-x,z-149,id==='plaza'?-.533:-.411,pi)
 c.cycleAvatarCamera('fp');c.camPitch=pitch
 }
 function toggle(){
 v.lifePaving=parent.visible?paved:null
 const i=w.optionalBVHs.indexOf(bvh)
 if(parent.visible&&i===-1)w.optionalBVHs.push(bvh)
 if(!parent.visible&&i!==-1){w.optionalBVHs.splice(i,1)
 const [x,z]=where()
 if(Math.abs(x)<14&&z>=-6&&z<=12)arrive()
 }
 root.visible=parent.visible
 }
 function frame(dt,take=null){
 if(!parent.visible)return
 const [u,y]=take?[0,10]:where(),close=!!take||Math.hypot(u,y)<44
 root.visible=parent.visible
 const night=['aurora','night','dusk','sunset'].includes(v.gradeName)
 // Swapping the number of visible lights recompiles every lit material.
 // Keep the same slots in free roam. Director preserves the original shot lights.
 for(const l of pools){l.visible=!g.capturing||close;l.intensity=close?(night?15:10):0}
 for(const mat of faces)mat.emissiveIntensity=night?1.25:.38
 const coins=take?.coins||g.s.journal.galleria?.round?.coins||initial
 disks.forEach((o,i)=>{o.visible=close&&!coins[i].out;if(o.visible)o.position.set(coins[i].x,.875,coins[i].y-.15)})
 if(close&&!crowd.length)populate()
 const time=take?.time??g.s.tick/60
 for(const [i,person] of crowd.entries()){
 const {actor,floor}=person
 actor.root.visible=floor.visible=close&&(!!take||!g.capturing)
 if(!actor.root.visible)continue
 let x,z,yaw=pi,speed=0,arc=0
 if(i<2){x=i?8.91:-8.91;z=-2.14}
 else if(i===2){x=.18;z=-1.34}
 else if(i===3){x=-11.73;z=1.48;yaw=0}
 else if(i===7){x=6.11;z=1.78;yaw=0}
 else{
 const t=time*(i===5?.119:.105)+(i===4?1.568:i===5?3.3:1.56)
 x=10.36*Math.sin(t);z=5.42+.72*Math.cos(t)+(i===4?.53:i===6?-.46:0)
 if(take){
 // Integrate ellipse distance from a fixed origin, even on a reverse seek.
 const h=t/192
 for(let j=0;j<192;j++){
 const a=(j+.5)*h
 arc+=h*Math.hypot(10.36*Math.cos(a),.72*Math.sin(a))
 }
 }
 const vx=10.36*Math.cos(t),vz=-.72*Math.sin(t)
 yaw=Math.atan2(-vx,-vz);speed=Math.hypot(vx,vz)*(i===5?.119:.105)
 // Give a passing visitor some space in the central aisle.
 const side=i===5?-1:1
 z+=side*.49*Math.exp(-((x-u)**2+(z-y)**2)/.53)
 }
 const stride=actor.heightScale*(i===4?1.03:1.14)
 person.walk+=speed*Math.min(.08,dt)*2*pi/stride
 const gap=Math.hypot(x-u,z-y)
 const yawToYou=Math.atan2(x-u,z-y)-yaw
 const glance=Math.atan2(Math.sin(yawToYou),Math.cos(yawToYou))
 actor.root.position.set(x,.002,z);actor.root.rotation.y=yaw;floor.position.set(x,.009,z)
 const gaze=[actor.blinkProg,actor.saccadeX,actor.saccadeY]
 if(take){
 actor.blinkProg=Math.min(1,((time+i*1.47)%(3.15+i*.183))*5.4)
 actor.saccadeX=.052*Math.tanh(7*Math.cos(time*1.68+i))
 actor.saccadeY=.029*Math.tanh(9*Math.sin(time*1.07+i))
 }
 stepPersonPose(actor,Math.min(dt,.08),time,{mode:speed?'walk':i<2?'vendor':i===2?'spectator':'admire',phase:i*.84,walkPhase:take?arc*2*pi/stride:person.walk,moveBlend:Math.min(1,speed*1.4),curSpeed:speed,bodyYaw:yaw,headPitch:i===2?.29:.046*Math.cos(time*.8+i),headYaw:gap<4&&Math.abs(glance)<1.45?glance*.53:.22*Math.sin(time*.68+i)})
 if(take)[actor.blinkProg,actor.saccadeX,actor.saccadeY]=gaze
 }
 }
 return {here,arrive,frame,toggle,root,crowd,where}
}
