// const openFileBtn = document.getElementById('openFile');
const openFolderBtn = document.getElementById('openFolder');
const previousBtn = document.getElementById('previous');
const playPauseBtn = document.getElementById('playPause');
const nextBtn = document.getElementById('next');
const timeDisplay = document.getElementById('time');
const minAppBtn = document.getElementById('minBtn');
const closeAppBtn = document.getElementById('closeBtn');
const songImg = document.getElementById('songImg');
const songTitle = document.getElementById('songTitle');
const songArtist = document.getElementById('songArtist');
const progressBar = document.getElementById('progressBar');

let audio = new Audio();
let isPlaying = false;
let isClosed = false;
let songs = [];
let currentSongIndex = 0;

// openFileBtn.addEventListener('click', async () => {
//     const filePath = await window.electron.openFile();
//     if(filePath){
//         audio.src = filePath;
//         audio.load();
//         playPauseBtn.disabled = false;
//         timeDisplay.textContent = '00:00 / 00:00';
//     }
// });

openFolderBtn.addEventListener('click', async () =>{
    const filePaths = await window.electron.openFolder();
    if(filePaths){
        songs = filePaths;
        loadSong(currentSongIndex);
        timeDisplay.textContent = '00:00 / 00:00';
        playPauseBtn.disabled = false;
    }
});
// not my work :(
function loadSong(index) {
  if (index < 0 || index >= songs.length) return;
  
  const filePath = songs[index].replace(/\\/g, '/');
  audio.src = `file://${filePath}`;
  audio.load();
}

closeAppBtn.addEventListener('click', async () =>{
    window.electron.closeApp();
});

minAppBtn.addEventListener('click', async () =>{
    window.electron.minApp();
});

playPauseBtn.addEventListener('click', async () => {
    if(isPlaying){
        audio.pause();
    }else{
        audio.play();
    }
});
// FIX: need to make sure that it doesn't tweak out when the audio is not paused
previousBtn.addEventListener('click', async () => {
    if(audio.currentTime > 3){
        audio.currentTime = 0;
        audio.play();
    }
    else{ 
        currentSongIndex--;
        if(currentSongIndex < 0){
            currentSongIndex = 0;
        }
        loadSong(currentSongIndex);
    }
});


nextBtn.addEventListener('click', async () => {
    currentSongIndex++;
    if(currentSongIndex > songs.length){
        currentSongIndex = 0;
    }
    loadSong(currentSongIndex);
});

audio.addEventListener('timeupdate', () => {
    const duration = audio.duration;
    const current = audio.currentTime;
    const progress = (current / duration) * 100;
    progressBar.style.width = progress + '%';
});

audio.addEventListener('play', () => {
    isPlaying = true;
    playPauseBtn.textContent = 'pause';
});

audio.addEventListener('pause', () => {
    isPlaying = false;
    playPauseBtn.textContent = 'play';
});

audio.addEventListener('timeupdate', () => {
     const current = formatTime(audio.currentTime);
     const duration = formatTime(audio.duration);
     timeDisplay.textContent = `${current} / ${duration}`;
});

function formatTime(seconds){
    if(isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds/60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2,'0')}:${secs.toString().padStart(2,'0')}`;
}