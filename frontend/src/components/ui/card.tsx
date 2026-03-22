import { motion } from "framer-motion";
import { cn } from "../../utils/cn";
import type { ReactNode } from "react";

export function GlassCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.section
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 250, damping: 18 }}
      className={cn(
        "rounded-2xl border border-slate-700 bg-mm-card p-6 shadow-soft transition-shadow hover:shadow-[0_0_24px_rgba(99,102,241,0.18)]",
        className,
      )}
    >
      {children}
    </motion.section>
  );
}
