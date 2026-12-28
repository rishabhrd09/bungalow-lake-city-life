import {lidPair} from './reactions.js'
import {MathUtils} from 'three'
const ease=MathUtils.smootherstep
const hold=(t,start,end,delay)=>ease(t,start,start+delay)*(1-ease(t,end,end+delay))
// A visual event has a short eye lead, a smaller delayed neck response and
// a separate release. Companion position never steers a walking face.
const interests={
 Neil:[[2.21,3.06,-.094,.088,.17],[6.45,7.83,-.233,-.046,.26],[10.44,11.37,-.113,-.042,.24],
 [16.83,18.15,-.173,.035,.13],[23.46,24.04,-.136,.064,.18],[26.94,28.36,-.192,-.04,.25]],
 Rohan:[[.69,1.29,.064,.056,.15],[5.22,5.84,.085,.037,.11],[13.18,14.09,.107,-.019,.19],
 [15.35,16.27,.144,-.061,.14],[20.69,21.76,.106,-.053,.16],[28.74,29.36,.138,.021,.12]]
}
export function pathFocus(name,time,film=false){
 const boy=name==='Neil',t=film?time:(time+(boy?0:2.317))%(boy?31.67:37.12)
 const beat=boy?time*.74+.3:time*.51+2
 let look=.024*Math.sin(beat),down=.046+.019*Math.sin(beat*1.8),smile=.084+.026*Math.sin(beat)
 let eyeX=0,eyeY=0,brow=0
 for(const [start,end,x,y,reaction] of interests[name]){
 if(t<start||t>end+.95)continue
 const eyes=hold(t,start,end,.115)
 const turn=hold(t,start+.088,end+.04,.405)
 look+=turn*x;down+=turn*y
 eyeX+=x*(eyes*.79-.49*turn);eyeY+=y*(eyes*.86-.49*turn)
 smile+=reaction*.48*hold(t,start+.27,end+.19,.63)
 brow+=reaction*.68*hold(t,start+.052,end-.28,.36)
 }
 return {look,down,smile,brow,eyeX,eyeY}
}
// Deterministic blink trains, with an occasional shorter second blink.
// Folds follow the eyes when reading the path. No synchronized blink timer.
export function eyelids(name,time){
 return Math.max(...lidPair(name,time))
}
