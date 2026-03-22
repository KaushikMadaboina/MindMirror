import { useEffect, useMemo, useState } from "react";

export type JournalInsight = {
  tone: "positive" | "neutral" | "mixed" | "stressed";
  summary: string;
  keywords: string[];
  detectedMood: number;
  detectedLabel: "Struggling" | "Neutral" | "Improving" | "Great";
};

export type LocalJournalEntry = {
  id: string;
  text: string;
  mood: number;
  date: string;
  tone: JournalInsight["tone"];
  summary: string;
  keywords: string[];
  detectedMood: number;
  detectedLabel: JournalInsight["detectedLabel"];
};

const STORAGE_KEY = "mindmirror_local_journals";
const LEGACY_DEMO_IDS = new Set(["0", "-1", "-2"]);

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "but",
  "by",
  "for",
  "from",
  "had",
  "has",
  "have",
  "i",
  "in",
  "is",
  "it",
  "my",
  "of",
  "on",
  "or",
  "so",
  "that",
  "the",
  "this",
  "to",
  "was",
  "were",
  "with",
]);

function getLabelFromMood(mood: number): JournalInsight["detectedLabel"] {
  if (mood <= 2) return "Struggling";
  if (mood === 3) return "Neutral";
  if (mood === 4) return "Improving";
  return "Great";
}

export function analyzeJournalText(text: string): JournalInsight {
  const clean = text.trim();
  const lower = clean.toLowerCase();

  const positiveWords = ["good", "great", "calm", "relaxed", "happy", "better", "grateful", "productive", "peaceful", "hopeful"];
  const negativeWords = ["bad", "sad", "angry", "anxious", "tired", "upset", "stressed", "overwhelmed", "worried", "low"];
  const stressWords = ["deadline", "pressure", "panic", "rush", "chaos", "burnout", "drained", "stress", "stressed"];

  const positiveScore = positiveWords.reduce((sum, word) => sum + (lower.includes(word) ? 1 : 0), 0);
  const negativeScore = negativeWords.reduce((sum, word) => sum + (lower.includes(word) ? 1 : 0), 0);
  const stressScore = stressWords.reduce((sum, word) => sum + (lower.includes(word) ? 1 : 0), 0);

  let tone: JournalInsight["tone"] = "neutral";
  if (stressScore > 0 || negativeScore - positiveScore >= 2) {
    tone = "stressed";
  } else if (positiveScore > negativeScore + 1) {
    tone = "positive";
  } else if (positiveScore > 0 && negativeScore > 0) {
    tone = "mixed";
  }

  let detectedMood = 3;
  if (tone === "positive") detectedMood = 5;
  if (tone === "mixed") detectedMood = 4;
  if (tone === "stressed") detectedMood = 2;
  if (tone === "neutral") detectedMood = 3;

  const words = lower
    .replace(/[^a-zA-Z\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3 && !STOP_WORDS.has(word));

  const freq = words.reduce<Record<string, number>>((acc, word) => {
    acc[word] = (acc[word] ?? 0) + 1;
    return acc;
  }, {});

  const keywords = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([word]) => word);

  const summarySource = clean || "No content";
  const sentence = summarySource.split(/[.!?]/)[0].trim();
  const summary = (sentence || summarySource).slice(0, 120);

  return {
    tone,
    summary,
    keywords,
    detectedMood,
    detectedLabel: getLabelFromMood(detectedMood),
  };
}

const DEMO_BEFORE_ENTRIES: LocalJournalEntry[] = [
  {
    id: "demo-before-1",
    text: "Took a slow morning and felt a little lighter by noon.",
    mood: 3,
    date: "2026-03-12",
    ...analyzeJournalText("Took a slow morning and felt a little lighter by noon."),
  },
  {
    id: "demo-before-2",
    text: "Had a difficult work block, then recovered with a short break.",
    mood: 2,
    date: "2026-03-14",
    ...analyzeJournalText("Had a difficult work block, then recovered with a short break."),
  },
  {
    id: "demo-before-3",
    text: "Ended the evening grateful after journaling and music.",
    mood: 4,
    date: "2026-03-16",
    ...analyzeJournalText("Ended the evening grateful after journaling and music."),
  },
];

