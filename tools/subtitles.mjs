import {dialogue} from '../src/cinema/pilot.js'
import fs from 'node:fs'
const stamp=t=>new Date(t*1000).toISOString().slice(11,23).replace('.',',')
for(const [i,l] of ['hi','en'].entries()){
 const cues=dialogue.map(([a,b,...lines],j)=>(j+1)+'\n'+stamp(a)+' --> '+stamp(b)+'\n'+lines[i]+'\n').join('\n')
 fs.writeFileSync('films/Pilot/Kal-Bhi.'+l+'.srt',cues)
}
