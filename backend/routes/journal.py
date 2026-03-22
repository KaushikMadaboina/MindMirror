"""Journal and mood routes."""

from __future__ import annotations

from datetime import datetime

from flask import Blueprint, jsonify, request

from ai.emotion_classifier import classify_emotion
from ai.nlp import clean_text, tokenize
from database import local_store
from database.db import execute, fetch_all, fetch_one
from database.user_bootstrap import ensure_user_row
from security.auth import require_auth
from security.crypto import decrypt_text, encrypt_text

journal_bp = Blueprint("journal", __name__)


@journal_bp.post("/journals")
@require_auth
def create_or_update_journal():
    body = request.get_json(silent=True) or {}
    text = (body.get("text") or "").strip()
    tags = body.get("tags") or []
    entry_id = body.get("entry_id")

    if not text:
        return jsonify({"error": "Journal text is required"}), 400

    cleaned = clean_text(text)
    tokens = tokenize(cleaned)
    emotion, scores = classify_emotion(tokens)

    encrypted = encrypt_text(text)
    user_id = request.user["id"]
    try:
        ensure_user_row(user_id, request.user.get("email"))

        if entry_id:
            row = fetch_one(
                """
                UPDATE journals
                SET encrypted_text = %s, detected_emotion = %s, tags = %s, updated_at = NOW()
                WHERE id = %s AND user_id = %s
                RETURNING id, detected_emotion, created_at, updated_at
                """,
                (encrypted, emotion, tags, entry_id, user_id),
            )
        else:
            row = fetch_one(
                """
                INSERT INTO journals (user_id, encrypted_text, detected_emotion, tags)
                VALUES (%s, %s, %s, %s)
                RETURNING id, detected_emotion, created_at, updated_at
                """,
                (user_id, encrypted, emotion, tags),
            )

        execute(
            """
            INSERT INTO mood_logs (user_id, mood_score, detected_emotion, source, logged_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (
                user_id,
                _emotion_to_score(emotion),
                emotion,
                "journal",
                datetime.utcnow(),
            ),
        )
    except Exception:
        # Local fallback preserves core journaling flows if Postgres is unavailable.
        local_entry = local_store.upsert_journal(user_id, text, emotion, tags, entry_id=entry_id)
        local_store.add_mood_log(user_id, _emotion_to_score(emotion), emotion, "journal")
        row = {
            "id": local_entry["id"],
            "detected_emotion": local_entry["detected_emotion"],
            "created_at": local_entry["created_at"],
            "updated_at": local_entry["updated_at"],
        }

    return jsonify({"entry": row, "emotion_scores": scores})


@journal_bp.get("/journal-history")
@require_auth
def get_journal_history():
    user_id = request.user["id"]
    q = request.args.get("q", "").strip().lower()
    emotion = request.args.get("emotion", "").strip().lower()

    result = []
    try:
        rows = fetch_all(
            """
            SELECT id, encrypted_text, detected_emotion, tags, created_at, updated_at
            FROM journals
            WHERE user_id = %s
            ORDER BY created_at DESC
            LIMIT 200
            """,
            (user_id,),
        )

        for row in rows:
            text = decrypt_text(row["encrypted_text"])
            if q and q not in text.lower():
                continue
            if emotion and row["detected_emotion"] != emotion:
                continue

            result.append(
                {
                    "id": row["id"],
                    "text": text,
                    "detected_emotion": row["detected_emotion"],
                    "tags": row["tags"],
                    "created_at": row["created_at"],
                    "updated_at": row["updated_at"],
                }
            )
    except Exception:
        for row in local_store.list_journals(user_id):
            text = row.get("text", "")
            if q and q not in text.lower():
                continue
            if emotion and row.get("detected_emotion") != emotion:
                continue

            result.append(
                {
                    "id": row.get("id"),
                    "text": text,
                    "detected_emotion": row.get("detected_emotion"),
                    "tags": row.get("tags", []),
                    "created_at": row.get("created_at"),
                    "updated_at": row.get("updated_at"),
                }
            )

    return jsonify({"items": result})


@journal_bp.post("/mood-log")
@require_auth
def create_mood_log():
    body = request.get_json(silent=True) or {}
    mood_score = int(body.get("mood_score", 3))
    emotion = (body.get("emotion") or "neutral").lower()

    try:
        ensure_user_row(request.user["id"], request.user.get("email"))
        execute(
            """
            INSERT INTO mood_logs (user_id, mood_score, detected_emotion, source)
            VALUES (%s, %s, %s, %s)
            """,
            (request.user["id"], mood_score, emotion, "manual"),
        )
    except Exception:
        local_store.add_mood_log(request.user["id"], mood_score, emotion, "manual")

    return jsonify({"success": True})


@journal_bp.get("/mood-analytics")
@require_auth
def mood_analytics():
    try:
        rows = fetch_all(
            """
            SELECT logged_at::date AS day,
                   ROUND(AVG(mood_score)::numeric, 2) AS avg_score,
                   COUNT(*) AS count
            FROM mood_logs
            WHERE user_id = %s
              AND logged_at >= NOW() - INTERVAL '30 day'
            GROUP BY day
            ORDER BY day ASC
            """,
            (request.user["id"],),
        )

        distribution = fetch_all(
            """
            SELECT detected_emotion, COUNT(*) AS count
            FROM mood_logs
            WHERE user_id = %s
              AND logged_at >= NOW() - INTERVAL '30 day'
            GROUP BY detected_emotion
            ORDER BY count DESC
            """,
            (request.user["id"],),
        )
    except Exception:
        local = local_store.mood_analytics(request.user["id"])
        rows = local["trend"]
        distribution = local["distribution"]

    return jsonify({"trend": rows, "distribution": distribution})


def _emotion_to_score(emotion: str) -> int:
    mapping = {
        "sad": 2,
        "stressed": 2,
        "angry": 1,
        "neutral": 3,
        "calm": 4,
        "happy": 5,
    }
    return mapping.get(emotion, 3)
