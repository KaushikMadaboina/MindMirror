import { useMemo } from "react";
import { motion } from "framer-motion";
import { Flame, TrendingUp } from "lucide-react";
import { GlassCard } from "../components/ui/card";
import { MoodLineChart } from "../components/charts/MoodLineChart";
import { EmotionPieChart } from "../components/charts/EmotionPieChart";
import type { EmotionDistributionPoint, MoodTrendPoint } from "../types";
import { useJournalStore } from "../state/journalStore";

export function InsightsPage() {
  const { journals, sortedJournals } = useJournalStore();

  const trend = useMemo<MoodTrendPoint[]>(() => {
    const grouped = journals.reduce<Record<string, { total: number; count: number }>>((acc, item) => {
      if (!acc[item.date]) {
        acc[item.date] = { total: 0, count: 0 };
      }
      acc[item.date].total += item.mood;
      acc[item.date].count += 1;
      return acc;
    }, {});

    return Object.entries(grouped)
      .map(([day, value]) => ({ day, avg_score: Number((value.total / value.count).toFixed(2)), count: value.count }))
      .sort((a, b) => a.day.localeCompare(b.day))
      .slice(-14);
  }, [journals]);

  const distribution = useMemo<EmotionDistributionPoint[]>(() => {
    const grouped = journals.reduce<Record<string, number>>((acc, item) => {
      acc[item.tone] = (acc[item.tone] ?? 0) + 1;
      return acc;
    }, {});

    const mapToneToEmotion = (tone: string) => {
      if (tone === "positive") return "happy";
      if (tone === "stressed") return "stressed";
      if (tone === "mixed") return "calm";
      return "neutral";
    };

    return Object.entries(grouped).map(([tone, count]) => ({
      detected_emotion: mapToneToEmotion(tone) as EmotionDistributionPoint["detected_emotion"],
      count,
    }));
  }, [journals]);

  const streak = useMemo(() => {
    const uniqueDates = Array.from(new Set(journals.map((j) => j.date))).sort((a, b) => b.localeCompare(a));
    if (uniqueDates.length === 0) return 0;

    let run = 1;
    for (let i = 1; i < uniqueDates.length; i += 1) {
      const prev = new Date(`${uniqueDates[i - 1]}T00:00:00`);
      const curr = new Date(`${uniqueDates[i]}T00:00:00`);
      const diffDays = Math.round((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) run += 1;
      else break;
    }
    return run;
  }, [journals]);

  const average = useMemo(() => {
    if (sortedJournals.length === 0) return 0;
    return Number((sortedJournals.reduce((sum, entry) => sum + entry.mood, 0) / sortedJournals.length).toFixed(1));
  }, [sortedJournals]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <GlassCard className="p-5">
          <p className="text-sm text-mm-text-secondary">Current Streak</p>
          <p className="mt-2 flex items-center gap-2 text-3xl font-bold text-mm-text-primary"><Flame className="text-amber-500" />{streak} days</p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-sm text-mm-text-secondary">Average Mood</p>
          <p className="mt-2 text-3xl font-bold text-mm-text-primary">{average}/5</p>
        </GlassCard>
        <GlassCard className="p-5 md:col-span-2">
          <p className="text-sm text-mm-text-secondary">Insights Signal</p>
          <p className="mt-2 flex items-center gap-2 text-2xl font-semibold text-mm-text-primary">
            <TrendingUp className="text-mm-primary" />
            {average >= 4 ? "Strong upward mood trend" : average >= 3 ? "Steady emotional baseline" : "Needs gentle reset"}
          </p>
        </GlassCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <GlassCard>
          <h2 className="mb-2 text-lg font-semibold">Mood Trend (Recent)</h2>
          <MoodLineChart data={trend} />
        </GlassCard>
        <GlassCard>
          <h2 className="mb-2 text-lg font-semibold">Emotion Distribution</h2>
          <EmotionPieChart data={distribution} />
        </GlassCard>
      </div>

      <GlassCard className="xl:col-span-2">
        <h3 className="text-lg font-semibold">Mood Insights Summary</h3>
        <p className="mt-2 text-sm text-mm-text-secondary">
          Based on your recent entries, your emotional trend is {average >= 4 ? "improving" : average >= 3 ? "stable" : "recovering"}.
          Keep journaling daily to strengthen your streak and improve recommendation accuracy.
        </p>
      </GlassCard>
    </motion.div>
  );
}
