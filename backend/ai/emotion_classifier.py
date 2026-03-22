"""Rule-based emotion classifier with explainable score output."""

from __future__ import annotations

from collections import defaultdict
from typing import Dict, List, Tuple


EMOTION_LEXICON = {
    "happy": {"joy", "grateful", "excited", "great", "awesome", "content", "hopeful", "proud", "smile"},
    "sad": {"sad", "down", "cry", "hurt", "lonely", "empty", "tired", "broken", "grief"},
    "stressed": {"stress", "anxious", "panic", "overwhelmed", "pressure", "deadline", "burnout", "worry"},
    "angry": {"angry", "mad", "furious", "annoyed", "irritated", "upset", "rage"},
    "calm": {"calm", "peaceful", "steady", "balanced", "relaxed", "grounded"},
}


def classify_emotion(tokens: List[str]) -> Tuple[str, Dict[str, int]]:
    scores: Dict[str, int] = defaultdict(int)
    for token in tokens:
        for emotion, words in EMOTION_LEXICON.items():
            if token in words:
                scores[emotion] += 1

    if not scores:
        return "neutral", {"neutral": 1}

    sorted_scores = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    emotion = sorted_scores[0][0]
    return emotion, dict(scores)
