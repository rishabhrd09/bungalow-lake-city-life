if(process.env.LAKE_TAKE&&!/^[a-zA-Z0-9_-]{1,45}$/.test(process.env.LAKE_TAKE))throw Error('Invalid take name')
import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'
import assert from 'node:assert/strict'
import {projects} from '../src/cinema/projects.js'
import {createHash} from 'node:crypto'
const names=process.argv.slice(2)
for(const name of names){
 const project=projects[name],folder='films/'+(process.env.LAKE_TAKE?'takes/'+process.env.LAKE_TAKE+'/':'')+name+'/',file=folder+'master.mp4'
 const meta=JSON.parse(fs.readFileSync(folder+'master-project.json'))
 const probe=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file]))
 const [s]=probe.streams
 const [width,height]=(name==='Pilot'||project.wide)?(meta.w===3840?[3840,2160]:[1920,1080]):[2160,3840]
 assert.equal(s.width,width);assert.equal(s.height,height);assert.equal(probe.streams.length,1)
 assert.equal(+s.nb_frames,project.frames);assert.equal(s.r_frame_rate,project.fps+'/1')
 assert.equal(+probe.format.duration,project.frames/project.fps)
 const n=90*160,buf=run('ffmpeg',['-v','error','-i',file,'-vf','scale='+((name==='Pilot'||project.wide)?'160:90':'90:160')+',format=gray','-an','-f','rawvideo','pipe:1'],{maxBuffer:1e8})
 assert.equal(buf.length,n*project.frames)
 const means=[],motion=[]
 for(let i=0;i<project.frames;i++){
 let sum=0,diff=0
 for(let j=i*n;j<i*n+n;j++){sum+=buf[j];if(i)diff+=Math.abs(buf[j]-buf[j-n])}
 means.push(sum/n)
 if(!project.cuts.some(c=>c[0]===i))motion.push({frame:i,mad:diff/n})
 }
 const sha256=createHash('sha256').update(fs.readFileSync(file)).digest('hex')
 const analysis={build:meta.build,sha256,frames:project.frames,method:'Decoded all frames to 14,400 luminance samples each. Excludes cut transitions from the motion measure.',min:Math.min(...means),max:Math.max(...means),identical:motion.filter(r=>!r.mad).length,largest:motion.sort((a,b)=>b.mad-a.mad).slice(0,6)}
 console.log(name,analysis.frames,'decoded',analysis.min.toFixed(1),analysis.max.toFixed(1),analysis.identical,analysis.largest[0])
 fs.writeFileSync(folder+'analysis.json',JSON.stringify(analysis,null,2))
 assert(analysis.min>2&&analysis.max<254)
}
