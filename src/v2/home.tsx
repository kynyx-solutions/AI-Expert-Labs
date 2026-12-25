import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { capabilities } from "../data/capabilities";
import { tracks } from "../data/tracks";
import { flagship } from "../data/courses";
import { AgentDemo, VoiceCard, partners, logoSize } from "../homeServices";
import { CapabilityDemo } from "./demos";
import { BigCta, CaseSlot, Chip, DarkPage, GhostButton, Heading, Panel, Placeholder, PrimaryButton, Section, StageBackdrop, Tag, TextLink } from "./kit";

/* ---------- Hero (the video block is unchanged from the original homepage) ---------- */

function Hero() {
  return (
    <div data-hero className="relative pt-20 overflow-hidden">
      <StageBackdrop />
      <section className="relative w-full min-h-[85vh] flex items-center justify-center pt-10 sm:pt-10 lg:pt-12 pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <Tag className="mb-6 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400 motion-safe:animate-pulse" /> AI studio · Built in India
            </Tag>

            <h1 className="font-display font-semibold text-[44px] sm:text-6xl xl:text-[78px] leading-[0.98] tracking-[-0.04em] text-white text-balance">
              AI that{" "}
              <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">talks, reasons</span>{" "}
              and gets work done.
            </h1>

            <p className="mt-7 text-lg md:text-xl leading-relaxed text-slate-300 max-w-[560px]">
              We build voice agents, AI agents and LLM apps for Indian businesses: inside your tools, in your customers' languages, with a person in charge.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <PrimaryButton to="/consultation" label="Talk to us" />
              <GhostButton to="#see-it-work" label="See an agent work" />
            </div>

            <ul className="mt-10 grid grid-cols-2 gap-2 max-w-[560px]">
              {capabilities.map((c) => (
                <li key={c.id}>
                  <Link
                    to={c.path}
                    className="group flex items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-[14px] font-medium text-slate-200 transition hover:border-orange-400/40 hover:bg-white/[0.06]"
                  >
                    <span>
                      <span className="mr-2 font-mono text-[11px] text-orange-400">{c.index}</span>
                      {c.name}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-500 transition group-hover:text-orange-300" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* RIGHT: original hero video, as it was */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }}>
            <div className="mx-auto w-[90%] sm:w-[100%] lg:w-[90%] h-[550px] sm:h-[550px] lg:h-[650px] overflow-hidden rounded-[30px]">
              <video autoPlay loop muted playsInline className="w-125 max-h-[650px] object-cover">
                <source src="/video/aihero.mp4" type="video/mp4" />
              </video>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

/* ---------- Clients ---------- */

function ClientStrip() {
  const row = [...partners, ...partners];
  return (
    <section className="border-y border-white/[0.06] py-10" aria-label="Clients and partners">
      <p className="text-center font-mono text-xs uppercase tracking-[0.14em] text-slate-500">Teams that build and learn with us</p>
      <div className="relative mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <ul className="flex w-max items-center gap-16 motion-safe:animate-[marquee_40s_linear_infinite] hover:[animation-play-state:paused]">
          {row.map((p, i) => (
            <li key={`${p.name}-${i}`} className="shrink-0" aria-hidden={i >= partners.length}>
              <img
                src={p.logo}
                alt={i < partners.length ? p.name : ""}
                loading="lazy"
                style={logoSize(p.ratio, (p.scale ?? 1) * 0.8)}
                className="object-contain brightness-0 invert opacity-60 hover:opacity-100 transition"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Capabilities ---------- */

function Capabilities() {
  return (
    <Section id="capabilities">
      <Heading
        tag="What we build"
        title="Four kinds of AI, built to do real work."
        lead="Each one starts from a task your team does every day, and ends with a system running in your tools."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        {capabilities.map((c) => (
          <Panel key={c.id} className="group p-6 md:p-8 flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-xs text-orange-400">{c.index}</span>
                <h3 className="mt-2 font-display font-semibold text-2xl md:text-[28px] tracking-[-0.02em] text-white">{c.name}</h3>
                <p className="mt-2 text-[15px] text-slate-400 max-w-[420px]">{c.short}</p>
              </div>
            </div>
            <div className="mt-7 flex-1">
              <CapabilityDemo id={c.id} compact />
            </div>
            <div className="mt-6">
              <TextLink to={c.path} label={`Explore ${c.name}`} />
            </div>
          </Panel>
        ))}
      </div>

      <Panel className="mt-5 p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <p className="font-display font-semibold text-xl text-white">And the product around the AI.</p>
          <p className="mt-1.5 text-[15px] text-slate-400">Custom software, dashboards, websites, mobile apps, and honest technology advice.</p>
        </div>
        <TextLink to="/services" label="Software, apps & consulting" />
      </Panel>
    </Section>
  );
}

/* ---------- Proof ---------- */

function Proof() {
  return (
    <Section>
      <Heading tag="Work" title="Proof, not promises." lead="What we have shipped, and what changed for the people using it." />
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Panel className="p-6 md:p-9 grid gap-8 md:grid-cols-2 items-center">
          <div>
            <Chip>Voice AI · Our product</Chip>
            <h3 className="mt-5 font-display font-semibold text-3xl tracking-[-0.02em] text-white">HelloGini</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
              A voice-first app for booking everyday services. People speak in their own language, HelloGini finds a verified professional and confirms the visit. Built and run by our team.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <TextLink to="/hellogini" label="Read the story" />
            </div>
          </div>
          <VoiceCard dark />
        </Panel>
        <div className="grid gap-5">
          <CaseSlot sector="Agentic AI" />
        </div>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <CaseSlot sector="LLM apps & RAG" />
        <CaseSlot sector="Generative AI" />
      </div>
      <div className="mt-8">
        <TextLink to="/portfolio" label="All work" />
      </div>
    </Section>
  );
}

/* ---------- Lab ---------- */

const EXPERIMENTS = [
  { status: "Research", tone: "text-sky-300 border-sky-400/30 bg-sky-400/10", title: "Voice agents in Bhojpuri and Maithili", text: "Speech models that understand regional languages callers actually use." },
  { status: "In pilot", tone: "text-amber-300 border-amber-400/30 bg-amber-400/10", title: "GST invoice agent", text: "Reads vendor invoices, checks GST details and posts them to the books." },
  { status: "Live", tone: "text-emerald-300 border-emerald-400/30 bg-emerald-400/10", title: "MCP connectors for Indian business apps", text: "Let AI agents work safely inside the tools Indian teams already use." },
];

const WORKS_WITH = ["Claude", "GPT", "Gemini", "Llama", "Whisper", "ElevenLabs", "LangGraph", "n8n", "MCP", "Postgres + pgvector"];

function Lab() {
  return (
    <Section className="border-t border-white/[0.06]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-[720px]">
          <Tag className="mb-5">In the lab</Tag>
          <h2 className="font-display font-semibold text-[34px] md:text-[52px] leading-[1.04] tracking-[-0.03em] text-white">What we are building next.</h2>
        </div>
        <Placeholder>Experiments: confirm names and status</Placeholder>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {EXPERIMENTS.map((e) => (
          <Panel key={e.title} className="p-6 md:p-7">
            <span className={`inline-flex rounded-full border px-2.5 py-1 font-mono text-[11px] ${e.tone}`}>● {e.status}</span>
            <h3 className="mt-5 font-display font-semibold text-xl text-white leading-snug">{e.title}</h3>
            <p className="mt-2 text-[15px] text-slate-400">{e.text}</p>
          </Panel>
        ))}
      </div>
      <div className="mt-10 flex flex-col lg:flex-row lg:items-center gap-5">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate-500 shrink-0">Works with</p>
        <ul className="flex flex-wrap gap-2">
          {WORKS_WITH.map((w) => (
            <li key={w}>
              <Chip>{w}</Chip>
            </li>
          ))}
        </ul>
        <Placeholder>Confirm the tools the team uses</Placeholder>
      </div>
    </Section>
  );
}

/* ---------- Academy ---------- */

function Academy() {
  return (
    <Section className="pt-6">
      <Panel className="overflow-hidden p-8 md:p-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] items-start">
          <div>
            <Tag className="mb-5">AIxperts Academy</Tag>
            <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.05] tracking-[-0.03em] text-white">
              Learn AI from the team that ships it.
            </h2>
            <p className="mt-5 text-[16px] leading-relaxed text-slate-400">
              The tools and workflows from our studio work, taught hands-on to companies, institutes and learners.
            </p>
            <div className="mt-7 flex flex-wrap gap-5">
              <TextLink to="/academy" label="Explore the academy" />
              <TextLink to={`/academy/${flagship.slug}`} label="Flagship program" />
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {tracks.map((t) => (
              <li key={t.id}>
                <Link to={t.path} className="group block h-full rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition hover:border-orange-400/40 hover:bg-white/[0.05]">
                  <span className="font-mono text-[11px] text-orange-400">{t.index}</span>
                  <span className="mt-2 flex items-center justify-between font-display font-semibold text-lg text-white">
                    {t.name}
                    <ArrowUpRight className="h-4 w-4 text-slate-500 transition group-hover:text-orange-300" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 block text-[14px] text-slate-400">{t.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Panel>
    </Section>
  );
}

export default function HomeV2() {
  useEffect(() => {
    document.title = "AIxperts Labs | Voice AI, AI Agents and LLM Apps";
  }, []);

  return (
    <DarkPage>
      <Hero />
      <ClientStrip />
      <Capabilities />
      <div id="see-it-work" className="scroll-mt-20">
        <AgentDemo />
      </div>
      <Proof />
      <Lab />
      <Academy />
      <BigCta
        title="Tell us the task. We'll build the agent."
        text="A free 30-minute call with an engineer. We'll tell you honestly whether voice, an agent, an LLM app or plain software is the right fix."
        secondary={{ to: "/capabilities", label: "Explore capabilities" }}
      />
    </DarkPage>
  );
}
