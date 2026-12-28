import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const base='evidence/everyday/',read=p=>JSON.parse(fs.readFileSync(p))
const a=read('evidence/audit.json'),id=a.build.id,cut=read('films/Home/analysis.json')
assert.equal(id,read('dist/web/build.json').id)
const reports=['web','mac'].map(p=>read(base+p+'/everyday.json'))
const runs=Object.keys(reports[0].results)
for(const r of reports){
 assert.deepEqual(Object.keys(r.results),runs)
 assert.deepEqual(r.errors,[])
 for(const [k,v] of Object.entries(r.results)){
 assert.equal(v.build,id);assert.equal(v.lead,v.avatar)
 assert.equal(v.lead,reports[0].results[k].lead)
 assert(fs.statSync(base+r.platform+'/'+k+'.jpg').size>2000)
 }
}
assert.equal(cut.build,id)
const films={}
for(const file of ['master','review']){
 const path='films/Home/'+file+'.mp4'
 const streams=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_streams',path])).streams
 const [video,audio]=streams
 assert.equal(video.width,3840)
 assert.equal(video.height,2160)
 assert.equal(+video.nb_frames,900);assert.equal(+video.duration,30)
 if(file==='master')assert(!audio)
 else{assert.equal(audio.channels,2);assert.equal(+audio.sample_rate,48000)}
 films[file]=createHash('sha256').update(fs.readFileSync(path)).digest('hex')
}
assert.equal(films.master,cut.sha256)
execFileSync(process.execPath,['tools/gallery.mjs'])
fs.writeFileSync(base+'checked.json',JSON.stringify({id,framesComparedByState:runs.length,films,zip:a.archiveSHA256},null,2))
const pairs=[
 ['start','Morning at Villa Aurelia'],['neil-close','Neil in the front camera'],['rohan-close','Rohan at the same spot'],['path','Walking down the garden path'],
 ['places','Exploring the city'],['school','A drawing on the classroom wall'],['mall','An afternoon at Gulmohar'],['meal','Five seats at the table'],['diwali','The first row of diyas'],['cinema','A clean family shot'],['rain','Back at school after loading a save'],['ride','Rohan on the Activa'],['sprint','An optional detour to the track']
]
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>A day at Aurelia · Build ${id}</title>
<style>
*{box-sizing:border-box}body{margin:auto;background:#0d2425;color:#f7efdf;max-width:1490px;padding:5vw;font:16px/1.5 system-ui}header{max-width:750px;margin:0 0 32px}h1,h2{font:400 clamp(40px,6vw,81px)/1.05 Georgia,serif;letter-spacing:-.04em;margin:20px 0}h2{font-size:clamp(24px,3vw,36px);margin:3.2rem 0 1.3rem}p{color:#d0ded8}a,small{color:#ffc884;text-underline-offset:.3em}small{font-size:12px;text-transform:uppercase;letter-spacing:.12em}nav{display:flex;gap:10px 24px;flex-wrap:wrap}video,img{display:block;width:100%;border-radius:10px}video{aspect-ratio:16/9;margin:18px 0;background:#131b1c}section{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0}figcaption{margin-bottom:9px}footer{margin:4em 0 0;border-top:1px solid #fee3b95c;padding-top:2em}@media(max-width:750px){section{grid-template-columns:1fr}}
</style>
<header><small>Bungalow Lake City &nbsp; / &nbsp; ${id}</small><h1>A day at Aurelia</h1>
<p>Start in the garden with Neil. Switch to his elder brother Rohan on the same path, visit school and come home to Ira, Mummy and Appa. Dinner and Diwali are optional.</p></header>
<video controls preload="metadata" poster="../../films/Home/thumbnail.jpg" src="../../films/Home/review.mp4"></video>
<nav><a href="../../films/Home/review.mp4">4K with sound</a><a href="../../films/Home/master-sheet.jpg">Six camera setups</a></nav>
<h2>Two playthroughs</h2><p>Each pair shows the same stop in a separate run. Select an image for the original screenshot. Camera motion, gestures and lighting can differ by frame.</p>
${pairs.map(([k,title])=>`<h2>${title}</h2><section>${reports.map((r,i)=>`<figure><figcaption><small>${i?'macOS · Apple Silicon':'Chrome · WebGL2'}</small></figcaption><a href="${r.platform}/${k}.jpg"><img loading="lazy" src="${r.platform}/${k}.jpg" alt="${title} in ${i?'macOS':'Chrome'}"></a></figure>`).join('')}</section>`).join('')}
<footer><nav><a href="web/everyday.json">Chrome run</a><a href="mac/everyday.json">Mac run</a><a href="../audit.json">Package audit</a><a href="integrity.txt">Protected inputs</a><a href="unit.txt">Game checks</a><a href="city.txt">City checks</a><a href="../../films/Home/analysis.json">Film analysis</a></nav></footer></html>`
fs.writeFileSync(base+'index.html',html)
console.log(id,runs.length,'stops per platform.',a.matched,'matching web files.')
