import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
fs.mkdirSync('tmp',{recursive:true})
const dir=fs.mkdtempSync('tmp/web-')
const hash=b=>createHash('sha256').update(b).digest('hex')
for(const [from,to] of [['content/city','city'],['content/baked','baked'],['notices','notices'],['src/ui/index.html','index.html'],['src/ui/open.js','open.js'],['src/ui/play.css','play.css'],['art/lake.svg','lake.svg']])fs.cpSync(from,dir+'/'+to,{recursive:true})
const roster=JSON.parse(fs.readFileSync(dir+'/baked/people.json'))
assert.equal(hash(fs.readFileSync(dir+'/baked/people.bin')),roster.hash)
for(const [key,info] of Object.entries(roster.metadata))assert.equal(hash(fs.readFileSync('content/life/'+key+'.glb')),info.hash,'Character changed. Run node tools/bake-distance.mjs')
if(fs.existsSync('content/life'))fs.cpSync('content/life',dir+'/life',{recursive:true})
for(const [name,info] of Object.entries(JSON.parse(fs.readFileSync(dir+'/city/assets/manifest.json')).files))assert.equal(hash(fs.readFileSync(dir+'/city/assets/'+name)),info.sha256,name)
await build({entryPoints:['src/game/main.js'],outfile:dir+'/play.js',bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'eof'})
const b=fs.readFileSync(dir+'/play.js','utf8')
assert(!b.includes('/Users/')&&!b.includes('Design_aesthtic_3d_home'))
const id=hash(Buffer.concat(['play.js','open.js','play.css','index.html','city/scene.json','city/building.json','city/assets/manifest.json',...fs.readdirSync(dir+'/baked').sort().map(n=>'baked/'+n),...fs.readdirSync(dir+'/life').sort().map(n=>'life/'+n)].map(p=>fs.readFileSync(dir+'/'+p)))).slice(0,12)
fs.writeFileSync(dir+'/build.json',JSON.stringify({id,layer:1}))
fs.mkdirSync('dist',{recursive:true})
const target=process.argv.includes('--candidate')?'tmp/candidate':'dist/web'
if(fs.existsSync(target))fs.renameSync(target,dir+'-previous')
fs.renameSync(dir,target)
fs.rmSync(dir+'-previous',{recursive:true,force:true})
console.log('Built '+id+' • '+target)
