if(process.env.LAKE_TAKE&&!/^[a-zA-Z0-9_-]{1,45}$/.test(process.env.LAKE_TAKE))throw Error('Invalid take name')
import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'
import assert from 'node:assert/strict'
const cwd=process.env.LAKE_TAKE?'films/takes/'+process.env.LAKE_TAKE+'/Pilot':'films/Pilot'
run('ffmpeg',['-v','error','-y','-i','master.mp4','-i','air.flac','-i','contacts.flac','-i','Kal-Bhi.hi.srt','-i','Kal-Bhi.en.srt','-filter_complex','[1:a][2:a]amix=inputs=2:normalize=0[mix]','-map','0:v:0','-map','[mix]','-map','3:s','-map','4:s','-c:v','copy','-c:a','aac','-b:a','192k','-c:s','mov_text','-metadata:s:s:0','language=hin','-metadata:s:s:1','language=eng','-disposition:s:0','0','-disposition:s:1','default','-movflags','+faststart','Kal-Bhi-review.mp4'],{cwd})
const data=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json','Kal-Bhi-review.mp4'],{cwd}))
assert.deepEqual(data.streams.map(s=>s.codec_type),['video','audio','subtitle','subtitle'])
assert.equal(data.streams[0].nb_frames,'5760')
assert.deepEqual(data.streams.slice(-2).map(s=>s.tags.language),['hin','eng'])
fs.writeFileSync(cwd+'/review.json',JSON.stringify(data,null,2))
