# MindMirror Deployment Guide

## 1) Frontend (Vercel)
1. Push repository to GitHub.
2. Import project in Vercel and set root to `frontend`.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add env vars:
   - `VITE_API_BASE_URL`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

## 2) Backend (Render/Railway/Fly)
1. Deploy from `backend` directory.
2. Install command: `pip install -r requirements.txt`
3. Start command: `gunicorn app:create_app()`
4. Add env vars from `backend/.env.example`.

## 3) Database (Supabase)
1. Create a Supabase project.
2. Run `backend/database/schema.sql` in SQL editor.
3. Optionally run `backend/database/seed.sql` for sample data.
4. Enable Auth Email/Password provider.
5. Copy project URL and anon key into `frontend/.env`.
6. Copy JWT secret into `backend/.env`.

## 4) Production Security Checklist
- Rotate encryption secret and API keys.
- Restrict CORS to production frontend domain.
- Enforce HTTPS and secure cookies at edge.
- Enable rate-limiting at API gateway.
- Add observability and error tracking.
