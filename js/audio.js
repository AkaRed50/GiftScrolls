const bgAudio = new Audio(AUDIO_SRC);
bgAudio.loop = true;
bgAudio.volume = 0.1;

const audioToggle = document.getElementById('audioToggle');

// Sync circular button state with audio playback
function syncAudioUi(playing) {
    if (!audioToggle) return;
    audioToggle.classList.toggle('is-playing', playing);
    audioToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
}

function setAudioPlaying(play) {
    if (play) {
        bgAudio.play().then(() => {
            syncAudioUi(true);
        }).catch(() => {
            syncAudioUi(false);
        });
    } else {
        bgAudio.pause();
        syncAudioUi(false);
    }
}

function initAudio() {
    if (!audioToggle) return;

    audioToggle.addEventListener('click', () => {
        setAudioPlaying(bgAudio.paused);
    });

    bgAudio.addEventListener('pause', () => syncAudioUi(false));
    bgAudio.addEventListener('play', () => syncAudioUi(true));
}

initAudio();