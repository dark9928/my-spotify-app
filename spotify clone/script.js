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
let songs;
let currFolder;
// get the song from server
async function getSongs(folder) {
    currFolder = folder;
    let a = await fetch(`${folder}`)
    let response = await a.text();
    
    let div1 = document.createElement("div")
    div1.innerHTML = response;

    let as = div1.getElementsByTagName("a")
    songs = []
    
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
        // songs.push(element.href.split(/[/\\]/).pop());
songs.push(element.href.split("%5C").pop());

            // songs.push(element.href.split("\\").pop());
        }
    }
  // Show all the songs in the playlist
    let songUL = document.querySelector(".songlist").getElementsByTagName("ul")[0]
    songUL.innerHTML = ""
    for (const song of songs) {
        songUL.innerHTML = songUL.innerHTML +  `<li class="listsong" >
                        <div>
                            <img src="music.svg" class="invert" alt="">
                            <div>
                                <div class="info">${song}</div>
                                <div>shiva</div>
                            </div>
                            <div>play now</div>
                            <img src="playreal.svg" class="playreal invert" alt="">
                        </div>
                    </li>`
    }

    if (songs.length === 0) {
        throw new Error(`No MP3 files found in /${folder}/`);
    }

    return songs;
}
//play the song 
const playmusic = (track, pause = false) => {
    if (!track) {
        console.error("No song was provided to playmusic");
        return;
    }

    currentSong.src = `${currFolder}${track}`
    
    if (!pause) {
        currentSong.play()

        play.src = "pause.svg"
    }

    document.querySelector("#songinfo1").innerHTML = track

    document.querySelector("#songtime").innerHTML = "00:00/00:00";

}

// 
async function displayAlbums(){
    let a = await fetch(`http://127.0.0.1:3000/songs`)
    let response = await a.text();
    
    let div1 = document.createElement("div")
    div1.innerHTML = response;

let anchors = div1.getElementsByTagName("a")
let cardcontainer = document.querySelector(".cardcontainer")
let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index]; 
   let decodeurl = decodeURIComponent(e.href)
    let cleanurl = decodeurl.replaceAll('\\','/')
    
    if(cleanurl.includes("/songs")){
        let folder = cleanurl.split("/").slice(-2)[0]

// get the metadata of folder
     let a = await fetch(`http://127.0.0.1:3000/songs/${folder}/info.json`)
    let response = await a.json();
    
    
  cardcontainer.innerHTML = cardcontainer.innerHTML +  `<div class="card" data-folder="${folder}">
                        <svg width="38" height="38" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                            <!-- Green Circle Background -->
                            <circle cx="24" cy="24" r="24" fill="#1DB954" />

                            <!-- White Play Triangle -->
                            <polygon points="19,15 19,33 33,24" fill="white" />
                        </svg>

                        <img src="songs/${folder}/cover.jpg"
                            alt="image" width="100px">
                        <h2>${response.title}</h2>
                        <p>${response.description}
                            </p>
                    </div>`
    }
}
// load the playlist whenever card is clicked
 Array.from(document.getElementsByClassName("card")).forEach(e => {
           e.addEventListener("click",async item=>{
          await getSongs(`songs/${item.currentTarget.dataset.folder}`)  
           })
  });

}


//main function

async function main() {

     await getSongs("songs/ncs/");
     playmusic(songs[0], true)
   await displayAlbums () 
    const trackName = decodeURIComponent(songs[0]);
    
    playmusic(`${trackName}`, true);



    
   // add event listner to playlist
    document.querySelector(".songlist").addEventListener("click", (event) => {
        const songItem = event.target.closest("li");
        if (!songItem) return;

        const track = songItem.querySelector(".info").textContent.trim();
        playmusic(track);
    });

    

    play.addEventListener("click", () => {
        if (currentSong.paused) {

            currentSong.play()
            play.src = "pause.svg"
        }
        else {

            currentSong.pause()
            play.src = "play.svg"
        }
    })
    currentSong.addEventListener("timeupdate", () => {
        // console.log(currentSong.currentTime,currentSong.duration)
        document.querySelector("#songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)}/${secondsToMinutesSeconds(currentSong.duration)}`
        document.querySelector(".circul").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%"
    })
    //add event listner to seekbaar 

    document.querySelector(".seekbaar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100
        document.querySelector(".circul").style.left = percent + "%"
        currentSong.currentTime = ((currentSong.duration) * percent) / 100
    })
    //add event listner to previous 
    previous.addEventListener("click", () => {
        console.log("previous clicked")
        
        let index = songs.indexOf(`http://127.0.0.1:3000/songs/${currentSong.src.split("/").pop()}`)
        
    
        if ((index - 1) >= 0) {
            playmusic(`${songs[index - 1].split("/").pop()}`)
        }
    })


    //add event listner to next
    next.addEventListener("click", () => {
        console.log("next clicked")
        console.log(currentSong.src)
        let index = songs.indexOf(currentSong.src.split("/").pop())
        console.log(index)
        if ((index + 1) < songs.length) {
            playmusic(`${songs[index + 1].split("/").pop()}`)
        }
    })
    //add event listener to volume range input
    document.querySelector(".range input").addEventListener("input", e => {
        currentSong.volume = e.target.value / 100
    })
// load the playlist whenever card is clicked
 Array.from(document.getElementsByClassName("card")).forEach(e => {
           e.addEventListener("click",async item=>{
          await getSongs(`songs/${item.currentTarget.dataset.folder}`)  
           })
  });
    
  

}

main()
// write a for loop








