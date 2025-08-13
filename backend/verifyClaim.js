const checkGoogleFactCheck = require('./utils/checkGoogleFactCheck');
const checkSemanticMatch = require('./utils/checkSemanticMatch');
const analyzeWithGemini = require('./utils/analyzeWithGemini');

async function verifyClaim(claim) {
  // Step 1: Google Fact Check API
  const googleResults = await checkGoogleFactCheck(claim);

  // Step 2: Semantic Match (to live news using your Flask microservice)
  const semanticResults = await checkSemanticMatch(claim); // Sends claim to http://localhost:8000/check

  // Step 3: Gemini final summarizer
  const geminiResult = await analyzeWithGemini({
    claim,
    googleResults,
    semanticResults
  });

  return {
    claim,
    googleResults,
    semanticResults,
    geminiResult
  };
}

module.exports = verifyClaim;