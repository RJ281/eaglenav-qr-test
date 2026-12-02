// Reads the spoken message from #message in index.html.
// Update that paragraph along with the visible building and room.
const play = document.getElementById('play');
const stopButton = document.getElementById('stop');
const statusText = document.getElementById('status');
const speed = document.getElementById('speed');

let active = null;
let version = 0;

const supported =
    'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

function idle(message) {
    stopButton.disabled = true;
    play.textContent = '▶  Play room information';
    statusText.textContent = message;
    active = null;
}

if (!supported) {
    play.disabled = true;
    speed.disabled = true;
    statusText.textContent =
        'Speech playback is unavailable in this browser. Please read the room information above with your screen reader.';
}

play.addEventListener('click', () => {
    if (!supported) return;

    const run = ++version;

    window.speechSynthesis.cancel();
    active = new SpeechSynthesisUtterance(
        document.getElementById('message').textContent
    );
    active.lang = 'en-US';
    active.rate = Number(speed.value);
    active.onstart = () => {
        if (run === version) {
            statusText.textContent = 'Playing room information.';
        }
    };
    active.onend = () => {
        if (run === version) {
            idle('Message finished. Tap Play to hear it again.');
        }
    };
    active.onerror = () => {
        if (run === version) {
            idle(
                'Playback could not finish. Try Play again, or read the message above.'
            );
        }
    };

    stopButton.disabled = false;
    play.textContent = '↻  Replay room information';
    statusText.textContent = 'Starting speech…';
    window.speechSynthesis.speak(active);
});

stopButton.addEventListener('click', () => {
    version++;
    window.speechSynthesis.cancel();
    idle('Playback stopped. Tap Play to listen again.');
});

window.addEventListener('pagehide', () => {
    if (supported) {
        version++;
        window.speechSynthesis.cancel();
    }
});
