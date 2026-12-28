import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const terrace='takes/terrace/Brothers',side='takes/ba5284b5971e-side/Supper'
const titles={
 [terrace]:'Two brothers by the lake · Terrace',Home:'An evening at Aurelia',Pilot:'Kal Bhi? · Winter pilot',
 Gulmohar:'Under the arches',Portraits:'Faces by the lake',Fold:'Can paper carry all six?',
 Tomorrow:'One more knock',[side]:'Room for one more · Side aisle',Chase:'One ball left',
 Finish:'Nine hundredths at the line',Breeze:'The breeze reaches the boat',Cozy:'Cozy Christmas Walk',
 Northern:'Deep Snow & Northern Lights'
}
const mixes={[terrace]:'review',Home:'review',Pilot:'Kal-Bhi-review',Gulmohar:'review'}
// Catalog the actual playback files. The sound mixes carry the original 4K picture.
const library=Object.entries(titles).map(([name,title])=>[name,mixes[name]||'master',title])
const studies=[['Sixth','rehearsal','The sixth ball'],...['day','golden','dusk'].map((grade,i)=>
 ['Transfer/1498aa8eb27f',grade,'Veranda · '+['Daylight','Golden hour','Dusk'][i]])]
for(const entry of studies)if(fs.existsSync('films/'+entry[0]+'/'+entry[1]+'.mp4'))library.push(entry)
const entries=library.map(([name,file,title])=>{
 const source='films/'+name+'/'+file+'.mp4'
 const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',source]))
 const [v]=streams
 assert.equal(v.codec_type,'video')
 assert.equal(streams.some(s=>s.codec_type==='audio'),!!mixes[name])
 if(name==='Pilot')assert.deepEqual(streams.filter(s=>s.codec_type==='subtitle').map(s=>s.tags.language),['hin','eng'])
 const [num,den]=v.r_frame_rate.split('/').map(Number)
 const {width,height}=v
 assert.deepEqual([width,height].sort((a,b)=>a-b),titles[name]?[2160,3840]:[1080,1920])
 return {name,title,width,height,seconds:+v.duration,frames:+v.nb_frames,fps:num/den,file,size:Math.round(fs.statSync(source).size/1e6)}
})
const byName=name=>entries.find(e=>e.name===name)
function cues(lang){
 const time=t=>t.split(':').reduce((v,n)=>60*v+Number(n.replace(',','.')),0)
 const parts=fs.readFileSync('films/Pilot/Kal-Bhi.'+lang+'.srt','utf8').trim().split(/\n\n+/)
 return parts.map(block=>{
 const [,interval,...lines]=block.split('\n')
 const [a,b]=interval.split(' --> ').map(time)
 assert(a<b&&b<=byName('Pilot').seconds)
 return [a,b,lines.join('\n')]
 })
}
const captions=JSON.stringify([cues('hi'),cues('en')]).replaceAll('<','\\u003c')
let page=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Life by the Lake · Screening room</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}body{background:#102427;color:#fff6de;font:16px/1.52 system-ui;margin:0 auto;padding:5vw;max-width:1340px}h1,h2,h3{font:normal clamp(38px,5vw,72px)/1.04 Georgia,serif;letter-spacing:-.035em;margin:.32em 0}h2{font-size:38px;margin:1.35em 0 .7em}h3{font-size:26px;margin:.5em 0}header{border-bottom:1px solid #ffffff33;margin-bottom:2rem;padding:1em 0}small,a{color:#f6cc8d}small{font-size:12px;letter-spacing:.11em}a{text-underline-offset:.26em}a:hover{color:white}button{font:inherit;border:1px solid #edcd8b80;border-radius:24px;padding:5px 15px;color:#ffe1ab;background:none;cursor:pointer}button[aria-pressed=true]{background:#ffe1ab;color:#122727}#cc{align-items:center}video::cue{color:white;background:#082124dd}video{width:100%;max-height:75vh;display:block;background:black;border-radius:6px}p{color:#c0d4ce;max-width:74ch}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:26px}section article video{aspect-ratio:9/16}.studies article video{aspect-ratio:16/9}nav{display:flex;gap:10px 21px;flex-wrap:wrap;margin:1rem 0}article p{font-size:14px;margin:4px 0}.pair{grid-template-columns:repeat(2,minmax(0,1fr));max-width:700px}.pair video{max-height:65vh}.single{max-width:850px}footer{border-top:1px solid #ffffff33;padding:20px 0;margin-top:40px} @media(max-width:500px){.pair{grid-template-columns:1fr}h3{font-size:22px}}
</style><header><small>BUNGALOW LAKE CITY　 /　 SCREENING ROOM</small><h1>Life by the Lake</h1><p>Original local game footage · December 2026. These four 4K films have sound. The shorter portrait films are silent.</p></header><main>
<h2>Two brothers by the lake · Terrace</h2>
<video id="terrace" controls playsinline preload="none" poster="takes/terrace/Brothers/thumbnail.jpg" src="takes/terrace/Brothers/review.mp4"></video>
<p>From Villa Aurelia to the lake and back. Close-ups begin at 10 seconds. The climb home begins at 25 seconds. 30 seconds · 3840 × 2160 · 30 fps.</p>
<nav><a href="takes/terrace/Brothers/review.mp4">Open 4K film</a><a href="../evidence/terrace/index.html">Faces and motion credits</a></nav>
<h2>An evening at Aurelia</h2>
<video id="home" controls playsinline preload="none" poster="Home/thumbnail.jpg" src="Home/review.mp4"></video>
<p>Neil, Rohan, Ira, Mummy and Appa share dinner and light diyas on the veranda. 30 seconds · 3840 × 2160 · 30 fps.</p>
<nav><a href="Home/review.mp4">Open 4K film</a><a href="../evidence/everyday/index.html">Walk through the game</a></nav>
<h2>Kal Bhi? <i>Tomorrow too?</i></h2>
<nav id="cc" aria-label="Pilot captions"><small>CAPTIONS</small><button aria-pressed="false">हिन्दी</button><button aria-pressed="true">English</button><button aria-pressed="false">Off</button></nav>
<video id="pilot" controls playsinline preload="none" poster="Pilot/cover.jpg" src="Pilot/Kal-Bhi-review.mp4"></video>
<p>Four minutes · 36 setups · 3840 × 2160 · 24 fps. Sound effects with selectable captions.</p>
<nav><a href="Pilot/Kal-Bhi-review.mp4">Open 4K film</a><a href="Pilot/Kal-Bhi.hi.srt">हिन्दी</a><a href="Pilot/Kal-Bhi.en.srt">English</a><a href="Pilot/air.flac">Atmosphere</a><a href="Pilot/contacts.flac">Foley</a></nav>
<h2>Under the arches</h2>
<video controls playsinline preload="none" poster="Gulmohar/cover.jpg" src="Gulmohar/review.mp4"></video>
<p>Explore Gulmohar Galleria and stop for a game of carrom. 30 seconds · 3840 × 2160 · 30 fps.</p>
<nav><a href="Gulmohar/review.mp4">Open 4K film</a><a href="Gulmohar/arcade.flac">Stereo effects</a></nav>`
function card({name,title,width,height,seconds,fps,file,size}){
 const video=name+'/'+file+'.mp4'
 const poster=name+'/'+(name.startsWith('Transfer/')?file:'cover')+'.jpg'
 return `<article><video controls playsinline preload="none" poster="${poster}" src="${video}"></video><h3>${title.replaceAll('&','&amp;')}</h3><p>${width} × ${height} · ${fps} fps · ${seconds} s</p><nav><a href="${video}">Open · ${size} MB</a><a href="${name}/${file}.json">Details</a></nav></article>`
}
for(const [label,names] of [['Family and friends',['Portraits',side]],['From the pilot',['Fold','Tomorrow']],['Sport and gardens',['Chase','Finish','Breeze']],['Winter walks',['Cozy','Northern']]]){
 page+='<h2>'+label+'</h2><section class="'+(names.length===2?'pair':'')+'">'+names.map(n=>card(byName(n))).join('')+'</section>'
 if(names.includes('Portraits'))page+='<a href="../evidence/people.html">Compare faces and clothing</a>'
}
const hd=entries.filter(e=>e.height===1080)
if(hd.length)page+='<h2>Rehearsal and lighting studies · 1080p</h2><section class="studies">'+hd.map(card).join('')+'</section>'
page+='</main><footer><nav><a href="../evidence/index.html">Playtest album</a><a href="../docs/FILMS.md">Production notes</a></nav></footer></html>'
page=page.replace('</html>',`<script>
const video=document.querySelector('#pilot')
const options=[...document.querySelectorAll('#cc button')]
const captionData=${captions}
let selected=1
let tracks=[]
function install(){
 if(!tracks.length)tracks=['hi','en'].map((lang,i)=>{
 const track=video.addTextTrack('subtitles',options[i].textContent,lang)
 for(const cue of captionData[i])track.addCue(new VTTCue(...cue))
 return track
 })
 choose(selected)
}
function choose(index){
 selected=index
 options.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 for(const t of video.textTracks)t.mode=t===tracks[index]?'showing':'disabled'
}
video.addEventListener('loadedmetadata',install)
options.forEach((b,i)=>b.onclick=()=>choose(i))
if(video.readyState)install()
</script></html>`)
fs.writeFileSync('films/catalog.json',JSON.stringify(entries,null,2))
fs.writeFileSync('films/index.html',page)
