import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Flame, Lightbulb, Music2, PlusCircle, Sparkles, Trash2 } from "lucide-react";
import { GlassCard } from "../components/ui/card";
import { MoodLineChart } from "../components/charts/MoodLineChart";
import { analyzeJournalText, useJournalStore } from "../state/journalStore";

export function DashboardPage() {
  const { journals, sortedJournals, addJournal, removeJournal } = useJournalStore();

  const [entryText, setEntryText] = useState("");
  const [entryMood, setEntryMood] = useState<number>(3);
  const [expandedEntryId, setExpandedEntryId] = useState<string | null>(null);

  const detectedPreview = useMemo(() => analyzeJournalText(entryText), [entryText]);

  const weeklyTrend = useMemo(() => {
    const grouped = journals.reduce<Record<string, { total: number; count: number }>>((acc, item) => {
      if (!acc[item.date]) {
        acc[item.date] = { total: 0, count: 0 };
      }
      acc[item.date].total += item.mood;
      acc[item.date].count += 1;
      return acc;
    }, {});

    return Object.entries(grouped)
      .map(([day, value]) => ({
        day,
        avg_score: Number((value.total / value.count).toFixed(2)),
        count: value.count,
      }))
      .sort((a, b) => a.day.localeCompare(b.day))
      .slice(-7);
  }, [journals]);

  const streak = useMemo(() => {
    const uniqueDates = Array.from(new Set(journals.map((j) => j.date))).sort((a, b) => b.localeCompare(a));
    if (uniqueDates.length === 0) return 0;

    let run = 1;
    for (let i = 1; i < uniqueDates.length; i += 1) {
      const prev = new Date(`${uniqueDates[i - 1]}T00:00:00`);
      const curr = new Date(`${uniqueDates[i]}T00:00:00`);
      const diffDays = Math.round((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        run += 1;
      } else {
        break;
      }
    }

    return run;
  }, [journals]);

  const moodSummary = useMemo(() => {
    const recent = sortedJournals.slice(0, 7);
    if (recent.length === 0) {
      return { average: 0, label: "Neutral" };
    }

    const avg = recent.reduce((sum, item) => sum + item.mood, 0) / recent.length;
    let label = "Neutral";

    if (avg <= 2) label = "Struggling";
    else if (avg <= 3.5) label = "Neutral";
    else if (avg <= 4.5) label = "Improving";
    else label = "Great";

    return { average: Number(avg.toFixed(1)), label };
  }, [sortedJournals]);

  const moodHeadline = useMemo(() => {
    if (moodSummary.label === "Struggling") return "Gently Struggling";
    if (moodSummary.label === "Neutral") return "Steadily Neutral";
    if (moodSummary.label === "Improving") return "Calmly Improving";
    return "Feeling Great";
  }, [moodSummary.label]);

  const handleQuickEntry = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanText = entryText.trim();
    if (!cleanText) return;

    const today = new Date().toISOString().slice(0, 10);
    addJournal({ text: cleanText, mood: entryMood, date: today });
    setEntryText("");
    setEntryMood(3);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-4">
        <GlassCard className="min-h-[220px] p-6">
          <p className="text-base text-mm-text-secondary">Mood Summary</p>
          <p className="mt-3 text-4xl font-bold text-mm-text-primary">{moodHeadline}</p>
          <p className="mt-3 text-sm text-mm-text-secondary">Average mood: {moodSummary.average}/5 from recent entries</p>
        </GlassCard>

        <GlassCard className="min-h-[220px] p-6">
          <p className="text-base text-mm-text-secondary">Journal Streak</p>
          <p className="mt-3 flex items-center gap-2 text-4xl font-bold text-mm-text-primary">
            <Flame className="text-amber-500" /> {streak} day{streak === 1 ? "" : "s"}
          </p>
          <p className="mt-3 text-sm text-mm-text-secondary">Consecutive days with at least one journal entry</p>
        </GlassCard>

        <GlassCard className="min-h-[220px] p-6 md:col-span-2">
          <p className="text-base text-mm-text-secondary">Quick Entry</p>
          <form onSubmit={handleQuickEntry} className="mt-3 space-y-3">
            <textarea
              value={entryText}
              onChange={(event) => setEntryText(event.target.value)}
              className="h-28 w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-base text-mm-text-primary placeholder:text-mm-text-secondary"
              placeholder="Write one thought..."
            />
            {entryText.trim().length > 0 && (
              <div className="rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-mm-text-secondary">
                <p className="font-semibold text-mm-text-primary">Tone insight</p>
                <p className="mt-1">Tone: {detectedPreview.tone}</p>
                <p>Summary: {detectedPreview.summary}</p>
                <p>Keywords: {detectedPreview.keywords.join(", ") || "none"}</p>
                <p className="text-mm-primary">Detected mood: {detectedPreview.detectedMood}/5 ({detectedPreview.detectedLabel})</p>
              </div>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex items-center gap-2 text-sm text-mm-text-secondary">
                Mood
                <select
                  value={entryMood}
                  onChange={(event) => setEntryMood(Number(event.target.value))}
                  className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-mm-text-primary"
                >
                  <option value={1}>1 - Low</option>
                  <option value={2}>2 - Rough</option>
                  <option value={3}>3 - Neutral</option>
                  <option value={4}>4 - Better</option>
                  <option value={5}>5 - Great</option>
                </select>
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-mm-primary px-4 py-2 text-sm font-semibold text-slate-950 transition hover:opacity-90"
              >
                <PlusCircle size={16} />
                Save Entry
              </button>
            </div>
          </form>
        </GlassCard>

        <GlassCard className="min-h-[220px] p-6 md:col-span-2 2xl:col-span-1">
          <p className="text-base text-mm-text-secondary">AI Suggestion</p>
          <p className="mt-3 text-base text-mm-text-primary">
            <Lightbulb size={16} className="mr-1 inline" /> Take a 4-minute breathing pause before your next task.
          </p>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
        <GlassCard className="p-5 md:p-6">
          <h2 className="text-2xl font-semibold text-mm-text-primary">Weekly Emotion Graph</h2>
          <p className="mt-2 text-sm text-mm-text-secondary">Mood trend from your journal entries (1 to 5)</p>
          <div className="mt-4 h-[420px] w-full rounded-2xl bg-slate-900 p-4">
            <MoodLineChart data={weeklyTrend} />
          </div>
        </GlassCard>

        <GlassCard className="p-5 md:p-6">
          <div className="mb-3 flex items-center gap-2">
            <Music2 size={18} className="text-mm-primary" />
            <h2 className="text-xl font-semibold text-mm-text-primary">Music</h2>
          </div>
          <p className="text-sm text-mm-text-secondary">Recommended calming tracks</p>
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-slate-700 bg-slate-900 p-3">
              <p className="text-sm font-medium text-mm-text-primary">Weightless - Marconi Union</p>
              <p className="text-xs text-mm-text-secondary">Ambient, slow breathing rhythm</p>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-900 p-3">
              <p className="text-sm font-medium text-mm-text-primary">Night Owl - Galimatias</p>
              <p className="text-xs text-mm-text-secondary">Soft lo-fi for decompression</p>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-900 p-3">
              <p className="text-sm font-medium text-mm-text-primary">Bloom - ODESZA</p>
              <p className="text-xs text-mm-text-secondary">Gentle uplift for evening reflection</p>
            </div>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5 md:p-6">
        <h2 className="text-2xl font-semibold text-mm-text-primary">Your Journals</h2>
        <p className="mt-2 text-sm text-mm-text-secondary">Review your past entries</p>

        <div className="mt-4 max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {sortedJournals.map((entry) => (
            <article key={entry.id} className="rounded-xl border border-slate-700 bg-slate-900 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-wide text-mm-text-secondary">{entry.date}</p>
                <p className="text-sm font-semibold text-mm-primary">Mood: {entry.mood}/5</p>
              </div>
              <p className="mt-2 text-sm leading-7 text-mm-text-primary">{entry.text}</p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedEntryId((prev) => (prev === entry.id ? null : entry.id))}
                  className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs font-semibold text-mm-text-secondary hover:text-mm-text-primary"
                >
                  {expandedEntryId === entry.id ? "Hide review" : "Review"}
                </button>
                <button
                  type="button"
                  onClick={() => removeJournal(entry.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-800 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-900/20"
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>

              {expandedEntryId === entry.id && (
                <div className="mt-3 rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm">
                  <p className="text-mm-text-primary">Summary: <span className="text-mm-text-secondary">{entry.summary}</span></p>
                  <p className="mt-1 text-mm-text-primary">Tone: <span className="text-mm-primary">{entry.tone}</span></p>
                  <p className="mt-1 text-mm-text-primary">Detected mood: <span className="text-mm-primary">{entry.detectedMood}/5 ({entry.detectedLabel})</span></p>
                  <p className="mt-1 text-mm-text-primary">Keywords:</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {entry.keywords.length === 0 && <span className="text-mm-text-secondary">No strong keywords</span>}
                    {entry.keywords.map((keyword) => (
                      <span key={keyword} className="inline-flex items-center gap-1 rounded-full border border-slate-600 px-2 py-1 text-xs text-mm-text-secondary">
                        <Sparkles size={10} />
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
    </motion.div>
  );
}
