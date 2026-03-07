import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import multer from "multer"
import fs from "fs"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs"

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

const upload = multer({ dest: "uploads/" })

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

let resumeTextGlobal = ""

// -------------------------
// Resume Parsing
// -------------------------

app.post("/upload-resume", upload.single("resume"), async (req, res) => {

    try {

        const buffer = new Uint8Array(fs.readFileSync(req.file.path))

        const pdf = await getDocument({ data: buffer }).promise

        let text = ""

        for (let i = 1; i <= pdf.numPages; i++) {

            const page = await pdf.getPage(i)

            const content = await page.getTextContent()

            const strings = content.items.map(item => item.str)

            text += strings.join(" ") + "\n"

        }

        resumeTextGlobal = text

        res.json({ resumeText: text })

    } catch (err) {

        console.error("PDF ERROR:", err)

        res.status(500).json({ error: "Resume parsing failed" })

    }

})


// -------------------------
// AI Analysis
// -------------------------

app.post("/analyze", async (req, res) => {

    try {

        const { transcript } = req.body
        console.log("Transcript received:", transcript)

        if (!resumeTextGlobal) {

            return res.json({ analysis: "Upload resume first." })

        }

        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash"
        })

        const prompt = `
You are an AI interview assistant helping the INTERVIEWER.

Candidate Resume:
${resumeTextGlobal}

Ongoing Transcript:
${transcript}

Task: Give the interviewer short, actionable advice on what to ask next.

CRITICAL INSTRUCTIONS - YOU MUST OBEY:
- ONLY output a maximum of 3 bullet points.
- NEVER use more than 10 words per bullet point.
- NO intro sentences, NO outro sentences, NO explanations.
- ONLY bullet points. Extremely short.
`

        const result = await model.generateContent(prompt)

        const text = result.response.text()

        res.json({ analysis: text })

    } catch (err) {

        console.error("AI ERROR:", err)

        res.status(500).json({ error: "AI failed" })

    }

})


app.listen(3001, () => {
    console.log("Server running on port 3001")
})