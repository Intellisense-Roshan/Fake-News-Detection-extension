import { useState } from "react";

function Popup() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheckNews = () => {
    setLoading(true);
    setResult(null);

    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      const tab = tabs[0];

      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ["content.js"],
        });

        chrome.tabs.sendMessage(tab.id, { type: "GET_SELECTED_TEXT" }, async (response) => {
          const selectedText = response?.selectedText?.trim();

          if (!selectedText) {
            setResult({ error: "⚠️ No text selected. Please highlight some text first." });
            setLoading(false);
            return;
          }

          try {
            const res = await fetch("http://localhost:5000/check", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ claim: selectedText }),
            });

            const data = await res.json();
            console.log("Response:", data);
            setResult({ claim: selectedText, ...data });
          } catch (err) {
            console.error(err);
            setResult({ error: "❌ Failed to reach verification server." });
          } finally {
            setLoading(false);
          }
        });
      } catch (err) {
        console.error("Injection error:", err);
        setResult({ error: "❌ Could not inject content script." });
        setLoading(false);
      }
    });
  };

  const getColor = (score) => {
    if (score >= 80) return "#28a745"; // Green
    if (score >= 50) return "#ffc107"; // Yellow
    return "#dc3545"; // Red
  };

  return (
    <div style={{
      width: "350px",
      padding: "20px",
      fontFamily: "Arial, sans-serif",
      backgroundColor: "#f4f4f4",
      borderRadius: "10px",
      boxSizing: "border-box"
    }}>
      <h1 style={{
        fontSize: "20px",
        marginBottom: "15px",
        color: "#333",
        textAlign: "center"
      }}>
        TruthLens 🔍
      </h1>

      {loading ? (
        <p>⏳ Analyzing claim...</p>
      ) : result?.error ? (
        <p style={{ color: "red" }}>{result.error}</p>
      ) : result?.finalVerdict ? (
        <div>
          <p><strong>🧾 Claim:</strong><br />"{result.claim}"</p>
          <p><strong>✅ Verdict:</strong> {result.finalVerdict.verdict}</p>
          <p><strong>🎯 Confidence:</strong> {result.finalVerdict.confidence}</p>

          <div style={{
            height: "10px",
            backgroundColor: "#ccc",
            borderRadius: "5px",
            overflow: "hidden",
            margin: "10px 0"
          }}>
            <div style={{
              width: `${result.finalVerdict.score}%`,
              backgroundColor: getColor(result.finalVerdict.score),
              height: "100%"
            }} />
          </div>

          <p><strong>📄 Explanation:</strong><br />{result.finalVerdict.explanation}</p>
        </div>
      ) : (
        <p>Click below to check a claim.</p>
      )}

      <button
        onClick={handleCheckNews}
        disabled={loading}
        style={{
          marginTop: "20px",
          padding: "10px",
          backgroundColor: loading ? "#6c757d" : "#007BFF",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          width: "100%",
          fontWeight: "bold",
          fontSize: "15px"
        }}
      >
        {loading ? "Checking..." : "Check News"}
      </button>
    </div>
  );
}

export default Popup;
