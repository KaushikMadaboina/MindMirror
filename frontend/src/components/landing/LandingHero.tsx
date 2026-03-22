import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Music2, Shield, Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import { AnimatedBackground } from "./AnimatedBackground";
import { TypingChatDemo } from "./TypingChatDemo";

const floatingSymbols = [
  { symbol: "📝", left: "6%", top: "16%", delay: 0, duration: 9 },
  { symbol: "😊", left: "20%", top: "72%", delay: 0.6, duration: 10 },
  { symbol: "😔", left: "86%", top: "22%", delay: 1.1, duration: 11 },
  { symbol: "😌", left: "73%", top: "78%", delay: 0.4, duration: 9.5 },
  { symbol: "🎵", left: "47%", top: "12%", delay: 1.6, duration: 10.5 },
  { symbol: "💬", left: "91%", top: "56%", delay: 1.2, duration: 8.8 },
];

export function LandingHero() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 10;
      const y = (event.clientY / window.innerHeight - 0.5) * 10;
      setParallax({ x, y });
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden px-6 py-8 md:px-8">
      <AnimatedBackground />

      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65 }}
        className="pointer-events-none absolute left-0 right-0 top-10 z-10 text-center"
      >
        <h1 className="bg-gradient-to-r from-indigo-200 via-white to-emerald-200 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent md:text-7xl">
          MindMirror
        </h1>
        <p className="mt-2 text-sm text-mm-text-secondary md:text-base">Your calm space to reflect, heal, and grow.</p>
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ transform: `translate(${parallax.x * 0.35}px, ${parallax.y * 0.35}px)` }}
      >
        {floatingSymbols.map((item) => (
          <motion.span
            key={`${item.symbol}-${item.left}-${item.top}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: [0.22, 0.45, 0.22], y: [0, -12, 0] }}
            transition={{ duration: item.duration, repeat: Infinity, ease: "easeInOut", delay: item.delay }}
            className="absolute text-2xl md:text-3xl"
            style={{ left: item.left, top: item.top }}
          >
            {item.symbol}
          </motion.span>
        ))}
      </motion.div>

      <div className="pointer-events-none absolute left-[-10rem] top-[-7rem] h-[26rem] w-[26rem] rounded-full bg-mm-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-9rem] right-[-7rem] h-[24rem] w-[24rem] rounded-full bg-emerald-500/20 blur-3xl" />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.3, 0.55, 0.3], scale: [1, 1.04, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-x-[20%] top-[24%] h-40 rounded-full bg-indigo-500/18 blur-3xl"
      />

      <div className="mx-auto mt-20 grid w-full max-w-7xl gap-16 px-2 md:grid-cols-2 md:px-8">
        <motion.div initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} className="relative z-10 space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-mm-card px-4 py-2 text-base font-medium text-mm-text-secondary">
            <Sparkles size={16} className="text-mm-primary" /> AI-powered mental wellness platform
          </p>
          <h1 className="text-5xl font-bold leading-tight text-mm-text-primary">Reflect deeply. Track clearly. Heal consistently.</h1>
          <p className="max-w-2xl text-lg text-mm-text-secondary">
            MindMirror helps you understand emotional patterns with private journaling, calm AI support, and therapeutic music suggestions.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link to="/register">
              <Button size="lg" className="h-12 px-7 shadow-[0_0_30px_rgba(99,102,241,0.25)]">
                Start free <ArrowRight size={16} className="ml-2" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="soft" className="h-12 px-7">
                Sign in
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap gap-4 text-base text-mm-text-secondary">
            <span className="inline-flex items-center gap-2">
              <Shield size={16} className="text-mm-accent" /> Encrypted journaling
            </span>
            <span className="inline-flex items-center gap-2">
              <Music2 size={16} className="text-mm-primary" /> Emotion-based playlists
            </span>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} className="relative z-10">
          <TypingChatDemo />
        </motion.div>
      </div>
    </section>
  );
}
