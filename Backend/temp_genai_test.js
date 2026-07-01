require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');
const { z } = require('zod');
const { zodToJsonSchema } = require('zod-to-json-schema');

const resume = process.env.TEST_RESUME || `Experienced software engineer with 5 years of backend development using Node.js, Express, and MongoDB. Built REST APIs, worked on authentication, and led cloud migration efforts.`;
const selfDescription = process.env.TEST_SELF_DESCRIPTION || `I specialize in building scalable backend systems, optimizing performance, and mentoring junior developers. I enjoy solving complex problems and improving code quality.`;
const jobDescription = process.env.TEST_JOB_DESCRIPTION || `Position: Backend Engineer
Responsibilities: Build and maintain APIs, improve system reliability, and collaborate with cross-functional teams.`;

const interviewReportSchema = z.object({
  matchScore: z.number(),
  technicalQuestions: z.array(z.object({question:z.string(),intention:z.string(),answer:z.string()})),
  behavioralQuestions: z.array(z.object({question:z.string(),intention:z.string(),answer:z.string()})),
  skillGaps: z.array(z.object({skill:z.string(),severity:z.enum(['low','medium','high'])})),
  preparationPlan: z.array(z.object({day:z.number(),focus:z.string(),tasks:z.array(z.string())})),
  title: z.string()
});

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY });

(async () => {
  try {
    const prompt = `You are an expert technical interviewer and career coach.

Analyze the following candidate profile and generate a professional interview preparation report.

Resume:
${resume}

Self Description:
${selfDescription}

Job Description:
${jobDescription}

Generate the report in the following format:

# Interview Readiness Report

## Match Score
Provide a score out of 100 and explain why.

## Profile Summary
Summarize the candidate's strengths and background.

## Strengths
List key strengths relevant to the role.

## Skill Gaps
Identify missing skills and explain their importance.

## Technical Interview Questions

For each question include:
- Question
- Why interviewer asks it
- Answer roadmap

Generate at least 8 questions.

## Behavioral Interview Questions

For each question include:
- Question
- Why interviewer asks it
- Answer roadmap

Generate at least 5 questions.

## Personalized Learning Roadmap

### High Priority
Topics to learn immediately.

### Medium Priority
Topics to strengthen.

### Low Priority
Nice-to-have skills.

## 7-Day Preparation Plan

Day 1:
Day 2:
...
Day 7:

## Final Recommendations

Provide actionable advice for improving interview performance.

Return the report as clean formatted text.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: zodToJsonSchema(interviewReportSchema)
      }
    });
    console.log('RESPONSE KEYS', Object.keys(response));
    console.log('RESPONSE TYPE', typeof response);
    console.log('RESPONSE TEXT', response.text);
    console.log('RESPONSE JSON', JSON.stringify(response.json, null, 2));
    console.log('RESPONSE OUTPUT', JSON.stringify(response.output, null, 2));
  } catch (err) {
    console.error('ERR', err);
  }
})();
