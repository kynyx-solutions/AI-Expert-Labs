import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUp, Mail, PhoneCall, RotateCcw, Sparkles, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { submitForm } from "./lib/api";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const STORE = "aixperts-assistant";
const VISITOR = "aixperts-visitor";

type Msg = { role: "user" | "assistant"; content: string; local?: boolean };
type Channel = "email" | "whatsapp" | "call";
type Visitor = { name: string; phone: string; email: string; preferred: Channel };

const CHANNEL_OPTIONS: { value: Channel; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "whatsapp", label: "WhatsApp", icon: FaWhatsapp },
  { value: "call", label: "Call", icon: PhoneCall },
  { value: "email", label: "Email", icon: Mail },
];
const CHANNEL_LABEL: Record<Channel, string> = { whatsapp: "WhatsApp", call: "Call", email: "Email" };

const loadVisitor = (): Visitor | null => {
  try {
    const v = JSON.parse(localStorage.getItem(VISITOR) || "null");
    return v && v.name && v.phone && v.email && v.preferred ? v : null;
  } catch {
    return null;
  }
};

const STARTERS = [
  "Which AI service fits my business?",
  "Do you build Hindi voice agents?",
  "Suggest an AI course for beginners",
  "How do I book a free consultation?",
];

const greeting = (name?: string): Msg => ({
  role: "assistant",
  local: true,
  content: `Hi${name ? ` ${name.split(" ")[0]}` : ""}! I'm Xpert, the AIxperts Labs assistant. Ask me about our voice agents, AI agents, LLM apps or courses, in English or Hindi.`,
});
const OLD_GREETING = "Hi! I'm Xpert, the AIxperts Labs assistant. Ask me about our voice agents, AI agents, LLM apps or courses, in English or Hindi.";

const field =
  "w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-slate-400 focus:border-ink focus:outline-none";

