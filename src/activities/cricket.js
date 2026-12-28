import {incoming,resolveHit} from './ball.js'
export const clubs=['Aurelia XI','Lotus Club','Sakura Stars','Ghat Eleven']
export const shots=['Drive','Defend','Pull','Sweep','Cut','Loft']
export const bowls=['Seam','Outswing','Inswing','Spin','Yorker','Bouncer']
export function rand(seed){const n=Math.sin(seed*155.71+37.2)*47317.42;return n-Math.floor(n)}
export const squad=['Ishaan','Ravi','Nikhil','Kabir','Ashok','Aman','Irfan','Dhruv','Karan','Dev','Samar']
export function innings(team,target=0){
 return {team,target,runs:0,outs:0,balls:0,striker:0,other:1,extras:0,history:[],scores:Array(11).fill(0)}
}
export function match(format='Match',overs=1,first=0,opp=1,seed=71){
 return {format,overs,seed,opp,order:[...squad],bowler:6,field:0,shot:0,bowl:0,foot:0,length:0,difficulty:1,aim:0,pace:0,assisted:true,innings:[innings(first,format==='Chase'?8:0)],result:null}
}
export function score(a,e){
 const extra=e.extra||'',legal=!extra
 const prior=a.striker
 let runs=e.runs||0
 if(extra){a.extras++;a.runs++;if(a.target&&a.runs>=a.target)runs=0}
 if(legal)a.balls++
 if(e.out&&(!extra||e.out==='Run out'||extra==='Wd'&&e.out==='Stumped')){
 a.outs++;if(a.outs<10)a.striker=a.outs+1
 }
 a.runs+=runs;a.scores[prior]+=runs
 if((runs%2===1)!==(legal&&a.balls%6===0))[a.striker,a.other]=[a.other,a.striker]
 a.history.push({...e,runs,prior,score:a.runs,ball:a.balls})
}
export function finish(m,e){
 if(m.result!==null)return
 const a=m.innings.at(-1)
 score(a,{...e,bowler:m.bowler})
 if(a.balls&&a.balls%6===0&&!e.extra)m.bowler=(m.bowler-5)%5+6
 if(a.balls<6*m.overs&&a.outs<10&&(!a.target||a.runs<a.target))return
 if(!a.target&&m.format!=='Nets'){m.innings.push(innings(a.team===0?m.opp:0,a.runs+1));return}
 if(m.format==='Nets'){m.result=0;return}
 if(a.runs===a.target-1){
 m.ties=(m.ties||0)+1;m.overs=1
 m.innings.push(innings(a.team===0?m.opp:0));return
 }
 m.result=a.runs>=a.target?a.team:(a.team===0?m.opp:0)
}
export function delivery(m,wet){
 const a=m.innings.at(-1),index=m.innings.reduce((t,i)=>t+i.history.length,0),seed=m.seed+index*13
 const batting=a.team===0||m.format==='Two players'
 const type=batting?Math.floor(rand(seed)*6):m.bowl
 const bias=(m.difficulty??1)*a.history.slice(-4).reduce((t,e)=>t+Math.sign(e.angle||0),0)*.025
 const line=batting?(rand(seed+1)-.5)*.8-bias:m.aim*.82
 const seconds=(type===3?1.18:.95)-.13*(batting?rand(seed+3):m.pace)
 return {seed,type,batting,line,seconds,bounce:Math.min(.965,Math.max(.39,[.71,.67,.73,.68,.944,.47][type]+(batting?0:(m.length||0)*.11))),curve:[.03,.28,-.28,-.19,.04,.08][type],wet,age:index}
}
export function outcome(m,d,timing,call=true){
 const {seed,batting,type,line,wet}=d
 const ai=(rand(seed+5)-.5)*[.48,.34,.26][m.difficulty??1]
 const error=batting?timing:ai*(1.25-Math.min(.65,Math.abs(timing)*2))
 const shot=batting?m.shot:Math.floor(rand(seed+4)*6)
 const angle=batting?m.aim*1.3+[0,0,-1.05,-1.36,1.1,0][shot]:(rand(seed+6)-.5)*3.35
 const offset=Math.abs(line+d.curve)
 const wrongFoot=batting&&m.foot&&Math.sign(d.bounce-.66)!==m.foot
 const quality=Math.max(0,1-Math.abs(error)*(m.assisted&&batting?3.25:4.2)-offset*.19-(wrongFoot?.13:0)-(shot===2&&type===4?.22:0))
 const loft=shot===5||shot===2
 const velocity=(shot===1?6.4:shot===5?37.6:40.6)*quality**.86*(1-.074*Math.min(1,d.age/60))
 const e={bounce:d.bounce,angle,distance:0,quality,loft,runs:0,shot,type,line,release:timing,field:m.field,aim:m.aim,foot:m.foot}
 if(!batting&&timing<-.28||batting&&rand(seed+9)<.016)e.extra='Nb'
 else if(offset>.88||!batting&&timing>.29)return {...e,extra:'Wd',distance:0}
 if(quality<.14){
 e.distance=0
 if(offset<.21&&!e.extra)e.out=rand(seed+7)<.28?'LBW':'Bowled'
 else if(!e.extra&&shot===3&&type===3)e.out='Stumped'
 }else{
 e.power=velocity
 return resolveHit(d,e,call)
 }
 return e
}
export function tournament(kind,overs=1){
 return {kind,overs,stage:0,points:[0,0,0,0],results:[],fixture:match(kind,overs,0,1),champion:null}
}
export function progressCup(c){
 const m=c.fixture
 if(m.result===null||c.champion!==null)return
 c.results.push({opponent:m.opp,winner:m.result,total:m.innings.map(a=>a.runs)})
 c.points[m.result]+=2;c.stage++
 if(c.kind==='League'&&c.stage<=3){
 const others=[1,2,3].filter(n=>n!==m.opp)
 c.points[others[c.stage%2]]+=2
 if(c.stage<3){c.fixture=match('League',c.overs,c.stage%2?c.stage+1:0,c.stage+1,m.seed+32);return}
 const ranks=[0,1,2,3].sort((a,b)=>c.points[b]-c.points[a]||a-b)
 if(!ranks.slice(0,2).includes(0)){c.champion=ranks[0];return}
 c.fixture=match('Final',c.overs,0,ranks.find(n=>n!==0),m.seed+111);return
 }
 if(c.kind==='Cup'&&c.stage===1){
 const finalist=2+Math.floor(rand(m.seed)*2)
 if(m.result!==0){c.champion=rand(m.seed+77)>.5?m.result:finalist;c.eliminated=true;return}
 c.fixture=match('Final',c.overs,0,finalist,m.seed+38);return
 }
 c.champion=m.result
}

export const visitingOrders=[
 squad,
 ['Sameer','Parth','Adil','Sandeep','Arjun','Anil','Suresh','Zain','Naveen','Manu','Girish'],
 ['Ranjit','Ketan','Avinash','Mukesh','Vivek','Nitin','Yash','Kumar','Ali','Kunal','Inder'],
 ['Jay','Vasu','Rahul','Naman','Krish','Aakash','Mohit','Ganesh','Vijay','Abhay','Balraj']]
export function toss(seed,heads){
 const landedHeads=rand(seed+607)<.5
 return {side:landedHeads?'Heads':'Tails',won:landedHeads===heads,first:rand(seed+608)<.5?0:1}
}
export function rotateBowler(m){
 const a=m.innings.at(-1)
 if(a.balls%6||a.team===0)return
 do{m.bowler=6+(m.bowler-5)%5}while(m.bowler===a.history.at(-1)?.bowler)
}
export function lineup(m,team){return team===0?m.order:visitingOrders[team]}
export function strikePoint(d){
 return incoming(d,d.seconds)
}
