const recognition =
    new webkitSpeechRecognition()

recognition.continuous = false

recognition.lang = "en-GB"

let speaking = false

function startListening() {

    recognition.start()
}

recognition.onresult = async function(event) {

    let transcript =
        event.results[0][0].transcript

    document.getElementById("prompt").value =
        transcript

    sendPrompt()
}

async function sendPrompt() {

    let prompt =
        document.getElementById("prompt").value

    let responseDiv =
        document.getElementById("response")

    responseDiv.innerHTML = ""

    const response = await fetch(
        `https://blush-fondly-unaligned.ngrok-free.dev/ask?prompt=${encodeURIComponent(prompt)}`
    )

    const reader = response.body.getReader()

    const decoder = new TextDecoder()

    let fullText = ""

    let speechBuffer = ""

    while (true) {

        const { done, value } =
            await reader.read()

        if (done) break

        const chunk =
            decoder.decode(value)

        fullText += chunk

        speechBuffer += chunk

        responseDiv.innerHTML = fullText

        // Speak sentence chunks live
        if (
            speechBuffer.includes(".") ||
            speechBuffer.includes("!") ||
            speechBuffer.includes("?")
        ) {

            speak(speechBuffer)

            speechBuffer = ""
        }
    }

    // Speak remaining text
    if (speechBuffer.trim() !== "") {

        speak(speechBuffer)
    }
}

function speak(text) {

    if (!text.trim()) return

    const speech =
        new SpeechSynthesisUtterance(text)

    // Try to find British voice
    const voices =
        window.speechSynthesis.getVoices()

    const britishVoice =
        voices.find(
            voice =>
                voice.lang.includes("en-GB")
        )

    if (britishVoice) {

        speech.voice = britishVoice
    }

    speech.rate = 1.05

    speech.pitch = 0.95

    speech.volume = 1

    window.speechSynthesis.speak(speech)
}
