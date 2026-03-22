"""Spotify recommendations by emotion through playlist search."""

from __future__ import annotations

import os
from typing import Dict

import requests


EMOTION_QUERY = {
    "sad": "lofi calm piano",
    "stressed": "meditation ambient",
    "happy": "upbeat pop",
    "angry": "focus instrumental",
    "calm": "chill acoustic",
    "neutral": "mindfulness playlist",
}

FALLBACK_PLAYLISTS = {
    "sad": {
        "playlist_name": "Lofi Sleep Chill & Study",
        "spotify_url": "https://open.spotify.com/playlist/0vvXsWCC9xrXsKd4FyS8kM",
        "embed_url": "https://open.spotify.com/embed/playlist/0vvXsWCC9xrXsKd4FyS8kM",
    },
    "stressed": {
        "playlist_name": "Deep Focus",
        "spotify_url": "https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ",
        "embed_url": "https://open.spotify.com/embed/playlist/37i9dQZF1DWZeKCadgRdKQ",
    },
    "happy": {
        "playlist_name": "Mood Booster",
        "spotify_url": "https://open.spotify.com/playlist/37i9dQZF1DX3rxVfibe1L0",
        "embed_url": "https://open.spotify.com/embed/playlist/37i9dQZF1DX3rxVfibe1L0",
    },
    "angry": {
        "playlist_name": "Brain Food",
        "spotify_url": "https://open.spotify.com/playlist/37i9dQZF1DX8NTLI2TtZa6",
        "embed_url": "https://open.spotify.com/embed/playlist/37i9dQZF1DX8NTLI2TtZa6",
    },
    "calm": {
        "playlist_name": "Peaceful Piano",
        "spotify_url": "https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO",
        "embed_url": "https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO",
    },
    "neutral": {
        "playlist_name": "Lo-Fi Beats",
        "spotify_url": "https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn",
        "embed_url": "https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn",
    },
}


def _fallback_recommendation(emotion: str, query: str) -> Dict:
    selected = FALLBACK_PLAYLISTS.get(emotion, FALLBACK_PLAYLISTS["neutral"])
    return {
        "emotion": emotion,
        "query": query,
        "playlist_name": selected["playlist_name"],
        "spotify_url": selected["spotify_url"],
        "embed_url": selected["embed_url"],
    }


def _get_spotify_token() -> str:
    client_id = os.getenv("SPOTIFY_CLIENT_ID", "")
    client_secret = os.getenv("SPOTIFY_CLIENT_SECRET", "")
    if not client_id or not client_secret:
        return ""

    token_url = "https://accounts.spotify.com/api/token"
    response = requests.post(
        token_url,
        data={"grant_type": "client_credentials"},
        auth=(client_id, client_secret),
        timeout=10,
    )
    response.raise_for_status()
    return response.json().get("access_token", "")


def recommend_playlist(emotion: str) -> Dict:
    token = _get_spotify_token()
    query = EMOTION_QUERY.get(emotion, EMOTION_QUERY["neutral"])

    if not token:
        return _fallback_recommendation(emotion, query)

    try:
        response = requests.get(
            "https://api.spotify.com/v1/search",
            headers={"Authorization": f"Bearer {token}"},
            params={"q": query, "type": "playlist", "limit": 1},
            timeout=10,
        )
        response.raise_for_status()
    except requests.RequestException:
        return _fallback_recommendation(emotion, query)

    items = response.json().get("playlists", {}).get("items", [])
    if not items:
        return _fallback_recommendation(emotion, query)

    playlist = items[0]
    spotify_url = playlist["external_urls"]["spotify"]
    embed_url = spotify_url.replace("open.spotify.com/playlist", "open.spotify.com/embed/playlist")
    return {
        "emotion": emotion,
        "query": query,
        "playlist_name": playlist["name"],
        "spotify_url": spotify_url,
        "embed_url": embed_url,
    }
