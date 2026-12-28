import data from './expressions.json' with {type:'json'}
// Expressions come from motion measurements only. Neither the look
// direction nor the timing of events follows a second character.
const clamp=x=>Math.min(1,Math.max(0,x))
function sample(rows,t){
 const i=Math.floor(t),f=t-i
 const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(i+2,rows.length-1)]
 return b.map((v,j)=>clamp(.001*(v+.5*f*(c[j]-a[j]+f*(2*a[j]-5*v+4*c[j]-d[j]+f*(3*(v-c[j])+d[j]-a[j]))))))
}
const events={
 Neil:[1.87,5.77,9.28,11.82,16.32,16.68,21.17,25.06,29.48],
 Rohan:[.31,4.68,8.02,11.37,14.52,19.51,23.83,28.42,32.18]
}
export function lidPair(name,time){
 const boy=name==='Neil',t=time%(boy?31.27:34.97)
 for(const [i,e] of events[name].entries()){
 const f=(t-e)*(boy?38:34)+4
 if(f<0||f>=9)continue
 const row=data.blinks[(i+(boy?1:4))%data.blinks.length]
 return sample(row,f).map(x=>clamp(1.09*x)*(e===16.68?.68:1))
 }
 return [0,0]
}
export function response(name,time){
 const boy=name==='Neil',t=time%(boy?39.83:43.27)
 // Fit the same measured reaction to different beats and levels.
 const starts=boy?[[2.87,.16,1.06],[9.78,.43,1.15],[20.2,.28,.93],[33.28,.19,1.09]]:
 [[5.03,.22,.92],[12.07,.34,1.03],[22.42,.23,.89],[35.6,.18,.97]]
 for(const [start,strength,tempo] of starts){
 const frame=30*(t-start)*tempo
 if(frame>=0&&frame<99){
 const vals=sample(data.smiles,frame)
 return {strength,vals}
 }
 }
 return null
}
export function express(shape,name,t,speak,pair){
 const [l,r]=pair
 // Use the common closure plus the residual from each side. Blink also
 // controls the lash strip, keeping it attached to the lid throughout.
 shape.Blink=Math.min(l,r)
 shape.BlinkL=l-shape.Blink;shape.BlinkR=r-shape.Blink
 const event=response(name,t)
 if(!event)return
 const {strength,vals}=event
 const [smL,smR,dimL,dimR,pL,pR,sqL,sqR,bL,bR,lower,jaw]=vals
 const w=strength*(1-.78*clamp(speak)),lift=w*(smL+smR)*.5
 const side=name==='Neil'?.91:1.04
 shape.Smile=clamp(shape.Smile*.87+.81*lift)
 shape.LipCornerL=clamp(shape.LipCornerL+w*.78*smL*side)
 shape.LipCornerR=clamp(shape.LipCornerR+w*.73*smR)
 shape.DimpleL=w*dimL;shape.DimpleR=w*dimR
 shape.LipPress=clamp(shape.LipPress+w*.54*(pL+pR))
 shape.LowerLip=w*lower*.48
 shape.CheekL=clamp(shape.CheekL+lift*.76+w*sqL*.26)
 shape.CheekR=clamp(shape.CheekR+lift*.76+w*sqR*.26)
 shape.BrowL-=w*.14*bL;shape.BrowR-=w*.14*bR
 shape.OuterBrowL=w*.24*(1-bL)*smL;shape.OuterBrowR=w*.24*(1-bR)*smR
 shape.Squint+=w*.33*(sqL+sqR)*(1-Math.max(l,r))
 shape.NoseLift=.32*lift
 shape.Ah=clamp(shape.Ah+.086*w*jaw)
}
