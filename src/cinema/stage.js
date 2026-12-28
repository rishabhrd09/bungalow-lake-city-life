import {stroll} from './stroll.js'
import {home} from './home.js'
import {portraits} from './portraits.js'
import {arcade} from './arcade.js'
import * as T from 'three'
import {breeze} from './breeze.js'
export function staging(g,name){
 const {city:c,viewer:v,layer:{land,family}}=g
 const group=new T.Group()
 group.name='Production · '+name
 land.root.add(group)
 const saved=[]
 for(const a of Object.values(family.cast))a.scene.traverse(o=>saved.push([o,o.position.clone(),o.quaternion.clone(),o.morphTargetInfluences?.slice()]))
 c.setDiwaliMode(false,{instant:true});c.setRain(false)
 c.setWinterSnowCityMode(false,{instant:true,withChristmas:false})
 c.setLakeFrozen('lago-sereno',false,{instant:true})
 v.setGrade('golden')
 let set
 if(name==='Brothers')set=stroll(g,group)
 if(name==='Home')set=home(g,group)
 if(name==='Portraits')set=portraits(g,group)
 if(name==='Gulmohar')set=arcade(g)
 if(name==='Breeze')set=breeze(g,group)
 return {render(t){return set?.render?.(t)},draw(t){set?.draw(t)},after(t){set?.after?.(t)},dispose(){
 set?.dispose?.()
 for(const [o,p,q,m] of saved){o.position.copy(p);o.quaternion.copy(q);if(m)o.morphTargetInfluences.splice(0,m.length,...m)}
 group.removeFromParent()
 const objects=new Set()
 group.traverse(o=>{if(o.geometry)objects.add(o.geometry);if(o.material)objects.add(o.material)})
 for(const o of objects)o.dispose?.()
 }}
}
