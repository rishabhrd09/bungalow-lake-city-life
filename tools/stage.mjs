import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

// Each verification or transfer run owns just its own short-lived extraction.
const root=fileURLToPath(new URL('../',import.meta.url))
const tmp=join(root,'tmp')
const zip=join(root,'release/Bungalow Lake City Life-arm64.zip')
if(!fs.existsSync(zip))throw Error('Run npm run package:mac to create the test ZIP first.')
fs.mkdirSync(tmp,{recursive:true})
if(!fs.lstatSync(tmp).isDirectory())throw Error('Expected a local project tmp directory')
export const stage=fs.mkdtempSync(join(tmp,'standalone-'))
const original=fs.lstatSync(stage)
process.once('exit',()=>{
 const current=fs.lstatSync(stage,{throwIfNoEntry:false})
 if(current?.ino===original.ino && current.dev===original.dev && fs.realpathSync(stage)===stage){
  fs.rmSync(stage,{recursive:true})
 }
})
execFileSync('ditto',['-x','-k',zip,stage])
execFileSync('codesign',['--verify','--deep','--strict',stage+'/Bungalow Lake City Life.app'])
execFileSync('ditto',[join(root,'dist/web'),stage+'/Game Web'])
console.log('Verified extracted ad hoc signature and staged the web game.')
