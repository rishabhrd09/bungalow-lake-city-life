import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {start} from '../tools/launch.mjs'
const occupied=createServer((req,res)=>res.end('Other service')).listen(0,'127.0.0.1')
const list=[occupied]
try{
 await once(occupied,'listening')
 const base=occupied.address().port
 const game=await start(base)
 if(game.server)list.push(game.server)
 assert(game.url.endsWith(':'+(base+1)+'/'))
 assert.equal((await start(base)).url,game.url)
 const files=['','open.js','build.json','play.js','life/Neil.glb','life/Rohan.glb','life/complexion.jpg','life/freckles.jpg','notices/performances.txt']
 for(const file of files){
 const r=await fetch(game.url+file);assert.equal(r.status,200)
 assert(Buffer.from(await r.arrayBuffer()).equals(readFileSync('dist/web/'+(file||'index.html'))))
 }
 console.log('Verified port fallback, repeat launch, HTML, build, code both characters, skin maps and credits')
}finally{for(const server of list)server.close()}
