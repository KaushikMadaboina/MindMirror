import { motion } from "framer-motion";
import { BookHeart, ChartLine, Bot } from "lucide-react";
import { LandingHero } from "../components/landing/LandingHero";

const features = [
  { icon: BookHeart, title: "Reflective Journaling", desc: "Rich writing space with emotion analysis and intelligent timeline search." },
  { icon: ChartLine, title: "Mood Intelligence", desc: "Interactive trend analytics designed to reveal emotional patterns over time." },
  { icon: Bot, title: "Empathetic Companion", desc: "Context-aware AI support that reflects your words and offers gentle next steps." },
];

export function LandingPage() {
  return (
    <div className="bg-app">
      <LandingHero />

      <section id="features" className="px-6 pb-8 md:px-8">
        <div className="mx-auto grid w-full gap-6 md:grid-cols-3 xl:max-w-[1500px]">
          {features.map((item, idx) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5, scale: 1.015 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              className="rounded-2xl border border-slate-700 bg-mm-card p-6 shadow-soft transition-shadow hover:shadow-[0_0_28px_rgba(99,102,241,0.18)]"
            >
              <item.icon className="mb-3 text-mm-primary" />
              <h3 className="text-xl font-semibold text-mm-text-primary">{item.title}</h3>
              <p className="mt-2 text-base text-mm-text-secondary">{item.desc}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-800 px-6 py-6 md:px-8">
        <div className="mx-auto flex w-full flex-wrap items-center justify-between gap-3 text-base text-mm-text-secondary xl:max-w-[1500px]">
          <p>MindMirror: secure mental wellness companion for modern life.</p>
          <div className="flex gap-4">
            <a className="hover:text-mm-text-primary" href="#">X</a>
            <a className="hover:text-mm-text-primary" href="#">LinkedIn</a>
            <a className="hover:text-mm-text-primary" href="#">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
