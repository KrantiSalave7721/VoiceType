
// =====================================
// 1. SELECT HTML ELEMENTS
// =====================================

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const stopBtn = document.getElementById("stopBtn");

const output = document.getElementById("output");
const language = document.getElementById("language");

const status = document.getElementById("status");
const micCircle = document.getElementById("micCircle");

const micTitle = document.getElementById("micTitle");
const micDescription = document.getElementById("micDescription");

const wordCount = document.getElementById("wordCount");
const charCount = document.getElementById("charCount");

const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");


// =====================================
// 2. SPEECH RECOGNITION SETUP
// =====================================

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;

let isListening = false;
let isPaused = false;
let shouldListen = false;

let finalTranscript = "";

// Current recognition session results
let sessionFinalTranscript = "";
let sessionInterimTranscript = "";


// =====================================
// 3. CHECK BROWSER SUPPORT
// =====================================

if (!SpeechRecognition) {

    startBtn.disabled = true;

    status.textContent = "Not Supported";
    micTitle.textContent = "Browser Not Supported";

    micDescription.textContent =
        "Please use Google Chrome or Microsoft Edge.";

} else {

    recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language.value;


    // =====================================
    // 4. SPEECH RECOGNITION START
    // =====================================

    recognition.onstart = function() {

        isListening = true;

        status.textContent = "Listening...";
        micTitle.textContent = "Listening to Your Voice";

        micDescription.textContent =
            "Speak now. Your words will appear below.";

        updateControls();
    };


    // =====================================
    // 5. SPEECH RESULT
    // =====================================

    recognition.onresult = function(event) {

        // Rebuild results for this session.
        // This prevents previously received results
        // from being appended repeatedly.

        let finalText = "";
        let interimText = "";

        for (let i = 0; i < event.results.length; i++) {

            const transcript =
                event.results[i][0].transcript;

            if (event.results[i].isFinal) {

                finalText += transcript + " ";

            } else {

                interimText += transcript;
            }
        }

        sessionFinalTranscript = finalText;
        sessionInterimTranscript = interimText;

        output.value =
            finalTranscript +
            sessionFinalTranscript +
            sessionInterimTranscript;

        updateCounter();
    };


    // =====================================
    // 6. HANDLE SPEECH ERRORS
    // =====================================

    recognition.onerror = function(event) {

        console.error("Speech Error:", event.error);

        if (
            event.error === "not-allowed" ||
            event.error === "service-not-allowed"
        ) {

            shouldListen = false;
            isListening = false;
            isPaused = false;

            status.textContent =
                "Microphone Permission Denied";

            micTitle.textContent =
                "Permission Required";

            micDescription.textContent =
                "Allow microphone access in browser settings.";

        } else if (event.error === "audio-capture") {

            shouldListen = false;
            isListening = false;

            status.textContent = "Microphone Not Found";

        } else if (event.error === "no-speech") {

            status.textContent = "No Speech Detected";

        } else if (event.error !== "aborted") {

            status.textContent = "Speech Recognition Error";
        }

        updateControls();
    };


    // =====================================
    // 7. WHEN RECOGNITION ENDS
    // =====================================

    recognition.onend = function() {

        // Save completed session results once.
        finalTranscript += sessionFinalTranscript;

        sessionFinalTranscript = "";
        sessionInterimTranscript = "";

        output.value = finalTranscript;

        updateCounter();

        if (shouldListen) {

            try {

                recognition.start();

            } catch (error) {

                console.log("Recognition restart:", error);

            }

        } else {

            isListening = false;

            if (!isPaused) {

                status.textContent = "Stopped";
                micTitle.textContent = "Voice Typing Stopped";

                micDescription.textContent =
                    "Click the microphone to start again.";
            }

            updateControls();
        }
    };

}


// =====================================
// 8. START VOICE TYPING
// =====================================

