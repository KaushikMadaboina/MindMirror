"""Authentication routes that proxy Supabase Auth and provide consistent API errors.

These endpoints avoid direct browser-to-Supabase calls so frontend can rely on one API base URL
and show clearer network/auth error states.
"""

from __future__ import annotations

import os
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from threading import Lock
from typing import Dict
from uuid import uuid4

import jwt
import requests
from flask import Blueprint, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash

from security.auth import require_auth

auth_bp = Blueprint("auth", __name__)
AUTH_STORE_PATH = Path(__file__).resolve().parents[1] / "database" / "local_auth_users.json"
STORE_LOCK = Lock()


def _supabase_base() -> str:
    return os.getenv("SUPABASE_URL", "").rstrip("/")


def _supabase_anon_key() -> str:
    return os.getenv("SUPABASE_ANON_KEY", "")


def _is_placeholder(value: str) -> bool:
    value = (value or "").strip().lower()
    return (
        not value
        or "your-project-ref" in value
        or "your_anon_key" in value
        or value in {"changeme", "replace_me", "replace-with-real-value"}
    )


def _validate_supabase_config():
    base = _supabase_base()
    anon = _supabase_anon_key()

    if _is_placeholder(base) or _is_placeholder(anon):
        return False, "Auth provider configuration is invalid. Set real SUPABASE_URL and SUPABASE_ANON_KEY in backend/.env"

    return True, ""


def _jwt_secret() -> str:
    # Fallback secret enables local development when Supabase secrets are not configured yet.
    return os.getenv("SUPABASE_JWT_SECRET", "dev-local-jwt-secret-change-me")


def _load_users() -> Dict[str, Dict[str, str]]:
    if not AUTH_STORE_PATH.exists():
        return {}
    try:
        with AUTH_STORE_PATH.open("r", encoding="utf-8") as file:
            data = json.load(file)
            return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def _save_users(users: Dict[str, Dict[str, str]]) -> None:
    AUTH_STORE_PATH.parent.mkdir(parents=True, exist_ok=True)
    with AUTH_STORE_PATH.open("w", encoding="utf-8") as file:
        json.dump(users, file, ensure_ascii=True, indent=2)


def _issue_local_token(user_id: str, email: str) -> str:
    now = datetime.now(tz=timezone.utc)
    payload = {
        "sub": user_id,
        "email": email,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(days=7)).timestamp()),
        "role": "authenticated",
    }
    return jwt.encode(payload, _jwt_secret(), algorithm="HS256")


def _local_login(email: str, password: str):
    with STORE_LOCK:
        users = _load_users()
        user = users.get(email)
        if not user or not check_password_hash(user.get("password_hash", ""), password):
            return jsonify({"error": "Invalid credentials"}), 401

        token = _issue_local_token(user["id"], email)
        return jsonify(
            {
                "access_token": token,
                "refresh_token": "",
                "user": {"id": user["id"], "email": email},
                "auth_mode": "local",
            }
        )


def _local_register(email: str, password: str):
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400

    with STORE_LOCK:
        users = _load_users()
        if email in users:
            return jsonify({"error": "Account already exists"}), 409

        user_id = str(uuid4())
        users[email] = {
            "id": user_id,
            "password_hash": generate_password_hash(password),
        }
        _save_users(users)

        token = _issue_local_token(user_id, email)
        return jsonify(
            {
                "access_token": token,
                "refresh_token": "",
                "user": {"id": user_id, "email": email},
                "auth_mode": "local",
            }
        )


def _supabase_headers() -> Dict[str, str]:
    anon = _supabase_anon_key()
    return {
        "Content-Type": "application/json",
        "apikey": anon,
        "Authorization": f"Bearer {anon}",
    }


@auth_bp.post("/login")
def login():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip()
    password = body.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    is_valid, message = _validate_supabase_config()
    if not is_valid:
        # Local fallback lets the app run without Supabase account setup.
        return _local_login(email, password)

    try:
        response = requests.post(
            f"{_supabase_base()}/auth/v1/token?grant_type=password",
            headers=_supabase_headers(),
            json={"email": email, "password": password},
            timeout=10,
        )
    except requests.RequestException:
        # Explicit offline error helps frontend distinguish network issues from invalid credentials.
        return jsonify({"error": "Auth provider unavailable. Check SUPABASE_URL and network egress."}), 503

    if response.status_code >= 400:
        return jsonify({"error": "Invalid credentials"}), 401

    data = response.json()
    return jsonify(
        {
            "access_token": data.get("access_token"),
            "refresh_token": data.get("refresh_token"),
            "user": data.get("user") or {},
        }
    )


@auth_bp.post("/register")
def register():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip()
    password = body.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    is_valid, message = _validate_supabase_config()
    if not is_valid:
        # Local fallback lets the app run without Supabase account setup.
        return _local_register(email, password)

    try:
        response = requests.post(
            f"{_supabase_base()}/auth/v1/signup",
            headers=_supabase_headers(),
            json={"email": email, "password": password},
            timeout=10,
        )
    except requests.RequestException:
        return jsonify({"error": "Auth provider unavailable. Check SUPABASE_URL and network egress."}), 503

    if response.status_code >= 400:
        detail = response.json() if response.headers.get("content-type", "").startswith("application/json") else {}
        return jsonify({"error": detail.get("msg", "Registration failed")}), 400

    data = response.json()
    return jsonify(
        {
            "access_token": data.get("access_token"),
            "refresh_token": data.get("refresh_token"),
            "user": data.get("user") or {},
        }
    )


@auth_bp.get("/auth/me")
@require_auth
def auth_me():
    # Verification route used by frontend middleware to validate active tokens.
    return jsonify({"user": request.user})
