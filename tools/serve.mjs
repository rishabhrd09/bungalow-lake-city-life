import http from 'node:http'
import {resolve} from 'node:path'
import files from '../desktop/files.cjs'
export function serve(port=4173,base='/',root=resolve('dist/web')){
 const server=http.createServer((req,res)=>{
 const file=req.url.split('?')[0]
 const r=['GET','HEAD'].includes(req.method)&&file.startsWith(base)&&files.read(root,file.slice(base.length))
 if(!r)return res.writeHead(404).end()
 res.writeHead(200,r.headers).end(r.body)
 })
 return server.listen(port,'127.0.0.1',()=>console.log('Life by the Lake  http://127.0.0.1:'+server.address().port+base))
}
if(process.argv[1]===import.meta.filename)serve(Number(process.env.PORT||4173))
