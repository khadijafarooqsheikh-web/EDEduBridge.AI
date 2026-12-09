import { useState, type FormEvent } from "react";
import { RotateCcw, Send } from "lucide-react";
import type { StudyBridge, TargetLevel, TutorMessage } from "../types";

interface TutorViewProps {
  activeBridge: StudyBridge | null;
  topic: string;
  targetLevel: TargetLevel;
  language: string;
}

type TutorMode = "socratic" | "example" | "direct";

export default function TutorView({
  activeBridge,
  topic,
  targetLevel,
  language,
}: TutorViewProps) {
  const [mode, setMode] = useState<TutorMode>("socratic");
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveTopic = activeBridge?.topic || topic.trim() || "General Concepts";

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setIsSending(true);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: effectiveTopic,
          contextSummary: activeBridge ? `${activeBridge.title}: ${activeBridge.summary}` : "",
          targetLevel: activeBridge?.targetLevel || targetLevel,
          language: activeBridge?.language || language,
          mode,
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Tutor request failed.");
      }

      const assistantMsg: TutorMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reach the tutor.");
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendQuestion(input);
  }

  return (
    <div className="flex min-h-[540px] flex-col rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Guided Tutor
          </h2>
          <p className="text-xs text-slate-500">
            Topic: {effectiveTopic} · {activeBridge?.targetLevel || targetLevel} ·{" "}
            {activeBridge?.language || language}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: "socratic", label: "Socratic Hints" },
                { id: "example", label: "Worked Examples" },
                { id: "direct", label: "Direct Answer" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  mode === item.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              aria-label="Reset tutor conversation"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="space-y-4 py-6">
            <p className="text-sm leading-relaxed text-slate-600">
              Ask where you feel stuck, test your intuition, or request a step-by-step walkthrough.
              Switch tutoring modes above at any time.
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                `What is the most common mistake students make in ${effectiveTopic}?`,
                `Walk me through a concrete beginner example of ${effectiveTopic}.`,
                `Give me a quick hint to check if I understand ${effectiveTopic}.`,
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuestion(prompt)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-sky-700 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-800"
                }`}
              >
                {msg.content}
              </div>
              <span className="mt-1 text-[11px] text-slate-400">
                {msg.role === "user" ? "You" : "EduBridge Tutor"} · {msg.timestamp}
              </span>
            </div>
          ))
        )}

        {isSending && (
          <div className="flex items-start">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
              Thinking through the next step...
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-3 border-t border-slate-200 p-4"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask a question about ${effectiveTopic}...`}
          className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || isSending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}
