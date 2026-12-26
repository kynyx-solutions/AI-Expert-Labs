/**
 * Motion pieces for the redesign's "energy" pass. Every piece has a still fallback for
 * people who ask for reduced motion.
 */
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { CalendarCheck, Check, CheckCheck, Database, MessageCircle, Sparkles, UserRound } from "lucide-react";

/* ---------- Moving glow ---------- */

/** Slowly drifting blue, violet and orange glows. `dark` tunes them for navy backgrounds. */
export function Aurora({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  const o = dark ? 0.8 : 0.55;
  return (
    <div aria-hidden="true" className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <div className="aurora-blob aurora-a" style={{ width: "46%", height: "60%", left: "-8%", top: "-10%", background: `rgba(99,102,241,${0.35 * o})` }} />
      <div className="aurora-blob aurora-b" style={{ width: "40%", height: "55%", right: "-6%", top: "5%", background: `rgba(168,85,247,${0.3 * o})` }} />
      <div className="aurora-blob aurora-c" style={{ width: "42%", height: "50%", left: "30%", bottom: "-20%", background: dark ? "rgba(236,72,153,0.16)" : `rgba(249,115,22,${0.28 * o})` }} />
    </div>
  );
}

/* ---------- Rotating word ---------- */

/** Cycles through words in place. All words are stacked invisibly so the line never jumps. */
export function RotatingWord({ words, interval = 2200, className = "" }: { words: string[]; interval?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [reduce, words.length, interval]);

  return (
    <span className="relative inline-grid align-bottom">
      <span className="sr-only">{words.join(", ")}</span>
      {words.map((w) => (
        <span key={w} aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {w}
        </span>
      ))}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[i]}
          aria-hidden="true"
          initial={{ y: "70%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-70%", opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`col-start-1 row-start-1 whitespace-nowrap ${className}`}
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* ---------- Cursor spotlight ---------- */

/** Card wrapper whose glow follows the cursor. `color` is the glow's rgba. */
export function Spotlight({ children, color, className = "" }: { children: ReactNode; color: string; className?: string }) {
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div onMouseMove={onMove} style={{ "--spot": color } as CSSProperties} className={`spotlight relative ${className}`}>
      {children}
    </div>
  );
}

/* ---------- Count up ---------- */

/** Counts from 0 to `to` the first time it scrolls into view. */
export function CountUp({ to, suffix = "", duration = 1.4 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(to);
  const started = useRef(false);

  useEffect(() => {
    if (reduce || !inView || started.current) return;
    started.current = true;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / (duration * 1000));
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    setN(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, to, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {n}
      {suffix}
    </span>
  );
}

/* ---------- Agent scroll story ---------- */

const STEPS = [
  { title: "A customer sends a voice note", text: "In Hindi, on WhatsApp, at 10 pm. Nobody at the front desk is awake." },
  { title: "The agent understands it", text: "It turns the message into a clear request: who, what and when." },
  { title: "It does the work in your tools", text: "Checks the calendar, finds the patient record, books the slot." },
  { title: "It replies, and a person can check", text: "The customer gets a confirmation. Your team sees every step in the log." },
];

function Bubble({ me, children }: { me?: boolean; children: ReactNode }) {
  return (
    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed ${me ? "ml-auto bg-emerald-600 text-white rounded-br-md" : "bg-white/[0.07] text-slate-100 rounded-bl-md"}`}>
      {children}
    </div>
  );
}

function StoryScreen({ step }: { step: number }) {
  const rise = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 } };
  return (
    <div className="rounded-[24px] border border-white/10 bg-[#0a0e1a] shadow-[0_30px_80px_rgba(0,0,0,0.45)] overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600/20 text-emerald-400">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-white">Clinic assistant</p>
            <p className="font-mono text-[10px] text-slate-500">WhatsApp · AI agent</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 agent-pulse" /> live
        </span>
      </div>

      <div className="min-h-[360px] space-y-3 p-5">
        <motion.div {...rise}>
          <Bubble>
            <span className="mb-2 flex items-center gap-1 h-5" aria-hidden="true">
              {Array.from({ length: 22 }, (_, i) => (
                <span
                  key={i}
                  className="w-[3px] rounded-full bg-slate-400 origin-center motion-safe:animate-[voiceBar_1s_ease-in-out_infinite]"
                  style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 7) * 0.09}s` }}
                />
              ))}
            </span>
            “Kal subah 11 baje Dr. Mehta ke saath appointment mil sakta hai?”
          </Bubble>
        </motion.div>

        {step >= 1 && (
          <motion.div {...rise} className="rounded-2xl border border-indigo-400/20 bg-indigo-500/[0.08] p-4">
            <p className="mb-2.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-indigo-300">
              <Sparkles className="h-3 w-3" aria-hidden="true" /> Understood
            </p>
            <div className="flex flex-wrap gap-2 font-mono text-[12px]">
              {[
                ["intent", "book appointment"],
                ["doctor", "Dr. Mehta"],
                ["when", "tomorrow, 11:00"],
                ["language", "Hindi"],
              ].map(([k, v]) => (
                <span key={k} className="rounded-lg bg-white/[0.06] px-2.5 py-1 text-slate-300">
                  <span className="text-slate-500">{k}:</span> {v}
                </span>
              ))}
            </div>
          </motion.div>
        )}

        {step >= 2 && (
          <motion.ul {...rise} className="space-y-2 font-mono text-[12px]">
            {[
              { Icon: CalendarCheck, label: "calendar.check", note: "11:00 is free" },
              { Icon: Database, label: "records.find_patient", note: "found, visited in March" },
              { Icon: CalendarCheck, label: "calendar.book", note: "booked" },
            ].map(({ Icon, label, note }, i) => (
              <motion.li
                key={label}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 * i }}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
              >
                <span className="flex items-center gap-2 text-slate-300">
                  <Icon className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                  {label}
                </span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" /> {note}
                </span>
              </motion.li>
            ))}
          </motion.ul>
        )}

        {step >= 3 && (
          <motion.div {...rise} className="space-y-2">
            <Bubble me>
              Ho gaya! Kal subah 11 baje Dr. Mehta ke saath aapka appointment confirm hai.
              <span className="mt-1 flex justify-end">
                <CheckCheck className="h-3.5 w-3.5 text-emerald-200" aria-hidden="true" />
              </span>
            </Bubble>
            <p className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
              <UserRound className="h-3 w-3" aria-hidden="true" /> Logged to the dashboard · front desk notified
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function StepList({ step, onPick }: { step: number; onPick?: (i: number) => void }) {
  return (
    <ol className="space-y-2">
      {STEPS.map((s, i) => {
        const on = i === step;
        const done = i < step;
        return (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => onPick?.(i)}
              className={`w-full text-left rounded-2xl border px-5 py-4 transition duration-300 ${
                on ? "border-white/15 bg-white/[0.07]" : "border-transparent hover:bg-white/[0.03]"
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[12px] transition ${
                    on ? "bg-orange-500 text-white" : done ? "bg-emerald-500/20 text-emerald-400" : "bg-white/[0.06] text-slate-500"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <span className={`h-2 w-2 rounded-full ${on ? "bg-white" : "bg-current"}`} />}
                </span>
                <span className={`font-display text-lg font-semibold transition ${on ? "text-white" : "text-slate-400"}`}>{s.title}</span>
              </span>
              <span
                className={`grid transition-all duration-300 ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
              >
                <span className="overflow-hidden">
                  <span className="block pl-10 pt-2 text-[15px] leading-relaxed text-slate-400">{s.text}</span>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Pinned on large screens: the story moves one step for each quarter of the scroll.
 * On small screens it plays on its own once in view, and the steps can be tapped.
 */
export function AgentStory({ heading }: { heading: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [pinned, setPinned] = useState(false);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const set = () => setPinned(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (pinned) setStep(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length * 0.999)));
  });

  // Small screens: play through once when the section comes into view.
  const inView = useInView(wrap, { once: true, margin: "-30%" });
  useEffect(() => {
    if (pinned || !inView) return;
    if (reduce) {
      setStep(STEPS.length - 1);
      return;
    }
    const timers = STEPS.slice(1).map((_, i) => setTimeout(() => setStep(i + 1), 1300 * (i + 1)));
    return () => timers.forEach(clearTimeout);
  }, [pinned, inView, reduce]);

  const body = (
    <div className="relative w-full max-w-[1200px] mx-auto px-6 sm:px-8 grid gap-10 lg:grid-cols-[1fr_1.05fr] items-center">
      <div>
        {heading}
        <div className="mt-8 flex gap-4">
          {pinned && (
            <div className="relative w-0.5 shrink-0 rounded-full bg-white/10">
              <motion.div style={{ scaleY: bar }} className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-orange-400 to-violet-400" />
            </div>
          )}
          <div className="flex-1">
            <StepList step={step} onPick={pinned ? undefined : setStep} />
          </div>
        </div>
      </div>
      <StoryScreen step={step} />
    </div>
  );

  const backdrop = (
    <>
      <Aurora dark />
      <div aria-hidden="true" className="absolute inset-0 hero-grid opacity-60" />
    </>
  );
  return (
    <div ref={wrap} className={pinned ? "relative h-[240vh]" : "relative py-14 overflow-hidden"}>
      {pinned ? (
        <div className="sticky top-0 flex h-screen items-start overflow-hidden pt-28">
          {backdrop}
          {body}
        </div>
      ) : (
        <>
          {backdrop}
          {body}
        </>
      )}
    </div>
  );
}
