"""NLP preprocessing helpers for emotion classification pipeline."""

from __future__ import annotations

import re
from typing import List


STOP_WORDS = {
    "a",
    "an",
    "the",
    "and",
    "or",
    "but",
    "to",
    "of",
    "for",
    "is",
    "are",
    "was",
    "were",
    "in",
    "on",
    "at",
    "it",
    "this",
    "that",
}


def clean_text(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"https?://\\S+", "", text)
    text = re.sub(r"[^a-z0-9\\s]", " ", text)
    text = re.sub(r"\\s+", " ", text)
    return text.strip()


def tokenize(text: str) -> List[str]:
    return [tok for tok in text.split(" ") if tok and tok not in STOP_WORDS]
