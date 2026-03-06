import { useState } from "react"

function App() {

  const [resumeText, setResumeText] = useState("")
  const [transcript, setTranscript] = useState("")
  const [analysis, setAnalysis] = useState("")

  // ----------------------
  // Upload Resume
  // ----------------------

  const uploadResume = async (e) => {

    const file = e.target.files[0]

    const formData = new FormData()

    formData.append("resume", file)

    const res = await fetch("http://localhost:3001/upload-resume", {
      method: "POST",
      body: formData
    })

    const data = await res.json()

    setResumeText(data.resumeText)

  }

  // ----------------------
  // Start Listening
  // ----------------------

  const startListening = () => {

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    const recognition = new SpeechRecognition()

    recognition.continuous = true

    recognition.onresult = async (event) => {

      let fullTranscript = ""
      for (let i = 0; i < event.results.length; i++) {
        fullTranscript += event.results[i][0].transcript + " "
      }

      setTranscript(fullTranscript)

      if (fullTranscript.length > 20) {

        const res = await fetch("http://localhost:3001/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            transcript: fullTranscript
          })
        })

        const data = await res.json()

        setAnalysis(data.analysis)

      }

    }

    recognition.start()

  }


  // ----------------------
  // UI
  // ----------------------

  return (

    <div style={{
      maxWidth: "800px",
      margin: "auto",
      fontFamily: "Arial",
      padding: "40px"
    }}>

      <h1>AI Interview Copilot</h1>

      <hr />

      <h3>Upload Resume</h3>

      <input type="file" onChange={uploadResume} />

      <h3>Resume Preview</h3>

      <div style={{
        background: "#f5f5f5",
        padding: "10px",
        maxHeight: "200px",
        overflow: "auto"
      }}>
        {resumeText}
      </div>

      <hr />

      <button onClick={startListening} style={{
        padding: "10px 20px",
        fontSize: "16px"
      }}>
        Start Listening
      </button>

      <h3>Transcript</h3>

      <div style={{
        background: "#111",
        color: "white",
        padding: "10px"
      }}>
        {transcript}
      </div>

      <h3>AI Suggestions</h3>

      <div style={{
        background: "#e8f4ff",
        padding: "10px",
        minHeight: "120px"
      }}>
        {analysis}
      </div>

    </div>

  )

}

export default App