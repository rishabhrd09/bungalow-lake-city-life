import {spawnSync} from 'node:child_process'
for(const args of [['contacts'],['moments']]){
 const {status}=spawnSync(process.execPath,['tests/'+args[0]+'.mjs'],{stdio:'inherit'})
 if(status)process.exitCode=status
}
