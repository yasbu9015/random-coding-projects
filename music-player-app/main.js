const {app, BrowserWindow, ipcMain, dialog} = require('electron')
const path = require('path');
const fs = require('fs');

const createWindow = () => {
    const win = new BrowserWindow({
        width: 350,
        height: 500,
        resizable: false,
        frame: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true, // figure out what this does
            nodeIntegration: false, // this too lol
        }
    })

   win.loadFile('index.html')
   win.removeMenu() // gets rid of menu bar in popout
   ipcMain.handle('dialog:openFile', async () => {
        const {canceled, filePaths} = await dialog.showOpenDialog(win, {
            filters: [{name: 'Audio Files', extensions: ['mp3', 'mp4']}],
            properties: ['openFile', 'multiSelections']
        });
        if(canceled){
            return null;
        } else{
            return filePaths;
        }
    })
};

app.whenReady().then(() => {
    createWindow()
});

// not my work :(
ipcMain.handle('dialog:openFolder', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
        properties: ['openDirectory']
    });

    if (canceled || filePaths.length === 0) return [];

    const folderPath = filePaths[0];
    const files = fs.readdirSync(folderPath);

    const audioExtensions = ['.mp3', '.m4a'];
    return files
        .filter(file => audioExtensions.includes(path.extname(file).toLowerCase()))
        .map(file => path.join(folderPath, file));
});

ipcMain.on('min-app', () => {
    const win = BrowserWindow.getFocusedWindow();
    if(win){
        win.minimize()
    }
});

ipcMain.on('close-app', () => {
    app.quit()
});