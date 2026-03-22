# MindMirror API Documentation

## Authentication
Send Supabase JWT in all protected requests:

Authorization: Bearer <token>

## Endpoints

### GET /health
Health probe endpoint.

### POST /analyze-emotion
Request body:
{
  "text": "I feel overwhelmed by deadlines"
}
Response:
{
  "emotion": "stressed",
  "scores": {"stressed": 2}
}

### POST /generate-response
Request body:
{
  "text": "I feel overwhelmed by deadlines",
  "emotion": "stressed",
  "memory": [{"text_preview": "Past entry", "detected_emotion": "sad"}]
}
Response:
{
  "response": "empathetic AI response"
}

### POST /recommend-music
Request body:
{
  "emotion": "sad"
}
Response:
{
  "emotion": "sad",
  "query": "lofi calm piano",
  "playlist_name": "...",
  "spotify_url": "...",
  "embed_url": "..."
}

### POST /journals
Create/update journal entry and auto-detect emotion.

Request body:
{
  "text": "Today was intense but I am hopeful",
  "tags": ["work", "growth"],
  "entry_id": 42
}

### GET /journal-history
Query params:
- q: search text
- emotion: emotion filter

### POST /mood-log
Request body:
{
  "mood_score": 4,
  "emotion": "calm"
}

### GET /mood-analytics
Returns 30-day trend and emotion distribution.

### GET /profile
Returns user profile from `users` table.

### PUT /profile
Request body:
{
  "full_name": "Your Name",
  "avatar_url": "https://..."
}
