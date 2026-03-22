import { motion } from "framer-motion";
import type { Emotion } from "../../types";

const moodOptions: Array<{ score: number; emoji: string; label: Emotion }> = [
  { score: 1, emoji: "😣", label: "angry" },
  { score: 2, emoji: "😔", label: "sad" },
  { score: 3, emoji: "😐", label: "neutral" },
  { score: 4, emoji: "🙂", label: "calm" },
  { score: 5, emoji: "😄", label: "happy" },
];

export function MoodPicker({
  selected,
  onSelect,
}: {
  selected: number;
  onSelect: (score: number, emotion: Emotion) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {moodOptions.map((mood) => (
        <motion.button
          key={mood.score}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(mood.score, mood.label)}
          className={`rounded-2xl border px-3 py-2 text-xl ${
            selected === mood.score
              ? "border-sky-500 bg-sky-500/20"
              : "border-slate-300/70 bg-white/60 dark:border-slate-700 dark:bg-slate-800/60"
          }`}
          aria-label={`Set mood ${mood.label}`}
        >
          {mood.emoji}
        </motion.button>
      ))}
    </div>
  );
}
