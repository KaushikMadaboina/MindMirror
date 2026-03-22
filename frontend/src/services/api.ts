import type {
  Emotion,
  JournalEntry,
  MoodTrendPoint,
  EmotionDistributionPoint,
  MusicRecommendation,
} from "../types";

// Centralized absolute API base avoids accidental relative URL fetches (e.g. /login on wrong origin).
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const TOKEN_KEY = "mindmirror_access_token";
const REQUEST_TIMEOUT_MS = 8000;

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

interface AuthResponse {
  access_token?: string;
  refresh_token?: string;
  user?: {
    id?: string;
    email?: string;
  };
}

export class ApiError extends Error {
  code: "INVALID_CREDENTIALS" | "NETWORK_ERROR" | "SERVER_OFFLINE" | "UNAUTHORIZED" | "UNKNOWN";
  status?: number;

  constructor(message: string, code: ApiError["code"], status?: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function getAccessToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

function setAccessToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAccessToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, init: RequestOptions = {}): Promise<T> {
  const headers = new Headers(init.headers || {});
  headers.set("Content-Type", "application/json");

  if (init.auth) {
    const token = getAccessToken();
    if (!token) {
      throw new ApiError("Unauthorized", "UNAUTHORIZED", 401);
    }
    headers.set("Authorization", `Bearer ${token}`);
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...init, headers, signal: controller.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("Request timed out. Please try again.", "NETWORK_ERROR");
    }
    throw new ApiError("Unable to connect to server. Please try again.", "NETWORK_ERROR");
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!res.ok) {
    const text = await res.text();
    const payload = text ? (() => {
      try {
        return JSON.parse(text) as { error?: string };
      } catch {
        return { error: text };
      }
    })() : {};

    if (res.status === 401 && path === "/login") {
      throw new ApiError(payload.error || "Invalid credentials", "INVALID_CREDENTIALS", 401);
    }
    if (res.status === 401) {
      clearAccessToken();
      throw new ApiError("Session expired. Please login again.", "UNAUTHORIZED", 401);
    }
    if (res.status >= 500) {
      throw new ApiError(payload.error || "Server is currently unavailable.", "SERVER_OFFLINE", res.status);
    }

    throw new ApiError(payload.error || `Request failed with ${res.status}`, "UNKNOWN", res.status);
  }

  return (await res.json()) as T;
}

export async function login(email: string, password: string) {
  const data = await request<AuthResponse>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!data.access_token) {
    throw new ApiError("Login failed", "UNKNOWN");
  }

  setAccessToken(data.access_token);
  return data;
}

export async function register(email: string, password: string) {
  const data = await request<AuthResponse>("/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (data.access_token) {
    setAccessToken(data.access_token);
  }

  return data;
}

export function getCurrentUser() {
  return request<{ user: { id: string; email: string } }>("/auth/me", { auth: true });
}

export const api = {
  analyzeEmotion: (text: string) =>
    request<{ emotion: Emotion; scores: Record<string, number> }>("/analyze-emotion", {
      method: "POST",
      body: JSON.stringify({ text }),
      auth: true,
    }),

  generateResponse: (text: string, emotion: Emotion, memory: Array<{ text_preview: string; detected_emotion: Emotion }>) =>
    request<{ response: string }>("/generate-response", {
      method: "POST",
      body: JSON.stringify({ text, emotion, memory }),
      auth: true,
    }),

  recommendMusic: (emotion: Emotion) =>
    request<MusicRecommendation>("/recommend-music", {
      method: "POST",
      body: JSON.stringify({ emotion }),
      auth: true,
    }),

  upsertJournal: (payload: { text: string; tags: string[]; entry_id?: number }) =>
    request<{ entry: Omit<JournalEntry, "text" | "tags">; emotion_scores: Record<string, number> }>("/journals", {
      method: "POST",
      body: JSON.stringify(payload),
      auth: true,
    }),

  journalHistory: (query = "", emotion = "") =>
    request<{ items: JournalEntry[] }>(`/journal-history?q=${encodeURIComponent(query)}&emotion=${encodeURIComponent(emotion)}`, {
      auth: true,
    }),

  moodLog: (mood_score: number, emotion: Emotion) =>
    request<{ success: boolean }>("/mood-log", {
      method: "POST",
      body: JSON.stringify({ mood_score, emotion }),
      auth: true,
    }),

  moodAnalytics: () => request<{ trend: MoodTrendPoint[]; distribution: EmotionDistributionPoint[] }>("/mood-analytics", { auth: true }),
};
