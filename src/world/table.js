import {printMap} from './prints.js'
import * as T from 'three'
import {placeSetting} from '../cinema/supper.js'
import {aisle} from '../cinema/rehearse.js'
import {clock} from '../actors/home.js'
export function tabletop(g,parent){
 const root=new T.Group()
 root.name='Family table';parent.add(root)
 const {disc,box,prop}=aisle(g,root)
 // The table uses the actual 8.96, 11.94 dining set and worktop at 2.63, 9.86.
 for(const child of [...root.children])if(child.isLight){root.remove(child,child.target)}
 const thalis=[8.16,9.76,8.96,8.96,9.76].map((x,i)=>{
 const p=placeSetting({disc},root)
 p.position.set(x,.796,i>=3?-11.62:-12.26)
 return p
 })
 const tea=new T.Group();root.add(tea)
 for(const x of [2.39,2.76]){
 disc(.085,.011,0xb8d8d4,.24,tea).position.set(x,.784,-9.47)
 disc(.052,.086,0xffecd0,.17,tea).position.set(x,.834,-9.47)
 disc(.047,.006,0xa95a2e,0,tea).position.set(x,.879,-9.47)
 const handle=prop(new T.TorusGeometry(.028,.007,10,21),0xffecd0,.17,tea)
 handle.position.set(x+.051,.834,-9.47)
 }
 const board=box(.35,.018,.23,0xb67b4b);board.position.set(2.33,.781,-10.21)
 const veg=Array.from({length:10},(_,i)=>{
 const p=disc(.017,.012,i%3?0xe78337:0x7a983f)
 p.position.set(2.33+.102*Math.sin(i*4.1),.797,-10.21+.074*Math.cos(i*4))
 return p
 })
 const book=box(.26,.032,.191,0x4e7169);book.position.set(3.37,.816,-.321)
 const card=new T.Group();card.name='Gulmohar postcard';root.add(card)
 card.position.set(3.72,.799,-.325)
 box(.339,.027,.105,0x815134,card).position.y=.014
 const mount=box(.328,.224,.014,0xad763c,card)
 mount.position.y=.137;mount.rotation.x=-.21
 const print=new T.Mesh(new T.PlaneGeometry(.309,.206),new T.MeshStandardMaterial({map:printMap(),roughness:.74,emissive:0x120b06}))
 print.position.set(0,.139,.008);print.rotation.x=-.21;card.add(print)
 const pot=disc(.157,.271,0xbb573b);pot.position.set(4.24,.146,-.43)
 const leaves=Array.from({length:12},(_,i)=>{
 const leaf=prop(new T.SphereGeometry(1,12,8),i%3?0x478839:0xf19222)
 leaf.rotation.set(.55,i*2.4,.16,'YXZ')
 return leaf
 })
 return {root,frame(){
 const j=g.s.journal,h=j.house,t=clock(g.s)
 root.visible=!g.capturing
 card.visible=!!j.galleria?.postcard
 tea.visible=(h?.steamUntil||0)>t
 board.visible=!!h?.prep
 for(const p of veg)p.visible=board.visible
 book.visible=h?.book>0;pot.visible=!!j.plant
 leaves.forEach((p,i)=>{
 const bloom=i%3===0
 p.visible=pot.visible&&(!bloom||j.growth>0)
 const a=.23+i*.09+(j.growth||0)*.08,size=Math.min(.108,.064+a*.016)
 p.scale.set(size*.48,bloom?size*.4:.014,bloom?size*.5:size)
 p.position.set(4.24+Math.cos(i*2.4)*.115,.317+.013*i+.06*Math.min(2,j.growth||0),-.43+Math.sin(i*2.4)*.115)
 p.rotation.x=(h?.moisture<28?1.1:.54)+.05*Math.sin(i+g.s.tick/84)
 })
 thalis.forEach((p,i)=>p.visible=g.s.mode===1&&j.step1===4?(i!==2||!!j.guest):i<(h?.plates||0))
 }}
}
