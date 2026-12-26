import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, RotateCcw, Sparkles, X } from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const STORE = "aixperts-assistant";

type Msg = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "Which AI service fits my business?",
  "Do you build Hindi voice agents?",
  "Suggest an AI course for beginners",
  "How do I book a free consultation?",
];

const GREETING: Msg = {
  role: "assistant",
  content: "Hi! I'm the AIxperts Labs assistant. Ask me about our voice agents, AI agents, LLM apps or courses, in English or Hindi.",
};

/** Turns [text](url) and bare URLs into links; links to this site open in the app. */
function RichText({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)]+[^\s).,!?])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const label = m[1] ?? m[3];
    const url = m[2] ?? m[3];
    const local = url.match(/^https?:\/\/(?:www\.)?aixpertslabs\.com(\/[^\s]*)?$/);
    const cls = "font-semibold text-orange-600 underline decoration-orange-300 underline-offset-2 hover:text-orange-700";
    parts.push(
      local ? (
        <Link key={k++} to={local[1] || "/"} onClick={onNavigate} className={cls}>
          {label.replace(/^https?:\/\/(www\.)?/, "")}
        </Link>
      ) : (
        <a key={k++} href={url} target="_blank" rel="noopener noreferrer" className={cls}>
          {label.replace(/^https?:\/\/(www\.)?/, "")}
        </a>
      )
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>{p}</Fragment>
      ))}
    </>
  );
}

/** Floating "Ask AI" chat that answers questions about the studio and the academy. Shown only when the server has it enabled. */
export default function Assistant() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || "null");
      return Array.isArray(saved) && saved.length ? saved : [GREETING];
    } catch {
      return [GREETING];
    }
  });
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/assistant`)
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d) => setEnabled(Boolean(d.enabled)))
      .catch(() => setEnabled(false));
  }, []);

  useEffect(() => {
    sessionStorage.setItem(STORE, JSON.stringify(msgs));
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    const next = [...msgs, { role: "user" as const, content }];
    setMsgs(next);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${API_URL}/api/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The greeting is ours, not the model's, so it isn't sent.
        body: JSON.stringify({ messages: next.filter((m) => m.content !== GREETING.content) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "The assistant couldn't answer just now.");
      setMsgs([...next, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  if (!enabled) return null;
  const fresh = msgs.length === 1;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="AIxperts Labs assistant"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 bottom-3 z-[60] flex h-[78vh] flex-col overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_30px_80px_-20px_rgba(5,8,22,0.45)] sm:inset-x-auto sm:right-5 sm:bottom-24 sm:h-[600px] sm:max-h-[calc(100vh-8rem)] sm:w-[390px]"
          >
            <header className="relative overflow-hidden bg-[#060816] px-5 py-4 text-white">
              <div aria-hidden="true" className="absolute -left-10 -top-16 h-40 w-40 rounded-full bg-indigo-500/40 blur-3xl" />
              <div aria-hidden="true" className="absolute -right-10 -bottom-16 h-40 w-40 rounded-full bg-orange-500/30 blur-3xl" />
              <div className="relative flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <p className="font-display font-semibold">Ask AIxperts</p>
                  <p className="flex items-center gap-1.5 text-[12px] text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> AI assistant · replies in seconds
                  </p>
                </div>
                {!fresh && (
                  <button
                    type="button"
                    onClick={() => {
                      setMsgs([GREETING]);
                      setError("");
                    }}
                    aria-label="Start a new chat"
                    className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white">
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-paper/60 px-4 py-5" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <p
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed ${
                      m.role === "user" ? "rounded-br-md bg-ink text-white" : "rounded-bl-md border border-line bg-white text-slate-700"
                    }`}
                  >
                    {m.role === "assistant" ? <RichText text={m.content} onNavigate={() => setOpen(false)} /> : m.content}
                  </p>
                </div>
              ))}
              {busy && (
                <div className="flex justify-start" aria-label="Assistant is typing">
                  <span className="flex gap-1 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3.5">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-1.5 w-1.5 rounded-full bg-slate-400 motion-safe:animate-bounce" style={{ animationDelay: `${d * 120}ms` }} />
                    ))}
                  </span>
                </div>
              )}
              {error && <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-[14px] text-red-700">{error}</p>}
              {fresh && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {STARTERS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-line bg-white px-3.5 py-2 text-left text-[13px] font-medium text-slate-700 transition hover:border-orange-300 hover:text-ink"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={onSubmit} className="border-t border-line bg-white p-3">
              <div className="flex items-end gap-2 rounded-2xl border border-line-strong bg-white px-3 py-2 focus-within:border-ink">
                <label htmlFor="assistant-input" className="sr-only">
                  Your question
                </label>
                <textarea
                  id="assistant-input"
                  ref={inputRef}
                  rows={1}
                  value={input}
                  maxLength={1500}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  placeholder="Ask about services or courses…"
                  className="max-h-28 flex-1 resize-none bg-transparent py-1.5 text-[15px] text-ink placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  aria-label="Send"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white transition hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 px-1 text-center text-[11px] text-slate-400">AI answers can be wrong. The team confirms fees, dates and quotes.</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close the assistant" : "Ask our AI assistant"}
        className={`group fixed right-5 bottom-[84px] z-40 flex h-12 items-center gap-2 rounded-full bg-[#060816] pl-3.5 pr-4 text-white shadow-[0_12px_30px_-6px_rgba(5,8,22,0.5)] transition hover:-translate-y-0.5 ${open ? "max-sm:hidden" : ""}`}
      >
        <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-pink-500">
          {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
          {!open && <span aria-hidden="true" className="absolute inset-0 rounded-full bg-orange-500/60 motion-safe:animate-ping [animation-duration:2.5s]" />}
        </span>
        <span className="text-[14px] font-semibold">{open ? "Close" : "Ask AI"}</span>
      </button>
    </>
  );
}
