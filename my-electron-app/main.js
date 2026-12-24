const {app, BrowserWindow, ipcMain } = require('electron/main')
// importing app --> controlls applications event lifecycle
// importing BrowserWindow -- >creates and manages app windows
const path = require('node:path')
// API that joins multiple path segments tgt,
// creating a combined path string that works accoss all platforms

const createWindow = () => { // loads web pace into onew BrowserWindow instance
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js')
        }// points to the path of the currently executing script
    }) // sizing of browser window

    win.loadFile('index.html')
}


app.whenReady().then(() => {
    ipcMain.handle('ping', () => 'pong')
    createWindow()
}) // calls function when app is ready

/* 
above block can be changed to:
app.on('ready', () => {
    createWindow()
})
this is what is usually donen
*/

// For windows and linux
app.on('window-all-closed', () => {
    if(process.platform != 'darwin') app.quit()
})
// ^ quits the application when all windows are closed

// for macOS
/*
app.whenReady().then(() => {
    createWindow()

    app.on('activate', () => {
        if(BrowserWindow.getAllWindows().length === 0) createWindow()
    })
})
*/
