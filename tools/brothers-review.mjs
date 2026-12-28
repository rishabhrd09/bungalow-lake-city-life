import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const base='evidence/terrace/',read=p=>JSON.parse(fs.readFileSync(p))
const a=read('evidence/audit.json'),id=a.build.id,cut=read('films/takes/terrace/Brothers/analysis.json')
assert.equal(id,read('dist/web/build.json').id)
fs.copyFileSync('evidence/audit.json',base+'audit.json')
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
assert.equal(read('films/takes/terrace/Brothers/foley.json').build,id)
assert.equal(cut.identical,0)
const [web,mac]=reports.map(r=>read(base+r.platform+'/contacts.json'))
assert.deepEqual(web.samples,mac.samples)
assert(web.repeat&&mac.repeat&&web.paused&&mac.paused)
assert.deepEqual(read(base+'web/rig.json'),read(base+'mac/rig.json'))
const gaze=read(base+'attention.json'),play=read(base+'playing.json')
assert.equal(gaze.id,id)
assert(gaze.frames===900&&gaze.summary.every(x=>x.nearPartner===0))
assert.deepEqual(play.map(x=>x.lead),['Neil','Rohan'])
assert(play.every(x=>x.id===id&&x.samples.length>15))
const turns=read(base+'threshold.json')
assert.deepEqual(turns.map(t=>t.lead),['Neil','Rohan'])
assert(turns.every(t=>t.hidden===0&&t.samples.length>15&&t.samples.every(s=>s.visible)))
const films={}
const stairs=[]
for(const platform of ['web','mac']){
 for(const who of ['Neil','Rohan']){
 for(const way of ['up','down']){
 const name=who+'-'+way
 const trail=read(base+platform+'/'+name+'.json')
 assert.equal(trail.id,id)
 assert.equal(trail.lead,who)
 for(const [i,role] of ['lead','companion'].entries()){
 const entries=trail.frames.map(r=>r.poses[i]).filter(a=>a.low[0]<.85)
 const gaps=entries.map(e=>Math.min(...e.low)*1000)
 const limits=[Math.min(...gaps),Math.max(...gaps)].map(x=>+x.toFixed(3))
 assert(gaps.length>12&&limits[0]>-13&&limits[1]<14)
 stairs.push({platform,name,role,frames:entries.length,limitsMm:limits})
 }
 }
 }
}
fs.writeFileSync(base+'landings.json',JSON.stringify(stairs,null,2))
assert.equal(web.samples.length,112)
for(const [title,n] of [['Neil',337],['Rohan',412],['Downstairs',75],['Homecoming',825]]){
 fs.copyFileSync('films/takes/terrace/Brothers/master-frames/'+String(n).padStart(4,'0')+'.jpg',base+title+'.jpg')
}

