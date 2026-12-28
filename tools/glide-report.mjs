import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='evidence/glide/',read=p=>JSON.parse(fs.readFileSync(dir+p+'.json'))
const audit=read('audit'),id=audit.build.id
assert.equal(audit.matched,audit.webFiles)
assert.equal(id,JSON.parse(fs.readFileSync('dist/web/build.json')).id)
const before=read('before/shots'),after=read('after/shots')
assert.equal(after.id,id);assert(after.battery)
assert.deepEqual(before.marks,after.marks)
const pictures=[]
for(const [n,label] of [[75,'Down the front steps'],[210,'Across the lake'],[337,'Neil'],[412,'Rohan'],[520,'Gulmohar Galleria'],[675,'Palace walk'],[825,'Back at the villa']]){
 assert.deepEqual(after.marks[n].slice(0,2),[3840,2160])
 const r=spawnSync('magick',['compare','-metric','RMSE',dir+'before/'+n+'.jpg',dir+'after/'+n+'.jpg','null:'],{encoding:'utf8'})
 assert([0,1].includes(r.status))
 const error=Number(r.stderr.match(/\(([^)]+)\)/)[1])
 assert(error<.003,'Visual difference at '+n)
 pictures.push({n,label,error})
}
const rows=[],trips=[]
for(const [t,name] of [['web','Chrome'],['mac','Mac app']]){
 const prev=read('../terrace/perf/'+t),cur=read(t),play=read(t+'/everyday')
 assert.equal(cur.startup.id,id)
 assert.deepEqual(cur.startup.hits,{villa:true,city:true})
 assert.deepEqual(cur.errors,[])
 assert.deepEqual(play.errors,[])
 assert.equal(Object.values(play.results).length,30)
 for(const x of Object.values(play.results))assert.equal(x.build,id)
 assert.equal(read(t+'/rig').build,id)
 assert.equal(cur.checks[2].frames,0)
 const summary=r=>({ready:r.startup.loaded,checked:r.startup.materialsChecked,block:r.startup.big[0][1]})
 const phases=[prev.checks[0],cur.checks[0],cur.checks[3],prev.checks[1],cur.checks[1],cur.checks[4]]
 const samples=phases.map(({fps,busyPercent,triangles,dist})=>({fps,busyPercent,millions:+(fps*triangles/1e6).toFixed(1),dist}))
 assert(phases.every(c=>c.quality==='balanced'))
 assert.deepEqual(phases[0].size,phases[2].size)
 const saving=[0,3].map(i=>Math.round(100*(1-samples[i+2].millions/samples[i].millions)))
 rows.push({t,name,before:summary(prev),after:summary(cur),samples,saving})
 for(const actor of ['Neil','Rohan'])for(const way of ['up','down']){
 const trail=read('battery-'+t+'/'+actor+'-'+way)
 assert.equal(trail.id,id)
 const mm=trail.frames.flatMap(f=>f.poses.map(p=>Math.min(...p.low))).filter(a=>a<.85).map(a=>a*1000)
 assert(mm.length>25&&Math.min(...mm)>-13&&Math.max(...mm)<14)
 trips.push({platform:t,actor,way,min:Math.min(...mm),max:Math.max(...mm)})
 }
}
const web=read('web/contacts'),mac=read('mac/contacts')
assert.deepEqual(web.samples,mac.samples);assert(web.repeat&&mac.repeat&&web.paused&&mac.paused)
assert.equal(web.samples.length,112)
assert.equal(read('attention').id,id)
assert(read('threshold').every(t=>t.hidden===0))
const events=read('events')
assert.equal(events.id,id)
const report={id,rows,pictures,trips,route:events.results}
fs.writeFileSync(dir+'checks.json',JSON.stringify(report,null,2))
console.log(JSON.stringify(rows))
console.log('Highest normalized error',Math.max(...pictures.map(s=>s.error)),'Identical frames',pictures.filter(s=>s.error===0).length,'of 7. Max support error in mm',Math.max(...trips.map(t=>Math.max(-t.min,t.max))))
const table=(head,items)=>'<div class="wrap"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+items.map(row=>'<tr>'+row.map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const file=(url,text)=>'<a href="'+url+'">'+text+'</a>'
const secs=n=>(n/1000).toFixed(2)+' s'
const doc=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Play on the go · Bungalow Lake City</title>
<style>
*{box-sizing:border-box}body{background:#f6f3e9;color:#14372f;font:16px/1.5 system-ui;margin:auto;max-width:1160px;padding:4vw 5vw}h1,h2{font:normal clamp(34px,5.4vw,68px)/1.08 Georgia,serif;letter-spacing:-.04em;margin:16px 0}h2{font-size:clamp(26px,4vw,38px);margin-top:46px}small{font-weight:bold;letter-spacing:.1em;color:#806028}a{color:#02675c;text-underline-offset:.22em}nav{display:flex;gap:20px;flex-wrap:wrap}p{max-width:75ch}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;white-space:nowrap}.wrap{overflow-x:auto}td,th{padding:12px 14px;border-bottom:1px solid #b4c2b8;text-align:right}td:first-child,th:first-child{text-align:left}th{background:#153b33;color:#fcf8eb;font-weight:500}section{display:grid;grid-template-columns:repeat(2,1fr);gap:1.3rem}figure{margin:0}img{display:block;width:100%;height:auto;border-radius:8px;margin:12px 0}figcaption{font-weight:600}.note{border-left:3px solid #b86c27;padding-left:14px}footer{border-top:1px solid #b4c2b8;padding-top:24px;margin-top:36px} @media(max-width:660px){section{grid-template-columns:1fr}body{font-size:14px}}
</style>
<small>BUNGALOW LAKE CITY &nbsp; / &nbsp; 16 DEC 2026</small><h1>Play on the go</h1>
<p>For the lightest load at the original resolution, use <b>M → Settings → Battery saver · 30 fps → Back → Continue</b>. Adaptive raises the target to 60 fps during movement. Press M to pause the city.</p>
<nav>${file('web/settings.jpg','See Chrome settings')}${file('mac/settings.jpg','See Mac settings')}${file('../../films/takes/terrace/Brothers/review.mp4','Watch the original 4K film')}</nav>
<h2>Opening the city</h2>
${table(['Platform','Earlier ready','Now ready','Earlier longest block','Now longest block'],rows.map(r=>[r.name,secs(r.before.ready),secs(r.after.ready),secs(r.before.block),secs(r.after.block)]))}
<p>The ready time runs from navigation until the game opens. The longest block is the longest uninterrupted main thread task during startup, including the first material checks. The new build draws the opening view before marking the city ready.</p>
<h2>Standing and walking</h2>
${table(['Platform','Activity','Setting','Frames/s','Main thread busy','Million triangles/s'],rows.flatMap(r=>r.samples.map((s,i)=>[r.name,i<3?'Standing':'Walking',['Earlier','Adaptive','Battery saver'][i%3],s.fps,s.busyPercent+'%',s.millions])))}
<p class="note">These are rendering and processor workload measurements. Battery life and watts were not measured. The game submitted zero 3D frames during both menu pauses.</p>
<p>Apple M5 Pro, Balanced graphics, separate runs in headless Chrome at 1440 × 900 and packaged Electron at 1440 × 868. Three seconds per standing and walking sample by the villa. Graphics figures include reflection and shadow passes. Browser caches, other apps and the display refresh rate can affect results.</p>
<nav>${file('web.json','Chrome timings')}${file('mac.json','Mac timings')}${file('events.json','Chrome route')}${file('checks.json','Checks and stair walks')}</nav>
<h2>Seven 4K comparisons</h2>
<p>Same timestamps, lens and camera pose in each build. Battery saver was enabled in the new build. Select a still for the full 3840 × 2160 frame. The highest normalized root mean square error over the seven JPEG pairs was ${(100*Math.max(...pictures.map(s=>s.error))).toFixed(4)}%.</p>
<section>${pictures.map(({n,label})=>`<figure><a href="after/${n}.jpg"><img width="3840" height="2160" alt="${label}" loading="lazy" src="after/${n}.jpg"></a><figcaption>${label}</figcaption><a href="before/${n}.jpg">Earlier frame</a> · <a href="after/${n}.jpg">Current frame</a></figure>`).join('')}</section>
<footer><nav>${file('web/everyday.json','30 Chrome checks')}${file('mac/everyday.json','30 Mac checks')}${file('audit.json','Package verification')}${file('../../PROGRESS.md','Progress')}</nav><p>Game build ${id} · Earlier build ${before.id}</p></footer></html>`
fs.writeFileSync(dir+'index.html',doc)
