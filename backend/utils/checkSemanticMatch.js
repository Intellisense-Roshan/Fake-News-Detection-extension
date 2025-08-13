const axios = require('axios');

async function checkSemanticMatch(claim) {
  try {
    const response = await axios.post('http://localhost:8000/check', { claim });

    if (!response.data) {
      return {
        match_found: false,
        matches: []
      };
    }

    return {
      match_found: response.data.match_found,
      matches: response.data.matches
    };
  } catch (err) {
    console.error('Semantic match error:', err.message);
    return {
      match_found: false,
      matches: []
    };
  }
}

module.exports = checkSemanticMatch;