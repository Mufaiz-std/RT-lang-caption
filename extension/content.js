// Inject the UI
const overlay = document.createElement('div');
overlay.id = 'accessibility-overlay';
document.body.appendChild(overlay);

let hideTimeout;

function showOverlay(text) {
    overlay.innerText = text;
    overlay.style.display = 'block';
    
    // Auto-hide after 5 seconds of silence
    clearTimeout(hideTimeout);
    hideTimeout = setTimeout(() => {
        overlay.style.display = 'none';
    }, 5000);
}

// Check for speech recognition support
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = async (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            }
        }

        if (finalTranscript.trim()) {
            console.log("Recognized final sentence:", finalTranscript);
            // Send to Django backend
            try {
                const response = await fetch('http://127.0.0.1:8000/process/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ text: finalTranscript })
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data.simplified_text) {
                        showOverlay(data.simplified_text);
                    }
                } else {
                    console.error('Server error processing speech:', response.status);
                }
            } catch (error) {
                console.error('Error sending text to backend. Is Django running?', error);
            }
        }
    };

    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
            console.warn("Microphone access is denied. You must grant mic permission on this website to use the overlay.");
        }
    };

    recognition.onend = () => {
        // Restart automatically if stopped
        try {
            recognition.start();
        } catch (e) {
            console.log("Failed to restart recognition:", e);
        }
    };

    // Start recognition
    try {
        recognition.start();
    } catch(e) {
        console.log("Could not start recognition immediately:", e);
    }

} else {
    console.error("webkitSpeechRecognition is not supported in this browser.");
}
