// Light/Dark Mode Toggle with Persistence
const toggleButton = document.getElementById("toggle-button");
const body = document.body;

toggleButton.addEventListener("click", () => {
    body.classList.toggle("dark-mode");
    localStorage.setItem("theme", body.classList.contains("dark-mode") ? "dark" : "light");
});

// Apply saved theme on page load
if (localStorage.getItem("theme") === "dark") {
    body.classList.add("dark-mode");
}

// Sample Songs Array
const songs = [
    { id: 1, name: "Bohemian Rhapsody", artist: "Queen", genre: "rock", img: "media/boheiam.jpg", src: "media/boheiam.mpeg" },
    { id: 2, name: "Shape Of You", artist: "Ed Sheeran", genre: "pop", img: "media/Shape_Of_You_.png", src: "media/shapeofyou.mpeg" },
    { id: 3, name: "All Of Me", artist: "John Legend", genre: "pop", img: "media/allofme.jpg", src: "media/allofme.mpeg" },
    { id: 4, name: "Bulleya", artist: "Arijit Singh", genre: "rock", img: "media/bulleya.jpg", src: "media/128-Bulleya - Ae Dil Hai Mushkil 128 Kbps.mp3"},
];

// Playlist Storage
let playlists = JSON.parse(localStorage.getItem("playlists")) || {};

// HTML Elements
const songList = document.getElementById("song-list");
const genreFilter = document.getElementById("genre-filter");
const searchSongs = document.getElementById("search-songs");
const searchPlaylists = document.getElementById("search-playlists");
const songImg = document.getElementById("song-img");
const songTitle = document.getElementById("song-title");
const songArtist = document.getElementById("song-artist");
const audioPlayer = document.getElementById("audio-player");
const audioSource = document.getElementById("audio-source");
const prevButton = document.getElementById("prev");
const playPauseButton = document.getElementById("play-pause");
const nextButton = document.getElementById("next");
const shuffleButton = document.getElementById("shuffle");
const progressBar = document.getElementById("progress-bar");
const currentTimeDisplay = document.getElementById("current-time");
const totalTimeDisplay = document.getElementById("total-time");
const volumeControl = document.getElementById("volume-control");
const addToPlaylistBtn = document.getElementById("add-to-playlist");
const createPlaylistBtn = document.getElementById("create-playlist");
const playlistNameInput = document.getElementById("playlist-name");
const allPlaylistsDiv = document.getElementById("all-playlists");
const currentPlaylistDiv = document.getElementById("current-playlist");

let currentSongIndex = 0;
let isShuffle = false;
let isPlaying = false;
let currentPlaylistName = null;

// Load and Play Song
function loadSong(index) {
    const song = songs[index];
    if (!song) return;
    
    currentSongIndex = index;
    songImg.src = song.img;
    songImg.alt = song.name;
    songTitle.textContent = song.name;
    songArtist.textContent = song.artist;
    audioSource.src = song.src;
    
    audioPlayer.load();
    
    // Update total time when metadata loads
    audioPlayer.addEventListener('loadedmetadata', () => {
        updateTimeDisplay();
    });
    
    if (isPlaying) {
        audioPlayer.play().catch(e => console.log('Playback error:', e));
    }
}

function togglePlay() {
    if (audioPlayer.paused) {
        audioPlayer.play().catch(e => console.log('Playback error:', e));
        playPauseButton.innerHTML = '<i class="fa-solid fa-pause"></i>';
        isPlaying = true;
    } else {
        audioPlayer.pause();
        playPauseButton.innerHTML = '<i class="fa-solid fa-play"></i>';
        isPlaying = false;
    }
}

playPauseButton.addEventListener("click", togglePlay);

// Update progress bar and time
audioPlayer.addEventListener("timeupdate", () => {
    if (audioPlayer.duration) {
        const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
        progressBar.style.width = progress + '%';
        updateTimeDisplay();
    }
});

// Update time display
function updateTimeDisplay() {
    if (audioPlayer.duration) {
        const currentMinutes = Math.floor(audioPlayer.currentTime / 60);
        const currentSeconds = Math.floor(audioPlayer.currentTime % 60);
        const totalMinutes = Math.floor(audioPlayer.duration / 60);
        const totalSeconds = Math.floor(audioPlayer.duration % 60);
        
        currentTimeDisplay.textContent = `${currentMinutes}:${currentSeconds.toString().padStart(2, '0')}`;
        totalTimeDisplay.textContent = `${totalMinutes}:${totalSeconds.toString().padStart(2, '0')}`;
    }
}

// Click on progress bar to seek
document.querySelector('.progress-container').addEventListener('click', (e) => {
    if (audioPlayer.duration) {
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;
        const percent = clickX / width;
        audioPlayer.currentTime = percent * audioPlayer.duration;
    }
});

// Next/Previous
nextButton.addEventListener("click", () => {
    if (isShuffle) {
        const randomIndex = Math.floor(Math.random() * songs.length);
        loadSong(randomIndex);
    } else {
        loadSong((currentSongIndex + 1) % songs.length);
    }
    if (isPlaying) {
        audioPlayer.play().catch(e => console.log('Playback error:', e));
    }
});

prevButton.addEventListener("click", () => {
    if (audioPlayer.currentTime > 3) {
        audioPlayer.currentTime = 0;
    } else {
        loadSong((currentSongIndex - 1 + songs.length) % songs.length);
    }
});

// Shuffle toggle
shuffleButton.addEventListener("click", () => {
    isShuffle = !isShuffle;
    shuffleButton.style.color = isShuffle ? '#ff6b6b' : 'white';
});

