let user = 'spidermatsu'; 
let fmurl = 'https://lastfm-last-played.biancarosa.com.br/' + user + '/latest-song';

function updateSongInfo() {
    fetch(fmurl)
        .then(response => response.json())
        .then(json => {
            let track = json.track;
            let songInfo = `Last listened to: ${track.name} - ${track.artist['#text']}`;
            let albumArt = track.image[3]['#text']; // High-quality album art URL
            console.log(albumArt);

            let albumArtElement = document.getElementById('album-art');
            let songInfoElement = document.getElementById('song-info');

            songInfoElement.innerText = songInfo; // Update text

            if (albumArt) {
                albumArtElement.src = albumArt;
                albumArtElement.style.display = 'block'; 
            } else {
                albumArtElement.style.display = 'none'; 
            }
        })
        .catch(error => {
            document.getElementById('song-info').innerText = 'Error loading song';
            console.error('Error fetching song:', error);
        });
}

updateSongInfo();

setInterval(updateSongInfo, 20000);