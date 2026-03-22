import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Search, Sparkles, Trash2 } from "lucide-react";
import { GlassCard } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { analyzeJournalText, useJournalStore } from "../state/journalStore";

export function JournalPage() {
  const { sortedJournals, addJournal, removeJournal } = useJournalStore();
  const [text, setText] = useState("");
  const [mood, setMood] = useState<number>(3);
  const [query, setQuery] = useState("");
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saved" | "error">("idle");
  const [lastSavedAt, setLastSavedAt] = useState<string>("");
  const [expandedEntryId, setExpandedEntryId] = useState<string | null>(null);
  const [showSavePulse, setShowSavePulse] = useState(false);

  const detectedPreview = useMemo(() => analyzeJournalText(text), [text]);

  const prompts = [
    "What moment felt heaviest today, and why?",
    "What helped you feel calmer, even briefly?",
    "What is one gentle step you can take next?",
  ];

  const moodTone = useMemo(() => {
    if (mood <= 2) return "text-rose-400";
    if (mood === 3) return "text-amber-400";
    if (mood === 4) return "text-sky-400";
    return "text-emerald-400";
  }, [mood]);

  const moodLabel = useMemo(() => {
    if (mood <= 2) return "Struggling";
    if (mood === 3) return "Neutral";
    if (mood === 4) return "Improving";
    return "Great";
  }, [mood]);

  const history = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sortedJournals;
    return sortedJournals.filter((item) => {
      return item.text.toLowerCase().includes(q) || item.date.includes(q) || `${item.mood}`.includes(q);
    });
  }, [query, sortedJournals]);

  const autoSaveLabel = useMemo(() => {
    if (saveState === "saved" && lastSavedAt) return `Saved ✓ ${lastSavedAt}`;
    if (saveState === "error") return "Save failed. Try again.";
    return "Write and save your reflection";
  }, [saveState, lastSavedAt]);

  const saveEntry = () => {
    if (!text.trim()) {
      setSaveState("error");
      return;
    }

    try {
      addJournal({ text, mood });
      setText("");
      setMood(3);
      setSaveState("saved");
      setLastSavedAt(new Date().toLocaleTimeString());
      setShowSavePulse(true);
      window.setTimeout(() => setShowSavePulse(false), 1800);
    } catch {
      setSaveState("error");
    }
  };

  const moodEmoji = (value: number) => {
    if (value <= 2) return "😔";
    if (value === 3) return "😐";
    if (value === 4) return "🙂";
    return "😌";
  };

  return (
    <div className="space-y-4">
      <div
        className={`grid gap-4 ${
          isPanelOpen ? "xl:grid-cols-[minmax(0,3fr)_minmax(320px,1fr)]" : "xl:grid-cols-[minmax(0,1fr)]"
        }`}
      >
        <GlassCard className="min-h-[72vh] p-4 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-mm-text-primary">Journal</h2>
            <p className={`mt-1 text-sm ${saveState === "error" ? "text-rose-400" : "text-mm-text-secondary"}`}>{autoSaveLabel}</p>
          </div>

          <div className="flex items-center gap-2">
            <p className={`text-sm font-semibold ${moodTone}`}>Current mood: {moodLabel}</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsPanelOpen((prev) => !prev)}
              className="h-9"
            >
              {isPanelOpen ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              {isPanelOpen ? "Hide panel" : "Show panel"}
            </Button>
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (saveState !== "idle") {
              setSaveState("idle");
            }
          }}
          className="h-[62vh] min-h-[480px] w-full resize-none rounded-2xl border border-slate-700 bg-slate-900 p-6 text-lg leading-8 text-mm-text-primary outline-none placeholder:text-mm-text-secondary focus:border-mm-primary focus-visible:ring-2 focus-visible:ring-mm-primary"
          placeholder="Start writing how your day felt..."
        />

        {text.trim().length > 0 && (
          <div className="mt-3 rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm">
            <p className="font-semibold text-mm-text-primary">Auto mood insight from entry tone</p>
            <p className="mt-1 text-mm-text-secondary">Summary: {detectedPreview.summary}</p>
            <p className="text-mm-text-secondary">Tone: {detectedPreview.tone}</p>
            <p className="text-mm-primary">Detected mood: {detectedPreview.detectedMood}/5 ({detectedPreview.detectedLabel})</p>
            <p className="mt-1 text-mm-text-secondary">Keywords: {detectedPreview.keywords.join(", ") || "none"}</p>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full lg:max-w-sm">
            <label className="mb-2 block text-sm text-mm-text-secondary">Mood (1-5)</label>
            <select
              value={mood}
              onChange={(e) => setMood(Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-mm-text-primary outline-none focus:border-mm-primary focus-visible:ring-2 focus-visible:ring-mm-primary"
            >
              <option value={1}>1 - Low</option>
              <option value={2}>2 - Rough</option>
              <option value={3}>3 - Neutral</option>
              <option value={4}>4 - Better</option>
              <option value={5}>5 - Great</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button onClick={saveEntry} className="h-11 px-6 text-base font-semibold">
              Save Entry
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {showSavePulse && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-4 rounded-xl border border-emerald-600/50 bg-emerald-500/10 p-3 text-sm text-emerald-300"
            >
              Entry posted. Your companion heard you.
            </motion.div>
          )}
        </AnimatePresence>
        </GlassCard>

        {isPanelOpen && (
          <GlassCard className="p-4 md:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Search size={16} className="text-mm-text-secondary" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search entries by text, date or mood" />
          </div>

          <div className="mb-5 rounded-xl border border-slate-700 bg-slate-900 p-4">
            <p className="mb-2 text-sm font-semibold text-mm-text-primary">Writing prompts</p>
            <ul className="space-y-2 text-sm text-mm-text-secondary">
              {prompts.map((prompt) => (
                <li key={prompt} className="flex items-start gap-2">
                  <Sparkles size={14} className="mt-0.5 text-mm-primary" />
                  <span>{prompt}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mb-2 text-sm font-semibold text-mm-text-primary">Recent entries</p>
          <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
            {history.length === 0 && <p className="text-sm text-mm-text-secondary">No matching entries.</p>}
            {history.map((item) => (
              <article key={item.id} className="rounded-xl border border-slate-700 bg-slate-900 p-3">
                <p className="mb-1 text-xs uppercase tracking-wide text-mm-text-secondary">{item.date} · Mood {item.mood}/5</p>
                <p className="max-h-24 overflow-hidden text-sm text-mm-text-primary">{item.text}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedEntryId((prev) => (prev === item.id ? null : item.id))}
                    className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs font-semibold text-mm-text-secondary hover:text-mm-text-primary"
                  >
                    {expandedEntryId === item.id ? "Hide review" : "Review"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeJournal(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-800 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-900/20"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>

                {expandedEntryId === item.id && (
                  <div className="mt-3 rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm">
                    <p className="text-mm-text-primary">Summary: <span className="text-mm-text-secondary">{item.summary}</span></p>
                    <p className="mt-1 text-mm-text-primary">Tone: <span className="text-mm-primary">{item.tone}</span></p>
                    <p className="mt-1 text-mm-text-primary">Detected mood: <span className="text-mm-primary">{item.detectedMood}/5 ({item.detectedLabel})</span></p>
                    <p className="mt-1 text-mm-text-primary">Keywords:</p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {item.keywords.length === 0 && <span className="text-mm-text-secondary">No strong keywords</span>}
                      {item.keywords.map((keyword) => (
                        <span key={keyword} className="rounded-full border border-slate-600 px-2 py-1 text-xs text-mm-text-secondary">
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
          </GlassCard>
        )}
      </div>

      <GlassCard className="p-4 md:p-5">
        <h3 className="text-xl font-semibold text-mm-text-primary">Your Journal Entries</h3>
        <p className="mt-1 text-sm text-mm-text-secondary">Browse your past reflections with mood snapshots.</p>

        <div className="mt-4 max-h-[360px] space-y-2 overflow-y-auto pr-1">
          {sortedJournals.length === 0 && <p className="text-sm text-mm-text-secondary">No entries yet.</p>}
          {sortedJournals.map((item) => (
            <article key={`review-${item.id}`} className="rounded-xl border border-slate-700 bg-slate-900 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-wide text-mm-text-secondary">{item.date}</p>
                <p className="text-sm text-mm-text-primary">
                  <span className="mr-1">{moodEmoji(item.mood)}</span>
                  Mood {item.mood}/5
                </p>
              </div>

              <p className="mt-2 text-sm text-mm-text-primary">
                {expandedEntryId === item.id ? item.text : `${item.text.slice(0, 130)}${item.text.length > 130 ? "..." : ""}`}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedEntryId((prev) => (prev === item.id ? null : item.id))}
                  className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs font-semibold text-mm-text-secondary hover:text-mm-text-primary"
                >
                  {expandedEntryId === item.id ? "Collapse" : "Expand"}
                </button>
                <button
                  type="button"
                  onClick={() => removeJournal(item.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-800 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-900/20"
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
