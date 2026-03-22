export type Emotion =
  | "happy"
  | "sad"
  | "stressed"
  | "angry"
  | "calm"
  | "focused"
  | "neutral";

export interface JournalEntry {
  id: number;
  text: string;
  detected_emotion: Emotion;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface MoodTrendPoint {
  day: string;
  avg_score: number;
  count: number;
}

export interface EmotionDistributionPoint {
  detected_emotion: Emotion;
  count: number;
}

export interface MusicRecommendation {
  emotion: Emotion;
  query: string;
  playlist_name: string;
  spotify_url: string;
  embed_url: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  ts: string;
}