/** Asked once, before the first chat: who the visitor is and how the team should reach them. */
function DetailsForm({ initial, onDone }: { initial: Visitor | null; onDone: (v: Visitor) => void }) {
  const [v, setV] = useState<Visitor>(initial ?? { name: "", phone: "", email: "", preferred: "whatsapp" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof Visitor) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = { ...v, name: v.name.trim(), phone: v.phone.trim(), email: v.email.trim() };
    const digits = clean.phone.replace(/\D/g, "");
    if (clean.name.length < 2) return setError("Please enter your name.");
    if (digits.length < 10 || digits.length > 13) return setError("Please enter a valid phone number.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) return setError("Please enter a valid email.");
    setBusy(true);
    setError("");
    try {
      await submitForm({
        formType: "consultation",
        source: "xpert-assistant",
        name: clean.name,
        phone: clean.phone,
        email: clean.email,
        subject: `Xpert chat: prefers ${CHANNEL_LABEL[clean.preferred]}`,
        message: `Started a chat with Xpert, the website assistant.\nPreferred way to connect: ${CHANNEL_LABEL[clean.preferred]}`,
      });
      onDone(clean);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save your details. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex-1 overflow-y-auto bg-paper/60 px-5 py-5" noValidate>
      <p className="font-display text-[19px] font-semibold text-ink">Before we start</p>
      <p className="mt-1 text-[14px] leading-relaxed text-slate-600">Share a few details so our team can follow up with you after the chat.</p>
      <div className="mt-5 space-y-3">
        <div>
          <label htmlFor="xp-name" className="mb-1 block text-[13px] font-medium text-slate-700">Name</label>
          <input id="xp-name" autoComplete="name" value={v.name} onChange={set("name")} maxLength={80} className={field} placeholder="Your full name" />
        </div>
        <div>
          <label htmlFor="xp-phone" className="mb-1 block text-[13px] font-medium text-slate-700">Contact number</label>
          <input id="xp-phone" type="tel" inputMode="tel" autoComplete="tel" value={v.phone} onChange={set("phone")} maxLength={20} className={field} placeholder="+91 98xxx xxxxx" />
        </div>
        <div>
          <label htmlFor="xp-email" className="mb-1 block text-[13px] font-medium text-slate-700">Email</label>
          <input id="xp-email" type="email" inputMode="email" autoComplete="email" value={v.email} onChange={set("email")} maxLength={120} className={field} placeholder="you@company.com" />
        </div>
        <fieldset>
          <legend className="mb-1.5 block text-[13px] font-medium text-slate-700">How should we connect?</legend>
          <div className="grid grid-cols-3 gap-2">
            {CHANNEL_OPTIONS.map((o) => {
              const on = v.preferred === o.value;
              const Icon = o.icon;
              return (
                <label
                  key={o.value}
                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-[13px] font-semibold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-orange-400 ${
                    on ? "border-orange-400 bg-orange-50 text-ink" : "border-line-strong bg-white text-slate-600 hover:border-slate-400"
                  }`}
                >
                  <input type="radio" name="xp-preferred" value={o.value} checked={on} onChange={() => setV({ ...v, preferred: o.value })} className="sr-only" />
                  <Icon className={`h-4 w-4 ${on ? "text-orange-600" : "text-slate-400"}`} aria-hidden="true" />
                  {o.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13.5px] text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-orange-500 py-3 text-[15px] font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
      >
        {busy ? "Saving…" : "Start chat"} {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
      </button>
      <p className="mt-3 text-center text-[11.5px] leading-relaxed text-slate-400">
        We use these only to reply to you. See our{" "}
        <Link to="/privacy" className="underline underline-offset-2 hover:text-slate-600">privacy policy</Link>.
      </p>
    </form>
  );
}

/** Shows **bold** text and turns [text](url) and bare URLs into links; links to this site open in the app. */
function RichText({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  // **bold** (or __bold__) first; links inside a bold run still work.
  const runs = text.split(/\*\*(.+?)\*\*|__(.+?)__/g);
  if (runs.length > 1) {
    return (
      <>
        {runs.map((run, i) =>
          run === undefined || run === "" ? null : i % 3 === 0 ? (
            <Links key={i} text={run} onNavigate={onNavigate} />
          ) : (
            <strong key={i} className="font-semibold text-ink">
              <Links text={run} onNavigate={onNavigate} />
            </strong>
          )
        )}
      </>
    );
  }
  return <Links text={text} onNavigate={onNavigate} />;
}

function Links({ text, onNavigate }: { text: string; onNavigate: () => void }) {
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

/** Floating "Ask Xpert" chat that answers questions about the studio and the academy. Shown only when the server has it enabled. */
export default function Assistant() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [visitor, setVisitor] = useState<Visitor | null>(loadVisitor);
  const [editing, setEditing] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || "null");
      return Array.isArray(saved) && saved.length ? saved : [greeting(loadVisitor()?.name)];
    } catch {
      return [greeting(loadVisitor()?.name)];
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
        body: JSON.stringify({
          messages: next.filter((m) => !m.local && m.content !== OLD_GREETING).map(({ role, content }) => ({ role, content })),
          visitor: visitor && { name: visitor.name, preferred: visitor.preferred },
        }),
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

  const saveVisitor = (v: Visitor) => {
    localStorage.setItem(VISITOR, JSON.stringify(v));
    setVisitor(v);
    setEditing(false);
    // A fresh chat greets them by name.
    if (msgs.length <= 1) setMsgs([greeting(v.name)]);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  if (!enabled) return null;
  const fresh = msgs.length === 1;
  const gated = !visitor || editing;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Xpert, the AIxperts Labs assistant"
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
                  <p className="font-display font-semibold">Xpert</p>
                  <p className="flex items-center gap-1.5 text-[12px] text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> AI assistant · replies in seconds
                  </p>
                </div>
                {!fresh && !gated && (
                  <button
                    type="button"
                    onClick={() => {
                      setMsgs([greeting(visitor?.name)]);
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

            {gated ? (
              <DetailsForm initial={visitor} onDone={saveVisitor} />
            ) : (
            <>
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
              <p className="mt-2 px-1 text-center text-[11px] text-slate-400">
                AI answers can be wrong. The team confirms fees, dates and quotes.
                {visitor && (
                  <>
                    {" "}·{" "}
                    <button type="button" onClick={() => setEditing(true)} className="underline underline-offset-2 hover:text-slate-600">
                      Edit my details
                    </button>
                  </>
                )}
              </p>
            </form>
            </>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close Xpert" : "Ask Xpert, our AI assistant"}
        className={`group fixed right-5 bottom-5 z-40 flex h-12 items-center gap-2 rounded-full bg-[#060816] pl-3.5 pr-4 text-white shadow-[0_12px_30px_-6px_rgba(5,8,22,0.5)] transition hover:-translate-y-0.5 ${open ? "max-sm:hidden" : ""}`}
      >
        <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-pink-500">
          {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
          {!open && <span aria-hidden="true" className="absolute inset-0 rounded-full bg-orange-500/60 motion-safe:animate-ping [animation-duration:2.5s]" />}
        </span>
        <span className="text-[14px] font-semibold">{open ? "Close" : "Ask Xpert"}</span>
      </button>
    </>
  );
}
