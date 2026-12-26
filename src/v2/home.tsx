import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { capabilities, type CapabilityId } from "../data/capabilities";
import { tracks } from "../data/tracks";
import { courses, curriculumHours, flagship } from "../data/courses";
import { partners, logoSize } from "../homeServices";
import { AgentStory, Aurora, CountUp, RotatingWord, Spotlight } from "./energy";
import { useCases } from "./data";
import { CaseGrid, FeaturedWork } from "./work";
import { LabCard, StackGrid, useLabOrSamples } from "./lab";
import { CapabilityDemo } from "./demos";
import { SavingsCalculator } from "./calculator";
import { CallCard, GhostButton, Heading, Panel, PrimaryButton, Section, SitePage, StageBackdrop, Tag, TextLink } from "./kit";

/* ---------- Hero (the video block is unchanged from the original homepage) ---------- */

function Hero() {
  return (
    <div className="relative pt-20 overflow-hidden">
      <StageBackdrop />
      <Aurora />
      <section className="relative w-full min-h-[85vh] flex items-center justify-center pt-10 sm:pt-10 lg:pt-12 pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <Tag className="mb-6 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500 motion-safe:animate-pulse" /> AI studio · Built in India
            </Tag>

            <h1 className="font-display font-semibold text-[44px] sm:text-6xl xl:text-[78px] leading-[0.98] tracking-[-0.04em] text-ink text-balance">
              AI that{" "}
              <RotatingWord
                words={["talks", "reasons", "writes", "acts"]}
                className="bg-gradient-to-r from-indigo-600 via-violet-600 to-orange-500 bg-clip-text text-transparent pb-[0.08em]"
              />
              <br />
              and gets work done.
            </h1>

            <p className="mt-7 text-lg md:text-xl leading-relaxed text-slate-600 max-w-[560px]">
              We build voice agents, AI agents and LLM apps for Indian businesses: inside your tools, in your customers' languages, with a person in charge.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <PrimaryButton to="/consultation" label="Free AI Consultation" />
              <GhostButton to="#see-it-work" label="See an agent work" />
            </div>

            <ul className="mt-10 grid grid-cols-2 gap-2 max-w-[560px]">
              {capabilities.map((c) => (
                <li key={c.id}>
                  <Link
                    to={c.path}
                    className="group flex items-center justify-between gap-2 rounded-2xl border border-line bg-white/80 backdrop-blur px-4 py-3 text-[14px] font-medium text-ink transition hover:border-orange-300 hover:shadow-[0_8px_24px_rgba(249,115,22,0.12)]"
                  >
                    <span>{c.name}</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-orange-600" aria-hidden="true" />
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
    <section className="relative overflow-hidden border-y border-line bg-white py-10 md:py-12" aria-label="Clients and partners">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8 flex flex-col md:flex-row md:items-end justify-between gap-3 mb-9">
        <h2 className="font-display font-semibold text-[26px] md:text-[32px] leading-tight tracking-[-0.03em] text-ink">
          Teams that build and learn with us
        </h2>
        <p className="text-[15px] text-slate-500">Startups, MSMEs, institutions and enterprises across India.</p>
      </div>
      <div className="relative [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <ul className="flex w-max items-center gap-5 py-3 motion-safe:animate-[marquee_45s_linear_infinite] hover:[animation-play-state:paused]">
          {row.map((p, i) => (
            <li
              key={`${p.name}-${i}`}
              aria-hidden={i >= partners.length}
              className="flex h-24 w-52 shrink-0 items-center justify-center rounded-2xl border border-line bg-white px-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-[0_18px_40px_-18px_rgba(249,115,22,0.35)]"
            >
              <img src={p.logo} alt={i < partners.length ? p.name : ""} loading="lazy" style={logoSize(p.ratio, p.scale ?? 1)} className="object-contain" />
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
          <Spotlight key={c.id} color={ACCENT[c.id].spot} className="rounded-[28px]">
          <Panel className="group h-full p-6 md:p-7 flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(15,23,42,0.35)]">
            <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${ACCENT[c.id].bar}`} />
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 font-mono text-[11px] ${ACCENT[c.id].chip}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${ACCENT[c.id].dot} motion-safe:animate-pulse`} />
                  Live demo
                </span>
                <h3 className="mt-3 font-display font-semibold text-2xl tracking-[-0.02em] text-ink">{c.name}</h3>
                <p className="mt-1.5 text-[15px] leading-6 text-slate-600 max-w-[460px] lg:min-h-12">{c.short}</p>
              </div>
            </div>
            <div className="mt-6 lg:h-[340px]">
              <CapabilityDemo id={c.id} compact />
            </div>
            <div className="mt-auto pt-5">
              <TextLink to={c.path} label={`Explore ${c.name}`} />
            </div>
          </Panel>
          </Spotlight>
        ))}
      </div>

      <Panel className="mt-5 p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <p className="font-display font-semibold text-xl text-ink">And the product around the AI.</p>
          <p className="mt-1.5 text-[15px] text-slate-600">Custom software, dashboards, websites, mobile apps, and honest technology advice.</p>
        </div>
        <TextLink to="/services" label="Software, apps & consulting" />
      </Panel>
    </Section>
  );
}

const ACCENT: Record<CapabilityId, { spot: string; bar: string; chip: string; dot: string }> = {
  "voice-ai": { spot: "rgba(249,115,22,.12)", bar: "from-orange-500 to-amber-400", chip: "bg-orange-50 text-orange-700", dot: "bg-orange-500" },
  "agentic-ai": { spot: "rgba(139,92,246,.12)", bar: "from-violet-500 to-fuchsia-400", chip: "bg-violet-50 text-violet-700", dot: "bg-violet-500" },
  "llm-apps": { spot: "rgba(59,130,246,.12)", bar: "from-blue-500 to-cyan-400", chip: "bg-blue-50 text-blue-700", dot: "bg-blue-500" },
  "generative-ai": { spot: "rgba(236,72,153,.11)", bar: "from-pink-500 to-rose-400", chip: "bg-pink-50 text-pink-700", dot: "bg-pink-500" },
};

/* ---------- See it work: a dark band with the agent scroll story ---------- */

function SeeItWork() {
  return (
    <section id="see-it-work" className="relative overflow-clip bg-[#060816] text-white">
      <div className="relative">
        <AgentStory
          heading={
            <>
              <Tag className="mb-5 !text-orange-400">See an agent work</Tag>
              <h2 className="font-display font-semibold text-[36px] md:text-[56px] leading-[1.02] tracking-[-0.035em] text-white text-balance">
                One message in.{" "}
                <span className="bg-gradient-to-r from-orange-400 via-pink-400 to-violet-400 bg-clip-text text-transparent">Work done.</span>
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-slate-400 max-w-[480px]">
                This is what an AI agent actually does: understands a request, uses your tools, and leaves a record your team can check.
              </p>
            </>
          }
        />
        <div className="relative max-w-[1200px] mx-auto px-6 sm:px-8 pb-14 md:pb-20">
          <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <Tag className="mb-5 !text-orange-400">Our stack</Tag>
              <h2 className="font-display font-semibold text-[34px] md:text-[52px] leading-[1.02] tracking-[-0.035em] text-white">
                Any model.{" "}
                <span className="bg-gradient-to-r from-orange-400 via-pink-400 to-violet-400 bg-clip-text text-transparent">Any stack.</span>
              </h2>
            </div>
            <p className="text-[17px] leading-relaxed text-slate-400">
              Every major model, speech engine, agent framework and programming language. We pick what fits the job: hosted or open-source, cloud or on-premise, tuned for cost, privacy, speed and Indian languages.
            </p>
          </div>
          <StackGrid dark />
        </div>
      </div>
    </section>
  );
}

/* ---------- Proof ---------- */

function Proof() {
  const { data: cases, loading } = useCases();
  return (
    <Section>
      <Heading tag="Work" title="Proof, not promises." lead="What we have shipped, and what changed for the people using it." />
      <FeaturedWork />
      {!loading && cases.length > 0 && (
        <div className="mt-5">
          <CaseGrid cases={cases.slice(0, 3)} />
        </div>
      )}
      <div className="mt-8">
        <TextLink to="/work" label="All work" />
      </div>
    </Section>
  );
}

/* ---------- Savings ---------- */

function Savings() {
  return (
    <Section id="savings" className="!pt-0">
      <Heading tag="Savings calculator" title="What would an agent save you?" lead="Pick a task, set your numbers, and see the hours and rupees you could get back each month." />
      <SavingsCalculator />
    </Section>
  );
}

/* ---------- Lab ---------- */

function Lab() {
  const { items, loading } = useLabOrSamples();
  return (
    <Section className="bg-paper/70 border-y border-line">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-[720px]">
          <Tag className="mb-5">In the lab</Tag>
          <h2 className="font-display font-semibold text-[34px] md:text-[52px] leading-[1.04] tracking-[-0.03em] text-ink">What we are building next.</h2>
        </div>
        <TextLink to="/lab" label="Visit the lab" />
      </div>
      {!loading && (
        <div className="grid gap-5 md:grid-cols-3">
          {items.slice(0, 3).map((i) => (
            <LabCard key={i.id} item={i} />
          ))}
        </div>
      )}
    </Section>
  );
}

/* ---------- Closing call to action ---------- */

function DarkCta() {
  return (
    <Section className="!pt-0">
      <div className="relative overflow-hidden rounded-[36px] bg-[#060816] px-7 py-12 md:px-14 md:py-16">
        <Aurora dark />
        <div aria-hidden="true" className="absolute inset-0 hero-grid opacity-50" />
        <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <h2 className="font-display font-semibold text-[38px] md:text-[60px] leading-[1] tracking-[-0.04em] text-white text-balance">
              Tell us the task.{" "}
              <span className="bg-gradient-to-r from-orange-400 via-pink-400 to-violet-400 bg-clip-text text-transparent">We'll build the agent.</span>
            </h2>
            <p className="mt-6 text-lg text-slate-400 max-w-[560px]">
              We'll tell you honestly whether voice, an agent, an LLM app or plain software is the right fix.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <PrimaryButton to="/consultation" label="Free AI Consultation" />
              <Link
                to="/capabilities"
                className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3.5 text-[15px] font-semibold text-white transition hover:border-white/60"
              >
                Explore capabilities
              </Link>
            </div>
          </div>
          <CallCard dark />
        </div>
      </div>
    </Section>
  );
}

/* ---------- Academy ---------- */

function Academy() {
  const stats = [
    { n: courses.length, label: "programs" },
    { n: curriculumHours, label: "hours of curriculum" },
    { n: tracks.length, label: "ways to learn" },
  ];
  return (
    <Section>
      <Panel className="overflow-hidden p-7 md:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end">
          <div>
            <Tag className="mb-5">AIxperts Academy</Tag>
            <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.05] tracking-[-0.03em] text-ink text-balance">
              Learn AI from the team that ships it.
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-slate-600 max-w-[560px]">
              The tools and workflows from our studio work, taught hands-on to companies, institutes and learners.
            </p>
          </div>
          <dl className="grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-paper">
            {stats.map((x) => (
              <div key={x.label} className="px-4 py-5 md:px-6">
                <dt className="sr-only">{x.label}</dt>
                <dd className="font-display font-semibold text-3xl md:text-4xl tracking-[-0.03em] text-ink">
                  <CountUp to={x.n} />
                </dd>
                <p className="mt-1 text-[13px] leading-snug text-slate-500">{x.label}</p>
              </div>
            ))}
          </dl>
        </div>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tracks.map((t) => (
            <li key={t.id}>
              <Link
                to={t.path}
                className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-5 transition hover:-translate-y-0.5 hover:border-orange-300 hover:bg-white hover:shadow-[0_18px_40px_-20px_rgba(249,115,22,0.35)]"
              >
                <span className="flex items-start justify-between gap-3 font-display font-semibold text-lg leading-snug text-ink">
                  {t.name}
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-orange-600" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-[14px] leading-relaxed text-slate-600">{t.short}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap gap-6">
          <TextLink to="/academy" label="Explore the academy" />
          <TextLink to={`/academy/${flagship.slug}`} label="Flagship program" />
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
    <SitePage>
      <Hero />
      <ClientStrip />
      <Capabilities />
      <SeeItWork />
      <Proof />
      <Savings />
      <Lab />
      <Academy />
      <DarkCta />
    </SitePage>
  );
}
