// Copy only the owner's verified inputs. No network access or overwrites.
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const root=fs.realpathSync(fileURLToPath(new URL('../',import.meta.url)))
const entries=Object.entries(JSON.parse(fs.readFileSync(path.join(root,'config/assets.json'))))
const arg=process.argv[2],check=arg==='--check'
if(!arg)throw Error('Usage: npm run assets:import -- /path/to/owner-project')
const src=check?root:fs.realpathSync(arg)
function safe(base,file){
 if(!/^(content|vendor\/viewer\/src|checkpoints\/50f914742180\/viewer\/src|art\/motion)\//.test(file)||file.includes('\\'))throw Error('Unexpected input path')
 let p=base
 for(const part of file.split('/')){
  if(['','.','..'].includes(part))throw Error('Unexpected path component')
  p=path.join(p,part)
  if(fs.lstatSync(p,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Refusing a symlink at '+file)
 }
 return p
}
function matches(p,sha){
 return fs.statSync(p).isFile()&&createHash('sha256').update(fs.readFileSync(p)).digest('hex')===sha
}
const pending=[]
for(const [file,sha] of entries){
 const dest=safe(root,file)
 if(check){
  if(!fs.existsSync(dest))throw Error('Missing '+file+'. See README for npm run assets:import.')
  continue
 }
 const from=safe(src,file)
 if(!fs.existsSync(from)||!matches(from,sha))throw Error('Missing or changed input: '+file)
 if(fs.existsSync(dest)){
  if(!matches(dest,sha))throw Error('Local changes would be overwritten: '+file)
 }else pending.push({file,from,dest,sha})
}
for(const {file,from,dest,sha} of pending){
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.copyFileSync(from,dest,fs.constants.COPYFILE_EXCL)
 if(!matches(dest,sha))throw Error('Copy verification failed: '+file)
}
console.log(check?entries.length+' required inputs present':pending.length+' copied, '+entries.length+' verified. Keep these private.')
