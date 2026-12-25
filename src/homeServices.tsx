import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Globe, LayoutPanelLeft, RotateCcw, Smartphone, User } from "lucide-react";
import biddrx from "./assets/partners/trimmed/biddrx.png";
import casters from "./assets/partners/trimmed/casters.png";
import cehro from "./assets/partners/trimmed/cehro.png";
import kynyx from "./assets/partners/trimmed/kynyx.png";
import homeasy from "./assets/partners/trimmed/homeasy.png";
import bharatxVentures from "./assets/partners/trimmed/bharatx-ventures.png";
import ecotwist from "./assets/partners/trimmed/ecotwist.png";
import bharatxInfratech from "./assets/partners/trimmed/bharatx-infratech.png";
import { tracks } from "./data/tracks";
import { GlowIcon, GlowLabel, GlowShell, toneAt } from "./ui";
import { TrackIcon } from "./trackIcons";

const ACCENT = "#f97316";

/* ---------- Services ---------- */

const GroupLabel = ({ label }: { label: string }) => (
  <div className="font-mono flex items-center gap-4 text-xs uppercase tracking-[0.1em] text-slate-600 mb-4">
    <span className="text-ink">{label}</span>
    <span className="flex-1 h-px bg-line-strong" />
  </div>
);

const FlowNode = ({ label, text, highlight = false }: { label: string; text: string; highlight?: boolean }) => (
  <div
    className={`rounded-xl px-3 py-3 border ${highlight ? "border-orange-500 bg-orange-500/10" : "border-slate-700"}`}
  >
    <div className={`font-mono text-[11px] mb-1 ${highlight ? "text-orange-500" : "text-slate-400"}`}>{label}</div>
    <div className="text-sm">{text}</div>
  </div>
);

const FlowArrow = () => (
  <svg aria-hidden="true" width="28" height="12" viewBox="0 0 28 12" fill="none" stroke="#71717a" strokeWidth="1.5">
    <path d="M0 6h26M21 1l5 5-5 5" />
  </svg>
);

const softwareServices = [
  {
    title: "Custom software",
    desc: "Internal tools, dashboards, portals and APIs built around how your team actually works.",
    meta: "Web apps · Dashboards · APIs",
    Icon: LayoutPanelLeft,
  },
  {
    title: "Websites",
    desc: "Fast marketing sites and online stores that rank in search and that you can edit yourself.",
    meta: "Marketing sites · E-commerce · CMS",
    Icon: Globe,
  },
  {
    title: "Mobile apps",
    desc: "iOS and Android apps from one codebase, plus the backend that runs them.",
    meta: "React Native · Flutter · App Store launch",
    Icon: Smartphone,
  },
];

