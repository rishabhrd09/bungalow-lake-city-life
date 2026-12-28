import {chromium} from 'playwright'
import {writeFileSync,readFileSync} from 'node:fs'
import {serve} from '../tools/serve.mjs'
import {materials} from '../tests/materials.mjs'
import {build} from 'esbuild'
import {SourceMap} from 'node:module'
const root=process.argv.includes('--candidate')?'tmp/candidate':'dist/web'
const report={}
const b=await build({entryPoints:['src/game/main.js'],outfile:'tmp/play.js',bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'eof',sourcemap:'external',write:false,sourcesContent:false})
if(b.outputFiles.find(f=>f.path.endsWith('.js')).text!==readFileSync(root+'/play.js','utf8'))throw Error('Staged code differs')
const sm=new SourceMap(JSON.parse(b.outputFiles.find(f=>f.path.endsWith('.map')).text))
function summarize(profile){
 const parents=[],nodes=[],leaf={},chain={}
 for(const n of profile.nodes){
 const f=n.callFrame,e=f.url.endsWith('play.js')?sm.findEntry(f.lineNumber,f.columnNumber):null
 const name=(e?.originalSource||f.functionName||'unknown').replace(/^\.\.\//,'').replace('vendor/viewer/src/','').replace('node_modules/','')
 nodes[n.id]={name,line:e?.originalLine+1||0}
 for(const ch of n.children||[])parents[ch]=n.id
 }
 for(let i=0;i<profile.samples.length;i++){
 let key=profile.samples[i],n=nodes[key]
 const tag=(n.name+':'+n.line)
 leaf[tag]=(leaf[tag]||0)+1
 const files=new Set()
 while(key){files.add(nodes[key].name);key=parents[key]}
 for(const f of files)chain[f]=(chain[f]||0)+1
 }
 const groups={}
 let pos=0
 for(let i=0;i<profile.samples.length;i++){
 pos+=profile.timeDeltas[i]/1e3
 const bucket=Math.floor(pos/250)*250
 const n=nodes[profile.samples[i]],key=n.name+':'+n.line
 const group=groups[bucket]??={}
 group[key]=(group[key]||0)+1
 }
 const timeline=Object.entries(groups).map(([t,o])=>[+t,...Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3)])
 const top=l=>Object.fromEntries(Object.entries(l).sort((a,b)=>b[1]-a[1]).slice(0,20))
 return {timeline,total:profile.samples.length,wallMS:Math.round((profile.endTime-profile.startTime)/1000),leaf:top(leaf),inclusive:top(chain)}
}
const server=serve(0,'/',root),browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const cd=await p.context().newCDPSession(p)
 await cd.send('Profiler.enable')
 await cd.send('Profiler.start')
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await materials(p)
 report.startup=summarize((await cd.send('Profiler.stop')).profile)
 console.log('startup',report.startup.inclusive)
 await p.waitForTimeout(1000)
 await cd.send('Profiler.start')
 await p.waitForTimeout(3000)
 report.standing=summarize((await cd.send('Profiler.stop')).profile)
 console.log('standing',report.standing.inclusive)
 report.id=await p.evaluate(()=>{
 window.pulse={prev:performance.now(),action:'begin',events:[]}
 function record(){const now=performance.now();pulse.events.push({label:pulse.action,ms:+(now-pulse.prev).toFixed(1)});pulse.prev=now;requestAnimationFrame(record)}
 requestAnimationFrame(record);return lake.build
 })
 const trace=async(name,fn,ms=1400)=>{
 await p.evaluate(n=>pulse.action=n,name)
 await fn()
 await p.waitForTimeout(ms)
 }
 const key=k=>p.keyboard.press(k)
 const click=label=>p.getByRole('button',{name:label,exact:true}).click()
 await trace('Walk together',()=>click('Walk together'))
 await trace('Turn to lake',async()=>{await p.keyboard.down('ArrowRight');await p.waitForTimeout(1830);await p.keyboard.up('ArrowRight')})
 await trace('Change lead',()=>key('p'))
 await trace('School',async()=>{await key('j');await click('Discovery School')})
 await trace('Galleria',()=>click('Galleria'))
 await trace('Rain',async()=>{await click('Close');await key('r')})
 await trace('Pause',()=>key('m'))
 const events=await p.evaluate(()=>pulse.events)
 report.results={}
 for(const label of new Set(events.map(e=>e.label))){
 const times=events.filter(e=>e.label===label).map(e=>e.ms).sort((a,b)=>a-b)
 report.results[label]={samples:times.length,median:times[Math.floor(times.length*.5)],max:times.at(-1),slowFrames:times.filter(t=>t>50)}
 }
 console.log(report.results)
}finally{await browser.close();server.close();writeFileSync('evidence/glide/events.json',JSON.stringify(report,null,2))}
