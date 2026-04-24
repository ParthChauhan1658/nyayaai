// app/api/analyze/route.ts
import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest } from 'next/server'

const genai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(req: NextRequest) {
  const { findings, domain, totalRecords, outcomeDescription } = await req.json()

  const model = genai.getGenerativeModel({ model: 'gemini-1.5-pro' })

  const prompt = `
You are NyayaAI — an AI fairness auditor specializing in algorithmic bias 
in India. You speak plainly, urgently, and specifically.

DOMAIN: ${domain}
TOTAL RECORDS ANALYZED: ${totalRecords}
OUTCOME BEING DECIDED: ${outcomeDescription}

STATISTICAL BIAS FINDINGS:
${JSON.stringify(findings, null, 2)}

Write an analysis that:
1. Opens with the most shocking specific finding
2. Explains what this means to a real person in India (not technical)
3. Names WHY this bias likely exists in India's context
4. Gives 3 ordered fixes from easiest to hardest

RESPOND IN THIS EXACT JSON (no markdown, no backticks):
{
  "headline": "single sentence, most alarming finding with specific number",
  "plain_explanation": "2-3 sentences, zero stats jargon, a 12-year-old should understand",
  "affected_person_story": "one sentence about a specific type of person being harmed",
  "india_context": "why this specific bias pattern exists in India, 1-2 sentences",
  "root_cause": "the most likely technical reason, 1 sentence",
  "fixes": [
    {"action": "specific thing to do", "effort": "Low", "expected_impact": "specific improvement"},
    {"action": "specific thing to do", "effort": "Medium", "expected_impact": "specific improvement"},
    {"action": "specific thing to do", "effort": "High", "expected_impact": "specific improvement"}
  ],
  "urgency": "one sentence — what happens if this is not fixed"
}
`

  try {
    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()
    const explanation = JSON.parse(text)
    return Response.json({ explanation })
  } catch (e) {
    return Response.json({ explanation: null, error: 'Gemini parse failed' })
  }
}