export const ServicesShowcase = () => (
  <section id="services" className="bg-paper text-slate-900 px-6 sm:px-8 py-16 md:py-20">
    <div className="max-w-[1200px] mx-auto">
      <div className="flex flex-wrap gap-x-16 gap-y-8 items-end justify-between mb-10">
        <div className="flex-[1_1_560px] max-w-[720px]">
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-orange-700 mb-5">What we build</div>
          <h2 className="font-display font-semibold text-4xl md:text-[52px] leading-[1.05] tracking-[-0.02em] text-ink">
            AI agents, custom software, and honest advice on which one you need.
          </h2>
        </div>
        <p className="flex-[1_1_320px] max-w-[380px] text-[17px] leading-relaxed text-slate-600">
          One team for the whole job: we plan it, design it, build it, and keep it running after launch.
        </p>
      </div>

      <GroupLabel label="Build with AI" />
      <div className="flex flex-wrap gap-4 mb-12">
        <a
          href="#agent-demo"
          className="flex-[7_1_520px] min-w-0 bg-navy text-slate-50 rounded-3xl p-8 md:p-10 flex flex-col gap-7 relative overflow-hidden hover:opacity-95 transition"
        >
          <svg
            aria-hidden="true"
            width="520"
            height="520"
            viewBox="0 0 520 520"
            className="absolute -right-44 -top-48 opacity-50"
            fill="none"
            stroke="#3f3f46"
          >
            <circle cx="260" cy="260" r="80" />
            <circle cx="260" cy="260" r="140" />
            <circle cx="260" cy="260" r="200" />
            <circle cx="260" cy="260" r="258" />
          </svg>
          <div className="relative flex justify-between items-center">
            <span className="font-mono text-xs uppercase tracking-[0.1em] text-orange-500">Flagship · AI agents</span>
            <span className="font-mono text-xs text-slate-400">See one work ↓</span>
          </div>
          <div className="relative">
            <h3 className="font-display font-semibold text-3xl md:text-[40px] leading-[1.1] tracking-[-0.02em] text-slate-50 mb-3.5">
              AI agents that do real work
            </h3>
            <p className="max-w-[520px] text-[17px] leading-relaxed text-slate-400">
              They answer customers, qualify leads and process documents inside the tools you already use, and hand
              off to a person when a decision matters.
            </p>
          </div>
          <div className="relative flex flex-wrap items-center gap-2.5">
            <FlowNode label="TRIGGER" text="New email arrives" />
            <FlowArrow />
            <FlowNode label="AGENT" text="Reads, plans, decides" highlight />
            <FlowArrow />
            <FlowNode label="TOOLS" text="CRM · Slack · Docs" />
          </div>
          <div className="relative flex flex-wrap gap-2 mt-auto">
            {["Customer support agents", "Sales and lead agents", "Document and ops agents"].map((chip) => (
              <span key={chip} className="text-[13px] px-3 py-1.5 rounded-full bg-slate-900 text-slate-300">
                {chip}
              </span>
            ))}
          </div>
        </a>

        <GlowShell tone="indigo" padding="p-0" className="flex-[5_1_360px] min-w-0 !h-auto">
        <Link to="/services" className="flex flex-col gap-5 h-full p-8 md:p-10">
          <GlowLabel tone="indigo">AI integrations</GlowLabel>
          <h3 className="font-display font-semibold text-[30px] leading-[1.15] tracking-[-0.01em] text-ink">
            Add AI to the systems you already run
          </h3>
          <p className="text-base leading-relaxed text-slate-600">
            Chatbots trained on your own documents, search that understands questions, and workflows that move data
            between apps without copy-paste.
          </p>
          <div className="mt-auto border-t border-slate-900/10">
            {["Knowledge base chatbots (RAG)", "LLM features in your product", "n8n and Zapier automation"].map(
              (item, i, arr) => (
                <div
                  key={item}
                  className={`flex justify-between py-3 text-[15px] ${i < arr.length - 1 ? "border-b border-slate-900/10" : ""}`}
                >
                  <span>{item}</span>
                  <span className="text-slate-500" aria-hidden="true">
                    →
                  </span>
                </div>
              )
            )}
          </div>
        </Link>
        </GlowShell>
      </div>

      <GroupLabel label="Build software" />
      <div className="flex flex-wrap gap-4 mb-12">
        {softwareServices.map(({ title, desc, meta, Icon }, i) => (
          <GlowShell key={title} index={i} tone={(["orange", "violet", "sky"] as const)[i % 3]} padding="p-0" className="flex-[1_1_300px] min-w-0 !h-auto">
            <Link to="/services" className="flex flex-col gap-3.5 h-full p-8">
              <GlowIcon tone={(["orange", "violet", "sky"] as const)[i % 3]}>
                <Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
              </GlowIcon>
              <h3 className="mt-2 font-display font-semibold text-2xl text-ink">{title}</h3>
              <p className="text-[15px] leading-relaxed text-slate-600">{desc}</p>
              <div className="font-mono mt-auto pt-3 text-xs text-slate-600">{meta}</div>
            </Link>
          </GlowShell>
        ))}
      </div>

      <GroupLabel label="Advise" />
      <GlowShell tone="orange" padding="p-8 md:p-10">
      <div className="flex flex-wrap gap-8 items-center">
        <div className="flex-[2_1_420px] min-w-0">
          <h3 className="font-display font-semibold text-[30px] leading-[1.15] text-ink mb-3">Tech consultancy</h3>
          <p className="text-base leading-relaxed text-slate-600 max-w-[620px]">
            Not sure where AI fits? We review your tools and processes, find the work worth automating, and give you a
            plan with costs before anything is built.
          </p>
        </div>
        <ul className="flex-[1_1_260px] flex flex-col gap-2 text-[15px] text-slate-800">
          <li>AI readiness audit</li>
          <li>Architecture review</li>
          <li>Roadmap and estimates</li>
        </ul>
        <Link
          to="/consultation"
          className="flex-none inline-flex items-center gap-2 bg-orange-500 text-ink font-semibold px-7 py-4 rounded-full hover:bg-orange-400 transition"
        >
          Book a 30-min call <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      </GlowShell>
    </div>
  </section>
);

