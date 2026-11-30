"""
Deterministic Mock Inference Engine for Fake News Detection.
Used when TensorFlow or model artifacts (model.keras, tokenizer.pkl, config.json) are not present.
Uses pure Python standard library — requires NO external dependencies.
Returns deterministic predictions and simulated attention highlights for demonstration.
"""

import re
import hashlib
from typing import Dict, Any, List

# Lexical cues often correlated with sensationalism/fake news headlines
SENSATIONAL_CUES = {
    "shocking", "bombshell", "unbelievable", "secret", "miracle", "cure",
    "conspiracy", "hoax", "leaked", "censored", "exposed", "scandal",
    "destroyed", "won't believe", "mind-blowing", "urgent", "must see",
    "hidden truth", "they don't want you to know", "banned", "classified",
    "mainstream media won't tell you", "proven false", "crisis actors"
}

# Lexical cues correlated with neutral, verifiable, authoritative reporting
CREDIBLE_CUES = {
    "according to", "reported", "spokesperson", "official", "statement",
    "confirmed", "study", "researchers", "published", "journal", "ministry",
    "department", "investigation", "reuters", "associated press", "evidence",
    "data shows", "announced", "briefing", "verified"
}

# Common English stopwords to receive minimal attention weight
STOPWORDS = {
    "a", "an", "the", "and", "or", "but", "if", "then", "else", "when",
    "at", "by", "for", "with", "about", "against", "between", "into",
    "through", "during", "before", "after", "above", "below", "to", "from",
    "up", "down", "in", "out", "on", "off", "over", "under", "again",
    "further", "then", "once", "here", "there", "all", "any", "both",
    "each", "few", "more", "most", "other", "some", "such", "no", "nor",
    "not", "only", "own", "same", "so", "than", "too", "very", "can",
    "will", "just", "should", "now", "is", "are", "was", "were", "be",
    "been", "being", "have", "has", "had", "do", "does", "did", "it",
    "its", "he", "she", "they", "we", "i", "you", "that", "this"
}


def compute_mock_prediction(text: str) -> Dict[str, Any]:
    """
    Computes a deterministic prediction and simulated attention weights for the given text.
    """
    clean_text = (text or "").strip()
    if not clean_text:
        return {
            "fakeProbability": 0.50,
            "label": "UNCERTAIN",
            "confidenceScore": 0.50,
            "attentionHighlights": [],
            "mockMode": True,
            "note": "Empty text provided"
        }

    lower_text = clean_text.lower()
    words = re.findall(r"\b[a-zA-Z0-9'-]+\b", clean_text)
    if not words:
        words = ["content"]

    # 1. Feature counts
    sensational_count = sum(1 for cue in SENSATIONAL_CUES if cue in lower_text)
    credible_count = sum(1 for cue in CREDIBLE_CUES if cue in lower_text)

    # 2. Capitalization and exclamation ratio
    all_caps_words = [w for w in words if len(w) > 2 and w.isupper()]
    caps_ratio = min(len(all_caps_words) / max(len(words), 1), 0.5)
    exclamation_count = clean_text.count("!")

    # 3. Deterministic hash variance (0.00 to 0.10) based on content
    text_hash = int(hashlib.md5(clean_text.encode("utf-8")).hexdigest()[:6], 16)
    hash_variance = (text_hash % 100) / 1000.0  # 0.000 to 0.099

    # 4. Base probability calculation
    # Starts at neutral 0.50
    score = 0.50 + (sensational_count * 0.12) - (credible_count * 0.14)
    score += (caps_ratio * 0.4) + min(exclamation_count * 0.04, 0.15)
    score += (hash_variance - 0.05)  # slight offset around center

    # Clamp probability safely between 0.05 and 0.95
    fake_prob = max(0.05, min(0.95, round(score, 4)))
    label = "FAKE" if fake_prob >= 0.50 else "REAL"
    confidence = round(max(fake_prob, 1.0 - fake_prob), 4)

    # 5. Compute simulated per-word attention highlights
    # Real BiLSTM with attention assigns weights to words based on importance
    raw_weights = []
    tokens = []

    for word in words[:150]:  # Limit to first 150 words for attention summary
        w_lower = word.lower()
        base_weight = 0.1
        if w_lower in STOPWORDS:
            base_weight = 0.02
        elif any(cue in w_lower for cue in SENSATIONAL_CUES):
            base_weight = 0.85
        elif any(cue in w_lower for cue in CREDIBLE_CUES):
            base_weight = 0.75
        elif word.isupper() and len(word) > 2:
            base_weight = 0.60
        elif len(word) > 6:
            base_weight = 0.30
        
        # Micro deterministic variation
        w_hash = (int(hashlib.md5(w_lower.encode("utf-8")).hexdigest()[:4], 16) % 50) / 500.0
        weight = base_weight + w_hash
        raw_weights.append(weight)
        tokens.append(word)

    # Softmax / normalize weights so sum is 1.0
    total_w = sum(raw_weights) or 1.0
    normalized_weights = [round(w / total_w, 5) for w in raw_weights]

    # Combine tokens and weights
    token_attentions = [
        {"token": token, "weight": weight}
        for token, weight in zip(tokens, normalized_weights)
    ]

    # Top highlighted words (sorted by highest attention weight)
    top_highlights = sorted(
        [t for t in token_attentions if t["token"].lower() not in STOPWORDS],
        key=lambda x: x["weight"],
        reverse=True
    )[:10]

    return {
        "fakeProbability": fake_prob,
        "label": label,
        "confidenceScore": confidence,
        "attentionHighlights": top_highlights,
        "tokenAttentions": token_attentions[:50],  # First 50 tokens for display
        "mockMode": True,
        "explanation": "Deterministic heuristic prediction (Mock Mode active). Install model artifacts in inference-service/artifacts/ to enable deep learning inference."
    }
