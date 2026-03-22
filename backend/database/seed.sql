-- Sample seed data for local testing

INSERT INTO users (id, email, full_name)
VALUES ('11111111-1111-1111-1111-111111111111', 'demo@mindmirror.app', 'Demo User')
ON CONFLICT (id) DO NOTHING;

INSERT INTO mood_logs (user_id, mood_score, detected_emotion, source)
VALUES
('11111111-1111-1111-1111-111111111111', 2, 'stressed', 'manual'),
('11111111-1111-1111-1111-111111111111', 4, 'calm', 'journal')
ON CONFLICT DO NOTHING;
