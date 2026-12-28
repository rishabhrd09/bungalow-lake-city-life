// This is an ordinary single-origin game page. No Safari driver, AppleScript or browser
// settings. The only return path is this build's self-check on a random loopback port.
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {spawnSync} from 'node:child_process'
import {resolve} from 'node:path'
import fs from 'node:fs'
import files from '../desktop/files.cjs'
const root=resolve('dist/web'),base='/'+randomUUID()+'/',build=JSON.parse(fs.readFileSync(root+'/build.json')).id
function selfCheck(){
 const note=step=>fetch('./progress/'+step,{cache:'no-store'}).catch(()=>{})
 note('script')
 const result={still:!!window.stillCheck,webGL2:!!document.createElement('canvas').getContext('webgl2'),errors:[]}
 const log=e=>result.errors.push(String(e.message||e.reason).slice(0,240))
 window.addEventListener('error',log)
 window.addEventListener('unhandledrejection',log)
 const delay=n=>new Promise(done=>setTimeout(done,n))
 async function run(){
 try{
 // Respond to the loading overlay even if the window is throttling timers.
 await Promise.race([new Promise(resolve=>{
 const observer=new MutationObserver(()=>{
 if(window.lake){observer.disconnect();resolve()}
 })
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']})
 if(window.lake){observer.disconnect();resolve()}
 }),delay(75000)])
 note(window.lake?'city':'failed')
 if(!window.lake)throw Error(document.getElementById('status').textContent)
 const {viewer:v,city:c,layer,build}=window.lake
 Object.assign(result,{build,terrain:c.assetPack.mode,cast:Object.keys(layer.family.cast).length,modes:layer.modes.length})
 if(window.stillCheck){
 // Stay paused until the local still has been delivered. No animation loop
 // or foreground input is necessary for an offline image.
 window.lake.menu()
 }
 await Promise.race([c.compressedTexturesReady,delay(25000)])
 note('downloaded')
 // A background Safari page can stop requesting frames. For the optional
 // still-image pass, apply already-fetched jobs using the viewer's own budget.
 // Record the initial count and the assisted batches, separate from playback.
 result.visibility=document.visibilityState
 result.beforeCapture=c.compressedTextures.getStats().adopted
 result.captureBatches=0
 if(window.stillCheck){
 for(let i=0;i<80&&c.compressedTextures.getStats().pending>0;i++){
 c.compressedTextures.update();result.captureBatches++
 }
 }else{
 for(let i=0;i<120&&c.compressedTextures.getStats().pending>0;i++)await delay(115)
 }
 note('compressed')
 result.textures=c.compressedTextures.getStats().adopted
 result.compression=c.compressedTextures.getStats().state
 result.s3tc=c.compressedTextures.supported()
 result.baseTextures=c.assetPack.loaded.textures.length
 result.skyMaps=c.assetPack.loaded.skyPMREMs.length
 result.modes=layer.modes.length
 result.at=v.walker.position.toArray()
 // Draw a clean, reversible image of the city. Do not simulate input or save slots.
 note('capture')
 layer.director.begin('Breeze',800,450)
 try{
 layer.director.draw(12)
 result.jpg=v.canvas.toDataURL('image/jpeg',.86)
 }finally{layer.director.end()}
 result.restored=!window.lake.capturing
 }catch(e){log(e)}
 note('report')
 await fetch('./check',{method:'POST',body:JSON.stringify(result)})
 if(window.stillCheck&&window.lake)window.lake.resume()
 }
 run()
}
let result,gets=0,loadedScript=false,startedAt=Date.now()
const server=createServer(async(req,res)=>{
 if(!req.url.startsWith(base))return res.writeHead(404).end()
 const file=req.url.slice(base.length)
 if(/^progress\/[a-z]{1,20}$/.test(file)){
 console.log(file,Date.now()-startedAt)
 return res.writeHead(204).end()
 }
 if(req.method==='GET'){
 gets++
 if(file==='self-check.js')loadedScript=true
 if(gets<=4||gets%20===0)console.log('Local request',gets,file.slice(0,85),Date.now()-startedAt)
 }
 if(file==='check'&&req.method==='POST'&&req.headers.origin===origin){
 const chunks=[];let count=0
 for await(const b of req){if((count+=b.length)>1200000)return res.writeHead(413).end();chunks.push(b)}
 try{
 const {jpg,...report}=JSON.parse(Buffer.concat(chunks))
 if(report.build===build&&/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(jpg||''))fs.writeFileSync('evidence/safari-city.jpg',Buffer.from(jpg.split(',')[1],'base64'))
 result={...report,gets,loadedScript,elapsedMS:Date.now()-startedAt}
 res.writeHead(200).end();return
 }catch{return res.writeHead(400).end()}
 }
 if(file==='self-check.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end('window.stillCheck='+process.argv.includes('--still')+';('+selfCheck.toString()+')()')
 const r=files.read(root,file)
 if(!r)return res.writeHead(404).end()
 if(!file)r.body=r.body.toString().replace('<body>','<body><script src="./self-check.js"></script>')
 return res.writeHead(200,r.headers).end(r.body)
})
server.listen(0,'127.0.0.1');await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
try{
 const r=spawnSync('open',['-a','Safari',origin+base])
 if(r.status)throw Error(r.stderr.toString())
 for(let i=0;i<240&&!result;i++)await new Promise(done=>setTimeout(done,500))
 if(!result)result={errors:['No report before timeout'],gets,loadedScript}
 console.log(result)
 fs.writeFileSync('evidence/safari-local.json',JSON.stringify(result,null,2))
 if(result.build!==build||!result.restored||result.errors.length||result.cast!==10||result.modes!==10)process.exitCode=1
}finally{server.close();server.closeAllConnections()}
