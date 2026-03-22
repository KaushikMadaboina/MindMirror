"""User profile routes."""

from __future__ import annotations

from flask import Blueprint, jsonify, request

from database.db import fetch_one
from security.auth import require_auth

user_bp = Blueprint("user", __name__)


@user_bp.get("/profile")
@require_auth
def get_profile():
    row = fetch_one(
        """
        SELECT id, email, full_name, avatar_url, created_at, updated_at
        FROM users
        WHERE id = %s
        """,
        (request.user["id"],),
    )
    return jsonify({"profile": row})


@user_bp.put("/profile")
@require_auth
def upsert_profile():
    body = request.get_json(silent=True) or {}
    email = request.user.get("email") or body.get("email")
    full_name = body.get("full_name")
    avatar_url = body.get("avatar_url")

    row = fetch_one(
        """
        INSERT INTO users (id, email, full_name, avatar_url)
        VALUES (%s, %s, %s, %s)
        ON CONFLICT (id)
        DO UPDATE SET
            full_name = EXCLUDED.full_name,
            avatar_url = EXCLUDED.avatar_url,
            updated_at = NOW()
        RETURNING id, email, full_name, avatar_url, updated_at
        """,
        (request.user["id"], email, full_name, avatar_url),
    )

    return jsonify({"profile": row})
