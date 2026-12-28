import {execFileSync as run} from 'node:child_process'
import fs from 'node:fs'
const label='Bungalow Lake City Life'
run('magick',['-background','none','-density','192','art/lake.svg','-resize','1024','PNG32:art/lake.png'])
run('node',['node_modules/electron/install.js'])
for(const f of ['LICENSE','LICENSES.chromium.html'])fs.copyFileSync('node_modules/electron/dist/'+f,'dist/web/notices/electron-'+f)
run('node_modules/.bin/electron-builder',['--mac','dir','--arm64','--config.electronDist=node_modules/electron/dist'],{stdio:'inherit',env:{...process.env,CSC_IDENTITY_AUTO_DISCOVERY:'false'}})
const app='release/mac-arm64/'+label+'.app'
run('codesign',['--force','--deep','--sign','-',app],{stdio:'inherit'})
run('codesign',['--verify','--deep','--strict',app])
run('ditto',['-c','-k','--keepParent',app,'release/'+label+'-arm64.zip'])
