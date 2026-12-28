import {spawnSync} from 'node:child_process'
for(const script of [['tests/contacts.mjs'],['tests/record-walk.mjs','companion','second']]){
 const {status}=spawnSync(process.execPath,script,{stdio:'inherit'})
 if(status!==0)process.exitCode=1
}