// Volume control
volumeControl.addEventListener("input", () => {
    audioPlayer.volume = volumeControl.value;
});

// Auto-play next song when current ends
audioPlayer.addEventListener("ended", () => {
    nextButton.click();
});

// Genre Filtering
function renderSongs() {
    const genre = genreFilter.value;
    const searchTerm = searchSongs.value.toLowerCase();
    
    songList.innerHTML = "";
    const filteredSongs = songs.filter(song => {
        const matchesGenre = genre === "all" || song.genre === genre;
        const matchesSearch = song.name.toLowerCase().includes(searchTerm) || 
                             song.artist.toLowerCase().includes(searchTerm);
        return matchesGenre && matchesSearch;
    });
    
    if (filteredSongs.length === 0) {
        const li = document.createElement("li");
        li.textContent = "No songs found";
        li.style.color = "#999";
        li.style.cursor = "default";
        songList.appendChild(li);
        return;
    }
    
    filteredSongs.forEach((song) => {
        const li = document.createElement("li");
        li.textContent = `${song.name} - ${song.artist}`;
        li.dataset.id = song.id;
        li.addEventListener("click", () => {
            const index = songs.findIndex(s => s.id === song.id);
            if (index !== -1) {
                isPlaying = true;
                loadSong(index);
                audioPlayer.play().catch(e => console.log('Playback error:', e));
                playPauseButton.innerHTML = '<i class="fa-solid fa-pause"></i>';
            }
        });
        songList.appendChild(li);
    });
}

genreFilter.addEventListener("change", renderSongs);
searchSongs.addEventListener("input", renderSongs);

// Create Playlist
function createPlaylist() {
    const name = playlistNameInput.value.trim();
    if (!name) {
        alert("Please enter a playlist name");
        return;
    }
    if (playlists[name]) {
        alert("Playlist already exists!");
        return;
    }
    playlists[name] = [];
    localStorage.setItem("playlists", JSON.stringify(playlists));
    renderPlaylists();
    playlistNameInput.value = "";
}

createPlaylistBtn.addEventListener("click", createPlaylist);
playlistNameInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") createPlaylist();
});

// Render Playlists
function renderPlaylists() {
    allPlaylistsDiv.innerHTML = "";
    const searchTerm = searchPlaylists.value.toLowerCase();
    
    const filteredPlaylists = Object.keys(playlists).filter(name => 
        name.toLowerCase().includes(searchTerm)
    );
    
    if (filteredPlaylists.length === 0) {
        const li = document.createElement("li");
        li.textContent = "No playlists found";
        li.style.color = "#999";
        li.style.cursor = "default";
        allPlaylistsDiv.appendChild(li);
        return;
    }
    
    filteredPlaylists.forEach(name => {
        const li = document.createElement("li");
        li.textContent = name + ` (${playlists[name].length} songs)`;
        li.addEventListener("click", () => showPlaylist(name));
        allPlaylistsDiv.appendChild(li);
    });
}

searchPlaylists.addEventListener("input", renderPlaylists);

// Show Playlist Songs
function showPlaylist(name) {
    currentPlaylistName = name;
    currentPlaylistDiv.innerHTML = "";
    
    if (!playlists[name] || playlists[name].length === 0) {
        const li = document.createElement("li");
        li.textContent = "Empty playlist";
        li.style.color = "#999";
        currentPlaylistDiv.appendChild(li);
        return;
    }
    
    playlists[name].forEach((songName, index) => {
        const li = document.createElement("li");
        li.textContent = songName;
        
        const removeBtn = document.createElement("button");
        removeBtn.textContent = "✕";
        removeBtn.className = "remove-btn";
        removeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            removeFromPlaylist(name, index);
        });
        
        li.appendChild(removeBtn);
        currentPlaylistDiv.appendChild(li);
    });
}

// Add to Playlist
function addToPlaylist() {
    const songName = songTitle.textContent;
    const playlistName = prompt("Enter playlist name to add to:");
    if (!playlistName) return;
    if (!playlists[playlistName]) {
        alert(`Playlist "${playlistName}" doesn't exist!`);
        return;
    }
    if (playlists[playlistName].includes(songName)) {
        alert(`"${songName}" already exists in "${playlistName}"!`);
        return;
    }
    
    playlists[playlistName].push(songName);
    localStorage.setItem("playlists", JSON.stringify(playlists));
    renderPlaylists();
    if (currentPlaylistName === playlistName) {
        showPlaylist(playlistName);
    }
    alert(`Added "${songName}" to "${playlistName}"!`);
}

addToPlaylistBtn.addEventListener("click", addToPlaylist);

// Remove from Playlist
function removeFromPlaylist(playlistName, index) {
    if (!confirm(`Remove "${playlists[playlistName][index]}" from "${playlistName}"?`)) return;
    playlists[playlistName].splice(index, 1);
    if (playlists[playlistName].length === 0) {
        delete playlists[playlistName];
    }
    localStorage.setItem("playlists", JSON.stringify(playlists));
    renderPlaylists();
    showPlaylist(playlistName);
}

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    
    if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
    }
    if (e.code === "ArrowRight") {
        e.preventDefault();
        nextButton.click();
    }
    if (e.code === "ArrowLeft") {
        e.preventDefault();
        prevButton.click();
    }
});

// Initialize
renderPlaylists();
renderSongs();
loadSong(0);
isPlaying = true;
audioPlayer.play().catch(e => console.log('Initial playback error:', e));