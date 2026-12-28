import {aimAt,hz,outing,physics,pocket,rack,settle,shoot} from './galleria.js'

export function boardCanvas(){
 const cv=document.createElement('canvas')
 cv.width=cv.height=960
 const c=cv.getContext('2d')
 c.translate(480,480);c.scale(1100,1100)
 c.fillStyle='#522819';c.fillRect(-.44,-.44,.88,.88)
 c.fillStyle='#eca95a';c.fillRect(-.403,-.403,.806,.806)
 c.fillStyle='#723621';c.fillRect(-.398,-.398,.796,.796)
 const base=c.createLinearGradient(-.35,-.35,.35,.35);base.addColorStop(0,'#f4cd98');base.addColorStop(.5,'#ffe3ae');base.addColorStop(1,'#e9b775')
 c.fillStyle=base;c.fillRect(-.37,-.37,.74,.74)
 for(let i=0;i<305;i++){
 const x=Math.sin(i*725.81)*.37
 c.fillStyle='rgba(145,76,31,.04)';c.fillRect(x,-.37,.001,.74)
 }
 const ink='#603526',red='#ae3527'
 const ring=(x,y,r,color,w,fill)=>{
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=w
 if(fill){c.fillStyle=fill;c.fill()}
 c.stroke()
 }
 ring(0,0,.084,ink,.002);ring(0,0,.079,red,.0015);ring(0,0,.016,ink,.001,red)
 for(let i=0;i<16;i++){
 c.rotate(Math.PI/8);c.beginPath();c.moveTo(-.009,.026);c.lineTo(0,.074);c.lineTo(.009,.026);c.lineTo(0,.04);c.closePath()
 c.fillStyle=i%2?red:ink;c.fill()
 }
 for(let i=0;i<4;i++){
 c.rotate(Math.PI/2)
 c.lineWidth=.0018;c.strokeStyle=ink;c.strokeRect(-.252,.25,.504,.03)
 for(const x of [-.252,.252]){ring(x,.265,.016,ink,.002,'#ffdcaa');ring(x,.265,.012,red,.001,red)}
 ring(pocket,pocket,.029,'#986634',.004,'#271a18')
 ring(.144,.144,.02,ink,.0016)
 c.beginPath();c.moveTo(.144,.144);c.lineTo(.30,.30);c.lineTo(.29,.278);c.moveTo(.30,.30);c.lineTo(.278,.29);c.stroke()
 c.textAlign='center';c.fillStyle='#fdce85';c.font='.013px Georgia'
 c.save();c.scale(.001,.001);c.font='14px Georgia';c.fillText('G U L M O H A R',0,-381);c.restore()
 }
 return cv
}
export function carromCard(g,render){
 const o=outing(g.s),r=o.round??=rack()
 const card=g.card('Carrom club','Gulmohar   /   Table 01')
 card.classList.add('club')
 const board=boardCanvas(),cv=document.createElement('canvas'),c=cv.getContext('2d')
 cv.width=cv.height=960;cv.setAttribute('aria-label','Carrom board. Choose a direction by clicking on the board or use Aim.')
 const panel=document.createElement('div')
 const frame=document.createElement('div');frame.className='playTable';frame.append(cv,panel);card.append(frame)
 const line=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;panel.append(e);return e}
 const result=line('h3','')
 line('p','Pocket coins in six shots. Red scores two. Losing the striker costs one. Score to earn a stamp.')
 const slider=(name,a,b,v)=>{
 const el=line('label',name),n=document.createElement('output'),x=document.createElement('input')
 el.append(n,x);x.type='range';x.min=a;x.max=b;x.value=v;x.setAttribute('aria-label',name)
 const set=()=>n.value=name==='Aim'?x.value+'°':name==='Power'?x.value+'%':x.value+' mm'
 x.oninput=()=>{set();paint()};set();return x
 }
 const pos=slider('Position',-250,250,-250),angle=slider('Aim',-80,80,2),power=slider('Power',10,100,66)
 const readout=line('p','Start beside the left edge. Try a gentle cut into the far corner.')
 // Short, velocity-sensitive wood clicks share the existing audio session.
 // The city mix is muted while this panel is open, so respect its volume here.
 let recent=-1
 function sound(hz,kick){
 const ctx=g.city.audio.ctx
 if(!ctx||ctx.state!=='running'||kick<.07||!g.s.settings.volume||ctx.currentTime-recent<.024)return
 const now=recent=ctx.currentTime
 for(const ratio of [1,2.68]){
 const osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.frequency.setValueAtTime(hz*ratio,now)
 gain.gain.setValueAtTime(.092*g.s.settings.volume*Math.min(1,kick)/ratio,now)
 gain.gain.exponentialRampToValueAtTime(.00001,now+(hz<200?.19:.072)/ratio)
 osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+.21)
 }
 }
 const buttons=g.row(panel),go=g.button(buttons,'Strike',()=>{
 if(r.done){o.round=rack();g.save();carromCard(g,render);return}
 if(!shoot(r,+pos.value/1000,+angle.value,+power.value))return
 sound(482,+power.value/100);g.save();last=performance.now();run(last)
 },'hot')
 g.button(buttons,'Leave table',()=>{g.save();g.resume();render()})
 const token={red:'#d64136',ivory:'#fff9dc',black:'#302f38',striker:'#1c8184'}
 function paint(){
 if(!r.moving&&!r.done)aimAt(r,+pos.value/1000)
 c.drawImage(board,0,0)
 c.save();c.translate(480,480);c.scale(1100,1100)
 if(!r.moving&&!r.done){
 const k=r.coins.at(-1),a=+angle.value*Math.PI/180
 c.save();c.translate(k.x,k.y);c.rotate(a);c.setLineDash([.009,.006]);c.strokeStyle='#195855';c.lineWidth=.002
 c.beginPath();c.moveTo(0,0);c.lineTo(0,-.14-.003*power.value);c.stroke();c.restore()
 }
 for(const k of r.coins)if(!k.out){
 c.beginPath();c.arc(k.x,k.y+.003,k.r+.001,0,Math.PI*2);c.fillStyle='#51291895';c.fill()
 c.beginPath();c.arc(k.x,k.y,k.r,0,Math.PI*2);c.fillStyle=token[k.kind];c.fill()
 c.strokeStyle=k.kind==='ivory'?'#b99359':'#ffffff75';c.lineWidth=.0015;c.stroke()
 c.beginPath();c.arc(k.x,k.y,k.r*.66,0,Math.PI*2);c.stroke()
 }
 c.restore()
 result.textContent=r.done?'Final score · '+r.score:'Score '+r.score+'   ·   '+(6-r.shots)+' shots left'
 for(const el of [angle,pos,power])el.disabled=!!(r.moving||r.done)
 go.disabled=r.moving;go.textContent=r.moving?'Rolling…':r.done?'Play again':'Strike'
 if(r.done)readout.textContent=(r.score?'Stamp earned! ':'Try another rack. ')+'Personal best · '+o.best
 else if(r.shots)readout.textContent=r.moving?'Watch the rebound.':r.points>0?'Pocketed! +'+r.points:r.points<0?'Striker in the pocket.':'Move the striker or change the angle.'
 }
 cv.onpointerdown=e=>{
 if(r.moving||r.done)return
 const b=cv.getBoundingClientRect(),x=((e.clientX-b.left)/b.width-.5)*960/1100,y=((e.clientY-b.top)/b.height-.5)*960/1100
 angle.value=Math.round(Math.atan2(x-r.coins.at(-1).x,.265-y)*180/Math.PI);angle.oninput()
 }
 let last=performance.now(),pending=0
 function run(now){
 if(!card.isConnected||g.$('panel').hidden||o.round!==r)return
 pending+=Math.min(.12,(now-last)/1000)*hz;last=now
 while(pending>=1&&r.moving){physics(r,sound);pending--}
 if(r.moving)requestAnimationFrame(run)
 else{pending=0;settle(g.s);g.save();render()}
 paint()
 }
 paint();if(r.moving)requestAnimationFrame(run)
}
