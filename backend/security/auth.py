"""JWT auth utilities backed by Supabase JWT secret."""

from __future__ import annotations

import os
from functools import wraps
from typing import Any, Callable, Dict

import jwt
from flask import jsonify, request


def _jwt_secret() -> str:
    return os.getenv("SUPABASE_JWT_SECRET", "")


def decode_token(token: str) -> Dict[str, Any]:
    secret = _jwt_secret()
    if not secret:
        raise ValueError("JWT secret is not configured")
    return jwt.decode(token, secret, algorithms=["HS256"], options={"verify_aud": False})


def require_auth(fn: Callable):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Missing bearer token"}), 401

        token = auth_header.split(" ", maxsplit=1)[1].strip()
        try:
            claims = decode_token(token)
        except Exception:
            return jsonify({"error": "Invalid token"}), 401

        if not claims.get("sub"):
            return jsonify({"error": "Invalid token payload"}), 401

        request.user = {
            "id": claims.get("sub"),
            "email": claims.get("email"),
            "claims": claims,
        }
        return fn(*args, **kwargs)

    return wrapper
