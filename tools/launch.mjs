// Launch the static game on loopback. Never navigate to an unidentified service.
import {serve} from './serve.mjs'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {get} from 'node:http'
const host='127.0.0.1'
export const address=port=>'http://'+host+':'+port+'/'
function sameGame(port,build){
 return new Promise(done=>{
 const req=get(address(port)+'build.json',{agent:false},response=>{
 let data=''
 response.setEncoding('utf8')
 response.on('data',chunk=>{data+=chunk;if(data.length>200)response.destroy()})
 response.on('error',()=>done(false))
 response.on('close',()=>done(response.complete&&response.statusCode===200&&data===build))
 })
 req.on('error',()=>done(false))
 const timer=setTimeout(()=>{req.destroy();done(false)},1250)
 req.once('close',()=>clearTimeout(timer))
 })
}
export async function start(port=4173){
 const build=readFileSync('dist/web/build.json','utf8')
 for(let i=0;i<12;i++){
 const server=serve(port+i)
 try{
 await once(server,'listening')
 return {server,url:address(server.address().port)}
 }catch(e){
 if(e.code!=='EADDRINUSE')throw e
 if(await sameGame(port+i,build))return {url:address(port+i)}
 }
 }
 throw Error('No local port was available. Close an old preview and try again.')
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {url,server}=await start()
 console.log('\nBungalow Lake City · Life by the Lake\n\n  '+url+'\n')
 console.log(server?'Keep this Terminal window open while playing. Press Control-C to stop.':'Already running. Opening the existing game.')
 if(url!==address(4173))console.log('Port 4173 is busy. Browser saves belong to the port you play on.')
 if(process.platform==='darwin'){
 const r=spawnSync('/usr/bin/open',['-a','Google Chrome',url])
 if(r.status!==0)spawnSync('/usr/bin/open',[url])
 }
}
