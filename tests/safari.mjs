import {spawn} from 'node:child_process'
import {serve} from '../tools/serve.mjs'
import {setTimeout as wait} from 'node:timers/promises'
import fs from 'node:fs'
const server=serve(0)
const port=48723
const proc=spawn('safaridriver',['-p',String(port)],{stdio:'inherit'})
const result={date:new Date()}
let id
async function req(op,args){
 const r=await fetch('http://127.0.0.1:'+port+'/session'+(id?'/'+id:'')+op,{method:args?'POST':op?'GET':'DELETE',headers:{'Content-Type':'application/json'},body:args?JSON.stringify(args):undefined})
 const {value}=await r.json()
 if(value.error)throw Error(value.message)
 return value
}
try{
 await wait(1600)
 const v=await req('',{capabilities:{alwaysMatch:{browserName:'safari'}}})
 id=v.sessionId
 result.safari=v.capabilities.browserVersion
 await req('/url',{url:'http://127.0.0.1:'+server.address().port+'/'})
 for(let i=0;i<50;i++){
 await wait(1000)
 result.load=await req('/execute/sync',{script:'return window.lake ? [lake.build,lake.city.assetPack.mode, lake.city.compressedTextures.getStats().adopted] : document.getElementById("status")?.textContent',args:[]})
 if(result.load?.[2]===60)break
 }
 fs.writeFileSync('evidence/safari.png',Buffer.from(await req('/screenshot'),'base64'))
 if(result.load?.[2]!==60)throw Error('Compressed city incomplete')
}catch(e){result.failure=e.message.slice(0,450);process.exitCode=1}
finally{if(id)await req('').catch(()=>{});proc.kill();server.close();fs.writeFileSync('evidence/safari.json',JSON.stringify(result,null,2));console.log(result)}
