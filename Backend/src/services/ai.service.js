const {GoogleGenAI} = require("@google/genai")
const {z} = require("zod")
const puppeteer = require("puppeteer")

const googleApiKey = process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENAI_API_KEY
const useMockAI = !googleApiKey
const ai = useMockAI
  ? null
  : new GoogleGenAI({ apiKey: googleApiKey })

const MODEL_CANDIDATES = [
  "gemini-2.5-flash",
  "gemini-1.5-pro",
  "gemini-1.5-large"
]

async function callGemini(contents) {
  if (!ai) {
    throw new Error("AI client is not configured")
  }

  let lastError = null
  for (const model of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          temperature: 0.1,
          maxOutputTokens: 4096,
          responseMimeType: "application/json"
        }
      })
      return response
    } catch (err) {
      lastError = err
      const status = err?.status || err?.sdkHttpResponse?.status
      if (status === 503 || status === 429) {
        console.warn(`callGemini: model ${model} unavailable, trying next candidate. status=${status}`)
        continue
      }
      throw err
    }
  }

  console.error("callGemini: all model candidates failed", lastError)
  throw lastError
}

const interviewReportSchema = z.object({
  matchScore: z.number(),
  technicalQuestions: z.array(z.object({
    question: z.string(),
    intention: z.string(),
    answer: z.string()
  })),
  behavioralQuestions: z.array(z.object({
    question: z.string(),
    intention: z.string(),
    answer: z.string()
  })),
  skillGaps: z.array(z.object({
    skill: z.string(),
    severity: z.enum(["low", "medium", "high"])
  })),
  preparationPlan: z.array(z.object({
    day: z.number(),
    focus: z.string(),
    tasks: z.array(z.string())
  })),
  title: z.string()
})

function extractJsonString(rawText) {
  if (!rawText || typeof rawText !== "string") return null

  let text = rawText.trim()

  if (text.startsWith("```")) {
    const endFence = text.indexOf("```", 3)
    if (endFence > 0) {
      text = text.slice(text.indexOf("\n", 3) + 1, endFence).trim()
    }
  }

  const firstBrace = text.indexOf("{")
  if (firstBrace < 0) return null

  let openBraces = 0
  let endIndex = -1
  for (let i = firstBrace; i < text.length; i++) {
    if (text[i] === "{") openBraces++
    if (text[i] === "}") {
      openBraces--
      if (openBraces === 0) {
        endIndex = i
        break
      }
    }
  }

  return endIndex >= 0 ? text.slice(firstBrace, endIndex + 1) : null
}

function safeParseJson(rawText) {
  if (!rawText || typeof rawText !== "string") return null

  const trimmed = rawText.trim()
  try {
    return JSON.parse(trimmed)
  } catch (_err) {
    const jsonText = extractJsonString(trimmed)
    if (!jsonText) return null
    try {
      return JSON.parse(jsonText)
    } catch (err) {
      console.error("safeParseJson parse error:", err)
      return null
    }
  }
}

function normalizeTextArray(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null
      return {
        question: String(item.question ?? item.q ?? item.prompt ?? "").trim(),
        intention: String(item.intention ?? item.intent ?? item.purpose ?? "").trim(),
        answer: String(item.answer ?? item.response ?? item.solution ?? "").trim()
      }
    })
    .filter((item) => item && item.question && item.answer)
}

function normalizeSkillGaps(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null
      return {
        skill: String(item.skill ?? item.name ?? item.area ?? "").trim(),
        severity: String(item.severity ?? item.level ?? "").trim().toLowerCase()
      }
    })
    .filter((item) => item && item.skill && ["low", "medium", "high"].includes(item.severity))
}

