const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const verifyClaim = require('./verifyClaim');
const getFinalVerdictFromGemini = require('./geminiFinalizer');
const fetchSerperResults = require('./utils/fetchSerperResults'); // make sure this path is correct

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post('/check', async (req, res) => {
  let { claim } = req.body;

  // ✅ Fix for [object Object] bug
  if (typeof claim !== 'string') {
    console.warn('⚠️ Claim was not a string. Converting to string.');
    claim = JSON.stringify(claim);
  }

  if (!claim || claim.trim() === '') {
    return res.status(400).json({ error: 'Claim is required.' });
  }

  try {
    console.log("✅ Received Claim:", claim);

    // Step 1: Run 3 checks
    const { googleResults, semanticResults, geminiResult } = await verifyClaim(claim);

    // Step 2: Fetch Serper search results
    const serperResults = await fetchSerperResults(claim);

    // Step 3: Format combined prompt for Gemini finalizer
    const combinedPrompt = `
You are a fact-checking assistant. Analyze the following sources for the claim: "${claim}".

1. Google Fact Check:
${JSON.stringify(googleResults, null, 2)}

2. Semantic Match:
${JSON.stringify(semanticResults, null, 2)}

3. Gemini Initial Check:
${JSON.stringify(geminiResult, null, 2)}

4. Serper News Search Results:
${JSON.stringify(serperResults, null, 2)}

Return a JSON object in this format:
{
  "verdict": "True / False / Partially True",
  "confidence": "High / Medium / Low",
  "score": 0-100,
  "explanation": "Short paragraph citing sources and reasoning"
}
`;

    // Step 4: Get final verdict from Gemini
    const finalResult = await getFinalVerdictFromGemini({
      claim,
      googleResults,
      semanticResults,
      serperResults,
      geminiResult
    });


    // Step 5: Return all results
    res.json({
      claim,
      sources: {
        google: googleResults,
        semantic: semanticResults,
        gemini: geminiResult,
        serper: serperResults
      },
      finalVerdict: finalResult
    });

  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
