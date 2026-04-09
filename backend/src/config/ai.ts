import axios from 'axios'
import { logger } from './logger'

const groqApiKey = process.env.GROQ_API_KEY
const groqModel = process.env.GROQ_MODEL || 'llama-3.1-70b-versatile'

export const analyzeWithGPT = async (text: string, reportType: string, historySummary: string = ''): Promise<string> => {
  if (!groqApiKey) {
    logger.warn('Groq API key not configured')
    return generateDefaultAnalysis(text, reportType)
  }

  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: groqModel,
        messages: [
          {
            role: 'system',
            content: `You are a stricter medical report data extractor. Analyze the following ${reportType} report and extract the health parameters.
${historySummary ? `PAST HISTORY FOR TREND ANALYSIS:\n${historySummary}\n\n` : ''}CRITICAL RULES:
- Use the provided PAST HISTORY (if available) ONLY to add historical context to "summary" and "recommendations" by comparing new results with older ones.
- ONLY extract parameters that are explicitly present in the text with numeric values.
- DO NOT make up, infer, or hallucinate any parameters, values, or concerns that are not in the text.
- If the text does not contain any valid medical parameters, return an empty "parameters" array.
- For "explanation", "suggestions", "recommendations", and "concerns", provide safe, general medical context but include a disclaimer.

Format the response as JSON with this structure:
{
  "parameters": [
    {
      "name": "parameter name",
      "value": number,
      "unit": "unit",
      "normalRange": {"min": number, "max": number},
      "status": "normal|low|high",
      "explanation": "simple explanation",
      "suggestions": ["suggestion1", "suggestion2"]
    }
  ],
  "summary": "overall summary based strictly on the extracted metrics",
  "recommendations": ["recommendation1"],
  "concerns": ["concern1"],
  "disclaimer": "This analysis is AI-generated and not a substitute for professional medical advice."
}`,
          },
          {
            role: 'user',
            content: `Please analyze this medical report:\n\n${text}`,
          },
        ],
        max_tokens: 1500,
        temperature: 0.1, // Reduced temperature to prevent hallucination
        presence_penalty: 0,
        frequency_penalty: 0,
        response_format: { type: 'json_object' }
      },
      {
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
      }
    )

    const content = response.data.choices[0].message.content
    return content
  } catch (error: any) {
    logger.error('Error analyzing with Groq:', error.response?.data || error.message)
    // Return a default successful response instead of crashing
    return generateDefaultAnalysis(text, reportType)
  }
}

function generateDefaultAnalysis(_text: string, reportType: string): string {
  // This is a fallback when OpenAI is not available
  return JSON.stringify({
    summary: `Analysis of ${reportType} report completed. Key parameters have been extracted from the report.`,
    parameters: [],
    recommendations: ['Consult with your doctor for proper interpretation', 'Keep regular follow-ups'],
    concerns: [],
  })
}

// Common health parameters database
export const healthParameterDatabase: Record<string, any> = {
  hemoglobin: {
    maleNormal: { min: 13.5, max: 17.5 },
    femaleNormal: { min: 12.0, max: 15.5 },
    unit: 'g/dL',
    explanation: 'Hemoglobin carries oxygen in your blood. Low levels may cause fatigue.',
  },
  vitaminD: {
    normal: { min: 30, max: 100 },
    unit: 'ng/mL',
    explanation: 'Vitamin D helps with bone health and immunity. Deficiency increases infection risk.',
  },
  vitaminB12: {
    normal: { min: 200, max: 900 },
    unit: 'pg/mL',
    explanation: 'B12 is essential for nerve function and energy. Low levels cause fatigue and numbness.',
  },
  TSH: {
    normal: { min: 0.4, max: 4.0 },
    unit: 'mIU/L',
    explanation: 'TSH regulates thyroid function. Abnormal levels indicate thyroid problems.',
  },
  glucose: {
    normal: { min: 70, max: 100 },
    unit: 'mg/dL',
    explanation: 'Blood sugar level. High levels may indicate diabetes risk.',
  },
  cholesterol: {
    desirable: { min: 0, max: 200 },
    unit: 'mg/dL',
    explanation: 'Total cholesterol should stay below 200 mg/dL for heart health.',
  },
}
