const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function getFinalVerdictFromGemini({ claim, googleResults, semanticResults, serperResults, geminiResult }) {
  try {
    const prompt = `
You are a fact-checking assistant. A user made the following claim:

CLAIM: "${claim}"

Below are the results from multiple verification engines:

1. 🔍 Google Fact Check Results:
${JSON.stringify(googleResults, null, 2)}

2. 🧠 Semantic Similarity Results:
${JSON.stringify(semanticResults, null, 2)}

3. 🌐 Serper News Results:
${JSON.stringify(serperResults, null, 2)}

NOTE: The Serper News Results include the most recent and credible web articles from news sources like Times of India, The Verge, etc. These are real-time updates and should be considered highly reliable, especially when Google Fact Check does not have matching results. If Serper clearly supports the claim across multiple sources, treat that as strong evidence.

4. 🤖 Gemini Initial Analysis:
${JSON.stringify(geminiResult, null, 2)}

Your task is to analyze and combine the above evidence to determine the factual accuracy of the claim.

Return the result **only** in the following JSON format:
\`\`\`json
{
  "verdict": "True" | "False" | "Partially True",
  "confidence": "High" | "Medium" | "Low",
  "score": 0-100,
  "explanation": "Short paragraph citing sources and reasoning"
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
    console.error('Gemini Finalizer Error:', error.message);
    return {
      verdict: 'Unknown',
      confidence: 'Low',
      score: 0,
      explanation: 'Failed to analyze due to internal error.'
    };
  }
}

module.exports = getFinalVerdictFromGemini;