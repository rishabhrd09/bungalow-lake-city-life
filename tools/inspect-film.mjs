import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
for(const name of ['Cozy','Northern','Finish']){
 const folder='films/'+name+'/',file=folder+'master.mp4'
 const buf=execFileSync('ffmpeg',['-v','error','-i',file,'-an','-vf','scale=90:160,format=gray','-f','rawvideo','pipe:1'],{maxBuffer:18000000})
 const frame=90*160,n=buf.length/frame
 let samples=[]
 for(let i=0;i<n;i++){
 let lum=0,diff=0
 for(let j=i*frame;j<(i+1)*frame;j++){
 lum+=buf[j]
 if(i)diff+=Math.abs(buf[j]-buf[j-frame])
 }
 samples.push({i,brightness:lum/frame,change:diff/frame})
 }
 const list=samples.filter(s=>s.i%150).sort((a,b)=>b.change-a.change)
 const log={frames:n,method:'Decoded every frame to a 90 × 160 luminance proxy. MAD excludes cuts at five-second boundaries.',darkest:Math.min(...samples.map(s=>s.brightness)),brightest:Math.max(...samples.map(s=>s.brightness)),identical:list.filter(s=>!s.change).length,largestChanges:list.slice(0,8)}
 fs.writeFileSync(folder+'analysis.json',JSON.stringify(log,null,2))
 console.log(name,log.frames,log.darkest,log.brightest,log.identical,list[0].i,list[0].change)
 if(n!==900||log.darkest<2)throw Error('Check master '+name)
}
