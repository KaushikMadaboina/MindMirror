import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { api } from "../../services/api";
import type { ChatMessage, Emotion } from "../../types";

export function FloatingChat() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const memory = useMemo(
    () =>
      messages
        .filter((m) => m.role === "user")
        .slice(-5)
        .map((m) => ({ text_preview: m.content, detected_emotion: "neutral" as Emotion })),
    [messages],
  );

  const send = async () => {
    if (!value.trim() || loading) return;
    const prompt = value.trim();
    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", content: prompt, ts: new Date().toISOString() };
    setMessages((prev) => [...prev, userMessage]);
    setValue("");
    setLoading(true);

    try {
      const emotionRes = await api.analyzeEmotion(prompt);
      const aiRes = await api.generateResponse(prompt, emotionRes.emotion, memory);
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: aiRes.response,
        ts: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "I am here with you. I could not reach the AI service right now, but you can keep sharing and I will continue to support you.",
          ts: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button className="fixed bottom-6 right-6 z-50 h-12 w-12 rounded-full p-0" onClick={() => setOpen((v) => !v)}>
        <MessageCircle size={20} />
      </Button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 right-6 z-50 flex h-[28rem] w-[22rem] flex-col rounded-3xl border border-white/40 bg-white/80 p-4 shadow-2xl backdrop-blur-2xl dark:border-slate-700/70 dark:bg-slate-900/70"
          >
            <p className="mb-3 text-sm font-semibold">AI Companion</p>
            <div className="mb-3 flex-1 space-y-2 overflow-y-auto">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl p-3 text-sm ${
                    msg.role === "user"
                      ? "ml-8 bg-sky-500 text-white"
                      : "mr-8 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  }`}
                >
                  {msg.content}
                </motion.div>
              ))}
              {loading && <div className="animate-pulse text-xs text-slate-500">MindMirror is thinking...</div>}
            </div>
            <div className="flex items-center gap-2">
              <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Share how you feel..." />
              <Button size="sm" onClick={send}>
                <Send size={14} />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
