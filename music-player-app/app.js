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
const progressContainer = document.getElementById('progress-container');
const playlistName = document.getElementById('playlistName');
const randomBtn = document.getElementById('randomBtn');

let audio = new Audio();
let isPlaying = false;
let isClosed = false;
let songs = [];
let prevSongs = [];
let currentSongIndex = 0;
let previousSongIndex = -1;
let togglePlayPause = true;
let songEnded = false;
let isRandom = false;
// let images = ['assets/defaultCoverImages/defaultCoverImage1.jpg', 
//             'assets/defaultCoverImages/defaultCoverPixel1.jpg',
//             'assets/defaultCoverImages/defaultCoverPixel2.jpg'];

randomBtn.addEventListener('click', async() =>{
    isRandom = !(isRandom);
    if(isRandom){
        randomBtn.textContent = 'no more surprises..';
    }else{
        randomBtn.textContent = 'surprise me!';
    }
})


openFolderBtn.addEventListener('click', async () =>{
    const filePaths = await window.electron.openFolder();
    playlistName.textContent = filePaths[0].split(/\\/g).slice(-2, -1);
    if(filePaths){
        songs = filePaths;
        currentSongIndex = 0;
        loadSong(currentSongIndex);
        timeDisplayStart.textContent = '00:00';
        timeDisplayEnd.textContent = '00:00';
        playPauseBtn.disabled = false;
    }
});

// songImg.addEventListener('click', async () => {
//     const imagesIndex = 0;
//     songImg.onclick = function () {
//         this.src = images[++ imagesIndex % images.length];
//     }
// })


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
    songImg.src = 'assets/defaultCoverImages/defaultCoverPixel1.jpg';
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
    }else{
        if(prevSongs.length > 0){
            previousSongIndex = prevSongs.pop()
            loadSong(previousSongIndex);
            audio.play();
        }else{
            loadSong(currentSongIndex);
            audio.play();
        }
    }
});


nextBtn.addEventListener('click', async () => {
    prevSongs.push(currentSongIndex);
    previousSongIndex = currentSongIndex;
    if(isRandom){
        currentSongIndex = Math.floor(Math.random() * songs.length);
    }else{
        currentSongIndex = (currentSongIndex + 1) % songs.length;
    }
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
    playPauseBtn.src = 'assets/pauseBtn.svg';
    playPauseBtn.width = 70;
    playPauseBtn.height = 70;
});

audio.addEventListener('pause', () => {
    isPlaying = false;
    playPauseBtn.src = 'assets/Untitled drawing.svg';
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
};

volume.addEventListener("change", function(e) {
    audio.volume = e.currentTarget.value / 100;
});

function scrollSongTitle(){
    songTitle.classList.remove('scrolling');

    if (titleContainer.scrollWidth > titleContainer.clientWidth) {
        songTitle.classList.add('scrolling');
    }
};

audio.addEventListener('ended', async() =>{
    currentSongIndex = (Math.floor(Math.random() * songs.length));
    loadSong(currentSongIndex);
    audio.play();
});

// progressContainer.addEventListener('click', (e) =>{
//     const rect = progressContainer.getBoundingClientRect();
//     const clickPos = (e.clientX - rect.left);
//     const progress = clickPos / rect.length;
//     progressBar.style.width = `${progress}`;
//     audio.currentTime = (progress * 100) * audio.duration;

// });
