import {haircut} from './grooming.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Centre and dimensions follow the *actual* orbital pivots of this rig. No
// height lookup or world-space attachment, even when the actor is seated.
export function groom({bones:b},name){
 const senior=['Devraj','Nani'].includes(name),short=['Rohan','Neil','Aarav','Devraj'].includes(name)
 const side={Ira:6,Zoya:-10,Ananya:-3,Meera:16,Nani:2,Sen:-17,Rohan:-42,Neil:34,Aarav:43,Devraj:-39}[name]
 const x=Math.abs(b.eyeR.position.x)/29.123,y=b.eyeR.position.y/40.492,z=Math.abs(b.eyeR.position.z)/84.03
 const group=new T.Group()
 group.name='Grooming';group.scale.set(x,y,z);group.position.set(0,-1626.767*y,-50.992*z);b.head.add(group)
 const pieces=[]
 function tube(points,r,colour,taper=true,count=13){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 const g=new T.TubeGeometry(path,count,r,5),p=g.attributes.position,v=new T.Vector3()
 for(let i=0;i<p.count;i++){
 const t=Math.floor(i/6)/count,c=path.getPointAt(t)
 v.fromBufferAttribute(p,i).sub(c)
 if(taper)v.multiplyScalar(.08+.92*Math.pow(Math.sin(t*Math.PI),.61))
 v.add(c);p.setXYZ(i,v.x,v.y,v.z)
 }
 g.computeVertexNormals();batch(g,colour)
 }
 function batch(g,hex){
 const c=new T.Color(hex),a=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<a.length;i+=3)c.toArray(a,i)
 g.setAttribute('color',new T.BufferAttribute(a,3));pieces.push(g)
 }
 function bead(p,r,colour){
 batch(new T.SphereGeometry(1,14,10).scale(...r).translate(...p),colour)
 }
 function finish(title,material){
 const mesh=new T.Mesh(mergeGeometries(pieces),material)
 for(const g of pieces)g.dispose()
 pieces.length=0;mesh.name=title;mesh.castShadow=true;group.add(mesh)
 }
 // A recessed surface behind the lip seam keeps highlights on the lips
 // from showing through to the back of the head during speech.
 const child=['Neil','Ira','Zoya'].includes(name)
 const mouth=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshStandardMaterial({color:0x451719,roughness:.98}))
 mouth.scale.set(22,10,6);mouth.position.set(0,child?1611:1601,143);mouth.name='Mouth interior';group.add(mouth)
 const palette=senior?[0x786960,0xc2b5a7,0x95887f,0x524740,0x928780]:[0x241916,0x30201e,0x221815,0x30201a,0x201416,0x36231d]
 if(name==='Neil'||name==='Rohan'){haircut(group,child);return}
 const sweep=name==='Rohan'?25:name==='Neil'?12:short?5:0
 const wisps=name==='Ira'||name==='Ananya'
 for(const k of [-1,1]){
 const main=short&&k*side<0
 const locks=main?38:24
 for(let j=0;j<locks;j++){
 const f=j/(locks-1),n=Math.sin(j*8.1),off=f*22+n*1.2
 const part=side*(1-f*.53)
 const drop=main?sweep*(1-f)**2:0
 const fan=[
 [part*.64,1765+off*.49,112-f*27],
 [part+k*(4+f*4),1741+off*1.92,160-Math.abs(part)*.15-off*1.34],
 [part*.56+k*19,1730+off*2.63-drop*.47,168+drop*.29-off*1.44],
 [k*46+part*.28,1720+off*2.42-drop+n*1.3,152+drop*.36-off*.97-part*k*.26],
 [k*71,1708+off*2.3-drop*.54,124-off*.72+drop*.27],
 [k*(84+3*f),1686+off*1.85+n*2,94-off*.28],
 [k*84,1665+off*1.5,69-f*17]]
 // Keep roots flush with the skull and blend the crown into the part.
 for(let i=1;i<=5;i++){
 const p=fan[i]
 const r=Math.hypot(p[0]/95,(p[1]-1694)/108,(p[2]-52)/111)
 const h=Math.max(.91,Math.min(1.065,(1.014+.008*n+.002*drop)/r))
 p[0]*=h;p[1]=1694+(p[1]-1694)*h;p[2]=52+(p[2]-52)*h
 }
 if(name==='Rohan'&&main){
 for(let i=1;i<=5;i++){
 fan[i][1]+=Math.sin(i*.64)*(f*11+3*Math.sin(j*.69))
 fan[i][2]+=4.5*Math.sin(i*.7+j*.36)
 }
 }
 tube(fan,2.48+(j%3)*.47,palette[(j*7)%palette.length])
 const strand=fan.map(([u,v,w],i)=>[u+k*1.9,v+n*2,w+2.2+.8*Math.cos(i*3+j)])
 tube(strand,.57+.08*(j%4),palette[(j*7+1)%palette.length])
 }
 for(let j=0;j<10;j++){
 const f=j/10,d=Math.sin(j*13.2)
 tube([[k*58,1759,104],[k*84,1718,99-18*f],[k*(85+3*f),1681,81-14*f],[k*78,1654+5*d,82-16*f],[k*74,1641+6*d,78-13*f]],2.1,palette[j%5])
 if(!short)tube([[k*53,1743,124],[k*78,1712,104],[k*82,1677,85+4*f],[k*(77+d),1640,91+f*4],[k*80,1618,70],[k*(wisps?92:81),1583+12*d,78+f*6],[k*71,1555+12*d,67]],.52+.08*(j%4),palette[(j+1)%5])
 }
 }
 finish('Part and temple strands',new T.MeshStandardMaterial({vertexColors:true,roughness:.66}))
 if(name==='Zoya'){
 // Three tapered sections woven behind the bun. Attach the long plait
 // to the upper spine so it stays against the back when the head turns.
 const plait=new T.Group()
 const radius=9
 for(let i=0;i<3;i++){
 const pts=Array.from({length:54},(_,j)=>{
 const phase=j*.59+i*2*Math.PI/3,u=j/53
 return [12*u+radius*(1-.42*u)*Math.sin(phase),1634-382*u,-81-55*Math.sin(u*1.86)+5*Math.sin(phase*2)]
 })
 tube(pts,8.4,palette[i+1],false,74)
 }
 bead([12,1258,-134],[12,6,9],0x8d3941)
 finish('Plait',new T.MeshStandardMaterial({vertexColors:true,roughness:.72}))
 const mesh=group.children.at(-1)
 plait.name='Braid anchor'
 b.spine2.add(plait)
 group.updateWorldMatrix(true,true)
 plait.attach(mesh)
 }
 const gold=0xc5914d,pearl=0xffefcf
 if(['Nani','Devraj','Sen'].includes(name)){
 const rim=name==='Devraj'?0x412d29:name==='Nani'?0xbd995d:0x7a493b
 for(const k of [-1,1]){
 const loop=[]
 for(let i=0;i<=48;i++){
 const a=i*Math.PI/24,co=Math.cos(a),si=Math.sin(a)
 loop.push([k*(32+Math.sign(co)*Math.abs(co)**.81*23.7),1663+Math.sign(si)*Math.abs(si)**.87*16,168-co*4])
 }
 tube(loop,1.04,rim,false,48)
 tube([[k*55,1669,164],[k*68,1668,150],[k*84,1669,87],[k*85,1660,56]],1.32,rim,false)
 }
 tube([[-9,1666,172],[0,1670,174],[9,1666,172]],.97,rim,false)
 }
 if(!short)for(const k of [-1,1]){
 bead([k*78,1625,65],[3.3,3.8,3.1],gold)
 if(['Nani','Meera','Ananya','Sen'].includes(name)){
 tube([[k*78,1626,64],[k*80,1615,68],[k*80,1610,69]],.9,gold,false)
 bead([k*80,1609,69],[3.9,5.6,3.7],pearl)
 }
 }
 if(pieces.length)finish('Frames and jewellery',new T.MeshStandardMaterial({metalness:.37,roughness:.34,vertexColors:true}))
}
