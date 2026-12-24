const { contextBridge } = require('electron')
contextBridge.exposeInMainWorld('versions', {
    node: () => process.versions.node,
    chrome: () => process.versions.chrome,
    electron: () => process.versions.electron,
    ping: () => ipcRenderer.invoke('ping')
})
// this script exposes selected properties of Electron's 
// process.versions object to the renderer process in a 
// versions global variable