const defaultEntries: LocalJournalEntry[] = [
  ...DEMO_BEFORE_ENTRIES,
  {
    id: "1",
    text: "Had a productive day, feeling good",
    mood: 4,
    date: "2026-03-20",
    ...analyzeJournalText("Had a productive day, feeling good"),
  },
  {
    id: "2",
    text: "A bit stressed but managed things",
    mood: 3,
    date: "2026-03-21",
    ...analyzeJournalText("A bit stressed but managed things"),
  },
  {
    id: "3",
    text: "Calm and relaxed היום",
    mood: 5,
    date: "2026-03-22",
    ...analyzeJournalText("Calm and relaxed היום"),
  },
];

function readStoredEntries(): LocalJournalEntry[] {
  if (typeof window === "undefined") return defaultEntries;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultEntries;
    const parsed = JSON.parse(raw) as Array<Partial<LocalJournalEntry>>;

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return defaultEntries;
    }

    const normalized = parsed
      .filter((item) => item && typeof item.id === "string" && typeof item.text === "string")
      .filter((item) => !LEGACY_DEMO_IDS.has(item.id as string))
      .map((item) => {
        const baseText = typeof item.text === "string" ? item.text : "";
        const analysis = analyzeJournalText(baseText);
        return {
          id: item.id as string,
          text: baseText,
          mood: Number(item.mood) >= 1 && Number(item.mood) <= 5 ? Number(item.mood) : 3,
          date: typeof item.date === "string" ? item.date : new Date().toISOString().slice(0, 10),
          tone: item.tone ?? analysis.tone,
          summary: item.summary ?? analysis.summary,
          keywords: Array.isArray(item.keywords) ? item.keywords : analysis.keywords,
          detectedMood: Number(item.detectedMood) >= 1 && Number(item.detectedMood) <= 5 ? Number(item.detectedMood) : analysis.detectedMood,
          detectedLabel: item.detectedLabel ?? analysis.detectedLabel,
        };
      });

    const presentIds = new Set(normalized.map((item) => item.id));
    const missingBeforeEntries = DEMO_BEFORE_ENTRIES.filter((entry) => !presentIds.has(entry.id));
    return [...missingBeforeEntries, ...normalized];
  } catch {
    return defaultEntries;
  }
}

export function useJournalStore() {
  const [journals, setJournals] = useState<LocalJournalEntry[]>(() => readStoredEntries());

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(journals));
  }, [journals]);

  const sortedJournals = useMemo(() => {
    return [...journals].sort((a, b) => b.date.localeCompare(a.date));
  }, [journals]);

  const addJournal = (payload: { text: string; mood?: number; date?: string }) => {
    const cleanText = payload.text.trim();
    if (!cleanText) return;

    const analysis = analyzeJournalText(cleanText);
    const chosenMood = Number(payload.mood);
    const safeMood = chosenMood >= 1 && chosenMood <= 5 ? chosenMood : analysis.detectedMood;

    const entry: LocalJournalEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text: cleanText,
      mood: safeMood,
      date: payload.date ?? new Date().toISOString().slice(0, 10),
      tone: analysis.tone,
      summary: analysis.summary,
      keywords: analysis.keywords,
      detectedMood: analysis.detectedMood,
      detectedLabel: analysis.detectedLabel,
    };

    setJournals((prev) => [entry, ...prev]);
  };

  const removeJournal = (id: string) => {
    setJournals((prev) => prev.filter((item) => item.id !== id));
  };

  return {
    journals,
    sortedJournals,
    addJournal,
    removeJournal,
  };
}
