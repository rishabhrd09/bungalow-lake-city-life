import {execFileSync as run} from 'node:child_process'
const options={stdio:'inherit'}
run('/Applications/Blender.app/Contents/MacOS/Blender',['-b','--factory-startup','--python-exit-code','1','-P','art/blender/cast.py'],options)
for(const task of ['tools/build.mjs','tests/portraits.mjs'])run(process.execPath,[task],options)
