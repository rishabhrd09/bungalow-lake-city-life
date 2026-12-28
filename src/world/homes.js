import * as T from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {remember} from '../actors/memory.js'

export function localRoom(h,x,z){
 const a=x-h.cx,b=-z-h.cy
 return [a*h.cs+b*h.sn,b*h.cs-a*h.sn]
}
export function mark(h,u,v,height=0){
 return [h.cx+u*h.cs-v*h.sn,h.floor+height,-h.cy-u*h.sn-v*h.cs]
}
export function leaveGift(s,name,gift){
 const j=s.journal,guests=j.neighbours??={}
 const old=guests[name]
 if(old&&old.day===s.day)return old
 const response=name==='Neil'?(gift==='Paper star'?'A tiny paper roof fits over the star.':'He drew a face on the pot.'):(gift==='Paper star'?'Zoya hung it over the scorecard.':'The first bud has opened.')
 const event=guests[name]={gift,response,day:s.day,count:(old?.count||0)+1}
 remember(s,name,'house-visit','We put the '+gift.toLowerCase()+' by the window.',1)
 return event
}
export function neighbourHomes(g,parent){
 const {classic,classicGeo,entries}=g.city.villas,w=g.viewer.walker
 if(entries.length!==2)throw Error('Expected both back estate houses')
 const solid=[],gates=[],closed=new MeshBVH(classicGeo)
 g.city.group.add(classic)
 const root=new T.Group();root.name='Life · neighbours';parent.add(root)
 const homes=entries.map(entry=>{
 const {yaw,zGround,hPl,hG,stU:door,hw,hd,bodyV0:front,bodyV1:rear,jU,jV,nBays}=entry
 const h={...entry,cs:Math.cos(yaw),sn:Math.sin(yaw),floor:zGround+hPl+.04}
 const east=h.id==='v-back-east'
 h.name=east?'Zoya':'Neil';h.title=east?'Marigold House':'Sakura House'
 const base=new T.Group();base.name=h.title
 base.position.set(h.cx,h.floor,-h.cy);base.rotation.y=yaw;root.add(base)
 const matrix=new T.Matrix4().makeRotationY(yaw).setPosition(base.position)
 const batches=new Map()
 const wood=east?0x774732:0x744533,soft=east?0x2d7376:0x795577,wall=east?0xf1dfbe:0xfff2df,light=0xffcf80
 const brass=0xc09253,white=0xfff3da,ink=0x273e45,red=0xb94f39
 const geo=(x,v,y,a,b,c)=>new T.BoxGeometry(a,c,b).translate(x,y+c*.5,-v)
 function collider(x,v,y,a,b,c){
 const o=geo(x,v,y,a,b,c).applyMatrix4(matrix).toNonIndexed()
 solid.push(o.deleteAttribute('normal').deleteAttribute('uv'))
 }
 function box(x,v,y,a,b,c,color,block=false){
 const shape=geo(x,v,y,a,b,c)
 if(!batches.has(color))batches.set(color,[])
 batches.get(color).push(shape)
 if(block)collider(x,v,y,a,b,c)
 }
 function object(x,v,y,a,b,c,color,holder=base){
 const o=new T.Mesh(new T.BoxGeometry(a,c,b),new T.MeshStandardMaterial({color,roughness:.64}))
 o.position.set(x,y+c*.5,-v);o.castShadow=o.receiveShadow=true;holder.add(o);return o
 }
 // Match the three limestone risers, porch, pillars and swing in the actual facade.
 for(let i=0;i<3;i++)collider(door,-hd-.8+.32*i,-.62,2.3,.32,(i+1)*hPl/3)
 collider(0,0,-.64,hw*2,hd*2,.64)
 for(let i=0;i<=nBays;i++)collider(-hw+.22+i*(hw*.96-.44)/nBays,-hd+.21,0,.42,.42,3.32)
 collider(jU,jV,0,1.24,.52,.62)
 collider(hw*.48,(front-hd)/2,0,hw*1.04,front+hd,3.5)
 collider((east?-1:1)*hw*.48,(rear+hd)/2,0,hw*1.04,hd-rear,3.5)
 // Match the original window bands from inside. The exterior upper floor remains intact.
 const H=hG-.04
 const split=(a,b)=>box((a+b)/2,front+.075,0,b-a,.15,H,wall,true)
 split(-hw,door-.94);split(door+.94,hw)
 box(door,front+.075,2.53,1.88,.15,H-2.53,wall,true)
 box(0,rear-.085,0,hw*2,.17,H,wall,true)
 for(const s of [-1,1]){
 box(s*(hw-.085),(rear+front)/2,0,.17,rear-front,H,wall,true)
 box(door+s*.975,front-.04,0,.086,.16,2.54,wood,true)
 }
 box(door,front-.04,2.5,2.03,.16,.1,wood)
 const panels=[-1,1].map(s=>{
 const o=new T.Group();o.position.set(door+.934*s,0,-front+.016);base.add(o)
 object(-.464*s,0,0,.928,.075,2.48,wood,o)
 for(let i=0;i<7;i++)object(-s*(.08+i*.124),-.043,.12,.017,.016,2.25,0x925434,o)
 object(-.81*s,-.078,.94,.034,.062,.37,brass,o)
 return o
 })
 const gate=new MeshBVH(geo(door,front,0,1.88,.112,2.5).applyMatrix4(matrix))
 gates.push(gate)
 for(let i=0;i<29;i++)box(0,front+.15+i*(rear-front-.3)/28,.001,hw*2-.25,(rear-front-.3)/28-.004,.018,i%2?0xc7996a:0xc18e67)
 box(0,(rear+front)/2,H-.02,2*hw,rear-front,.035,white)
 for(const x of [-6,-2,2,6]){
 box(x,.1,H-.11,.128,rear-front,.12,wood)
 box(x,0,H-.61,.028,.028,.52,brass)
 box(x,0,H-.72,.45,.45,.14,light)
 }
 // Common sitting room, kitchen and two quiet corners with different activities.
 const sx=-6.36
 box(sx,.02,.022,3.72,3.13,.02,soft)
 for(const s of [-1,1])box(sx,.02+s*1.39,.045,3.71,.057,.007,white)
 box(sx-1.19,0,.09,.92,2.9,.36,wood,true)
 box(sx-1.53,0,.39,.2,2.9,.57,soft)
 for(const v of [-.91,0,.91]){
 box(sx-1.09,v,.44,.69,.87,.13,soft)
 box(sx-1.31,v,.56,.15,.65,.28,v?white:brass)
 }
 box(sx+.35,.04,0,1.04,1.66,.43,wood,true)
 box(sx+.35,.04,.43,1.07,1.7,.044,white)
 box(sx+.35,.28,.476,.33,.24,.03,red)
 const tableX=east?1.9:2.7
 box(tableX,0,.04,2.1,1.09,.71,wood,true)
 box(tableX,0,.75,2.2,1.18,.06,white)
 for(const sign of [-1,1])for(const off of [-.6,.6]){
 const x=tableX+off
 box(x,sign*.96,0,.48,.49,.46,soft,true)
 box(x,sign*1.18,.45,.48,.072,.49,wood)
 box(x,sign*.34,.811,.36,.27,.012,soft)
 box(x,sign*.34,.824,.17,.15,.04,white)
 }
 box(0,rear-.57,0,4.72,.78,.92,wood,true)
 box(0,rear-.57,.92,4.83,.84,.06,white)
 for(let i=0;i<6;i++){
 box(i*.77-1.94,rear-.972,.12,.735,.024,.69,soft)
 box(i*.77-1.94,rear-.99,.61,.18,.03,.026,brass)
 }
 // Window casements align with a recessed seat and a shared craft shelf.
 for(const x of [door,4.81]){
 box(x,rear-.19,.75,2.66,.07,1.73,wood)
 for(let i=-1;i<=1;i++)box(x+i*.848,rear-.235,.83,.798,.025,1.57,east?0x86b8b5:0x9ebace)
 for(const sign of [-1,1])box(x+1.26*sign,rear-.27,.28,.32,.12,2.38,soft)
 }
 box(door,rear-.62,.06,2.72,.79,.69,wood,true)
 box(door,rear-.62,.75,2.75,.82,.054,white)
 for(let i=0;i<13;i++)box(door-1.21+i*.062,rear-.53,.805,.059,.25,.21+.07*(i%3),[ink,red,soft,brass][i%4])
 const keepsake=new T.Group(),leaves=new T.Group(),star=new T.Group(),roof=new T.Group()
 const shelf=.804
 for(const obj of [keepsake,leaves,star,roof]){
 base.add(obj);obj.position.set(door+.34,shelf,-rear+.61)
 }
 function detail(parent,geometry,x,y,z,color,shiny=0){
 const mat=new T.MeshStandardMaterial({color,roughness:shiny?.28:.69,metalness:shiny})
 const m=new T.Mesh(geometry,mat)
 m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);parent.add(m);return m
 }
 // Turned terracotta pot, folded young leaves and a flower opening on the return visit.
 detail(keepsake,new T.CylinderGeometry(.12,.084,.17,30),0,.085,0,0xbd633e)
 detail(keepsake,new T.CylinderGeometry(.129,.127,.037,30),0,.171,0,0xce7952)
 detail(keepsake,new T.CylinderGeometry(.115,.115,.014,30),0,.19,0,0x412517)
 for(let i=0;i<3;i++)detail(keepsake,new T.TorusGeometry(.107+.004*i,.002,8,36),0,.102+.019*i,0,0xe5b069).rotation.x=1.571
 const stem=new T.CylinderGeometry(.004,.008,.326,10)
 detail(keepsake,stem,0,.359,0,0x44713a)
 const pieces=new Map()
 function petal(x,y,z,len,width,angle,tilt,color){
 const g=new T.SphereGeometry(1,11,8).scale(len,width,width*.42).rotateZ(tilt).rotateY(angle).translate(x,y,z)
 if(!pieces.has(color))pieces.set(color,[])
 pieces.get(color).push(g)
 }
 for(let i=0;i<16;i++){
 const a=i*2.4
 petal(.063*Math.cos(a),.238+.015*i,-.063*Math.sin(a),.077,.021,a,.38,i%2?0x458144:0x688e37)
 }
 for(const [color,set] of pieces)detail(keepsake,mergeGeometries(set),0,0,0,color)
 pieces.clear()
 for(let i=0;i<45;i++){
 const a=i*2.4,r=.056*Math.sqrt(i/45)
 petal(r*Math.cos(a),.548-.04*i/45,-r*Math.sin(a),.027,.013,a,.9-.88*i/45,i%3?0xffae15:0xfc7520)
 }
 for(const [color,set] of pieces)detail(leaves,mergeGeometries(set),0,0,0,color)
 // Five folded points. Alternate the facets and keep the crease down the centre.
 const facet=[]
 for(let i=0;i<10;i++){
 const a=i*Math.PI/5,b=(i+1)*Math.PI/5,r=i%2?.085:.215,s=i%2?.215:.085
 facet.push(0,.192,.085,r*Math.sin(a),.192+r*Math.cos(a),0,s*Math.sin(b),.192+s*Math.cos(b),0)
 }
 const folded=new T.BufferGeometry()
 folded.setAttribute('position',new T.Float32BufferAttribute(facet,3));folded.computeVertexNormals()
 const craft=detail(star,folded,0,0,.04,0xf6b838,.12);craft.material.side=T.DoubleSide
 craft.material.emissive.setHex(0x713305)
 for(const i of [-1,1]){
 object(.24*i,0,0,.025,.14,.39,wood,roof)
 object(.134*i,0,.44,.32,.21,.032,red,roof).rotation.z=-i*.54
 }
 // Kettle, a spice shelf and the household's framed lake study above the worktop.
 for(let i=0;i<3;i++){
 box(i*1.1-1.1,rear-.205,1.66,1.03,.078,.68,wood)
 box(i*1.1-1.1,rear-.26,1.71,.936,.054,.58,white)
 for(let j=0;j<13;j++)box(i*1.1-1.52+j*.07,rear-.298,1.74,.067,.027,.18+.106*Math.cos(j*.64+i),[soft,red,0xcb8141][i])
 }
 box(1.9,rear-.42,1.23,.61,.42,.064,wood)
 for(let i=0;i<4;i++){
 box(1.68+i*.141,rear-.45,1.294,.122,.12,.167,[red,brass,soft,ink][i])
 box(1.68+i*.141,rear-.45,1.461,.126,.124,.019,white)
 }
 for(const x of [-1.83,-1.57]){
 detail(base,new T.CylinderGeometry(.089,.073,.14,20),x,1.05,.77-rear,0xd6cbb5)
 detail(base,new T.TorusGeometry(.046,.011,7,16),x+.085,1.05,.77-rear,brass,.29)
 }
 for(let i=0;i<13;i++)box(door-1.21+i*.062,rear-.401,.98,.057,.016,.022,white)
 for(const x of [door,4.81])for(let n=-1;n<=1;n++){
 box(x+n*.848,rear-.262,1.92,.811,.024,.027,wood)
 box(x+n*.848,rear-.262,1.35,.811,.024,.021,wood)
 }
 // A separate bedroom beyond the bookcase, with an opening off the dining area.
 for(const v of [-2.7,2.7])box(5.35,v,0,.165,3.2,H,wall,true)
 box(7,.7,.12,2.33,2.12,.36,wood,true)
 box(7,.7,.48,2.35,2.14,.14,white)
 box(7,.34,.62,2.34,1.42,.092,soft)
 for(const i of [-1,1])box(7+i*.54,1.44,.62,.87,.48,.11,white)
 for(const x of [-1.9,1.9,5.9]){
 box(x,front+.17,.24,1.55,.09,2.15,wood)
 for(let i=0;i<7;i++)box(x,front+.28,.41+i*.274,1.51,.32,.044,white)
 for(let i=0;i<24;i++)box(x-.64+(i%8)*.128,front+.3,.455+Math.floor(i/8)*.274,.12,.23,.18,[ink,red,soft,brass][i%4])
 }
 if(east){
 for(const i of [-1,0,1])box(-3.14+i*.094,rear-.25,.02,.04,.05,.72,brass)
 box(-3.14,rear-.25,.74,.28,.052,.018,wood)
 }else{
 for(let i=0;i<6;i++){
 const x=-6.69+.37*i
 box(x,front+.26,.16,.33,.32,.43+.09*(i%3),[soft,red,brass][i%3])
 box(x,front+.445,.31,.147,.017,.17,light)
 }
 }
 for(const [color,list] of batches){
 const mat=new T.MeshStandardMaterial({color,roughness:.71})
 if(color===light){mat.emissive.setHex(0xffaf58);mat.emissiveIntensity=.86}
 const o=new T.Mesh(mergeGeometries(list),mat);o.receiveShadow=o.castShadow=true;base.add(o)
 for(const shape of list)shape.dispose()
 }
 h.gate=gate;h.panels=panels;h.open=0;h.keepsake=keepsake;h.star=star;h.leaves=leaves;h.roof=roof
 h.visitor=mark(h,door+1.27,rear-2.28,.022)
 h.porch=mark(h,door,-hd-2.5,-.56)
 return h
 })
 const bvh=new MeshBVH(mergeGeometries(solid))
 const options=(o,on)=>{
 const i=w.optionalBVHs.indexOf(o)
 if(on&&i<0)w.optionalBVHs.push(o)
 if(!on&&i>=0)w.optionalBVHs.splice(i,1)
 }
 const at=h=>localRoom(h,w.position.x,w.position.z)
 const within=(h,u,v)=>Math.abs(u)<h.hw&&Math.abs(v)<h.hd
 const inside=()=>homes.find(h=>{const [u,v]=at(h);return Math.abs(u)<h.hw&&v>h.bodyV0&&v<h.bodyV1})
 function frame(dt=1/60){
 if(!parent.visible)return
 for(const h of homes){
 const [u,v]=at(h)
 const open=Math.abs(u-h.stU)<1.86&&Math.abs(v-h.bodyV0)<2.65
 h.open=T.MathUtils.damp(h.open,open?1:0,10,dt)
 for(const [i,o] of h.panels.entries())o.rotation.y=h.open*(i?1:-1)*-1.53
 options(h.gate,h.open<.76)
 const record=g.s.journal.neighbours?.[h.name]
 const gift=record?.gift
 h.keepsake.visible=gift==='Marigold'
 h.star.visible=gift==='Paper star'
 h.roof.visible=h.star.visible&&g.s.day>record.day&&h.name==='Neil'
 h.leaves.visible=h.keepsake.visible&&g.s.day>record.day
 }
 }
 function toggle(){
 if(!parent.visible)for(const h of homes)if(within(h,...at(h)))visit(h)
 classic.visible=!parent.visible
 options(closed,classic.visible);options(bvh,parent.visible)
 for(const gate of gates)options(gate,parent.visible)
 frame(1)
 }
 function visit(h){
 const [x,y,z]=h.porch
 g.place(x,-z,y,h.yaw);g.city.cycleAvatarCamera('fp');g.city.camPitch=.05
 }
 g.city.atmosphere.lifeHomes=(x,y,z)=>{
 if(parent.visible)for(const h of homes)if(Math.abs(x-h.cx)<12&&Math.abs(z+h.cy)<12&&y<h.floor+3.49&&within(h,...localRoom(h,x,z)))return true
 return false
 }
 return {root,homes,frame,toggle,inside,visit}
}
