import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, AudioLines, Brain, Cloud, Code2, Database, Sparkles, Workflow } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { CAPABILITY_LABEL, SAMPLE_LAB, STACK, STACK_NOTES, STAGE, useLab, useRecentPosts, type LabItem } from "./data";
import { BigCta, Heading, Panel, Section, SitePage, StageBackdrop, Tag } from "./kit";

const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export function LabCard({ item }: { item: LabItem }) {
  const stage = STAGE[item.stage];
  const body = (
    <Panel className="h-full p-6 md:p-7 transition group-hover:-translate-y-0.5">
      <div className="flex items-center justify-between gap-3">
        <span className={`inline-flex rounded-full border px-2.5 py-1 font-mono text-[11px] ${stage.cls}`}>● {stage.label}</span>
        <span className="font-mono text-[11px] text-slate-400">{CAPABILITY_LABEL[item.capability]}</span>
      </div>
      <h3 className="mt-5 flex items-start justify-between gap-3 font-display font-semibold text-xl text-ink leading-snug">
        {item.title}
        {item.link && <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 group-hover:text-orange-600" aria-hidden="true" />}
      </h3>
      {item.summary && <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{item.summary}</p>}
    </Panel>
  );
  if (!item.link) return body;
  return item.link.startsWith("/") ? (
    <Link to={item.link} className="group block h-full">
      {body}
    </Link>
  ) : (
    <a href={item.link} target="_blank" rel="noopener noreferrer" className="group block h-full">
      {body}
    </a>
  );
}

/** The team's experiments from the admin, or the default set until some are added. */
export function useLabOrSamples() {
  const { data, loading } = useLab();
  const sample = !loading && data.length === 0;
  return { items: sample ? SAMPLE_LAB : data, sample, loading };
}

const STACK_ICON: Record<string, typeof Brain> = { models: Brain, voice: AudioLines, agents: Workflow, data: Database, languages: Code2, apps: Cloud };
const CYCLE_MS = 4500;

/** Models, tools and languages we build with, as tabs that cycle on their own until a visitor takes over. `dark` for navy backgrounds. */
export function StackGrid({ dark = false }: { dark?: boolean }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const running = auto && !paused && inView && !reduce;
  const group = STACK[active];

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % STACK.length), CYCLE_MS);
    return () => clearTimeout(t);
  }, [running, active]);

  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setNote(null);
    // Keep the active tab visible in the horizontal row on small screens, without moving the page.
    const list = listRef.current;
    const tab = list?.children[active] as HTMLElement | undefined;
    if (list && tab && list.scrollWidth > list.clientWidth) list.scrollTo({ left: tab.offsetLeft - 8, behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);

  const pick = (i: number) => {
    setAuto(false);
    setActive(i);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + STACK.length) % STACK.length;
    pick(next);
    document.getElementById(`stack-tab-${STACK[next].key}`)?.focus();
  };

  const shownNote = note ?? "Pick any tool to see what it does.";

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`grid overflow-hidden rounded-[26px] border lg:grid-cols-[300px_1fr] ${dark ? "border-white/10 bg-white/[0.03]" : "border-line bg-white shadow-[0_20px_60px_-30px_rgba(15,23,42,0.18)]"}`}
    >
      <div
        ref={listRef}
        role="tablist"
        aria-label="Our stack"
        aria-orientation="vertical"
        onKeyDown={onKey}
        className={`relative flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-visible lg:p-3 ${dark ? "border-b border-white/10 lg:border-b-0 lg:border-r" : "border-b border-line bg-paper/60 lg:border-b-0 lg:border-r"}`}
      >
        {STACK.map((g, i) => {
          const on = i === active;
          const Icon = STACK_ICON[g.key];
          return (
            <button
              key={g.key}
              id={`stack-tab-${g.key}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls="stack-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => pick(i)}
              className={`relative flex shrink-0 items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-3 text-left transition lg:shrink ${
                on
                  ? dark
                    ? "bg-white/[0.08] text-white"
                    : "bg-white text-ink shadow-[0_6px_20px_-10px_rgba(15,23,42,0.25)] ring-1 ring-line"
                  : dark
                    ? "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                    : "text-slate-600 hover:bg-white/70 hover:text-ink"
              }`}
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition ${
                  on ? "bg-gradient-to-br from-orange-500 to-pink-500 text-white" : dark ? "bg-white/[0.06] text-slate-300" : "bg-white text-slate-500 ring-1 ring-line"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block whitespace-nowrap text-[14px] font-semibold">{g.group}</span>
                <span className={`hidden font-mono text-[11px] lg:block ${dark ? "text-slate-500" : "text-slate-400"}`}>{g.items.length} tools</span>
              </span>
              {on && running && (
                <motion.span
                  key={`bar-${active}`}
                  className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-orange-500 to-pink-500"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: CYCLE_MS / 1000, ease: "linear" }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div id="stack-panel" role="tabpanel" aria-labelledby={`stack-tab-${group.key}`} className="relative flex min-h-[320px] flex-col p-6 md:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={group.key}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="pb-8"
          >
            <h3 className={`font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] md:text-[32px] ${dark ? "text-white" : "text-ink"}`}>{group.group}</h3>
            <p className={`mt-2 max-w-[560px] text-[15px] leading-relaxed ${dark ? "text-slate-400" : "text-slate-600"}`}>{group.blurb}</p>
            <ul className="mt-7 flex flex-wrap gap-2.5">
              {group.items.map((w, i) => {
                const lit = note === STACK_NOTES[w];
                return (
                  <motion.li
                    key={w}
                    initial={reduce ? false : { opacity: 0, scale: 0.9, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: reduce ? 0 : 0.04 * i }}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setNote(STACK_NOTES[w] ?? null)}
                      onFocus={() => setNote(STACK_NOTES[w] ?? null)}
                      onClick={() => setNote(STACK_NOTES[w] ?? null)}
                      onMouseLeave={() => setNote(null)}
                      onBlur={() => setNote(null)}
                      className={`rounded-full border px-4 py-2 text-[14px] font-medium transition hover:-translate-y-0.5 ${
                        lit
                          ? dark
                            ? "border-orange-400/70 bg-orange-400/15 text-white"
                            : "border-orange-300 bg-orange-50 text-ink"
                          : dark
                            ? "border-white/10 bg-white/[0.04] text-slate-200 hover:border-orange-400/60 hover:bg-orange-400/10 hover:text-white"
                            : "border-line bg-paper text-slate-700 hover:border-orange-300 hover:bg-orange-50 hover:text-ink"
                      }`}
                    >
                      {w}
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        </AnimatePresence>

        <div className={`mt-auto flex items-start gap-3 border-t pt-5 ${dark ? "border-white/10" : "border-line"}`}>
          <Sparkles className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-orange-400" : "text-orange-600"}`} aria-hidden="true" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={shownNote}
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              aria-live="polite"
              className={`text-[15px] leading-relaxed ${note ? (dark ? "text-white" : "text-ink") : dark ? "text-slate-500" : "text-slate-400"}`}
            >
              {shownNote}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

const FILTERS: ("all" | LabItem["stage"])[] = ["all", "live", "pilot", "research"];

export default function LabPage() {
  const { items, loading } = useLabOrSamples();
  const { data: posts } = useRecentPosts(3);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");

  useEffect(() => {
    document.title = "Lab: What We're Building Next | AIxperts Labs";
  }, []);

  const shown = filter === "all" ? items : items.filter((i) => i.stage === filter);

  return (
    <SitePage>
      <div className="relative overflow-hidden pt-20">
        <StageBackdrop />
        <div className="relative px-6 sm:px-8 pt-16 pb-14 md:pt-24 md:pb-16">
          <div className="max-w-[1200px] mx-auto">
            <Tag className="mb-6">AIxperts Lab</Tag>
            <h1 className="max-w-[900px] font-display font-semibold text-[42px] sm:text-[56px] lg:text-[66px] leading-[1] tracking-[-0.04em] text-ink text-balance">
              What we are building next.
            </h1>
            <p className="mt-7 text-lg md:text-xl leading-relaxed text-slate-600 max-w-[660px]">
              Experiments, pilots and things already live. New capabilities start here before they reach client work.
            </p>
            <dl className="mt-10 flex flex-wrap gap-3">
              {(["live", "pilot", "research"] as const).filter((s) => items.some((i) => i.stage === s)).map((s) => (
                <div key={s} className={`rounded-2xl border px-5 py-3 ${STAGE[s].cls}`}>
                  <dt className="font-mono text-[11px] uppercase tracking-wider">{STAGE[s].label}</dt>
                  <dd className="font-display font-semibold text-2xl">{items.filter((i) => i.stage === s).length}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <Section className="pt-6">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by stage">
            {FILTERS.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  filter === f ? "bg-ink text-white" : "border border-line bg-white text-slate-600 hover:border-line-strong hover:text-ink"
                }`}
              >
                {f === "all" ? "Everything" : STAGE[f].label}
              </button>
            ))}
          </div>
        </div>
        {!loading && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((i) => (
              <LabCard key={i.id} item={i} />
            ))}
          </div>
        )}
        {!loading && shown.length === 0 && <p className="rounded-2xl border border-dashed border-line-strong p-8 text-center text-slate-500">Nothing at this stage right now.</p>}
      </Section>

      <Section className="bg-paper/70 border-y border-line">
        <Heading tag="Our toolbox" title="Any model. Any stack." lead="We work across every major model, speech engine, agent framework and language, and pick what fits each job: hosted or open-source, cloud or on-premise, based on cost, privacy, speed and language." />
        <StackGrid />
      </Section>

      {posts.length > 0 && (
        <Section>
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <Tag className="mb-5">Field notes</Tag>
              <h2 className="font-display font-semibold text-[34px] md:text-[48px] leading-[1.04] tracking-[-0.03em] text-ink">Notes from the build.</h2>
            </div>
            <Link to="/blog" className="inline-flex items-center gap-1 text-[15px] font-semibold text-ink hover:text-orange-600">
              All notes <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid gap-5 md:grid-cols-3">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link to={`/blog/${p.slug}`} className="group block h-full">
                  <Panel className="h-full p-6 transition group-hover:-translate-y-0.5">
                    <p className="font-mono text-xs text-slate-500">{longDate(p.publishedAt)}</p>
                    <h3 className="mt-3 font-display font-semibold text-xl leading-snug text-ink group-hover:text-orange-700">{p.title}</h3>
                    {p.excerpt && <p className="mt-2 line-clamp-3 text-[15px] text-slate-600">{p.excerpt}</p>}
                  </Panel>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <BigCta
        title="Have an idea worth testing?"
        text="We run small, fast pilots before anyone commits a big budget. Tell us what you want to try."
        secondary={{ to: "/work", label: "See shipped work" }}
      />
    </SitePage>
  );
}
