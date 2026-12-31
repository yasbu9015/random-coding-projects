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
//    win.removeMenu() // gets rid of menu bar in popout
   ipcMain.handle('dialog:openFile', async () => {
        const {canceled, filePaths} = await dialog.showOpenDialog(win, {
            filters: [{name: 'Audio Files', extensions: ['mp3', 'm4a', 'wav']}],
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


ipcMain.handle('dialog:openFolder', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
        properties: ['openDirectory']
    });

    if (canceled || filePaths.length === 0) return [];

    const folderPath = filePaths[0];
    const files = fs.readdirSync(folderPath);

    const audioExtensions = ['.mp3', '.m4a', '.wav'];
    return files
        .filter(file => audioExtensions.includes(path.extname(file).toLowerCase()))
        .map(file => path.join(folderPath, file));
});

ipcMain.handle('read-metadata', async (event, filePath) =>{
    const {parseFile} = await import('music-metadata');
    const metadata = await parseFile(filePath);
    const {title, artist, picture} = metadata.common;
    
    let coverArt = 'assets/defaultCoverImages/defaultCoverPixel1.jpg';
    if(picture && picture.length>0){
        const pic = picture[0];
        const base64String = Buffer.from(pic.data).toString('base64');
        coverArt = `data:${pic.format};base64,${base64String}`;
    }

    return {
    title: title || path.basename(filePath).slice(0, -4),
    artist: artist || 'Unknown Artist',
    coverArt
    };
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