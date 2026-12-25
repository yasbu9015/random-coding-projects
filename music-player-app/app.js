const openFileBtn = document.getElementById('openFile');
const previousBtn = document.getElementById('previous');
const playPauseBtn = document.getElementById('playPause');
const nextBtn = document.getElementById('next');
const timeDisplay = document.getElementById('time');
const minAppBtn = document.getElementById('minBtn');
const closeAppBtn = document.getElementById('closeBtn');

let audio = new Audio();
let isPlaying = false;
let isClosed = false;

openFileBtn.addEventListener('click', async () => {
    const filePath = await window.electron.openFile();
    if(filePath){
        audio.src = filePath;
        audio.load();
        playPauseBtn.disabled = false;
        timeDisplay.textContent = '00:00 / 00:00';
    }
});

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