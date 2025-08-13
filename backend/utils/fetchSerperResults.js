const axios = require("axios");

const SERPER_API_KEY = "315f8c941f161453863f1d1603e477d64bf1fca6";

async function fetchSerperResults(claim) {
  try {
    const response = await axios.post(
      "https://google.serper.dev/news", // or /search
      { q: claim },
      {
        headers: {
          "X-API-KEY": SERPER_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    const results = response.data.news || response.data.organic || [];

    return results.map(item => ({
      title: item.title,
      snippet: item.snippet,
      link: item.link,
      date: item.date,
      source: item.source,
    }));
  } catch (error) {
    console.error("Error fetching Serper results:", error.message);
    return [];
  }
}

module.exports = fetchSerperResults;
