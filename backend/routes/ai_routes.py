"""AI-related routes: emotion analysis, response generation, music recommendation."""

from __future__ import annotations

from flask import Blueprint, jsonify, request

from ai.emotion_classifier import classify_emotion
from ai.llm_service import generate_empathetic_response
from ai.nlp import clean_text, tokenize
from ai.spotify_service import recommend_playlist
from database import local_store
from database.db import execute
from database.user_bootstrap import ensure_user_row
from security.auth import require_auth

ai_bp = Blueprint("ai", __name__)


@ai_bp.post("/analyze-emotion")
@require_auth
def analyze_emotion():
    body = request.get_json(silent=True) or {}
    text = (body.get("text") or "").strip()
    if not text:
        return jsonify({"error": "Text is required"}), 400

    cleaned = clean_text(text)
    tokens = tokenize(cleaned)
    emotion, scores = classify_emotion(tokens)
    return jsonify({"emotion": emotion, "scores": scores})


@ai_bp.post("/generate-response")
@require_auth
def generate_response():
    body = request.get_json(silent=True) or {}
    text = (body.get("text") or "").strip()
    emotion = (body.get("emotion") or "neutral").strip().lower()

    if not text:
        return jsonify({"error": "Text is required"}), 400

    response = generate_empathetic_response(text, emotion, memory=body.get("memory") or [])

    try:
        ensure_user_row(request.user["id"], request.user.get("email"))
        execute(
            """
            INSERT INTO ai_responses (user_id, prompt_text, detected_emotion, response_text)
            VALUES (%s, %s, %s, %s)
            """,
            (request.user["id"], text, emotion, response),
        )
    except Exception:
        local_store.add_ai_response(request.user["id"], text, emotion, response)

    return jsonify({"response": response})


@ai_bp.post("/recommend-music")
@require_auth
def recommend_music():
    body = request.get_json(silent=True) or {}
    emotion = (body.get("emotion") or "neutral").strip().lower()
    recommendation = recommend_playlist(emotion)
    return jsonify(recommendation)
