const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function analyzeWithGemini(claim) {
  try {
    const prompt = `
You are an AI language model designed to help with fact-checking.

A user made the following claim:

"${claim}"

Based on your general knowledge and reasoning, without referring to live data, give an initial judgment:
- Is this claim likely true, false, or unclear?
- Brief explanation why.

Respond ONLY in this JSON format:

\`\`\`json
{
  "verdict": "Likely True" | "Likely False" | "Unclear",
  "explanation": "Short explanation using common knowledge"
}
\`\`\`
`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const match = text.match(/```json([\s\S]*?)```/);
    if (match) {
      return JSON.parse(match[1].trim());
    }

    return JSON.parse(text);
  } catch (error) {
    console.error('Gemini Initial Analysis Error:', error.message);
    return {
      verdict: 'Unclear',
      explanation: 'Could not generate initial analysis.'
    };
  }
}

module.exports = analyzeWithGemini;