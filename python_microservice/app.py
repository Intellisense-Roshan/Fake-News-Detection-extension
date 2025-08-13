from flask import Flask, request, jsonify
from flask_cors import CORS
from fetch_news import fetch_live_news
from semantic_check import compute_similarity

app = Flask(__name__)
CORS(app)

@app.route("/check", methods=["POST"])
def check():
    data = request.json
    claim = data.get("claim")

    if not claim:
        return jsonify({"error": "Claim is required"}), 400

    # Step 1: Fetch news for the claim
    news_articles = fetch_live_news(claim)

    # Step 2: Compare semantically
    top_matches = compute_similarity(claim, news_articles)

    return jsonify({
        "input_claim": claim,
        "match_found": len(top_matches) > 0,
        "matches": top_matches
    })

if __name__ == "__main__":
    app.run(port=8000)
