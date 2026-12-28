import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,DoubleSide,Vector3,Color,CatmullRomCurve3} from 'three'

// Guides live in the head's coordinate system in millimetres. Build a
// continuous strip around each fibre so that it also reads in profile.
// Use the same seed in the walking rig, close-ups and offline renders.
export function haircut(group,young){
 let seed=young?1907:419
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const signed=()=>rand()*2-1
 const pos=[],norm=[],col=[],idx=[],tangents=[]
 const crown=new Vector3(0,1692,49),segments=19
 const palette=[0x231818,0x281c1a,0x1c1414,0x1e1616,0x31211d,0x1e1515,0x261a19].map(c=>new Color(c))
 function tuft(points,count,width){
 const path=new CatmullRomCurve3(points.map(a=>new Vector3(...a)))
 const refs=[]
 for(let j=0;j<=segments;j++){
 const t=j/segments,p=path.getPoint(t),tan=path.getTangent(t)
 const radial=p.clone().sub(crown).normalize(),cross=radial.clone().cross(tan).normalize()
 const n=tan.clone().cross(cross).normalize()
 if(j&&refs[j-1].cross.dot(cross)<0)cross.negate()
 refs.push({p,cross,n,t,tan})
 }
 for(let i=0;i<count;i++){
 const color=palette[Math.floor(rand()*palette.length)]
 const off=signed(),fly=i===1||i===2
 const rise=fly?1.55+rand()*2.1:signed()*1.84
 const phase=rand()*6.28,crimp=.34+rand()*1.02
 const radius=fly?.096:i===0?width*.48:.123+rand()*.31
 const shade=.64+rand()*.61
 for(const {p,cross,n,t,tan} of refs){
 const taper=Math.pow(Math.sin(Math.PI*t),.72)
 const w=radius*(.012+.963*taper*(1-.33*t))
 const r=p.clone().addScaledVector(cross,(i?off*width:0)*(.54+.62*t)+Math.sin(phase+t*6)*crimp)
 .addScaledVector(n,i?(rise+crimp*Math.sin(t*11+phase))*taper:-2)
 const base=pos.length/3
 for(const d of [-1,1]){
 const v=r.clone().addScaledVector(cross,d*w)
 if(i)v.addScaledVector(tan,3.7*off*t*t)
 tangents.push(tan.x,tan.y,tan.z)
 const normal=n.clone().addScaledVector(cross,d*.32+off*.18).normalize()
 pos.push(v.x,v.y,v.z);norm.push(normal.x,normal.y,normal.z)
 color.clone().multiplyScalar(shade*(.45+.48*taper+.11*t)).toArray(col,col.length)
 }
 if(t>0)idx.push(base-2,base,base-1,base,base+1,base-1)
 }
 }
 }
 // Lift the front in overlapping, irregular waves. Shorter locks fall
 // separately over Neil's forehead. Rohan wears his hair brushed up.
 const k=young?-1:1
 for(let i=0;i<49;i++){
 const f=i/48,a=signed(),h=signed()*3.1,x=-52+f*109
 const peak=Math.sqrt(1-(x/78)**2)
 const y=(young?1746:1754)+peak*36+h+5*Math.cos(f*8.1),z=111+peak*21+signed()*4
 const bend=(young?31:39)*(1-.8*Math.abs(x/62))
 const fall=young?7+14*Math.cos(5*f-2.6)+7*Math.sin(.77*i)+5*a:1+6*Math.sin(f*8+2)+5*a
 tuft([[k*(x-bend*.66),1771,63],[k*(x-bend),y+6,78],[k*(x-bend),y,z-10],
 [k*(x-bend*.49),y-19+6*a,z+14],[k*(x+bend*.1),1744+h-fall*.19,z+21-7*f],
 [k*(x+bend*.52),1728+h-fall*.77,z+18-15*f],
 [k*(x+bend*.85+5*a),1719+h-fall+.051*x,z+8-14*f]],15,3.95)
 }
 // Short hairs around the recession fade into the longer combed section.
 for(const side of [-1,1])for(let i=0;i<24;i++){
 const f=i/23,a=signed(),x=30+f*49
 const edge=1723-44*f+3*a,reach=160-19*f-42*f*f
 tuft([[side*(x-11),edge+49,reach-22],[side*(x-4),edge+32,reach+1],
 [side*(x+3),edge+13,reach-2],[side*(x+6),edge+2,reach-9],[side*(x+7),edge-5,reach-15]],9,3)
 }
 // Break up the hairline with fine, individually curved tips.
 for(let i=0;i<43;i++){
 const f=i/42,x=-50+101*f,s=signed()
 const y=1724+(young?-10:7)+s*4+5*Math.sin(.45*i)-8*Math.exp(-((f-.28)**2)*37)
 const z=160-x*x*.0042
 tuft([[k*(x-17),1763,120],[k*(x-12),1755,z-1],[k*(x-7),1737,z+5],
 [k*(x+3),y+5,z+4],[k*(x+10+s*4),y,z+3]],5,1.48)
 }
 for(let j=0;j<26;j++){
 const x=52*signed(),h=4*Math.sqrt(1-x*x/4800)+2*signed()
 tuft([[x*.5,1774,115],[x,1793+h,78],[x+5,1796+h,47],[x+8,1785+h,21],[x+11,1763,13]],7,4)
 }
 // Blend the temples up and back into the crown and nape.
 for(const side of [-1,1]){
 for(let i=0;i<38;i++){
 const f=i/37,t=f*1.59+.05,s=signed(),q=(a,h,d)=>[
 side*(93+h)*Math.sin(a),1697+((young?108:113)+h)*Math.cos(a)+3*s,51+d]
 tuft([q(t*.76,-8,-10),q(t*.91,3,6),q(t,5,35),q(t+.096,1,58-26*f),
 q(t+.21,-7,81-42*f),q(t+.29,-19,80-51*f)],9,4.9)
 }
 for(let i=0;i<14;i++){
 const f=i/14,s=signed()
 tuft([[side*67,1726,113],[side*(78+5*f),1702,101-18*f],
 [side*(82+2*s),1681,93-14*f],[side*79,1664,85-13*f],
 [side*(75+s),1645+6*s,81-12*f]],7,2.3)
 }
 for(let i=0;i<30;i++){
 const f=i/29,t=f*1.64,s=signed()
 const p=(a,r,y)=>[side*(92+r)*Math.cos(a),y+s*3,46-(98+r)*Math.sin(a)]
 tuft([p(t,-40,1783),p(t, -13,1762),p(t+.04,1,1722),p(t+.08,-3,1687),
 p(t+.11,-10,1667-18*f),p(t+.14,-18,1657-28*f)],8,5.2)
 }
 }
 // Fill the side part with swept guides. Short sides follow the crown
 // and overlap near the ridge so the backing mesh stays in shade.
 for(const side of [-1,1])for(let i=0;i<63;i++){
 const u=i/62,x=side*(61+23*u),z=132-60*u,s=signed()
 tuft([[side*46,1758+9*s,z-24],[side*64,1751+6*s,z-11],
 [x,1729+6*s,z+2],[x+side*3,1705+8*s,z+3],[x-side*2,1687+6*s,z-6]],7,2.27)
 }
 // Low overlapping curls cover the natural whorl without hiding the
 // part. Fan the frontal tips apart instead of cutting a straight fringe.
 for(let j=0;j<59;j++){
 const u=j/58,x=-53+u*108,side=signed()
 const h=(young?1788:1794)-.008*x*x+4*side
 const y=young?1720:1729
 const w=13+signed()*7
 tuft([[k*(x-16),h-33,38],[k*(x-11),h-2,68],[k*(x-3),h,97],
 [k*(x+8),h-12,128],[k*(x+15),y+21,146-.004*x*x],
 [k*(x+w+3),y+8+5*side,155-.004*x*x]],9,3.28)
 }
 // Layer very short vellus hairs across a recessed root band. Their
 // curvature flattens into the temple in front of the ear.
 for(const side of [-1,1]){
 for(let i=0;i<54;i++){
 const u=i/53,s=signed(),x=39+u*40
 const y=1720-24*u-23*u*u+signed()*3.2
 const z=154-16*u-46*u*u+signed()*2.2
 tuft([[side*(x-6),y+24,z-10],[side*(x-2),y+14,z+1],[side*(x+1),y+4,z+.6],
 [side*(x+2+.9*s),y-2-4*s,z-3.1]],4,.72+rand()*.63)
 }
 for(let i=0;i<23;i++){
 const f=i/22,a=signed()
 tuft([[side*75,1694,108-26*f],[side*79,1674,99-24*f],[side*(78+a),1658,91-21*f],
 [side*(75+2*a),1644+10*f+a*4,88-20*f]],4,.88)
 }
 }
 for(let j=0;j<39;j++){
 const x=-51+103*j/38,h=signed()
 const y=(young?1712:1724)-6*Math.cos(x*.082)+3*h
 const z=157-.003*x*x
 tuft([[k*(x-16),1750,z-5],[k*(x-9),y+21,z+2.4],[k*x,y+5,z+1.7],[k*(x+3+3*h),y-3*h,z-1]],4,.77)
 }
 const geo=new BufferGeometry()
 for(const [key,data] of [['position',pos],['normal',norm],['color',col],['strand',tangents]])geo.setAttribute(key,new Float32BufferAttribute(data,3))
 geo.setIndex(idx)
 // Glints run across the hair fibres. Normals are combed continuously
 // along each strip so turning the camera does not expose shiny facets.
 const material=new MeshStandardMaterial({vertexColors:true,roughness:.81,side:DoubleSide})
 material.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 strand; varying vec3 strandV;')
 .replace('#include <begin_vertex>','#include <begin_vertex>\nstrandV=normalize(normalMatrix*strand);')
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 strandV;')
 .replace('#include <opaque_fragment>',`vec3 hairView=normalize(vViewPosition);
 vec3 fibre=normalize(strandV);
 vec3 halfV=normalize(hairView+normalize(vec3(-.63,.87,.18)));
 float alignment=dot(fibre,halfV);
 float combLight=exp(-31.*pow(abs(alignment-.115),2.));
 float bloom=exp(-15.*pow(abs(alignment+.25),2.));
 float grazing=1.-abs(dot(normal,hairView));
 outgoingLight=outgoingLight*.77+(.0096*combLight+.0047*bloom+.007*grazing*grazing)*vec3(1.,.88,.77);
 #include <opaque_fragment>`)
 }
 const hair=new Mesh(geo,material)
 hair.name='Part and temple strands';hair.castShadow=true;group.add(hair)
}