for(const file of ['master','review']){
 const path='films/takes/terrace/Brothers/'+file+'.mp4'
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
const item=(path,label)=>`<figure><a href="${path}.jpg"><img loading="lazy" src="${path}.jpg" alt="${label}"></a><figcaption>${label}</figcaption></figure>`
const people=['Neil','Rohan']
const still=(role,angle)=>item('web/'+role+'-'+angle,role+' · '+angle)
const page=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Two brothers by the lake · ${id}</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:4vw 5vw;max-width:1540px;background:#102925;color:#fdf5e3;font:16px/1.54 system-ui}h1,h2{font:400 clamp(2.4rem,5vw,5.2rem)/1.07 Georgia,serif;letter-spacing:-.04em;margin:20px 0}h2{font-size:clamp(1.55rem,3vw,2.8rem);margin-top:4rem}
small,figcaption{font-size:.8rem;letter-spacing:.09em;color:#ffda99;text-transform:uppercase}
video,img{display:block;width:100%;border-radius:9px}video{background:black;aspect-ratio:16/9}p{max-width:68ch;color:#cee3db}a{color:#ffdeb2;text-underline-offset:4px}nav{display:flex;gap:1.5em;flex-wrap:wrap;margin:1.35rem 0}section{display:grid;gap:18px;grid-template-columns:repeat(2,1fr)}figure{margin:0}figcaption{margin-top:.7em}footer{margin-top:4em;padding-top:1rem;border-top:1px solid #557365}@media(max-width:700px){section{grid-template-columns:1fr}}
</style>
<small>Bungalow Lake City　 /　 16 December 2026　 /　 Terrace</small>
<h1>Two brothers by the lake</h1>
<p>Neil and Rohan leave Villa Aurelia, cross the lake and browse Gulmohar Galleria. The camera moves in alongside Neil at 10 seconds and Rohan at 12½. They climb back up the villa steps at sunset.</p>
<video aria-label="Two brothers by the lake" controls playsinline preload="metadata" poster="../../films/takes/terrace/Brothers/thumbnail.jpg" src="../../films/takes/terrace/Brothers/review.mp4"></video>
<nav><a href="../../films/takes/terrace/Brothers/review.mp4">Watch in 4K with sound</a><a href="../../films/takes/terrace/Brothers/master-sheet.jpg">Seven shots</a><a href="../../README.md">How to play</a></nav>
<section>${item('Neil','Neil · the bridge')}${item('Rohan','Rohan · the bridge')}</section>
<h2>Out and home</h2>
<section>${item('Downstairs','The front steps')}${item('Homecoming','The climb home')}</section>
<p>The two walks use foot targets fitted to the height and depth of the stone. <a href="landings.json">Keyboard walk measurements</a> · <a href="treads.txt">Survey</a></p>
<h2>Walk together</h2>
<p>Select Walk together at the top of Explore. Hold W to walk. Press P to change brothers and C twice from the starting camera to face them.</p>
<section>${item('web/shoulder','Joining Neil in Chrome')}${item('mac/path','Walking in the Mac app')}</section>
<section style="margin-top:1.5rem">${item('bridge-Neil','Playing as Neil')}${item('bridge-Rohan','Playing as Rohan')}</section>
<p>Both brothers keep their attention on the path. <a href="attention.log">Eye directions in all 900 frames</a> · <a href="playing.log">Two keyboard walks</a></p>
<section style="margin-top:1.5rem">${item('turn-Neil','Neil leading at the villa')}${item('turn-Rohan','Rohan leading at the villa')}</section>
<p>Each brother takes the lead up the stairs and turns inside the doorway. <a href="turns.log">Turn angles, visibility and wrist clearance</a></p>
<h2>Meet the brothers</h2>
<p>Select any render for a closer look at the hair, skin and hands. Recorded blinks and a smile drive the eyelids, mouth and cheeks. Facial movement adapted from <a href="https://commons.wikimedia.org/wiki/File:20140529_-_Smiling.webm">Smiling</a> and <a href="https://commons.wikimedia.org/wiki/File:20140529_-_Blinking.webm">Blinking</a> by Clément Bucco-Lechat, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. <a href="../../notices/performances.txt">Motion credits</a>.</p>
<section>${['face','profile','blink','hand','body'].flatMap(k=>people.map(n=>still(n,k))).join('')}</section>
<h2>Changes in the front camera</h2>
<section>${people.map(n=>item('../stride/web/'+n.toLowerCase()+'-close',n+' · earlier build')+item('web/'+n.toLowerCase()+'-close',n+' · new build')).join('')}</section>
<h2>From the game</h2>
<section>${['school','mall','meal','diwali','brothers','rain'].map((k,i)=>item((i%2?'mac/':'web/')+k,['Discovery School','Gulmohar Galleria','Dinner together','Diwali at home','Director replay','After the rain'][i])).join('')}</section>
<footer><small>Build ${id}　 /　 ${runs.length} stops on each platform</small>
<p>The test checked the surface under each shoe separately at 112 times per brother. Supporting shoe distances ranged from ${web.minMm} to ${web.maxMm} mm. These measurements cover the filmed route. Sharp turns on other staircases may differ.</p>
<nav><a href="web/everyday.json">Chrome</a><a href="mac/everyday.json">macOS</a><a href="web/rig.json">Rigs</a><a href="web/contacts.json">Chrome contacts</a><a href="mac/contacts.json">Mac contacts</a><a href="audit.json">Package</a><a href="integrity.txt">Protected files</a><a href="../../docs/RIGHTS.md">Credits</a><a href="unit.txt">Game tests</a><a href="city.txt">City tests</a><a href="../../films/takes/terrace/Brothers/analysis.json">Decoded film</a></nav></footer></html>`
fs.writeFileSync(base+'index.html',page)
console.log(id,runs.length,'stops per platform.',a.matched,'matching web files.')
