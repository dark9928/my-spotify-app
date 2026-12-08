function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}

// Hamburger menu toggle
document.addEventListener("click", (event) => {
    const leftmain = document.querySelector(".leftmain");

    if (event.target.closest(".hamburger")) {
        leftmain.style.left = "0";
    }

    if (event.target.closest(".close")) {
        leftmain.style.left = "-100%";
    }
});

let currentSong = new Audio();
let songs = [];
let currFolder = "";

// Server se songs fetch karne ka function
async function getSongs(folder) {
    // Trailing slash ensure karein
    currFolder = folder.endsWith('/') ? folder : `${folder}/`;
    
    let a = await fetch(`${currFolder}`);
    let response = await a.text();

    let div1 = document.createElement("div");
    div1.innerHTML = response;

    let as = div1.getElementsByTagName("a");
    songs = [];

    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
            // Decoded URL se backslash aur slash dono handle honge (%5C issue fix)
            let cleanHref = decodeURIComponent(element.href);
            let filename = cleanHref.split(/[/\\]/).pop(); // Sirf exact filename isolate hoga
            songs.push(filename);
        }
    }

    // UI me songlist update karna
    let songUL = document.querySelector(".songlist").getElementsByTagName("ul")[0];
    songUL.innerHTML = "";
    for (const song of songs) {
        songUL.innerHTML += `<li class="listsong">
            <div>
                <img src="music.svg" class="invert" alt="">
                <div>
                    <div class="info">${song}</div>
                    <div>shiva</div>
                </div>
                <div>play now</div>
                <img src="playreal.svg" class="playreal invert" alt="">
            </div>
        </li>`;
    }

    if (songs.length === 0) {
        throw new Error(`No MP3 files found in ${currFolder}`);
    }

    return songs;
}

// Song play karne ka function
const playmusic = (track, pause = false) => {
    if (!track) {
        console.error("No song was provided to playmusic");
        return;
    }

    // Track name se exact clean filename nikalna
    let cleanTrack = track.split(/[/\\]/).pop();

    currentSong.src = `${currFolder}${encodeURIComponent(cleanTrack)}`;

    if (!pause) {
        currentSong.play();
        if (typeof play !== 'undefined') play.src = "pause.svg";
    }

    document.querySelector("#songinfo1").innerHTML = cleanTrack;
    document.querySelector("#songtime").innerHTML = "00:00/00:00";
}

// Albums/Cards fetch karke UI par render karne ka function
async function displayAlbums() {
    let a = await fetch(`http://127.0.0.1:3000/songs/`);
    let response = await a.text();

    let div1 = document.createElement("div");
    div1.innerHTML = response;

    let anchors = div1.getElementsByTagName("a");
    let cardcontainer = document.querySelector(".cardcontainer");
    let array = Array.from(anchors);

    for (let index = 0; index < array.length; index++) {
        const e = array[index];
        let decodeurl = decodeURIComponent(e.href);
        let cleanurl = decodeurl.replaceAll('\\', '/');

        if (cleanurl.includes("/songs")) {
            let folder = cleanurl.split("/").filter(Boolean).pop();

            if (folder !== "songs") {
                try {
                    let infoFetch = await fetch(`http://127.0.0.1:3000/songs/${folder}/info.json`);
                    let infoResponse = await infoFetch.json();

                    cardcontainer.innerHTML += `<div class="card" data-folder="${folder}">
                        <svg width="38" height="38" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="24" cy="24" r="24" fill="#1DB954" />
                            <polygon points="19,15 19,33 33,24" fill="white" />
                        </svg>

                        <img src="songs/${folder}/cover.jpg" alt="image" width="100px">
                        <h2>${infoResponse.title}</h2>
                        <p>${infoResponse.description}</p>
                    </div>`;
                } catch (err) {
                    console.log(`Could not fetch info.json for folder: ${folder}`);
                }
            }
        }
    }

    // Card click event listener (Albums load hone ke baad attach)
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            let folder = item.currentTarget.dataset.folder;
            await getSongs(`songs/${folder}/`);
            if (songs.length > 0) {
                playmusic(songs[0]);
            }
        });
    });
}

// Main execution function
async function main() {
    // Initial folder load
    await getSongs("songs/ncs/");
    if (songs.length > 0) {
        playmusic(songs[0], true);
    }

    // Display albums dynamically
    await displayAlbums();

    // Event listener to songlist (Playlist item click)
    document.querySelector(".songlist").addEventListener("click", (event) => {
        const songItem = event.target.closest("li");
        if (!songItem) return;

        const track = songItem.querySelector(".info").textContent.trim();
        playmusic(track);
    });

    // Play/Pause button click
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "pause.svg";
        } else {
            currentSong.pause();
            play.src = "play.svg";
        }
    });

    // Time update event listener
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector("#songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)}/${secondsToMinutesSeconds(currentSong.duration)}`;
        document.querySelector(".circul").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    });

    // Seekbar click listener
    document.querySelector(".seekbaar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circul").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100;
    });

    // Previous song button listener
    previous.addEventListener("click", () => {
        let currentTrack = decodeURIComponent(currentSong.src.split(/[/\\]/).pop());
        let index = songs.indexOf(currentTrack);

        if ((index - 1) >= 0) {
            playmusic(songs[index - 1]);
        }
    });

    // Next song button listener
    next.addEventListener("click", () => {
        let currentTrack = decodeURIComponent(currentSong.src.split(/[/\\]/).pop());
        let index = songs.indexOf(currentTrack);

        if (index !== -1 && (index + 1) < songs.length) {
            playmusic(songs[index + 1]);
        }
    });

    // Volume range slider
    document.querySelector(".range input").addEventListener("input", e => {
        currentSong.volume = e.target.value / 100;
    });
}

main();