/* ---------- Agent demo ---------- */

type Step = { tool: string; text: string; human?: boolean };
type Scenario = { label: string; run: string; tools: string; approval?: string; steps: Step[] };

const SCENARIOS: Scenario[] = [
  {
    label: "Support inbox",
    run: "support-inbox",
    tools: "Gmail · Zendesk · Slack",
    approval: "Replacement is above the auto-approve limit. Approve and send the reply?",
    steps: [
      { tool: "gmail.read", text: "New email: a customer says their order arrived damaged." },
      { tool: "zendesk.search", text: "Found the order and two earlier tickets from this customer." },
      { tool: "policy.lookup", text: "Return policy: damaged items get a free replacement within 30 days." },
      { tool: "draft.reply", text: "Drafted a reply offering a replacement and a prepaid return label." },
      { tool: "human.approve", human: true, text: "Sent to the support lead in Slack for approval before replying." },
    ],
  },
  {
    label: "Lead qualification",
    run: "inbound-leads",
    tools: "Web form · HubSpot · Calendar",
    steps: [
      { tool: "form.submit", text: "New demo request from a logistics company on the website form." },
      { tool: "web.research", text: "Read their website: fleet management across several warehouses." },
      { tool: "hubspot.upsert", text: "No existing deal. Created the contact and scored the lead as a good fit." },
      { tool: "calendar.find", text: "Found three open slots with the sales team this week." },
      { tool: "email.send", text: "Sent a personal reply with booking links and logged it in HubSpot." },
    ],
  },
  {
    label: "Invoice processing",
    run: "vendor-invoices",
    tools: "Inbox · OCR · Tally · Sheets",
    approval: "One invoice total does not match its purchase order. Approve it anyway?",
    steps: [
      { tool: "inbox.watch", text: "Three vendor invoices arrived as PDF attachments." },
      { tool: "doc.extract", text: "Read the vendor, GST number, line items and totals from each PDF." },
      { tool: "ledger.match", text: "Two match open purchase orders. One total is different from its PO." },
      { tool: "sheet.update", text: "Added the two matched invoices to the payables sheet." },
      {
        tool: "human.review",
        human: true,
        text: "Flagged the third invoice for the accounts team, with both amounts side by side.",
      },
    ],
  },
];

