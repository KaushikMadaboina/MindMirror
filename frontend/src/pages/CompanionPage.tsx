import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MessageSquareHeart, Play, Sparkles, Volume2 } from "lucide-react";
import { GlassCard } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { api } from "../services/api";
import type { Emotion } from "../types";
import { detectEmotionFromText, getPlaylistsForMood } from "../data/moodMusic";

const SUPPORTED_COMPANION_MOODS: Emotion[] = ["stressed", "sad", "calm", "happy", "focused"];

const toCompanionMood = (emotion: Emotion): Emotion => {
  if (SUPPORTED_COMPANION_MOODS.includes(emotion)) return emotion;
  if (emotion === "angry") return "stressed";
  return "focused";
};

export function CompanionPage() {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState("");
  const [displayResponse, setDisplayResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState<Emotion>("focused");
  const [isTypingResponse, setIsTypingResponse] = useState(false);

  useEffect(() => {
    if (!response) {
      setDisplayResponse("");
      return;
    }

    let index = 0;
    setDisplayResponse("");
    setIsTypingResponse(true);
    const timer = window.setInterval(() => {
      index += 2;
      setDisplayResponse(response.slice(0, index));
      if (index >= response.length) {
        window.clearInterval(timer);
        setIsTypingResponse(false);
      }
    }, 18);

    return () => window.clearInterval(timer);
  }, [response]);

  const ask = async () => {
    if (!input.trim()) return;
    setLoading(true);
    const fallbackMood = toCompanionMood(detectEmotionFromText(input));
    setDetectedEmotion(fallbackMood);

    try {
      let emotion: Emotion = fallbackMood;
      try {
        const analyzed = await api.analyzeEmotion(input);
        emotion = toCompanionMood(analyzed.emotion as Emotion);
      } catch {
        emotion = fallbackMood;
      }

      setDetectedEmotion(emotion);

      const detailedPrompt = `${input}\n\nPlease respond in 8-10 supportive sentences with emotional validation, practical grounding steps, and a hopeful close.`;
      const res = await api.generateResponse(detailedPrompt, emotion, []);

      const words = res.response.trim().split(/\s+/).filter(Boolean).length;
      if (words < 70) {
        const expanded = `${res.response}\n\nYou are not alone in this. Try a short reset: breathe in for 4 seconds, hold for 4, exhale for 6, and repeat this five times. Then write one small action you can complete in the next hour to regain momentum.`;
        setResponse(expanded);
      } else {
        setResponse(res.response);
      }
    } catch {
      setResponse("I am here with you. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  };
  const moodPlaylists = getPlaylistsForMood(detectedEmotion);

  return (
    <div className="grid min-h-[calc(100vh-180px)] gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <GlassCard className="p-5 md:p-6">
        <div className="flex items-center gap-2">
          <MessageSquareHeart size={18} className="text-mm-primary" />
          <h2 className="text-2xl font-semibold text-mm-text-primary">AI Companion</h2>
        </div>
        <p className="mt-1 text-sm text-mm-text-secondary">Share your thoughts and receive deeper, empathetic guidance.</p>

        <div className="mt-4 space-y-3">
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="I feel..." />
          <div className="flex justify-end">
            <Button onClick={ask} disabled={loading} className="h-10 px-5 text-sm font-semibold">
              {loading ? "Thinking deeply..." : "Send"}
            </Button>
          </div>
        </div>

        <div className="mt-5 min-h-[380px] rounded-2xl border border-slate-700 bg-slate-900 p-5">
          {!response && <p className="text-sm text-mm-text-secondary">Your companion response will appear here with reflective detail and practical next steps.</p>}

          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <p className="text-sm text-mm-text-secondary">Companion is listening...</p>
              <div className="flex items-center gap-2">
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    animate={{ y: [0, -5, 0], opacity: [0.35, 1, 0.35] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: dot * 0.12 }}
                    className="h-2.5 w-2.5 rounded-full bg-mm-primary"
                  />
                ))}
              </div>
            </motion.div>
          )}

          {!loading && displayResponse && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs text-mm-text-secondary"
              >
                <span className="inline-block h-2 w-2 rounded-full bg-mm-primary" />
                Friend mode companion
              </motion.div>
              <p className="whitespace-pre-wrap text-base leading-8 text-mm-text-primary">{displayResponse}</p>
              {isTypingResponse && (
                <motion.p
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="mt-2 text-xs text-mm-text-secondary"
                >
                  your friend is still typing...
                </motion.p>
              )}
            </motion.div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 rounded-2xl border border-slate-700 bg-slate-900 p-4"
        >
          <h3 className="text-lg font-semibold text-mm-text-primary">Recommended Music</h3>
          <p className="mt-1 text-sm text-mm-text-secondary">Based on your detected mood: {detectedEmotion}</p>
          <p className="mt-1 inline-flex items-center gap-2 text-xs text-mm-text-secondary"><Volume2 size={12} /> Fixed mood playlists (no random songs).</p>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {moodPlaylists.map((playlist) => (
              <div key={playlist.title} className="rounded-xl border border-slate-700 bg-slate-950 p-3">
                <h4 className="text-sm font-semibold text-mm-text-primary">{playlist.title}</h4>
                <p className="mt-1 text-xs text-mm-primary">{playlist.theme}</p>
                <ul className="mt-3 space-y-2">
                  {playlist.songs.map((song) => (
                    <li key={`${playlist.title}-${song.name}-${song.artist}`} className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-mm-text-primary">{song.name}</p>
                        <p className="text-[11px] text-mm-text-secondary">{song.artist}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Play ${song.name}`}
                        className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-full border border-slate-600 text-mm-text-secondary transition hover:border-mm-primary hover:text-mm-primary"
                      >
                        <Play size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>
      </GlassCard>

      <div className="grid gap-6">
        <GlassCard className="p-5 md:p-6">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles size={16} className="text-mm-primary" />
            <h3 className="text-lg font-semibold text-mm-text-primary">Conversation prompts</h3>
          </div>
          <ul className="space-y-3 text-sm text-mm-text-secondary">
            <li className="rounded-xl border border-slate-700 bg-slate-900 p-3">What situation is weighing on you the most today?</li>
            <li className="rounded-xl border border-slate-700 bg-slate-900 p-3">What emotion is strongest right now in your body?</li>
            <li className="rounded-xl border border-slate-700 bg-slate-900 p-3">What is one small step that would make tonight easier?</li>
          </ul>
        </GlassCard>

        <GlassCard className="p-5 md:p-6">
          <h3 className="text-lg font-semibold text-mm-text-primary">How to use this space</h3>
          <p className="mt-2 text-sm leading-7 text-mm-text-secondary">
            Write honestly, include context, and ask for specific support. The companion works best when you share the trigger,
            the feeling, and what outcome you want. Longer context usually returns more actionable guidance.
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
