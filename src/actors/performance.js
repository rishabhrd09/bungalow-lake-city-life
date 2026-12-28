import {lidPair,express} from './reactions.js'
import {cornea} from './eyes.js'
import {portrait,eyelashes} from './portrait.js'
import {tailor} from './wardrobe.js'
import {createPeopleSkinMaterial,getSharedPeopleTextures} from '../../vendor/viewer/src/lake-city/people-kit.js'
import * as T from 'three'
const pulse=t=>Math.pow(Math.max(0,Math.sin(t*1.38)),8)
const habits={
 Ira:[3.61,.4,.07],Zoya:[4.77,1,.13],Neil:[3.09,1.6,.14],Nani:[5.13,2.1,.064],Sen:[4.2,2.6,.08],
 Ananya:[4.48,.15,.08],Aarav:[5.1,.9,.09],Rohan:[3.33,1.19,.14],Devraj:[5.9,2.14,.05],Meera:[4.95,1.44,.09]
}
let eye
const complexion={Neil:'#fff0df',Ira:'#ffefdc',Zoya:'#f6d8c4',Rohan:'#ffeed9',Ananya:'#fff1e3',Meera:'#ffe6d0',Devraj:'#e8c8b1',Nani:'#f4d8c8',Sen:'#f9dfcf',Aarav:'#f9dfc8'}
export function finishSkin(o,city,name,atlas){
 if(!o.isMesh)return
 o.castShadow=o.receiveShadow=true;o.frustumCulled=false
 const m=o.material,lead=name==='Neil'||name==='Rohan'
 if(m.name.startsWith('skin')||m.name==='calves'||m.name==='ankles'){
 if(m.name==='calves')o.userData.wear='school'
 // The editable GLBs keep separate eye meshes and the original face UVs.
 const mask=new Float32Array(o.geometry.attributes.position.count*3)
 for(let i=0;i<mask.length;i+=3)mask[i]=1
 o.geometry.setAttribute('aPartMask',new T.BufferAttribute(mask,3))
 const adult=['Rohan','Aarav','Devraj'].includes(name)
 const tint=complexion[name]
 o.material=createPeopleSkinMaterial(city.avatars[0],{faceKind:adult?'masculine':'feminine_youth',skinTint:tint,groomShadow:adult?.26:0,rosyBoost:.31})
 if(o.geometry.attributes._portrait)portrait(o,name,null,atlas)
 o.material.name='Life skin'
 o.material.sheen=lead?.105:.19
 o.material.specularIntensity=lead?.445:.38
 o.userData.skipDielectricSanitize=true
 }else if(m.name==='lashes'){
 eyelashes(o,name)
 }else if(m.name==='eyes'){
 if(lead){cornea(o,name==='Neil');return}
 const tex=getSharedPeopleTextures(city.avatars[0]).eyeMap
 if(tex)o.material=eye??=new T.MeshPhysicalMaterial({name:'Iris and tear film',map:tex,roughness:.19,clearcoat:.68,clearcoatRoughness:.15,specularIntensity:.65,emissiveMap:tex,emissive:0x757270})
 if(eye){
 eye.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 iris;').replace('#include <begin_vertex>','#include <begin_vertex>\niris=uv;')
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 iris;')
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float glint=length(iris-vec2(.551,.547));
 totalEmissiveRadiance+=vec3(.94,.90,.8)*(1.-smoothstep(.008,.025,glint));`)
 }
 }
 o.receiveShadow=false
 }else if(m.name.startsWith('garment')){
 tailor(o,name)
 }else if(m.name.startsWith('hair')){
 o.material=new T.MeshPhysicalMaterial({color:m.color,sheen:.36,sheenColor:new T.Color(0x37241f),specularIntensity:.43,sheenRoughness:.54,roughness:.58})
 if(lead){o.material.color.set(0x201615);o.material.sheen=.19;o.material.roughness=.72}
 o.material.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 lockPos;').replace('#include <begin_vertex>','#include <begin_vertex>\nlockPos=position;')
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 lockPos;').replace('#include <color_fragment>',`#include <color_fragment>
 float comb=lockPos.x*1630.+lockPos.z*310.+sin(lockPos.y*34.)*6.4;
 float shade=.95+.12*sin(comb)+.14*sin(comb*.39)+.08*sin(comb*.139);
 diffuseColor.rgb*=shade;
 `)
 }
 o.material.customProgramCacheKey=()=>'life-hair-comb'
 }
 o.material.side=T.DoubleSide
}
export function actFace(actor,name,time,{smile=0,speak=0,look=0,down=0,grip=0,brow=0,eyeX=0,eyeY=0}={}){
 const lead=name==='Neil'||name==='Rohan'
 const [period,phase,drift]=habits[name],t=time+phase,b=actor.bones
 // Short lid closure, slower recovery. Lead a look with the eyes before the neck.
 const beat=((t+.12*Math.sin(.71*t)+.084*Math.sin(t*2.03))%period)-.61
 const pair=lead?lidPair(name,time):null
 const blink=lead?Math.max(...pair):T.MathUtils.smootherstep(beat,-.073,0)*(1-T.MathUtils.smootherstep(beat,.018,.151))
 const attention=.64*Math.tanh(6*Math.sin(t*1.41))+.36*Math.tanh(9*Math.sin(.716*t+phase))
 const scan=lead?.012*Math.tanh(17*Math.sin(t*3.16+phase)):0
 const eyeTurn=T.MathUtils.clamp(look*.34+drift*attention*(lead?.21:.41)+scan+eyeX,-.36,.36)
 for(const side of ['L','R']){
 b['eye'+side].rotation.set(eyeY+down*.38+.019+.012*Math.tanh(7*Math.sin(t*.84)),eyeTurn+(side==='L'?.015:-.015),0)
 b['lid'+side].rotation.x=.023+.18*(lead?pair[side==='L'?0:1]:blink)
 const sideSign=side==='L'?1:-1
 const palm=lead?.04*Math.sin(2.6*t+sideSign)+.09*b['uarm'+side].rotation.x:0
 b['grip'+side].rotation.z=sideSign*((lead?-.18:.09)+.62*grip+palm)
 b['mid'+side].rotation.z=sideSign*((lead?-.26:.14)+.75*grip+palm*.84)
 b['thumb'+side].rotation.x=grip*.32+(lead?.24:0)
 }
 b.head.rotation.y=look*.54+drift*(lead?.112:.29)*Math.sin((t-.2)*1.41)
 b.head.rotation.x=down*.6+(lead?.01:.022)*Math.sin(t*2.53)+speak*.026*Math.sin(t*9)
 b.head.rotation.z=(lead?.009:.024)*Math.sin(t*1.22)+brow*(lead?.029:.085)
 const lift=brow+.08*pulse(t)+.11*speak*Math.max(0,Math.sin(t*6))
 const shape={Smile:Math.min(smile*(.95+.05*Math.sin(t*2.2)),1),Blink:blink,BrowL:lift,BrowR:lift*.74,M:speak*Math.max(0,Math.sin(t*17)),Ah:speak*Math.max(0,-Math.sin(t*17)),Haan:speak*.42*(1+Math.cos(t*9)),Pout:speak*Math.max(0,Math.cos(t*11))}
 if(lead){
 const cheek=smile*.77+.11*speak
 shape.LipPress=.085+.12*pulse(.49*t)+.082*(1-smile)
 shape.LipCornerL=smile*(.4+.12*Math.sin(t*.57))
 shape.LipCornerR=smile*(.33+.09*Math.sin(t*.89))
 shape.LidFollow=Math.min(.65,Math.max(0,.08+(down+eyeY)*.88))*(1-blink)
 shape.BrowL+=.042*Math.sin(t*1.03)
 shape.BrowR+=.039*Math.sin(t*.79+.87)
 shape.CheekL=cheek*(.92+.08*Math.sin(t*3.1))
 shape.CheekR=cheek*(.87+.08*Math.sin(t*3.1+.7))
 shape.Squint=(.164+.43*smile+.13*Math.max(0,down)+.09*pulse(t))*(1-blink)
 express(shape,name,time,speak,pair)
 for(const side of ['L','R'])shape['Fingers'+side]=Math.min(1,.09+.67*grip+.12*Math.abs(b['uarm'+side].rotation.x)+.045*Math.sin(3*t+(side==='L'?1:4)))
 }
 actor.scene.traverse(o=>{
 if(!o.morphTargetDictionary)return
 for(const [key,i] of Object.entries(o.morphTargetDictionary))o.morphTargetInfluences[i]=shape[key]||0
 })
}