const WORKING = [
  "Reading the request…",
  "Checking your systems…",
  "Deciding the next step…",
  "Preparing the action…",
  "Finishing up…",
];
const STEP_MS = 1300;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const AgentDemo = () => {
  const [scenario, setScenario] = useState(0);
  const [step, setStep] = useState(() => (prefersReducedMotion() ? SCENARIOS[0].steps.length : 0));
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [approved, setApproved] = useState(false);

  const sc = SCENARIOS[scenario];
  const n = sc.steps.length;
  const last = sc.steps[n - 1];
  const finished = step >= n;
  const waiting = finished && !!last.human && !approved;

  useEffect(() => {
    if (!playing) return;
    if (finished) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, step, finished]);

  const restart = (i: number) => {
    setScenario(i);
    setApproved(false);
    if (prefersReducedMotion()) {
      setStep(SCENARIOS[i].steps.length);
      setPlaying(false);
    } else {
      setStep(0);
      setPlaying(true);
    }
  };

  const toggle = () => (finished ? restart(scenario) : setPlaying((p) => !p));

  let status = { label: "Running", fg: ACCENT, bg: "#2a1a0e", pulse: true };
  if (!playing && !finished) status = { label: "Paused", fg: "#d4d4d8", bg: "#1f1f24", pulse: false };
  if (waiting) status = { label: "Waiting for approval", fg: ACCENT, bg: "#2a1a0e", pulse: true };
  if (finished && !waiting) status = { label: "Completed", fg: "#4ade80", bg: "#0f2318", pulse: false };

  const shown = sc.steps.slice(0, step);
  const progress = Math.round((Math.min(step, n) / n) * 100);

  return (
    <section id="agent-demo" className="bg-navy text-slate-50 px-6 sm:px-8 py-16 md:py-20 relative overflow-hidden">
      <svg
        aria-hidden="true"
        width="1100"
        height="1100"
        viewBox="0 0 1100 1100"
        className="absolute -left-[520px] -bottom-[560px] pointer-events-none"
        fill="none"
        stroke="#1f1f24"
      >
        <circle cx="550" cy="550" r="180" />
        <circle cx="550" cy="550" r="300" />
        <circle cx="550" cy="550" r="420" />
        <circle cx="550" cy="550" r="540" />
      </svg>

      <div className="max-w-[1200px] mx-auto flex flex-wrap gap-14 relative">
        {/* Left: copy + scenario picker */}
        <div className="flex-[1_1_340px] min-w-0 flex flex-col gap-7">
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-orange-500">Watch an agent work</div>
          <h2 className="font-display font-semibold text-4xl md:text-5xl leading-[1.05] tracking-[-0.02em] text-slate-50">
            Not a chatbot. A teammate that finishes the task.
          </h2>
          <p className="text-[17px] leading-relaxed text-slate-400">
            Pick a job and watch each step. The agent uses your real tools, records everything it does, and asks a
            person before anything risky.
          </p>

          <div role="group" aria-label="Choose a scenario" className="flex flex-col gap-2">
            {SCENARIOS.map((s, i) => {
              const active = i === scenario;
              return (
                <button
                  key={s.run}
                  type="button"
                  onClick={() => restart(i)}
                  aria-pressed={active}
                  className={`flex justify-between items-center text-left min-h-14 px-[18px] py-3.5 rounded-2xl border transition ${
                    active ? "border-orange-500 bg-orange-500/10" : "border-slate-800 hover:border-slate-600"
                  }`}
                >
                  <span className="flex flex-col gap-0.5">
                    <span className="text-base font-medium">{s.label}</span>
                    <span className="font-mono text-xs text-slate-400">{s.tools}</span>
                  </span>
                  <span className={`font-mono text-xs ${active ? "text-orange-500" : "text-slate-500"}`}>
                    {active ? "Selected" : "Play →"}
                  </span>
                </button>
              );
            })}
          </div>

          <ul className="flex flex-col gap-3 pt-2 border-t border-slate-800 text-[15px] text-slate-300">
            {[
              "A person approves anything risky",
              "Every action is logged and can be reviewed",
              "Runs on your accounts and your data",
            ].map((line) => (
              <li key={line} className="flex gap-2.5 items-center pt-1">
                <Check className="w-4 h-4 text-orange-500 shrink-0" strokeWidth={2} aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
        </div>

        {/* Right: run log panel */}
        <div className="flex-[1.6_1_520px] min-w-0 self-start bg-navy-800 border border-slate-800 rounded-3xl overflow-hidden flex flex-col">
          <div className="flex flex-wrap gap-3 items-center justify-between px-5 py-4 border-b border-slate-800">
            <div className="font-mono text-[13px] text-slate-300">
              agent.run <span className="text-slate-500">/</span> {sc.run}
            </div>
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono inline-flex items-center gap-2 text-xs px-2.5 py-1.5 rounded-full"
                style={{ background: status.bg, color: status.fg }}
                role="status"
              >
                <span
                  className={`w-[7px] h-[7px] rounded-full ${status.pulse ? "agent-pulse" : ""}`}
                  style={{ background: status.fg }}
                />
                {status.label}
              </span>
              <button
                type="button"
                onClick={toggle}
                className="font-mono text-xs min-h-8 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-200 hover:border-slate-500"
              >
                {finished ? "Replay" : playing ? "Pause" : "Resume"}
              </button>
            </div>
          </div>

          <div className="h-0.5 bg-navy-700">
            <div className="h-0.5 bg-orange-500 transition-[width] duration-400" style={{ width: `${progress}%` }} />
          </div>

          <ol className="list-none m-0 py-3 min-h-[420px]" aria-live="polite">
            {shown.map((s, i) => {
              const pendingHuman = !!s.human && !approved;
              return (
                <li key={`${sc.run}-${i}`} className="agent-rise flex gap-4 px-5 py-3.5 items-start">
                  <span
                    className="flex-[0_0_22px] h-[22px] mt-px rounded-full border flex items-center justify-center"
                    style={{
                      borderColor: pendingHuman ? ACCENT : "#3f3f46",
                      background: s.human ? ACCENT : "#d4d4d8",
                    }}
                  >
                    {s.human ? (
                      <User className="w-3 h-3 text-ink" strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                      <Check className="w-3 h-3 text-ink" strokeWidth={3} aria-hidden="true" />
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap gap-x-3 gap-y-2 items-center mb-1.5">
                      <span
                        className={`font-mono text-xs px-2 py-0.5 rounded-md ${
                          s.human ? "bg-orange-500/15 text-orange-500" : "bg-navy-700 text-slate-300"
                        }`}
                      >
                        {s.tool}
                      </span>
                      <span className="font-mono text-xs text-slate-500">+{((i + 1) * 1.4).toFixed(1)}s</span>
                    </div>
                    <div className="text-[15px] leading-relaxed text-slate-200">{s.text}</div>
                  </div>
                </li>
              );
            })}

            {approved && last.human && finished && (
              <li className="agent-rise flex gap-4 px-5 py-3.5 items-start">
                <span className="flex-[0_0_22px] h-[22px] mt-px rounded-full border border-slate-700 bg-slate-300 flex items-center justify-center">
                  <Check className="w-3 h-3 text-ink" strokeWidth={3} aria-hidden="true" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-x-3 gap-y-2 items-center mb-1.5">
                    <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-navy-700 text-slate-300">
                      agent.complete
                    </span>
                    <span className="font-mono text-xs text-slate-500">+{((n + 1) * 1.4).toFixed(1)}s</span>
                  </div>
                  <div className="text-[15px] leading-relaxed text-slate-200">
                    Approved by a person. Action sent and the run is closed.
                  </div>
                </div>
              </li>
            )}

            {!finished && (
              <li className="flex gap-4 px-5 py-3.5 items-center">
                <span className="agent-pulse flex-[0_0_22px] h-[22px] rounded-full border border-dashed border-orange-500" />
                <span className="font-mono text-[13px] text-slate-400">
                  {playing ? WORKING[Math.min(step, WORKING.length - 1)] : "Paused"}
                </span>
              </li>
            )}
          </ol>

          {waiting && (
            <div className="agent-rise mx-5 mb-5 p-[18px] rounded-2xl border border-orange-500 bg-orange-500/10 flex flex-wrap gap-3.5 items-center justify-between">
              <div className="flex-[1_1_260px] min-w-0">
                <div className="font-mono text-xs text-orange-500 mb-1">WAITING FOR A PERSON</div>
                <div className="text-[15px] text-slate-200">{sc.approval}</div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setApproved(true)}
                  className="min-h-11 px-[18px] py-2.5 rounded-full bg-orange-500 text-ink font-semibold text-sm hover:bg-orange-400"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => restart(scenario)}
                  className="min-h-11 px-[18px] py-2.5 rounded-full border border-slate-700 text-slate-200 text-sm hover:border-slate-500"
                >
                  Send back
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 justify-between items-center px-5 py-3.5 border-t border-slate-800">
            <span className="font-mono text-xs text-slate-400">Connected: {sc.tools}</span>
            <button
              type="button"
              onClick={() => restart(scenario)}
              className="font-mono inline-flex items-center gap-1.5 text-xs min-h-8 px-3 py-1.5 rounded-lg text-orange-500 hover:text-orange-400"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Replay
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto mt-18 pt-8 border-t border-slate-800 flex flex-wrap gap-6 items-center justify-between relative">
        <p className="font-display text-2xl md:text-[26px] font-medium tracking-[-0.01em] text-slate-50">
          Have a task your team repeats every day? That is usually where an agent starts.
        </p>
        <Link
          to="/consultation"
          className="inline-flex items-center gap-2 bg-orange-500 text-ink font-semibold px-7 py-4 rounded-full hover:bg-orange-400 transition"
        >
          Map my first agent <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
};

/* ---------- Partners ---------- */


// ratio = width / height of the trimmed logo, used to give every logo the same visual weight.
export const partners: { name: string; logo: string; ratio: number; scale?: number }[] = [
  { name: "BiddRx", logo: biddrx, ratio: 4.04 },
  { name: "Casters Global", logo: casters, ratio: 4.82 },
  { name: "Homeasy", logo: homeasy, ratio: 1.47 },
  { name: "Kynyx", logo: kynyx, ratio: 3.11 },
  { name: "Cehro India", logo: cehro, ratio: 0.87 },
  { name: "Bharatx Ventures", logo: bharatxVentures, ratio: 1.31, scale: 1.25 },
  { name: "EcoTwist", logo: ecotwist, ratio: 1.05 },
  { name: "Bharatx Infratech", logo: bharatxInfratech, ratio: 1, scale: 1.15 },
];

// Equal-area sizing: a square logo is LOGO_BASE px tall, wide logos get shorter and wider.
const LOGO_BASE = 60;
export const logoSize = (ratio: number, scale = 1) => {
  const h = Math.min((LOGO_BASE * scale) / Math.sqrt(ratio), 72);
  return { height: Math.round(h), width: Math.round(h * ratio) };
};

export const Partners = () => (
  <section className="bg-white px-6 sm:px-8 py-14 md:py-16 border-b border-line">
    <div className="max-w-[1200px] mx-auto grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16 items-center">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.12em] text-orange-700 mb-5">Partners and clients</div>
        <h2 className="font-display font-semibold text-3xl md:text-[40px] leading-[1.1] tracking-[-0.02em] text-ink">
          Businesses we work with.
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed text-slate-600 max-w-[420px]">
          Startups and established companies that build software with us, or train their teams with us.
        </p>
      </div>
      <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {partners.map((p) => (
          <li
            key={p.name}
            className="flex h-28 md:h-32 items-center justify-center rounded-2xl bg-paper px-4"
            title={p.name}
          >
            <img src={p.logo} alt={p.name} loading="lazy" style={logoSize(p.ratio, p.scale)} className="object-contain max-w-full" />
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ---------- Academy teaser ---------- */

export const AcademyTeaser = () => (
  <section className="bg-paper text-slate-900 px-6 sm:px-8 py-16 md:py-20">
    <div className="max-w-[1200px] mx-auto">
      <div className="flex flex-wrap gap-x-16 gap-y-8 items-end justify-between mb-10">
        <div className="flex-[1_1_560px] max-w-[720px]">
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-orange-700 mb-5">AIxperts Academy</div>
          <h2 className="font-display font-semibold text-4xl md:text-[52px] leading-[1.05] tracking-[-0.02em] text-ink">
            We also teach what we build.
          </h2>
        </div>
        <p className="flex-[1_1_320px] max-w-[380px] text-[17px] leading-relaxed text-slate-600">
          Hands-on AI training for industries, companies and institutes, and internships on our own client projects.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {tracks.map((t, i) => (
          <GlowShell key={t.id} index={i} padding="p-0">
            <Link to={t.path} className="group/card flex flex-col gap-3 h-full p-7">
              <GlowIcon tone={toneAt(i)}>
                <TrackIcon id={t.id} />
              </GlowIcon>
              <h3 className="mt-3 font-display font-semibold text-[22px] leading-snug text-ink">{t.name}</h3>
              <p className="text-[15px] leading-relaxed text-slate-600">{t.short}</p>
              <span className="mt-auto pt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                Learn more <ArrowRight className="w-4 h-4 group-hover/card:translate-x-1 transition" aria-hidden="true" />
              </span>
            </Link>
          </GlowShell>
        ))}
      </div>
      <div className="mt-8">
        <Link to="/academy#programs" className="inline-flex items-center gap-2 text-[15px] font-semibold text-orange-700 hover:text-orange-800">
          Browse all programs <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  </section>
);

/* ---------- HelloGini product card ---------- */

export const HelloGiniCard = () => (
  <section className="bg-white px-6 sm:px-8 py-16 md:py-20">
    <div className="max-w-[1200px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.12em] text-orange-700 mb-5">Our product</div>
        <h2 className="font-display font-semibold text-4xl md:text-[48px] leading-[1.06] tracking-[-0.02em] text-ink">
          HelloGini: book services by speaking, in your own language.
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed text-slate-600 max-w-[520px]">
          A voice-first app for people who find apps hard, especially elders. Say what you need, and HelloGini finds a
          verified professional and confirms the booking, while family manages the payments.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/hellogini" className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-[15px] font-semibold text-white hover:bg-slate-800 transition">
            Read the case study <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <a
            href="https://hellogini.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-[15px] font-semibold text-slate-900 hover:border-slate-900 transition"
          >
            Visit hellogini.com ↗
          </a>
        </div>
      </div>
      <VoiceCard />
    </div>
  </section>
);

/** A calm illustration of a HelloGini voice exchange. */
export const VoiceCard = ({ dark = false }: { dark?: boolean }) => (
  <div className={`rounded-[32px] p-7 md:p-9 border ${dark ? "bg-slate-900/60 border-slate-800" : "bg-paper border-line"}`}>
    <div className="flex items-center gap-3 mb-7">
      <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-teal-600 text-white">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
        </svg>
      </span>
      <div>
        <p className={`text-sm font-semibold ${dark ? "text-slate-100" : "text-ink"}`}>HelloGini</p>
        <p className="font-mono text-[11px] text-slate-500">Hindi · English · more languages</p>
      </div>
    </div>
    <div className="space-y-3 text-[15px]">
      <p className={`ml-auto max-w-[85%] rounded-2xl rounded-br-md px-4 py-3 ${dark ? "bg-slate-800 text-slate-100" : "bg-white text-slate-800"}`}>
        “Mera AC kaam nahi kar raha, kal subah kisi ko bhej do.”
      </p>
      <p className="max-w-[85%] rounded-2xl rounded-bl-md bg-teal-600 px-4 py-3 text-white">
        Done. A verified AC technician will visit tomorrow at 10 am. The bill goes to your family dashboard.
      </p>
    </div>
    <p className="mt-6 font-mono text-[11px] text-slate-500">Illustrative conversation</p>
  </div>
);
