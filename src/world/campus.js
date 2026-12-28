import {galleriaSteps} from './galleria.js'
import {neighbourHomes} from './homes.js'
import {tabletop} from './table.js'
import * as T from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const path=[[2.63,-2],[2.63,-13.7],[2.63,-18.5],[10,-18.5],[10,-20.9],[10,-57.2],[15,-65],[15,-74],[10,-82.6],[10,-129],[10,-132],[-12,-132],[-24,-132],[-42,-135],[-54,-133],[-54,-145],[-60,-145]]
export const palace=[[-54,-145],[-54,-131.6],[-54,-112.2],[-54,-108.2]]
export function* campusSteps(g){
 const c=g.city,v=g.viewer,w=v.walker,root=new T.Group(),solids=[],batches=new Map()
 root.name='Life • South Lawn';c.group.add(root)
 const brick=0xa75a42,wood=0x855037,ink=0x154849,cream=0xf6dcb6,brass=0xd6a449,teal=0x327476
 function box(x,y,h,a,b,d,col=wood,solid=false){
 const geo=new T.BoxGeometry(a,d,b).translate(x,h-.6+d/2,-y)
 if(solid)solids.push(geo.clone().toNonIndexed().deleteAttribute('normal').deleteAttribute('uv'))
 if(!batches.has(col))batches.set(col,[])
 batches.get(col).push(geo)
 }
 function prop(name,x,y,h,a,b,d,color,parent=root){
 const m=new T.Mesh(new T.BoxGeometry(a,d,b),new T.MeshStandardMaterial({color,roughness:.53}))
 m.position.set(x,h-.6+d/2,-y);m.name=name;m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 const survey=[]
 for(const [x,y,a,b] of [[-63,-145,12,9],[-52,-159,22,12],[-49,-148,6,6],[-54,-144,2,14]]){
 let count=0,wet=0,min=Infinity,max=-Infinity
 for(let i=x-a/2;i<=x+a/2;i+=.5)for(let j=y-b/2;j<=y+b/2;j+=.5){
 const z=c.sampler.landHeight(i,j);min=Math.min(min,z);max=Math.max(max,z);count++;if(c.sampler.isWater(i,j,0))wet++
 }
 survey.push({x,y,count,wet,min,max})
 }
 // Terrace and circulation. The floor rises 8 cm from the grass, 4 cm from paving.
 box(-54,-143,.003,2,20,.037,brick,true);box(-56.6,-145,0,3.3,2,.04,brick,true);box(-52.5,-148,0,1.2,1.7,.04,brick,true)
 for(let i=0;i<40;i++)box(-54,-133-i*.5,.04,2,.016,.003,0xc28663)
 for(const x of [-54.92,-53.08])box(x,-143,.04,.09,20,.005,cream)
 box(-62.5,-145,0,10,7,.08,cream,true)
 for(let i=0;i<28;i++)box(-62.5,-148.375+i*.25,.08,9.96,.243,.015,i%3===0?0xc19870:0xb98962)
 for(const y of [-148.1,-141.9]){
 for(const x of [-67,-63.8,-60.7,-58]){
 box(x,y,.08,.16,.16,3.04,wood,true);box(x,y,.08,.19,.19,.3,ink)
 box(x,y,2.84,.23,.23,.09,brass)
 }
 box(-62.5,y,2.98,9.65,.19,.2)
 }
 box(-62.5,-145,3.18,10,7,.12,ink,true)
 for(let i=0;i<24;i++)box(-67.3+i*.417,-145,3.3,.036,7,.038,teal)
 for(let i=0;i<11;i++)box(-67+i*.9,-145,3.05,.07,6.5,.1)
 box(-67,-145,.08,.18,6,2.95,cream,true)
 box(-66.87,-145,.94,.1,3.1,1.32,ink);box(-66.78,-145,.85,.17,3.18,.06)
 for(let i=0;i<7;i++)box(-66.77,-147.25,.1+i*.31,.45,1.08,.05)
 for(let i=0;i<22;i++)box(-66.67,-147.74+i*.045,.47,.18,.042,.19+(i%3)*.02,[teal,brick,brass,cream][i%4])
 box(-66.3,-142.65,.09,.7,1.23,.67,teal,true);box(-66.3,-142.65,.77,.78,1.31,.09,0xf3f4e7)
 box(-66.58,-142.65,.85,.04,.04,.29,brass);box(-66.46,-142.65,1.1,.26,.04,.04,brass)
 for(let i=0;i<8;i++){box(-59-i*.35,-148,1.19,.04,.2,.04,brass);box(-59-i*.35,-147.9,1.19,.04,.04,.085,brass)}
 box(-60.2,-148.07,1.12,3.18,.1,.18)
 for(const x of [-65.8,-64.1])box(x,-147.67,.1,.055,.055,1.25,teal,true)
 box(-64.95,-147.67,1.32,1.75,.055,.05,brass)
 for(const y of [-146.65,-143.35]){
 box(-62.45,y,.74,3.45,.92,.075,wood,true)
 for(const x of [-63.91,-61])for(const i of [-1,1])box(x,y+i*.32,.1,.08,.08,.64,ink,true)
 for(const x of [-63.36,-61.54])for(const i of [-1,1]){
 box(x,y+i*.84,.44,.39,.39,.065,teal,true)
 for(const u of [-.13,.13])for(const z of [-.13,.13])box(x+u,y+i*.84+z,.1,.05,.05,.34,wood,true)
 }
 }
 const screens=[]
 for(let i=0;i<6;i++){const x=-66.4+i*1.5
 screens.push(prop('Storm screen',x,-148.17,.16,1.42,.05,2.57,i%2?teal:ink))}
 const lamp=prop('Lantern',-62.5,-145,2.67,.48,.48,.27,cream)
 lamp.material.emissive.set(0xffaa54)
 const key=new T.PointLight(0xffc991,0,7);key.position.set(-62.5,1.92,145);root.add(key)
 // Play surface, protected boundary and seats
 box(-52,-159,0,22,12,.045,0x487968,true)
 box(-52,-159,.045,13.6,2.55,.012,0xc49f73)
 for(const y of [-161.95,-156.05])box(-52,y,.045,13.4,.046,.016,cream)
 for(const x of [-58.7,-45.3,-57.46,-46.54])box(x,-159,.045,.046,5.9,.016,cream)
 for(const x of [-62.7,-41.3]){
 for(const y of [-163,-159,-155])box(x,y,.05,.055,.055,2.4,teal,true)
 for(let j=0;j<23;j++)box(x,-159,.2+j*.097,.012,8,.01,cream)
 for(let j=-40;j<=40;j++)box(x,-159+j*.1,.1,.01,.01,2.25,cream)
 solids.push(new T.BoxGeometry(.03,2.35,8).translate(x,.62,159).toNonIndexed().deleteAttribute('normal').deleteAttribute('uv'))
 }
 for(const [x,y] of [[-58,-154],[-49,-150.52]]){
 box(x,y,.43,3.2,.46,.08,wood,true);for(const dx of [-1.22,1.22])box(x+dx,y,.05,.12,.35,.38,ink,true)
 }
 box(-49,-148,.005,6,6,.04,0x9ca586,true)
 const snow=prop('First snow',-49,-148,.046,6,6,.05,0xe4f1fd)
 const net=new T.Group();root.add(net)
 for(const y of [-162,-156])prop('Post',-52,y,.05,.07,.07,1.55,teal,net)
 for(let j=0;j<10;j++)prop('Cord',-52,-159,.89+.073*j,.02,6,j===9?.04:.009,cream,net)
 const bag=prop('Ira • satchel',-59,-147.83,.74,.32,.18,.4,brick)
 const book1=prop('Book',-62.64,-143.35,.815,.23,.29,.05,teal)
 const book2=prop('Book',-62.26,-143.35,.815,.23,.29,.05,brick)
 const sheet=prop('U channel',-62.45,-143.35,.865,.3,.14,.004,0xfff9db)
 const edges=[-1,1].map(d=>prop('Fold',-62.45,-143.35+d*.069,.868,.3,.003,.03,0xfff9db))
 const buttons=Array.from({length:6},(_,i)=>{
 const m=new T.Mesh(new T.CylinderGeometry(.013,.013,.004,20),new T.MeshStandardMaterial({color:brass,metalness:.65,roughness:.31}))
 root.add(m);m.position.set(-62.48+(i%3)*.03,.274,143.33+Math.floor(i/3)*.03);return m})
 const display=prop('Paper window',-55.8,-109.8,1.22,.46,.09,.45,brass)
 const table=tabletop(g,root)
 const light=prop('Neil’s window',3.9,-.02,1.34,.25,.01,.32,brass)
 light.material.emissive.set(0xffa239)
 for(const [color,geos] of batches){
 const mesh=new T.Mesh(mergeGeometries(geos),new T.MeshStandardMaterial({color,roughness:.64}))
 mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);geos.forEach(geo=>geo.dispose())
 }
 const bvh=new MeshBVH(mergeGeometries(solids))
 yield 'Furnishing the neighbourhood…'
 const neighbours=neighbourHomes(g,root)
 yield 'Opening Gulmohar Galleria…'
 const mall=yield* galleriaSteps(g,root)
 const native=c.sampler.surfaceAt.bind(c.sampler)
 c.sampler.surfaceAt=(x,y,z)=>{
 const s=native(x,y,z)
 if(root.visible&&Math.abs(x+62.5)<5&&Math.abs(y+145)<3.5)return {...s,id:'wood',label:'School deck'}
 return s
 }
 function toggle(){
 root.visible=!g.s.classic
 w.optionalBVHs=w.optionalBVHs.filter(b=>b!==bvh)
 if(root.visible)w.optionalBVHs.push(bvh)
 c.atmosphere.lifeRoof=root.visible;neighbours.toggle();mall.toggle()
 c.water.invalidateReflection()
 }
 function frame(dt){
 neighbours.frame(dt);mall.frame(dt)
 const j=g.s.journal,storm=c.rainLevel>.15||c.citySnowMode
 for(const m of screens){m.scale.x=storm?1:.12;m.rotation.y=storm?0:.44}
 lamp.material.emissiveIntensity=key.intensity=['night','aurora','dusk','sunset'].includes(v.gradeName)?2.4:.14
 snow.visible=c.citySnowMode
 bag.visible=true;net.visible=true
 sheet.visible=!!j.fold;edges.forEach(m=>m.visible=j.fold==='U')
 buttons.forEach((m,i)=>m.visible=i<j.load&&!!j.fold)
 display.visible=!!j.exhibit;display.material.color.set(j.window==='Lotus'?0xec9063:0x58bfb0)
 light.visible=!!j.neil;table.frame()
 }
 return {root,table,neighbours,mall,lesson:[bag,book1,book2,sheet,...edges,...buttons,display,light],survey,toggle,frame,bvh,net}
}
