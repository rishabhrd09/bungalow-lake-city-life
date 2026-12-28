import * as T from 'three'
import {books} from '../activities/galleria.js'

// Original screen prints, shared by the reading table and the souvenir.
export function printMap(index){
 const card=index==null
 const cv=document.createElement('canvas')
 cv.width=card?900:576;cv.height=card?600:750
 const c=cv.getContext('2d'),w=cv.width,h=cv.height
 const ink='#173f42',gold='#fac060',paper='#fff0ca',rust='#a5402f'
 const circle=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 const path=(fill,...pts)=>{c.fillStyle=fill;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill()}
 c.fillStyle=card?paper:[ink,'#296881',rust][index];c.fillRect(0,0,w,h)
 c.strokeStyle=card?ink:gold;c.lineWidth=4;c.strokeRect(18,18,w-36,h-36)
 c.textAlign='center'
 if(card){
 c.fillStyle='#ee9663';c.fillRect(34,34,w-68,380)
 circle(611,157,81,paper)
 for(let i=0;i<12;i++)circle(77+i*68,263,39+15*Math.cos(i*5),'#5a7260')
 c.fillStyle=ink;c.fillRect(34,287,w-68,127)
 for(let i=0;i<54;i++){c.fillStyle=i%3?'#63a39a':gold;c.fillRect(59+(i*53)%735,302+(i*73)%103,26+i%17,3)}
 c.fillStyle=rust;c.fillRect(87,140,458,168);c.fillRect(207,100,219,40)
 c.fillStyle=gold;c.fillRect(75,135,482,12)
 for(let i=0;i<3;i++){const x=167+i*149;circle(x,233,60,ink);c.fillRect(x-60,233,120,74)}
 path(paper,[552,329],[687,329],[655,358],[587,358]);path(gold,[623,323],[623,254],[673,323])
 c.fillStyle=ink;c.font='bold 67px Georgia';c.fillText('GULMOHAR',450,494)
 c.fillStyle=rust;c.font='30px Georgia';c.fillText('Kāgaz    •    The Carrom Room    •    Imli',450,552)
 }else{
 circle(288,431,173,gold)
 if(index===0){
 path(rust,[240,583],[283,398],[312,398],[337,583])
 for(let i=0;i<13;i++)circle(288+124*Math.cos(i*2.4),392+59*Math.sin(i*2.4),63,'#387557')
 }else if(index===1){
 for(const [x,y] of [[145,508],[239,432]]){
 path(paper,[x,y],[x+195,y],[x+156,y+43],[x+42,y+43])
 path(rust,[x+32,y-4],[x+117,y-71],[x+147,y-4])
 }
 }else{
 for(let i=0;i<10;i++)circle(213+i*18,382+102*Math.sin(.32*i),32,'#88442c')
 for(let i=0;i<8;i++)circle(207+i*19,358-34*Math.sin(.42*i),14,ink)
 }
 c.fillStyle=paper;c.font='bold 64px Georgia';c.fillText(books[index][0],288,156,491)
 c.font='30px Georgia';c.fillText('K Ā G A Z    •    0'+(index+1),288,682)
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
}
