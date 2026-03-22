import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bot, UserRound } from "lucide-react";

const USER_LINE = "I feel overwhelmed today.";
const AI_LINE =
  "I hear that today feels overwhelming, and that is a lot to carry. It sounds like your mind is trying to hold too many things at once. Let us make this lighter: pick one small task and breathe slowly for one minute before starting it.";

export function TypingChatDemo() {
  const [typed, setTyped] = useState("");

  useEffect(() => {
    let index = 0;
    let timer: number;

    const startTyping = () => {
      timer = window.setInterval(() => {
        index += 1;
        setTyped(AI_LINE.slice(0, index));
        if (index >= AI_LINE.length) {
          window.clearInterval(timer);
          window.setTimeout(() => {
            index = 0;
            setTyped("");
            startTyping();
          }, 1700);
        }
      }, 26);
    };

    startTyping();

    return () => window.clearInterval(timer);
  }, []);

  const showCursor = useMemo(() => typed.length < AI_LINE.length, [typed.length]);

  return (
    <motion.div
      animate={{ boxShadow: ["0 0 0 rgba(99,102,241,0)", "0 0 24px rgba(99,102,241,0.22)", "0 0 0 rgba(99,102,241,0)"] }}
      transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
      className="rounded-2xl border border-slate-700 bg-mm-card p-4 shadow-soft md:p-5"
    >
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex justify-end">
          <div className="flex max-w-[88%] items-start gap-2 rounded-2xl bg-mm-primary/90 px-3 py-2 text-base text-white">
            <span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/20">
              <UserRound size={14} />
            </span>
            <p>{USER_LINE}</p>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
          <div className="flex max-w-[92%] items-start gap-2 rounded-2xl bg-slate-800 px-3 py-2 text-base leading-relaxed text-mm-text-primary">
            <span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/20">
              <Bot size={14} />
            </span>
            <p>
              {typed}
              {showCursor && (
                <motion.span
                  aria-hidden="true"
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="ml-1 inline-block"
                >
                  |
                </motion.span>
              )}
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
