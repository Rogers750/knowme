import { useState, useRef, useEffect, KeyboardEvent, ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import responseStyle from "../prompts/response_style.md?raw";
import aboutMe from "../prompts/about_me.md?raw";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const SYSTEM_PROMPT = `${responseStyle}

${aboutMe}`;

// Tailwind styles for markdown in assistant replies (no typography plugin).
const markdownComponents = {
  p: ({ children }: { children?: ReactNode }) => (
    <p className="mb-2 last:mb-0">{children}</p>
  ),
  ul: ({ children }: { children?: ReactNode }) => (
    <ul className="list-disc pl-4 mb-2 last:mb-0 space-y-1">{children}</ul>
  ),
  ol: ({ children }: { children?: ReactNode }) => (
    <ol className="list-decimal pl-4 mb-2 last:mb-0 space-y-1">{children}</ol>
  ),
  strong: ({ children }: { children?: ReactNode }) => (
    <strong className="font-semibold text-ink">{children}</strong>
  ),
  a: ({ children, href }: { children?: ReactNode; href?: string }) => (
    <a href={href} target="_blank" rel="noreferrer" className="text-sun underline">
      {children}
    </a>
  ),
};

interface ChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Chat({ isOpen, onClose }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hey! I'm Sagar's AI. Ask me anything — his experience, tech stack, what problems he's solved, or whether he'd be a good fit for your team.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // In local dev, VITE_DEEPSEEK_API_KEY is set in .env.local — calls DeepSeek directly.
  // In production (Vercel), that var is absent — calls go through /api/chat serverless proxy.
  const localApiKey = import.meta.env.VITE_DEEPSEEK_API_KEY as string | undefined;

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setLoading(true);

    const payload = {
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...updated.map((m) => ({ role: m.role, content: m.content })),
      ],
      max_tokens: 350,
      temperature: 0.65,
    };

    try {
      const res = localApiKey
        ? await fetch("https://api.deepseek.com/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localApiKey}`,
            },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      const reply =
        data.choices?.[0]?.message?.content ??
        "Something went wrong. Please try again.";
      setMessages([...updated, { role: "assistant", content: reply }]);
    } catch {
      setMessages([
        ...updated,
        {
          role: "assistant",
          content:
            "Couldn't connect right now. You can reach Sagar at sagarsinghraw77@gmail.com.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  const suggestions = [
    "What's his strongest skill?",
    "Has he worked with RAG/LLMs?",
    "Tell me about his ML work",
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-ink/30 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <div
        className={`fixed bottom-0 right-0 md:bottom-6 md:right-6 z-50 flex flex-col w-full md:w-[420px] h-[580px] bg-paper border border-ink/10 md:rounded-2xl shadow-[0_24px_80px_-12px_rgba(90,45,15,0.35)] transition-all duration-300 ease-out ${
          isOpen
            ? "translate-y-0 opacity-100"
            : "translate-y-6 opacity-0 pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink/10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-sun/15 border border-sun/25 flex items-center justify-center">
              <span className="text-sun text-sm font-semibold font-display">SR</span>
            </div>
            <div>
              <p className="font-display text-base font-semibold text-ink leading-none">
                Sagar's AI
              </p>
              <p className="text-[11px] text-ink-dim mt-1">
                Ask about his work & experience
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-ink-dim hover:text-ink transition-colors p-1"
            aria-label="Close"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[88%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-ink text-paper rounded-br-sm"
                    : "bg-[#f3e6d6] text-ink rounded-bl-sm"
                }`}
              >
                {msg.role === "assistant" ? (
                  <ReactMarkdown components={markdownComponents}>
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          ))}

          {messages.length === 1 && !loading && (
            <div className="flex flex-wrap gap-2 mt-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setInput(s);
                    setTimeout(() => inputRef.current?.focus(), 50);
                  }}
                  className="text-xs px-3 py-1.5 rounded-full bg-white/50 border border-ink/15 text-ink-dim hover:bg-sun/10 hover:border-sun/30 hover:text-sun transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-[#f3e6d6] px-4 py-3 rounded-2xl rounded-bl-sm">
                <div className="flex gap-1.5 items-center">
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      className="w-1.5 h-1.5 bg-ink-dim rounded-full animate-bounce"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-4 pb-4 pt-2 border-t border-ink/10 flex-shrink-0">
          <div className="flex gap-2 items-end bg-white/60 border border-ink/15 rounded-xl px-4 py-2.5 focus-within:border-sun/50 transition-colors">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about Sagar..."
              rows={1}
              className="flex-1 bg-transparent text-sm text-ink placeholder-ink-dim/60 resize-none outline-none leading-relaxed max-h-24 py-0.5"
              style={{ scrollbarWidth: "none" }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="text-sun disabled:text-ink/25 transition-colors hover:text-ink disabled:cursor-not-allowed flex-shrink-0 pb-0.5"
              aria-label="Send message"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
          <p className="text-[10px] text-ink-dim text-center mt-2">
            Answers based on Sagar's profile
          </p>
        </div>
      </div>
    </>
  );
}
