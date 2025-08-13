from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer("all-MiniLM-L6-v2")

def compute_similarity(claim, articles):
    if not articles:
        return []

    article_texts = [f"{a['title']} {a.get('snippet', '')}" for a in articles]
    article_embeddings = model.encode(article_texts, convert_to_tensor=True)
    claim_embedding = model.encode(claim, convert_to_tensor=True)

    similarities = util.cos_sim(claim_embedding, article_embeddings)[0]
    results = []

    for i, score in enumerate(similarities):
        score = round(float(score), 3)
        results.append({
            "title": articles[i]["title"],
            "link": articles[i]["link"],
            "snippet": articles[i].get("snippet", ""),
            "similarity": score
        })

    return sorted(results, key=lambda x: x["similarity"], reverse=True)[:5]
