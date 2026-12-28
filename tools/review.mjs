if(process.env.LAKE_TAKE&&!/^[a-zA-Z0-9_-]{1,45}$/.test(process.env.LAKE_TAKE))throw Error('Invalid take name')
import {execFileSync as run} from 'node:child_process'
import fs from 'node:fs'
import {projects} from '../src/cinema/projects.js'
const [stage,...names]=process.argv.slice(2)
for(const name of names){
 const dir='films/'+(process.env.LAKE_TAKE?'takes/'+process.env.LAKE_TAKE+'/':'')+name+'/',pilot=name==='Pilot'
 const path=dir+stage
 for(const n of pilot?[0,1,2]:[''])run('magick',[path+'-sheet'+n+'.jpg','-resize',pilot?'680':'388','tmp/'+name+n+'.jpg'])
 if(stage==='proof')continue
 run('ffmpeg',['-v','error','-y','-i',path+'.mp4','-vf',pilot?'fps=1,scale=117:-1,tile=12x20':'fps=2,scale=73:-1,tile=10x6','-frames:v','1',path+'-review.jpg'])
}
