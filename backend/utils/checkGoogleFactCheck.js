const axios = require('axios');

module.exports = async function checkGoogleFact(claim) {
  const url = `https://factchecktools.googleapis.com/v1alpha1/claims:search?query=${encodeURIComponent(
    claim
  )}&key=${process.env.GOOGLE_FACT_CHECK_API_KEY}`;

  const res = await axios.get(url);
  if (!res.data.claims || res.data.claims.length === 0) {
    return { found: false, message: 'No matching claims found.' };
  }

  return {
    found: true,
    claims: res.data.claims.map((c) => ({
      text: c.text,
      claimant: c.claimant,
      rating: c.claimReview?.[0]?.textualRating,
      publisher: c.claimReview?.[0]?.publisher.name,
    })),
  };
};