// Keep every fibre, the original comb and both ends. Once the whole head is
// small, fewer triangles are needed along each strand. Share vertex buffers.
const styles=new WeakMap()
export function hairDetail(scene){
 const hair=scene.getObjectByName('Part and temple strands')
 if(!hair)return ()=>{}
 const full=hair.geometry
 if(!styles.has(full)){
 const far=new BufferGeometry(),indices=[]
 for(const [key,attr] of Object.entries(full.attributes))far.setAttribute(key,attr)
 for(let i=0;i<full.attributes.position.count;i+=40){
 let a=i
 for(const step of [2,5,8,11,14,17,19]){
 const b=i+step*2
 indices.push(a,b,a+1,b,b+1,a+1)
 a=b
 }
 }
 far.setIndex(indices)
 full.computeBoundingSphere()
 far.boundingSphere=full.boundingSphere.clone()
 styles.set(full,far)
 }
 const far=styles.get(full)
 return (camera,height,cinema=false)=>{
 if(cinema){hair.geometry=full;return}
 const p=hair.getWorldPosition(hairPosition)
 const pixels=height*.12/(Math.tan(camera.fov*Math.PI/360)*Math.max(.01,p.distanceTo(camera.position)))
 hair.geometry=pixels<(hair.geometry===far?92:78)?far:full
 }
}
const hairPosition=new Vector3()
