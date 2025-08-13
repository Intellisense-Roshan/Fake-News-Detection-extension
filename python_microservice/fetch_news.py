import requests
import os
from dotenv import load_dotenv
load_dotenv()

SERPER_API_KEY = os.getenv("SERPER_API_KEY")

def fetch_live_news(query):
    url = "https://google.serper.dev/news"
    headers = {
        "X-API-KEY": SERPER_API_KEY,
        "Content-Type": "application/json"
    }
    payload = { "q": query }

    try:
        response = requests.post(url, json=payload, headers=headers)
        data = response.json()
        return data.get("news", [])  # list of articles
    except Exception as e:
        print("❌ News Fetch Error:", e)
        return []