function normalizePreparationPlan(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null
      const tasks = Array.isArray(item.tasks)
        ? item.tasks.map((task) => String(task).trim()).filter(Boolean)
        : typeof item.tasks === "string"
        ? item.tasks.split(/[\r\n,]+/).map((task) => task.trim()).filter(Boolean)
        : []
      return {
        day: Number(item.day ?? item.dayNumber ?? item.day_no ?? 0),
        focus: String(item.focus ?? item.topic ?? item.area ?? "").trim(),
        tasks
      }
    })
    .filter((item) => item && item.day > 0 && item.focus)
}

function normalizeInterviewReport(parsed, fallbackTitle) {
  if (!parsed || typeof parsed !== "object") return null

  const report = {
    title: String(parsed.title ?? parsed.report_title ?? parsed.jobTitle ?? parsed.job_title ?? parsed.reportTitle ?? fallbackTitle ?? "Interview Report").trim(),
    matchScore: Number(parsed.matchScore ?? parsed.match_score ?? parsed.score ?? parsed.match ?? 0),
    technicalQuestions: normalizeTextArray(parsed.technicalQuestions ?? parsed.technical_questions ?? parsed.technical ?? parsed.questions ?? []),
    behavioralQuestions: normalizeTextArray(parsed.behavioralQuestions ?? parsed.behavioral_questions ?? parsed.behavioral ?? parsed.behavioralQuestions ?? []),
    skillGaps: normalizeSkillGaps(parsed.skillGaps ?? parsed.skill_gaps ?? parsed.gaps ?? parsed.skills ?? []),
    preparationPlan: normalizePreparationPlan(parsed.preparationPlan ?? parsed.preparation_plan ?? parsed.plan ?? parsed.prepPlan ?? []),
  }

  const validation = interviewReportSchema.safeParse(report)
  return validation.success ? validation.data : null
}

