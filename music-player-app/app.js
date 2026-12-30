// const openFileBtn = document.getElementById('openFile');
const openFolderBtn = document.getElementById('openFolder');
const previousBtn = document.getElementById('previous');
const playPauseBtn = document.querySelector('#playPause img');
const nextBtn = document.getElementById('next');
const timeDisplayStart = document.getElementById('timeStart');
const timeDisplayEnd = document.getElementById('timeEnd');
const minAppBtn = document.getElementById('minBtn');
const closeAppBtn = document.getElementById('closeBtn');
const songImg = document.getElementById('songImg');
const songTitle = document.getElementById('songTitle');
const songArtist = document.getElementById('songArtist');
const progressBar = document.getElementById('progressBar');
const volume = document.querySelector('#volumeControl');
const progressImg = document.getElementById('progressImg');

let audio = new Audio();
let isPlaying = false;
let isClosed = false;
let songs = [];
let currentSongIndex = 0;
let togglePlayPause = true;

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
        timeDisplayStart.textContent = '00:00';
        timeDisplayEnd.textContent = '00:00';
        playPauseBtn.disabled = false;
    }
});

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
    togglePlayPause = !togglePlayPause;
    if(togglePlayPause && isPlaying){
        audio.pause();
    }else{
        audio.play();
    }
});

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
        audio.play();
    }
});


nextBtn.addEventListener('click', async () => {
    currentSongIndex++;
    if(currentSongIndex > songs.length){
        currentSongIndex = 0;
    }
    loadSong(currentSongIndex);
    audio.play();
});

audio.addEventListener('timeupdate', () => {
    const duration = audio.duration;
    const current = audio.currentTime;
    const progress = (current / duration) * 100;
    progressImg.style.left = progress + '%';
    progressBar.style.width = progress + '%';
});

audio.addEventListener('play', () => {
    isPlaying = true;
    playPauseBtn.src = 'images/pauseBtn.svg';
    playPauseBtn.width = 70;
    playPauseBtn.height = 70;
});

audio.addEventListener('pause', () => {
    isPlaying = false;
    playPauseBtn.src = 'images/Untitled drawing.svg';
});

audio.addEventListener('timeupdate', () => {
     const current = formatTime(audio.currentTime);
     const duration = formatTime(audio.duration);
     timeDisplayStart.textContent = `${current}`;
     timeDisplayEnd.textContent = `${duration}`;
});

function formatTime(seconds){
    if(isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds/60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2,'0')}:${secs.toString().padStart(2,'0')}`;
}

volume.addEventListener("change", function(e) {
    audio.volume = e.currentTarget.value / 100;
})