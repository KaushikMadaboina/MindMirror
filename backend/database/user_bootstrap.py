"""Helpers to ensure user records exist before FK-constrained inserts."""

from __future__ import annotations

from database.db import execute


def ensure_user_row(user_id: str, email: str | None = None) -> None:
    if not user_id:
        return

    execute(
        """
        INSERT INTO users (id, email, full_name)
        VALUES (%s, COALESCE(%s, %s), 'MindMirror User')
        ON CONFLICT (id) DO NOTHING
        """,
        (user_id, email, f"{user_id}@local.mindmirror"),
    )