async function generateInterviewReport({resume, selfDescription, jobDescription}) {
  const mockResponse = {
    matchScore: 78,
    technicalQuestions: [
      {
        question: "Describe a system you built end-to-end and the architecture decisions you made.",
        intention: "Evaluate system design, tradeoffs, and technical ownership.",
        answer: "Outline the architecture, explain why you chose specific technologies, and discuss how you ensured scalability, reliability, and maintainability."
      },
      {
        question: "How did you optimize performance in a previous backend service?",
        intention: "Verify understanding of profiling, bottlenecks, and optimization techniques.",
        answer: "Describe the problem, the metrics you measured, and the concrete changes you made to improve throughput or latency."
      },
      {
        question: "Explain how you would design an API for user authentication.",
        intention: "Assess API design and security awareness.",
        answer: "Cover endpoint design, token handling, password storage, and protections like rate limiting and CSRF mitigation."
      },
      {
        question: "What strategies do you use for cloud deployment and monitoring?",
        intention: "Understand cloud experience and operational readiness.",
        answer: "Speak about deployment pipelines, observability tools, alerting, and how you respond to incidents."
      }
    ],
    behavioralQuestions: [
      {
        question: "Tell me about a time you led a project with tight deadlines.",
        intention: "Assess planning, collaboration, and delivery under pressure.",
        answer: "Explain the goal, how you prioritized work, coordinated the team, and what the outcome was."
      },
      {
        question: "Describe when you had to learn a new technology quickly.",
        intention: "Measure adaptability and growth mindset.",
        answer: "Discuss how you learned, what resources you used, and how you applied the new knowledge effectively."
      },
      {
        question: "How do you handle disagreements with stakeholders or team members?",
        intention: "Evaluate communication and conflict resolution skills.",
        answer: "Share a specific example, focus on listening, finding common ground, and reaching a good solution."
      },
      {
        question: "Give an example of when you improved an existing process.",
        intention: "Check for continuous improvement and initiative.",
        answer: "Explain the process, why it needed improvement, and the impact of your changes."
      }
    ],
    skillGaps: [
      { skill: "System design", severity: "medium" },
      { skill: "Cloud infrastructure", severity: "medium" },
      { skill: "Test automation", severity: "low" }
    ],
    preparationPlan: [
      { day: 1, focus: "Review role requirements and resume alignment.", tasks: ["Map job requirements to your experience", "Prepare specific examples for each key skill", "Refine your career story"] },
      { day: 2, focus: "Practice system design and architecture questions.", tasks: ["Sketch service designs for common problems", "Explain tradeoffs for each design", "Review scaling and reliability patterns"] },
      { day: 3, focus: "Review backend fundamentals and coding patterns.", tasks: ["Practice API design and data modeling", "Review database indexing and queries", "Study error handling and logging best practices"] },
      { day: 4, focus: "Prepare behavioral stories and communication.", tasks: ["Write STAR-format answers for 4 examples", "Practice concise storytelling", "Review conflict resolution and leadership examples"] }
    ],
    title: jobDescription.split("\n").find(Boolean)?.replace(/^Position:\s*/i, "")?.slice(0, 120) || "Interview Report"
  }

  if (useMockAI) {
    return mockResponse
  }

  const fallbackTitle = jobDescription.split("\n").find(Boolean)?.replace(/^Position:\s*/i, "")?.slice(0, 120) || "Interview Report"

  try {
    const prompt = `Generate an interview report for a candidate with the following details. Return only a JSON object, no markdown, no explanation, and no extra text. The JSON must include: title, matchScore, technicalQuestions, behavioralQuestions, skillGaps, preparationPlan.\n\nResume:\n${resume}\n\nSelf Description:\n${selfDescription}\n\nJob Description:\n${jobDescription}\n\ntechnicalQuestions and behavioralQuestions should each be arrays of objects with question, intention, and answer. skillGaps should be an array of objects with skill and severity (low/medium/high). preparationPlan should be an array of objects with day, focus, and tasks.\n`;

    const response = await callGemini(prompt)
    const parsed = safeParseJson(response.text)
    const normalized = normalizeInterviewReport(parsed, fallbackTitle)

    if (normalized && normalized.technicalQuestions.length >= 4 && normalized.behavioralQuestions.length >= 4 && normalized.preparationPlan.length >= 4) {
      return normalized
    }

    console.warn("generateInterviewReport: AI output could not be normalized, falling back to mock response. responseText=", response.text)
    return mockResponse
  } catch (err) {
    console.error("generateInterviewReport AI error:", err)
    return mockResponse
  }
}

async function generatePdfFromHtml(htmlContent) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  })
  const page = await browser.newPage()
  await page.setContent(htmlContent, { waitUntil: "networkidle0" })

  const pdfBuffer = await page.pdf({
    format: "A4",
    margin: {
      top: "20mm",
      bottom: "20mm",
      left: "15mm",
      right: "15mm"
    }
  })

  await browser.close()
  return pdfBuffer
}

async function generateResumePdf({resume, selfDescription, jobDescription}) {
  const fallbackHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Resume</title></head><body><h1>Resume</h1><p>${resume}</p><p>${selfDescription}</p><p>${jobDescription}</p></body></html>`

  const prompt = `Generate a resume for a candidate with the following details. Return only valid JSON with a single field \"html\" containing the resume HTML content. Do not include markdown or extra text.\n\nResume:\n${resume}\n\nSelf Description:\n${selfDescription}\n\nJob Description:\n${jobDescription}\n`;

  if (useMockAI) {
    return generatePdfFromHtml(fallbackHtml)
  }

  try {
    const response = await callGemini(prompt)
    const parsed = safeParseJson(response.text)
    if (parsed && typeof parsed.html === "string") {
      return await generatePdfFromHtml(parsed.html)
    }

    console.warn("generateResumePdf: AI output could not be parsed, falling back to static HTML.", response.text)
    return await generatePdfFromHtml(fallbackHtml)
  } catch (err) {
    console.error("generateResumePdf AI error:", err)
    return await generatePdfFromHtml(fallbackHtml)
  }
}

module.exports = {generateInterviewReport, generateResumePdf}
