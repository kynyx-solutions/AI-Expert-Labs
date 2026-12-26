/**
 * Small looping demos that show each capability working. They are illustrations, labelled as
 * such, and they only animate while visible. With reduced motion they show the finished state.
 */
import { useEffect, useRef, useState } from "react";
import { Check, FileText, PhoneCall, Sparkles, UserCheck } from "lucide-react";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setInView(true);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

/** Counts 0..total one step at a time while active, holds, then starts again. */
function useTicker(total: number, active: boolean, stepMs = 1400, holdMs = 3200) {
  // Starts finished, so the card is never empty; replays from the first step when first seen.
  const [step, setStep] = useState(total);
  const started = useRef(false);
  useEffect(() => {
    if (!active || reducedMotion()) return;
    if (!started.current) {
      started.current = true;
      setStep(1);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => (s >= total ? 0 : s + 1)), step >= total ? holdMs : stepMs);
    return () => window.clearTimeout(t);
  }, [step, active, total, stepMs, holdMs]);
  return step;
}

/** Reveals text character by character once started. */
function useTyped(text: string, start: boolean, cps = 55) {
  const [n, setN] = useState(text.length);
  useEffect(() => {
    if (reducedMotion()) return setN(text.length);
    if (!start) return setN(text.length);
    setN(0);
    const id = window.setInterval(() => setN((v) => (v >= text.length ? (window.clearInterval(id), v) : v + 2)), 1000 / cps);
    return () => window.clearInterval(id);
  }, [text, start, cps]);
  return text.slice(0, n);
}

const shell = "rounded-[22px] border border-slate-900 bg-[#0a0e1a] shadow-[0_24px_60px_rgba(15,23,42,0.22)]";
const Caption = ({ children }: { children: string }) => <p className="mt-3 font-mono text-[11px] text-slate-600">{children}</p>;

/* ---------- Voice ---------- */

const CALL = [
  { who: "caller", text: "Namaste, kal ke liye Dr. Sharma ka appointment mil sakta hai?" },
  { who: "agent", text: "Ji haan. Kal subah 11:30 aur shaam 5 baje slot khaali hain. Kaunsa theek rahega?" },
  { who: "caller", text: "11:30 theek hai." },
  { who: "agent", text: "Ho gaya. Appointment pakka hai, SMS par confirmation bhej diya hai." },
] as const;

export function Waveform({ bars = 28, active = true }: { bars?: number; active?: boolean }) {
  return (
    <div aria-hidden="true" className="flex h-10 items-center gap-[3px]">
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full bg-gradient-to-t from-orange-500 to-amber-300 ${active ? "motion-safe:animate-[voiceBar_1.1s_ease-in-out_infinite]" : ""}`}
          style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 7) * 0.09}s` }}
        />
      ))}
    </div>
  );
}

