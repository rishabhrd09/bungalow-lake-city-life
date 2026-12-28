import {execFileSync as run} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const file='films/Portraits/preview'
run('ffmpeg',['-v','error','-y','-i','films/Portraits/master.mp4','-vf','scale=720:1280:flags=lanczos','-an','-c:v','libx264','-threads','4','-preset','fast','-crf','18','-g','30','-pix_fmt','yuv420p','-movflags','+faststart',file+'.mp4'])
const probe=JSON.parse(run('ffprobe',['-v','error','-of','json','-show_streams',file+'.mp4']))
assert.equal(probe.streams.length,1)
const s=probe.streams[0]
assert(s.width===720&&s.height===1280&&+s.nb_frames===900&&+s.duration===30)
writeFileSync(file+'.json',JSON.stringify(probe,null,2))
