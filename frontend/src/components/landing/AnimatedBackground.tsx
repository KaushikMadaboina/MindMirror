import { motion } from "framer-motion";

export function AnimatedBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-[-6rem] top-[8%] h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"
      />
      <motion.div
        animate={{ x: [0, -24, 0], y: [0, 22, 0], scale: [1, 1.04, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
        className="absolute right-[2%] top-[18%] h-96 w-96 rounded-full bg-cyan-400/12 blur-3xl"
      />
      <motion.div
        animate={{ x: [0, 18, 0], y: [0, -16, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        className="absolute bottom-[-7rem] right-[25%] h-72 w-72 rounded-full bg-emerald-400/12 blur-3xl"
      />
      <motion.div
        animate={{ opacity: [0.3, 0.5, 0.3], scale: [1, 1.03, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-slate-900/0 to-emerald-400/5"
      />
    </div>
  );
}
