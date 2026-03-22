"""Local JSON persistence fallback for development when Postgres is unavailable.

This keeps core features (journaling, mood insights, AI history) usable even when
DATABASE_URL is not configured or the DB server is offline.
"""

from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path
from threading import Lock
from typing import Dict, List, Optional

DATA_PATH = Path(__file__).resolve().with_name("local_data.json")
LOCK = Lock()


def _default_data() -> Dict:
    return {"journals": [], "mood_logs": [], "ai_responses": []}


def _load() -> Dict:
    if not DATA_PATH.exists():
        return _default_data()
    try:
        with DATA_PATH.open("r", encoding="utf-8") as f:
            data = json.load(f)
            if isinstance(data, dict):
                return {**_default_data(), **data}
            return _default_data()
    except Exception:
        return _default_data()


def _save(data: Dict) -> None:
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    with DATA_PATH.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=True, indent=2)


def upsert_journal(user_id: str, text: str, detected_emotion: str, tags: List[str], entry_id: Optional[int] = None) -> Dict:
    now = datetime.utcnow().isoformat()
    with LOCK:
        data = _load()
        journals = data["journals"]

        if entry_id is None:
            next_id = (max([j.get("id", 0) for j in journals], default=0) + 1)
            entry_id = next_id
            created_at = now
        else:
            existing = next((j for j in journals if j.get("id") == entry_id and j.get("user_id") == user_id), None)
            created_at = existing.get("created_at", now) if existing else now

        entry = {
            "id": entry_id,
            "user_id": user_id,
            "text": text,
            "detected_emotion": detected_emotion,
            "tags": tags,
            "created_at": created_at,
            "updated_at": now,
        }

        journals = [j for j in journals if not (j.get("id") == entry_id and j.get("user_id") == user_id)]
        journals.append(entry)
        data["journals"] = journals
        _save(data)

    return entry


def list_journals(user_id: str) -> List[Dict]:
    with LOCK:
        data = _load()
        rows = [j for j in data["journals"] if j.get("user_id") == user_id]
    return sorted(rows, key=lambda x: x.get("created_at", ""), reverse=True)


def add_mood_log(user_id: str, mood_score: int, detected_emotion: str, source: str) -> None:
    with LOCK:
        data = _load()
        data["mood_logs"].append(
            {
                "user_id": user_id,
                "mood_score": mood_score,
                "detected_emotion": detected_emotion,
                "source": source,
                "logged_at": datetime.utcnow().isoformat(),
            }
        )
        _save(data)


def mood_analytics(user_id: str) -> Dict:
    with LOCK:
        data = _load()
        logs = [m for m in data["mood_logs"] if m.get("user_id") == user_id]

    by_day: Dict[str, Dict[str, float]] = {}
    by_emotion: Dict[str, int] = {}

    for log in logs:
        day = (log.get("logged_at") or "")[:10]
        if day not in by_day:
            by_day[day] = {"total": 0.0, "count": 0.0}
        by_day[day]["total"] += float(log.get("mood_score", 0))
        by_day[day]["count"] += 1

        emotion = str(log.get("detected_emotion", "neutral"))
        by_emotion[emotion] = by_emotion.get(emotion, 0) + 1

    trend = [
        {"day": day, "avg_score": round(values["total"] / max(values["count"], 1), 2), "count": int(values["count"])}
        for day, values in sorted(by_day.items(), key=lambda x: x[0])
    ]

    distribution = [
        {"detected_emotion": emotion, "count": count}
        for emotion, count in sorted(by_emotion.items(), key=lambda x: x[1], reverse=True)
    ]

    return {"trend": trend, "distribution": distribution}


def add_ai_response(user_id: str, prompt_text: str, detected_emotion: str, response_text: str) -> None:
    with LOCK:
        data = _load()
        data["ai_responses"].append(
            {
                "user_id": user_id,
                "prompt_text": prompt_text,
                "detected_emotion": detected_emotion,
                "response_text": response_text,
                "created_at": datetime.utcnow().isoformat(),
            }
        )
        _save(data)
