// Keep legacy saves readable, including their journals and competition records.
// An old activity may be saved in a different scene. Resume it in the city.
export const available=[0,6,7,9]
export function everyday(s){
 if(!s.life){
 s.life={lead:'Neil',dinner:0,diwali:0,chalk:[],company:false}
 if(!s.classic){
 if(s.mode!==0)s.pose=[2.63,-6.2,-.54,0]
 s.mode=0
 }
 }
 if(!available.includes(s.mode))s.mode=0
 if(s.mode===9)s.life.lead='Rohan'
 if(![0,6,7].includes(s.returnMode))s.returnMode=0
 return s
}
export function validLife(l,day){
 return ['Neil','Rohan'].includes(l.lead)&&[l.dinner,l.diwali].every(d=>Number.isSafeInteger(d)&&d>=0&&d<=day)
 &&typeof l.company==='boolean'&&Array.isArray(l.chalk)&&l.chalk.length<=96&&l.chalk.every(line=>
 Array.isArray(line)&&line.length>=3&&line.length%2===1&&line.length<=401&&[0,1,2,3].includes(line[0])&&
 line.slice(1).every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i%2?400:960)))
}
