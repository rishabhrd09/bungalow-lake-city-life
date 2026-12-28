import {spawnSync} from 'node:child_process'
// Keep Safari in front after the isolated Electron playtest exits.
for(const args of [['tests/moments.mjs','mac'],['tests/safari-local.mjs']]){
 const {status}=spawnSync(process.execPath,args,{stdio:'inherit'})
 if(status)process.exitCode=status
}
