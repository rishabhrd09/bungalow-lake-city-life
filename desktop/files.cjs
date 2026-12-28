const path=require('node:path'),fs=require('node:fs')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.ogg':'audio/ogg','.exr':'image/x-exr','.ktx2':'image/ktx2','.glb':'model/gltf-binary','.jpg':'image/jpeg'}
const policy="default-src 'self'; script-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-src 'none'"
exports.read=(root,file)=>{
 try{
 const name=decodeURIComponent(file).replace(/^\//,'')||'index.html'
 if(name.includes('\\')||name.split('/').some(x=>!x||x.startsWith('.')))return null
 const p=path.resolve(root,name)
 if(!p.startsWith(path.resolve(root)+path.sep)||!fs.statSync(p).isFile())return null
 return {body:fs.readFileSync(p),headers:{'Content-Type':types[path.extname(name)]||'application/octet-stream','Content-Security-Policy':policy,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'}}
 }catch{return null}
}
