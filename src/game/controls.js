// Bindings form a permutation. Swapping keys preserves access to the old action.
export const actions={
 KeyW:'Forward / throttle',KeyA:'Left',KeyS:'Back / front brake',KeyD:'Right',
 ArrowLeft:'Turn left',ArrowRight:'Turn right',ShiftLeft:'Run',Space:'Jump / rear brake',
 KeyV:'Walk / orbit',KeyP:'Switch brothers',KeyC:'Camera',KeyF:'Doors',KeyE:'Interact',KeyJ:'Places',
 KeyG:'Activa',KeyB:'Boat',KeyT:'Tram',KeyR:'Rain',KeyI:'Glacier',KeyN:'Aurora',KeyK:'Diwali',
 KeyH:'Headlight',KeyL:'Horn',KeyU:'Clean view',KeyM:'Menu'
}
const label=code=>code.replace(/^Key/,'')
export function swap(keys,action,physical){
 const orig=Object.keys(keys).find(k=>keys[k]===action)||action
 if(orig===physical)return
 keys[orig]=keys[physical]||physical
 keys[physical]=action
 if(keys[orig]===orig)delete keys[orig]
 if(keys[physical]===physical)delete keys[physical]
}
export function bindings(g,back){
 let pending
 const keys=()=>g.s.settings.keys??={}
 const synthetic=new WeakSet()
 function fire(code,pressed,repeat=false){
 const key=code==='Space'?' ':label(code).toLowerCase()
 const e=new KeyboardEvent(pressed?'keydown':'keyup',{key,code,bubbles:true,cancelable:true,repeat})
 synthetic.add(e);window.dispatchEvent(e)
 }
 function intercept(e){
 if(synthetic.has(e)||!e.isTrusted||e.metaKey||e.altKey||e.ctrlKey||e.target.matches?.('input,textarea,select'))return
 const pressed=e.type==='keydown'
 if(pending&&pressed){
 e.preventDefault();e.stopImmediatePropagation()
 if(e.code!=='Escape'){
 if(!/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ArrowLeft|ArrowRight)$/.test(e.code)){g.toast('Use a letter, digit, Space, left Shift or a turn arrow.');return}
 swap(keys(),pending,e.code)
 }
 pending=null;show();return
 }
 if(!g.$('panel').hidden&&!['KeyM','Escape'].includes(keys()[e.code]))return
 const dest=keys()[e.code]
 if(!dest)return
 e.preventDefault();e.stopImmediatePropagation();fire(dest,pressed,e.repeat)
 }
 for(const t of ['keydown','keyup'])addEventListener(t,intercept,true)
 function show(){
 const p=g.card('Keys & controller')
 g.button(p,'Back',()=>{pending=null;g.save();back()})
 g.button(p,'Reset keys',()=>{pending=null;g.s.settings.keys={};show()})
 const msg=document.createElement('p')
 msg.textContent=pending?'Press a key for '+actions[pending]+'. Esc cancels.':'Choose an action to swap its key. On-screen hints show defaults.'
 p.append(msg)
 const a=g.row(p,'grid')
 for(const [code,name] of Object.entries(actions)){
 const found=Object.keys(keys()).find(k=>keys()[k]===code)||code
 g.button(a,name+' · '+label(found),()=>{pending=code;show()},pending===code?'hot':'')
 }
 g.button(p,g.s.settings.pad?'Disable controller':'Enable controller',()=>{pending=null;g.s.settings.pad=!g.s.settings.pad;show()})
 p.append(Object.assign(document.createElement('p'),{textContent:'Left stick moves. Right stick turns. South button jumps. West interacts. North switches camera. Right shoulder runs. Start pauses.'}))
 }
 let held=new Set()
 function clear(){pending=null;for(const code of held)fire(code,false);held.clear()}
 function poll(){
 if(!g.s.settings.pad||!document.hasFocus()){if(held.size)clear();return}
 const pad=navigator.getGamepads?.()?.find(x=>x?.connected)
 if(!pad){if(held.size)clear();return}
 const next=new Set()
 const [x,y,turn]=pad.axes
 const b=i=>pad.buttons[i]?.pressed
 if(b(9))next.add('KeyM')
 if(g.$('panel').hidden){
 if(x<-.28||b(14))next.add('KeyA')
 if(x>.28||b(15))next.add('KeyD')
 if(y<-.28||b(12)||b(7))next.add('KeyW')
 if(y>.28||b(13)||b(6))next.add('KeyS')
 if(turn<-.36)next.add('ArrowLeft')
 if(turn>.36)next.add('ArrowRight')
 if(b(2))next.add('KeyE')
 if(b(0))next.add('Space')
 if(b(3))next.add('KeyC')
 if(b(5))next.add('ShiftLeft')
 }
 for(const code of held)if(!next.has(code))fire(code,false)
 for(const code of next)if(!held.has(code))fire(code,true)
 held=next
 }
 return {show,clear,poll}
}