export function VoiceDemo({ compact = false }: { compact?: boolean }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const step = useTicker(CALL.length + 1, inView, 1500);
  const lines = CALL.slice(0, Math.min(step, CALL.length));
  const shown = compact ? lines.slice(-2) : lines;
  const done = step > CALL.length;

  return (
    <div ref={ref} className={compact ? "h-full" : ""}>
      <div className={`${shell} p-5 md:p-6 ${compact ? "h-full" : ""}`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-orange-500/15 text-orange-400">
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              <span className="absolute inset-0 rounded-full border border-orange-400/40 motion-safe:animate-ping" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Live call · Clinic front desk</p>
              <p className="font-mono text-[11px] text-slate-500">Hindi · voice agent</p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-emerald-400">● 00:{String(12 + step * 6).padStart(2, "0")}</span>
        </div>
        <div className="mt-4 rounded-2xl bg-white/[0.03] px-4 py-2">
          <Waveform bars={compact ? 34 : 44} active={inView && !done} />
        </div>
        <ul className={`mt-4 space-y-2.5 ${compact ? "min-h-[132px]" : "min-h-[236px]"}`} aria-live="off">
          {shown.map((l) => (
            <li
              key={l.text}
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-snug motion-safe:animate-[agentRise_.35s_ease-out] ${
                l.who === "agent" ? "bg-orange-500/15 text-orange-50 border border-orange-500/20" : "ml-auto bg-white/[0.06] text-slate-200"
              }`}
            >
              <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                {l.who === "agent" ? "Agent" : "Caller"}
              </span>
              {l.text}
            </li>
          ))}
        </ul>
        <div className={`mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] px-3 py-2 font-mono text-[12px] text-emerald-300 transition-opacity ${done ? "opacity-100" : "opacity-0"}`}>
          <Check className="h-3.5 w-3.5" aria-hidden="true" /> booking.create · Dr. Sharma · 11:30 · CRM updated
        </div>
      </div>
      {!compact && <Caption>Illustrative call</Caption>}
    </div>
  );
}

/* ---------- Agent (compact, for cards) ---------- */

const AGENT_STEPS = [
  { tool: "inbox.watch", text: "3 vendor invoices arrived" },
  { tool: "doc.extract", text: "Read GST no., items and totals" },
  { tool: "ledger.match", text: "2 match their purchase orders" },
  { tool: "sheet.update", text: "Added both to payables" },
];

export function AgentMini() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const step = useTicker(AGENT_STEPS.length + 1, inView, 1100);
  const waiting = step > AGENT_STEPS.length;
  return (
    <div ref={ref} className={`${shell} p-5 h-full`}>
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-slate-400">agent.run / vendor-invoices</span>
        <span className={waiting ? "text-amber-300" : "text-orange-400"}>{waiting ? "● needs approval" : "● running"}</span>
      </div>
      <div className="mt-3 h-px bg-white/[0.06]">
        <div className="h-px bg-orange-500 transition-all duration-700" style={{ width: `${(Math.min(step, AGENT_STEPS.length) / AGENT_STEPS.length) * 100}%` }} />
      </div>
      <ul className="mt-4 space-y-2.5 min-h-[150px]">
        {AGENT_STEPS.map((s, i) => (
          <li key={s.tool} className={`flex items-start gap-3 transition-opacity duration-300 ${i < step ? "opacity-100" : "opacity-25"}`}>
            <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${i < step ? "bg-emerald-500/20 text-emerald-400" : "border border-white/15"}`}>
              {i < step && <Check className="h-3 w-3" aria-hidden="true" />}
            </span>
            <span className="text-[13px] text-slate-300">
              <span className="font-mono text-[11px] text-slate-500 mr-2">{s.tool}</span>
              {s.text}
            </span>
          </li>
        ))}
      </ul>
      <div className={`mt-2 flex items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-3 py-2 text-[12px] text-amber-200 transition-opacity ${waiting ? "opacity-100" : "opacity-0"}`}>
        <UserCheck className="h-3.5 w-3.5" aria-hidden="true" /> 1 total differs from its PO. Sent to accounts for approval.
      </div>
    </div>
  );
}

/* ---------- RAG ---------- */

const RAG = {
  q: "How many casual leaves do I get in a year?",
  a: "You get 12 casual leaves a year, credited one per month. Unused casual leave lapses on 31 March and cannot be carried forward.",
  sources: ["HR-Policy-2026.pdf · p.4", "Leave-FAQ.docx · Q7"],
};

