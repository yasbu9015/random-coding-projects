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
const progressBar = document.querySelector('#progressBar');
const volume = document.querySelector('#volumeControl');
const progressImg = document.getElementById('progressImg');
const titleContainer = document.getElementById('titleContainer');
const progressContainer = document.querySelector('#progress-container');
const playlistName = document.getElementById('playlistName');

let audio = new Audio();
let isPlaying = false;
let isClosed = false;
let songs = [];
let currentSongIndex = 0;
let togglePlayPause = true;
let songEnded = false;

openFolderBtn.addEventListener('click', async () =>{
    const filePaths = await window.electron.openFolder();
    playlistName.textContent = filePaths[0].split(/\\/g).slice(-2, -1);
    if(filePaths){
        songs = filePaths;
        loadSong(currentSongIndex);
        timeDisplayStart.textContent = '00:00';
        timeDisplayEnd.textContent = '00:00';
        playPauseBtn.disabled = false;
    }
});

async function loadSong(index) {
  if (index < 0 || index >= songs.length) return;
  
  const filePath = songs[index].replace(/\\/g, '/');
  audio.src = `file://${filePath}`;
  audio.load();

  const info = await window.electron.readMetaData(filePath);
  songArtist.textContent = info.artist;
  songTitle.textContent = info.title;
  if(info.coverArt){
    songImg.src = info.coverArt;
  }else{
    songImg.src = 'images/songImgBox.svg';
  }
  requestAnimationFrame(() => {
    scrollSongTitle();
  });
  
};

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

function scrollSongTitle(){
    songTitle.classList.remove('scrolling');

    if (titleContainer.scrollWidth > titleContainer.clientWidth) {
        songTitle.classList.add('scrolling');
    }
}

function toggleSongEnded(){
    const nextSongIndex = (currentSongIndex + 1) % songs.length();
    if(audio.currentTime == audio.duration && isPlaying){
        songEnded = true;
        loadSong(nextSongIndex);
    }else{
        songEnded = false;
        isPlaying = true;
    }
}

progressContainer?.addEventListener('click', (e) =>{
    if(e){
        const rect = progressContainer.getBoundingClientRect();
        const clickPos = (e.clientX - rect.left);
        const progress = clickPos / rect.length;
        progressBar.style.width = `${progress}`;
        audio.currentTime = (progress * 100) * audio.duration;
    }

})

// window.addEventListener('load', scrollSongTitle);
// window.addEventListener('resize', scrollSongTitle);