import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rand} from './cricket.js'
// Distant ridges are outside the playable venue. All distances are metres.
export function ridges(scene,night,sunset){
 const p=new T.Vector3()
 for(let ring=0;ring<3;ring++){
 const n=420,vertices=[],colors=[],indices=[]
 for(let i=0;i<=n;i++){
 const t=i/n*Math.PI*2
 for(let row=0;row<=10;row++){
 const f=row/10,r=123+42*ring+f*45+5*Math.sin(t*17+f*2+ring)
 const h=13+ring*22+Math.sin(t*8+ring*2)*8+5*Math.sin(t*13+3*ring)+3*Math.sin(t*37)+2.8*Math.cos(t*63+ring)
 p.set(Math.sin(t)*r,-10+f*h,Math.cos(t)*r);vertices.push(...p.toArray())
 const c=new T.Color((night?[0x17283a,0x253452,0x36405b]:sunset?[0x215049,0x456964,0xb78f83]:[0x295941,0x457772,0x89a1a4])[ring])
 if(p.y>41+Math.sin(73*t)*2)c.lerp(new T.Color(0xffedde),.75)
 c.multiplyScalar(.74+.29*f+.14*rand(i+row*547));colors.push(c.r,c.g,c.b)
 const k=i*11+row
 if(i&&row)indices.push(k-12,k-11,k,k-12,k,k-1)
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 scene.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})))
 }
 const sky=new T.SphereGeometry(390,48,28)
 const colors=[]
 for(let i=0;i<sky.attributes.position.count;i++){
 const f=T.MathUtils.clamp(sky.attributes.position.getY(i)/260,0,1)
 const top=night?0x06142e:sunset?0x637db4:0x4b91c2
 const c=scene.background.clone().lerp(new T.Color(top),Math.sqrt(f))
 colors.push(c.r,c.g,c.b)
 }
 sky.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 scene.add(new T.Mesh(sky,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false})))
}
export function conifers(scene,points){
 const trunk=[],needles=[]
 for(const [i,[x,y,z,h]] of points.entries()){
 trunk.push(new T.CylinderGeometry(.062,.145,h*.68,7).translate(x,y+h*.31,z))
 for(let j=0;j<8;j++){
 const r=h*(.21-.016*j),b=new T.ConeGeometry(r,h*.35,12,3,true),a=b.attributes.position
 for(let k=0;k<a.count;k++){
 const angle=Math.atan2(a.getX(k),a.getZ(k)),l=1+.23*Math.cos(angle*5+j*7+i*3)
 a.setXYZ(k,a.getX(k)*l,a.getY(k)+.08*r*Math.sin(angle*5+i*7),a.getZ(k)*l)
 }
 b.rotateY(j*.83+rand(i)*4)
 b.translate(x,y+h*(.299+j*.078),z)
 needles.push(b.toNonIndexed());b.dispose()
 }
 }
 for(const [list,color] of [[trunk,0x79452a],[needles,0x1d5847]]){
 const merged=mergeGeometries(list)
 merged.computeVertexNormals()
 scene.add(new T.Mesh(merged,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.93})))
 for(const g of list)g.dispose()
 }
}
