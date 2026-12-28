const {app,BrowserWindow,protocol,Menu,ipcMain,powerMonitor}=require('electron')
const path=require('node:path'),fs=require('node:fs'),files=require('./files.cjs')
const origin='lake://city/', root=path.join(__dirname,'../dist/web')
protocol.registerSchemesAsPrivileged([{scheme:'lake',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true}}])
app.setName('Bungalow Lake City Life')
const data=path.join(app.getPath('appData'),'Bungalow Lake City Life')
app.setPath('userData',process.argv.includes('--lake-test-profile')?path.join(data,'Playtest'):data)
let win
if(!app.requestSingleInstanceLock())app.quit()
else {
 app.on('second-instance',()=>{win?.restore();win?.focus()})
 app.whenReady().then(()=>{
 protocol.handle('lake',req=>{
 const url=new URL(req.url)
 const r=url.host==='city'&&req.method==='GET'&&files.read(root,url.pathname)
 return r?new Response(r.body,{headers:r.headers}):new Response('',{status:404})
 })
 const dir=path.join(app.getPath('userData'),'Saves')
 fs.mkdirSync(dir,{recursive:true,mode:0o700})
 ipcMain.on('slot',(e,key,value)=>{
  if(e.sender!==win.webContents||e.senderFrame!==win.webContents.mainFrame||!e.senderFrame.url.startsWith(origin)||typeof key!=='string'||!/^(auto|one|two|three)(\.bak)?$/.test(key)){e.returnValue=null;return}
  const p=path.join(dir,key+'.json')
  try{
   if(value===undefined){e.returnValue=fs.readFileSync(p,'utf8');return}
   if(typeof value!=='string'||value.length>8000000||JSON.parse(value).id!=='bungalow-lake-city-life'){e.returnValue=null;return}
   fs.writeFileSync(p+'.tmp',value,{mode:0o600,flush:true})
   fs.renameSync(p+'.tmp',p)
   e.returnValue=true
  }catch{e.returnValue=null}
 })
 win=new BrowserWindow({width:1440,height:900,minWidth:800,minHeight:540,backgroundColor:'#122f30',title:app.getName(),webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,devTools:!app.isPackaged}})
 const wc=win.webContents
 wc.setWindowOpenHandler(()=>({action:'deny'}))
 wc.on('will-navigate',(e,url)=>{if(url!==origin)e.preventDefault()})
 wc.session.setPermissionRequestHandler((_,__,cb)=>cb(false))
 wc.session.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','file://*/*']},(_,done)=>done({cancel:true}))
 powerMonitor.on('suspend',()=>wc.send('pause'))
 Menu.setApplicationMenu(Menu.buildFromTemplate([{role:'appMenu'},{label:'Play',submenu:[{label:'Pause / Resume',accelerator:'CmdOrCtrl+P',click:()=>wc.send('toggle')},{role:'reload'},{role:'togglefullscreen'}]},{role:'editMenu'},{role:'windowMenu'}]))
 win.loadURL(origin)
 })
 app.on('window-all-closed',()=>app.quit())
}
