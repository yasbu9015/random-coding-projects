const {contextBridge, ipcRenderer} = require('electron');

contextBridge.exposeInMainWorld('electron', {
    //openFile: () => ipcRenderer.invoke('dialog:openFile'),
    // startDrag: (fileName) => ipcRenderer.send('ondragstart', fileName),
    minApp: () => ipcRenderer.send('min-app'),
    closeApp: () => ipcRenderer.send('close-app'),
    openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
    readMetaData: (filePath) => ipcRenderer.invoke('read-metadata', filePath),
});

