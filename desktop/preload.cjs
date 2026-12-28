const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('lakeDisk',{slot:(key,value)=>ipcRenderer.sendSync('slot',key,value)})
for(const name of ['pause','toggle'])ipcRenderer.on(name,()=>window.dispatchEvent(new Event('lake-'+name)))
