# MindMirror

MindMirror is a production-ready AI-powered mental wellness platform with secure journaling, mood tracking, analytics, empathetic AI support, and Spotify-powered music therapy.

## 1) Project Folder Structure

```text
MindMirror/
  backend/
    app.py
    requirements.txt
    .env.example
    API.md
    ai/
      __init__.py
      nlp.py
      emotion_classifier.py
      llm_service.py
      spotify_service.py
    routes/
      __init__.py
      health.py
      journal.py
      ai_routes.py
      user.py
    security/
      __init__.py
      auth.py
      crypto.py
    database/
      __init__.py
      db.py
      schema.sql
      seed.sql
  frontend/
    .env.example
    package.json
    tailwind.config.js
    src/
      App.tsx
      main.tsx
      index.css
      components/
      pages/
      hooks/
      services/
      types/
      utils/
  DEPLOYMENT.md
  README.md
```

## 2) Backend Setup (Flask + AI + Supabase Postgres)

1. Create a virtual environment and install dependencies:

```bash
cd backend
pip install -r requirements.txt
```

2. Create env file:

```bash
cp .env.example .env
```

3. Provision Supabase database:
- Run `database/schema.sql`
- Optional sample data: `database/seed.sql`

4. Start backend:

```bash
python app.py
```

Backend runs on `http://localhost:5000`.

## 3) Frontend Setup (React + Vite + Tailwind + Framer Motion)

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Create env file:

```bash
cp .env.example .env
```

3. Run app:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`.

## 4) Core API Endpoints

- `POST /analyze-emotion`
- `POST /generate-response`
- `POST /recommend-music`
- `GET /journal-history`
- `POST /journals`
- `GET /mood-analytics`
- `GET /profile`
- `PUT /profile`

Detailed request/response contracts are in `backend/API.md`.

## 5) Security Features

- JWT validation for protected endpoints (Supabase JWT secret)
- Journal text encryption at rest with Fernet
- Environment variable driven secret management
- Supabase row-level security (RLS) policies

## 6) Deployment

See `DEPLOYMENT.md` for Vercel + Render/Railway + Supabase deployment flow.
