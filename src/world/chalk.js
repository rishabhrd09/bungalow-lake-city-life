import * as T from 'three'
export function chalkboard(g,root){
 const sheet=document.createElement('canvas')
 sheet.width=960;sheet.height=400;sheet.className='board'
 const ctx=sheet.getContext('2d'),map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const plane=new T.Mesh(new T.PlaneGeometry(3.04,1.268),new T.MeshStandardMaterial({map,roughness:.94}))
 plane.position.set(-66.815,1,145);plane.rotation.y=Math.PI/2;root.add(plane)
 const colours=['#fff8de','#f7bf81','#9bdcda','#f69c9a']
 let colour=0,line
 function draw(){
 ctx.fillStyle='#184548';ctx.fillRect(0,0,960,400)
 ctx.fillStyle='#ffffff09'
 for(let i=0;i<880;i++)ctx.fillRect((i*29)%960,(i*171)%400,25+24*Math.sin(i),1)
 ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=4
 if(!g.s.life.chalk.length){
 ctx.fillStyle=colours[0];ctx.font='italic 64px Georgia';ctx.fillText('Discovery School',205,190)
 ctx.fillStyle=colours[1];ctx.font='italic 40px Georgia';ctx.fillText('The lake from our window',234,264)
 }
 for(const [ink,...points] of g.s.life.chalk){
 ctx.strokeStyle=colours[ink];ctx.beginPath();ctx.moveTo(...points.slice(0,2))
 for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
 ctx.lineTo(points.at(-2)+.1,points.at(-1));ctx.stroke()
 }
 map.needsUpdate=true
 }
 function plot(e){
 if(!line)return
 const r=sheet.getBoundingClientRect(),coord=(d,l,m)=>Math.min(m,Math.max(0,Math.round(d*m/l)))
 const x=coord(e.clientX-r.left,r.width,960),y=coord(e.clientY-r.top,r.height,400)
 if(line.length>1&&Math.hypot(x-line.at(-2),y-line.at(-1))<2)return
 if(line.length>=401){line=[colour,...line.slice(-2)];append()}
 line.push(x,y);draw()
 }
 function append(){
 const list=g.s.life.chalk
 if(list.length===96)list.shift()
 list.push(line)
 }
 sheet.onpointerdown=e=>{sheet.setPointerCapture(e.pointerId);line=[colour];append();plot(e)}
 sheet.onpointermove=plot
 sheet.onlostpointercapture=()=>line=null
 function open(){
 const card=g.card('The chalkboard','Discovery School')
 card.classList.add('studio');card.append(sheet)
 const r=g.row(card)
 const ink=()=>Array.from(r.children).forEach((b,i)=>b.classList.toggle('hot',colour===i))
 for(const [i,c] of ['White','Ochre','Blue','Rose'].entries())g.button(r,c,()=>{colour=i;ink()})
 ink()
 g.button(r,'Undo',()=>{g.s.life.chalk.pop();draw()})
 g.button(r,'Erase',()=>{g.s.life.chalk=[];draw()})
 g.button(r,'Back to class',()=>{g.resume();g.save()},'hot')
 }
 return {draw,open}
}