export function RagDemo({ compact = false }: { compact?: boolean }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const step = useTicker(3, inView, 1200, 4200);
  const answer = useTyped(RAG.a, step >= 1 && inView);
  const typedAll = answer.length >= RAG.a.length;
  return (
    <div ref={ref} className={compact ? "h-full" : ""}>
      <div className={`${shell} p-5 md:p-6 ${compact ? "h-full" : ""}`}>
        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" /> Company handbook assistant · 214 documents
        </div>
        <p className="mt-4 ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-white/[0.07] px-3.5 py-2.5 text-[14px] text-slate-100">{RAG.q}</p>
        <div className={`mt-3 max-w-[92%] rounded-2xl rounded-bl-md border border-sky-400/15 bg-sky-400/[0.06] px-3.5 py-3 text-[14px] leading-relaxed text-slate-100 ${compact ? "min-h-[96px]" : "min-h-[110px]"}`}>
          {step >= 1 ? (
            <>
              {answer}
              {!typedAll && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-sky-300 motion-safe:animate-pulse" />}
            </>
          ) : (
            <span className="font-mono text-[12px] text-slate-500">Searching 214 documents…</span>
          )}
        </div>
        <div className={`mt-3 flex flex-wrap gap-2 transition-opacity duration-500 ${typedAll && step >= 1 ? "opacity-100" : "opacity-0"}`}>
          {RAG.sources.map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-sky-200">
              <FileText className="h-3 w-3" aria-hidden="true" /> {s}
            </span>
          ))}
        </div>
      </div>
      {!compact && <Caption>Illustrative answer</Caption>}
    </div>
  );
}

/* ---------- Generative ---------- */

const GEN = [
  {
    tab: "Listing · EN",
    text: "Pure copper, 1 litre, hand-finished. Keeps water cool and tastes clean, the way it has in Indian homes for generations. Leak-proof lid, easy to carry to work.",
  },
  {
    tab: "Listing · हिंदी",
    text: "शुद्ध तांबे की 1 लीटर बोतल, हाथ से तैयार। पानी ठंडा और स्वाद साफ़ रखती है, जैसे पीढ़ियों से भारतीय घरों में। लीक-प्रूफ़ ढक्कन, ऑफ़िस ले जाने में आसान।",
  },
  {
    tab: "Instagram",
    text: "Old habit, new bottle. 🫗 Our 1L copper bottle keeps water cool all day. Grab yours before the summer rush. #CopperBottle #MadeInIndia",
  },
];

export function GenDemo({ compact = false }: { compact?: boolean }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const [tab, setTab] = useState(0);
  const [auto, setAuto] = useState(true);
  const out = useTyped(GEN[tab].text, inView, 70);

  useEffect(() => {
    if (!inView || !auto || reducedMotion()) return;
    const t = window.setTimeout(() => setTab((v) => (v + 1) % GEN.length), 6500);
    return () => window.clearTimeout(t);
  }, [tab, inView, auto]);

  return (
    <div ref={ref} className={compact ? "h-full" : ""}>
      <div className={`${shell} p-5 md:p-6 ${compact ? "h-full" : ""}`}>
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Brief</p>
          <p className="mt-1 text-[13px] text-slate-200">Copper water bottle, 1L · warm, simple tone · English, Hindi, Instagram</p>
        </div>
        <div className="mt-4 flex gap-1.5" role="tablist" aria-label="Generated versions">
          {GEN.map((g, i) => (
            <button
              key={g.tab}
              role="tab"
              aria-selected={tab === i}
              onClick={() => {
                setAuto(false);
                setTab(i);
              }}
              className={`rounded-full px-3 py-1 font-mono text-[11px] transition ${
                tab === i ? "bg-violet-400/20 text-violet-100 border border-violet-300/30" : "text-slate-500 border border-transparent hover:text-slate-300"
              }`}
            >
              {g.tab}
            </button>
          ))}
        </div>
        <p className={`mt-3 text-[14px] leading-relaxed text-slate-100 ${compact ? "min-h-[92px]" : "min-h-[110px]"}`}>
          {out}
          {out.length < GEN[tab].text.length && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-violet-300 motion-safe:animate-pulse" />}
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3 font-mono text-[11px]">
          <span className="flex items-center gap-1.5 text-violet-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> brand voice check passed
          </span>
          <span className="text-slate-500">awaiting approval</span>
        </div>
      </div>
      {!compact && <Caption>Illustrative output</Caption>}
    </div>
  );
}

/** Picks the demo for a capability. */
export function CapabilityDemo({ id, compact = false }: { id: string; compact?: boolean }) {
  if (id === "voice-ai") return <VoiceDemo compact={compact} />;
  if (id === "agentic-ai") return <AgentMini />;
  if (id === "llm-apps") return <RagDemo compact={compact} />;
  return <GenDemo compact={compact} />;
}

