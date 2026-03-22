"""MindMirror Flask application entrypoint."""

from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

from routes.ai_routes import ai_bp
from routes.auth_routes import auth_bp
from routes.health import health_bp
from routes.journal import journal_bp
from routes.user import user_bp


def create_app() -> Flask:
    # Load backend/.env from this file's directory so config works even when process cwd differs.
    load_dotenv(Path(__file__).with_name(".env"))

    app = Flask(__name__)
    # CORS is enabled with local dev origins so browser auth calls do not fail with network-like errors.
    CORS(
        app,
        supports_credentials=True,
        resources={
            r"/.*": {
                # Regex allows any localhost dev port, preventing CORS failures when Vite picks a new port.
                "origins": [r"http://localhost:\\d+", r"http://127\\.0\\.0\\.1:\\d+"]
            }
        },
    )

    app.register_blueprint(health_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(ai_bp)
    app.register_blueprint(journal_bp)
    app.register_blueprint(user_bp)

    @app.after_request
    def add_cors_headers(response):
        # Explicit fallback headers ensure browser preflight succeeds for local frontend dev ports.
        origin = request.headers.get("Origin", "")
        if origin.startswith("http://localhost:") or origin.startswith("http://127.0.0.1:"):
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Vary"] = "Origin"
            response.headers["Access-Control-Allow-Credentials"] = "true"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
        return response

    @app.get("/")
    def root():
        return jsonify({"name": "MindMirror API", "status": "running"})

    return app


if __name__ == "__main__":
    flask_app = create_app()
    # Local API endpoint used by frontend centralized API client.
    flask_app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=True)
