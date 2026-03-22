"""Encryption primitives for sensitive journal content."""

from __future__ import annotations

import base64
import hashlib
import os
from cryptography.fernet import Fernet


def _derive_fernet_key(secret: str) -> bytes:
    digest = hashlib.sha256(secret.encode("utf-8")).digest()
    return base64.urlsafe_b64encode(digest)


def get_cipher() -> Fernet:
    secret = os.getenv("JOURNAL_ENCRYPTION_SECRET", "dev-only-change-me")
    return Fernet(_derive_fernet_key(secret))


def encrypt_text(plain_text: str) -> str:
    cipher = get_cipher()
    return cipher.encrypt(plain_text.encode("utf-8")).decode("utf-8")


def decrypt_text(cipher_text: str) -> str:
    cipher = get_cipher()
    return cipher.decrypt(cipher_text.encode("utf-8")).decode("utf-8")
