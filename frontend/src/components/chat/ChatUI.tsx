import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, UserRound, MessageSquare } from "lucide-react";
import { api } from "../../services/api";
import type { ChatMessage, Emotion } from "../../types";

export function ChatUI() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);

  const memory = useMemo(
    () =>
      messages
        .filter((m) => m.role === "user")
        .slice(-6)
        .map((m) => ({ text_preview: m.content, detected_emotion: "neutral" as Emotion })),
    [messages],
  );

  const send = async () => {
    const prompt = value.trim();
    if (!prompt || typing) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: prompt,
      ts: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setValue("");
    setTyping(true);

    try {
      const emotionRes = await api.analyzeEmotion(prompt);
      const aiRes = await api.generateResponse(prompt, emotionRes.emotion, memory);

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: aiRes.response,
          ts: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            error instanceof Error && error.message.includes("Unauthorized")
              ? "Your session has expired. Please log in again so I can continue supporting you safely."
              : "I am having trouble responding right now. Please try again in a moment.",
          ts: new Date().toISOString(),
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-50 inline-flex h-12 w-12 items-center justify-center rounded-full bg-mm-primary text-white shadow-soft transition hover:translate-y-[-2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mm-primary"
        aria-label="Toggle AI chat"
      >
        <MessageSquare size={20} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-20 right-6 z-50 flex h-[540px] w-[420px] max-w-[calc(100vw-2rem)] flex-col rounded-2xl border border-slate-700 bg-mm-card p-4 shadow-soft"
          >
            <header className="mb-3 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-mm-text-primary">AI Companion</h3>
              <span className="text-base text-mm-text-secondary">Private session</span>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto pr-1">
              {messages.length === 0 && (
                <p className="rounded-xl bg-slate-800 px-3 py-2 text-base text-mm-text-secondary">
                  Share how you are feeling. I will respond with empathy and practical support.
                </p>
              )}

              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`flex max-w-[88%] items-start gap-2 rounded-2xl px-3 py-2 text-base leading-relaxed ${
                        isUser ? "bg-mm-primary/90 text-white" : "bg-slate-800 text-mm-text-primary"
                      }`}
                    >
                      <span className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-black/20">
                        {isUser ? <UserRound size={14} /> : <Bot size={14} />}
                      </span>
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                );
              })}

              {typing && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl bg-slate-800 px-3 py-2 text-base text-mm-text-secondary">
                    <Bot size={14} />
                    <span className="animate-pulse">Typing...</span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Tell me what is on your mind..."
                className="h-11 flex-1 rounded-xl border border-slate-600 bg-slate-900 px-3 text-base text-mm-text-primary placeholder:text-mm-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mm-primary"
              />
              <button
                type="button"
                onClick={send}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-mm-primary text-white transition hover:brightness-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mm-primary"
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