startBtn.addEventListener("click", function() {

    if (!recognition || isListening) return;

    finalTranscript = output.value;

    sessionFinalTranscript = "";
    sessionInterimTranscript = "";

    shouldListen = true;
    isPaused = false;

    recognition.lang = language.value;

    try {

        recognition.start();

    } catch (error) {

        shouldListen = false;

        status.textContent = "Unable to Start";

        console.error(error);

        updateControls();
    }

});


// =====================================
// 9. PAUSE AND RESUME
// =====================================

pauseBtn.addEventListener("click", function() {

    if (!recognition) return;

    // PAUSE
    if (isListening) {

        shouldListen = false;
        isPaused = true;

        status.textContent = "Paused";
        micTitle.textContent = "Voice Typing Paused";

        micDescription.textContent =
            "Click Resume to continue.";

        recognition.stop();

        updateControls();

    }

    // RESUME
    else if (isPaused) {

        shouldListen = true;
        isPaused = false;

        recognition.lang = language.value;

        try {

            recognition.start();

        } catch (error) {

            shouldListen = false;
            isPaused = true;

            status.textContent = "Unable to Resume";

            console.error(error);

            updateControls();
        }
    }

});


// =====================================
// 10. STOP VOICE TYPING
// =====================================

stopBtn.addEventListener("click", function() {

    if (!recognition) return;

    shouldListen = false;
    isPaused = false;

    if (isListening) {

        recognition.stop();

    } else {

        status.textContent = "Stopped";

        micTitle.textContent = "Voice Typing Stopped";

        micDescription.textContent =
            "Click the microphone to start again.";
    }

    updateControls();

});


// =====================================
// 11. UPDATE BUTTONS
// =====================================

function updateControls() {

    startBtn.disabled = isListening;

    pauseBtn.disabled =
        !isListening && !isPaused;

    stopBtn.disabled =
        !isListening && !isPaused;

    pauseBtn.textContent =
        isPaused ? "▶ Resume" : "⏸ Pause";

    micCircle.classList.toggle(
        "active",
        isListening
    );

}


// =====================================
// 12. WORD AND CHARACTER COUNTER
// =====================================

function updateCounter() {

    const text = output.value.trim();

    const words = text
        ? text.split(/\s+/).length
        : 0;

    const characters = output.value.length;

    wordCount.textContent = words + " Words";

    charCount.textContent =
        characters + " Characters";
}


// =====================================
// 13. MANUAL TEXT INPUT
// =====================================

output.addEventListener("input", function() {

    if (!isListening && !isPaused) {

        finalTranscript = output.value;

    }

    updateCounter();

});


// =====================================
// 14. CLEAR TEXT
// =====================================

clearBtn.addEventListener("click", function() {

    output.value = "";

    finalTranscript = "";
    sessionFinalTranscript = "";
    sessionInterimTranscript = "";

    updateCounter();

});


// =====================================
// 15. COPY TEXT
// =====================================

copyBtn.addEventListener("click", async function() {

    const text = output.value;

    if (!text.trim()) {

        alert("Please enter or speak some text first.");

        return;
    }

    try {

        await navigator.clipboard.writeText(text);

        alert("Text copied successfully!");

    } catch (error) {

        output.select();

        const copied = document.execCommand("copy");

        alert(
            copied
                ? "Text copied successfully!"
                : "Unable to copy text."
        );
    }

});


// =====================================
// 16. DOWNLOAD TEXT FILE
// =====================================

downloadBtn.addEventListener("click", function() {

    const text = output.value;

    if (!text.trim()) {

        alert("No text available to download.");

        return;
    }

    const blob = new Blob(
        ["\uFEFF" + text],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "voice-typing-text.txt";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

});


// =====================================
// 17. CHANGE LANGUAGE
// =====================================

language.addEventListener("change", function() {

    if (isListening || isPaused) {

        alert("Please stop before changing language.");

        language.value = recognition.lang;

        return;
    }

    if (recognition) {

        recognition.lang = language.value;

    }

});


// =====================================
// 18. INITIALIZE APPLICATION
// =====================================

updateCounter();

updateControls();

console.log("Voice Typing Application Loaded!");
