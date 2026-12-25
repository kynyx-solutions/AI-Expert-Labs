import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import { capabilities, capabilityById, type Capability } from "../data/capabilities";
import { AgentDemo, VoiceCard } from "../homeServices";
import { NotFound } from "../legal";
import { CapabilityDemo } from "./demos";
import { BigCta, CaseSlot, Chip, DarkPage, GhostButton, Heading, Panel, PrimaryButton, Section, StageBackdrop, Tag, TextLink } from "./kit";

/* ---------- Shared hero ---------- */

function DarkHero({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div data-hero className="relative overflow-hidden pt-20">
      <StageBackdrop />
      <div className="relative px-6 sm:px-8 pt-16 pb-20 md:pt-24 md:pb-28">
        <div className={`max-w-[1200px] mx-auto grid gap-12 items-center ${aside ? "lg:grid-cols-[1.05fr_1fr]" : ""}`}>
          <div className={aside ? "" : "max-w-[900px]"}>{children}</div>
          {aside}
        </div>
      </div>
    </div>
  );
}

const h1 = "font-display font-semibold text-[42px] sm:text-[56px] lg:text-[66px] leading-[1] tracking-[-0.04em] text-white text-balance";

/* ---------- /capabilities ---------- */

const ENGINEERING = [
  { title: "Custom software", text: "Internal tools, dashboards, portals and APIs around how your team works." },
  { title: "Websites", text: "Fast marketing sites and online stores that you can edit yourself." },
  { title: "Mobile apps", text: "iOS and Android apps from one codebase, plus the backend behind them." },
  { title: "Tech consultancy", text: "AI readiness audits, architecture reviews and honest roadmaps." },
];

export function CapabilitiesIndex() {
  useEffect(() => {
    document.title = "Capabilities: Voice AI, Agentic AI, LLM Apps, Generative AI | AIxperts Labs";
  }, []);

  return (
    <DarkPage>
      <DarkHero>
        <Tag className="mb-6">Capabilities</Tag>
        <h1 className={h1}>Voice, agents, LLMs and generative AI. Built for real work.</h1>
        <p className="mt-7 text-lg md:text-xl leading-relaxed text-slate-300 max-w-[640px]">
          Four kinds of AI we design, build and run for businesses, plus the software around them. Pick one, or combine them.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <PrimaryButton to="/consultation" label="Talk to us" />
          <GhostButton to="/portfolio" label="See our work" />
        </div>
      </DarkHero>

      {capabilities.map((c, i) => (
        <Section key={c.id} className={i ? "border-t border-white/[0.06]" : ""}>
          <div className={`grid gap-12 lg:grid-cols-2 items-center ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <div>
              <Tag className="mb-5">
                {c.index} · {c.name}
              </Tag>
              <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.05] tracking-[-0.03em] text-white text-balance">{c.title}</h2>
              <p className="mt-5 text-[17px] leading-relaxed text-slate-400">{c.lead}</p>
              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {c.builds.slice(0, 4).map((b) => (
                  <li key={b.title} className="flex items-start gap-2.5 text-[15px] text-slate-300">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" />
                    {b.title}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <TextLink to={c.path} label={`Explore ${c.name}`} />
              </div>
            </div>
            <CapabilityDemo id={c.id} />
          </div>
        </Section>
      ))}

      <Section className="border-t border-white/[0.06]">
        <Heading tag="Engineering" title="The product around the AI." lead="Most AI work needs good software around it. We build that too, or on its own." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ENGINEERING.map((e) => (
            <Panel key={e.title} className="p-6">
              <h3 className="font-display font-semibold text-lg text-white">{e.title}</h3>
              <p className="mt-2 text-[14px] text-slate-400">{e.text}</p>
            </Panel>
          ))}
        </div>
        <div className="mt-8">
          <TextLink to="/services" label="Software, apps & consulting in detail" />
        </div>
      </Section>

      <BigCta
        title="Not sure which one you need?"
        text="Tell us the task. In a free 30-minute call we'll tell you whether it is voice, an agent, an LLM app, or plain software."
        secondary={{ to: "/portfolio", label: "See our work" }}
      />
    </DarkPage>
  );
}

/* ---------- /capabilities/:slug ---------- */

function ProofBlock({ c }: { c: Capability }) {
  if (!c.proof) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        <CaseSlot sector={c.name} />
        <CaseSlot sector={c.name} />
      </div>
    );
  }
  return (
    <Panel className="p-6 md:p-10 grid gap-10 md:grid-cols-2 items-center">
      <div>
        <Chip>Our product</Chip>
        <h3 className="mt-5 font-display font-semibold text-3xl md:text-4xl tracking-[-0.02em] text-white">{c.proof.title}</h3>
        <p className="mt-4 text-[16px] leading-relaxed text-slate-400">{c.proof.text}</p>
        <div className="mt-7">
          <TextLink to={c.proof.to} label={c.proof.label} />
        </div>
      </div>
      <VoiceCard dark />
    </Panel>
  );
}

export function CapabilityPage() {
  const { slug = "" } = useParams();
  const c = capabilityById(slug);

  useEffect(() => {
    if (c) document.title = c.docTitle;
  }, [c]);

  if (!c) return <NotFound />;
  const others = capabilities.filter((o) => o.id !== c.id);

  return (
    <DarkPage>
      <DarkHero aside={<CapabilityDemo id={c.id} />}>
        <nav aria-label="Breadcrumb" className="mb-6 font-mono text-xs text-slate-500">
          <Link to="/capabilities" className="hover:text-slate-300">
            Capabilities
          </Link>{" "}
          / <span className="text-orange-400">{c.name}</span>
        </nav>
        <h1 className={h1}>{c.title}</h1>
        <p className="mt-7 text-lg leading-relaxed text-slate-300 max-w-[600px]">{c.lead}</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <PrimaryButton to="/consultation" label="Talk to us" />
          <GhostButton to="#builds" label="What we build" />
        </div>
      </DarkHero>

      <section className="border-y border-white/[0.06] px-6 sm:px-8 py-10">
        <ul className="max-w-[1200px] mx-auto grid gap-6 md:grid-cols-3">
          {c.problems.map((p, i) => (
            <li key={p} className="flex gap-4">
              <span className="font-mono text-xs text-slate-600 pt-1">0{i + 1}</span>
              <p className="text-[16px] leading-relaxed text-slate-300">{p}</p>
            </li>
          ))}
        </ul>
      </section>

      <Section id="builds" className="scroll-mt-20">
        <Heading tag="What we build" title={`${c.name}, done properly.`} />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {c.builds.map((b, i) => (
            <Panel key={b.title} className="p-6 md:p-7">
              <span className="font-mono text-[11px] text-orange-400">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-display font-semibold text-xl text-white">{b.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-400">{b.text}</p>
            </Panel>
          ))}
        </div>
      </Section>

      {c.id === "agentic-ai" && <AgentDemo />}

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <Tag className="mb-5">Where it works</Tag>
            <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.05] tracking-[-0.03em] text-white">Built for the way your sector works.</h2>
          </div>
          <ul className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {c.uses.map((u) => (
              <li key={u.sector} className="grid gap-2 py-5 sm:grid-cols-[200px_1fr]">
                <span className="font-display font-semibold text-white">{u.sector}</span>
                <span className="text-[15px] text-slate-400">{u.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section className="pt-0">
        <Panel className="p-6 md:p-10 grid gap-8 lg:grid-cols-[1fr_1.6fr] items-center">
          <div>
            <Tag className="mb-4">Under the hood</Tag>
            <p className="text-[15px] leading-relaxed text-slate-400">
              We choose models and tools for each job, hosted or open-source, based on cost, privacy, speed and language support.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {c.stack.map((s) => (
              <li key={s}>
                <Chip>{s}</Chip>
              </li>
            ))}
          </ul>
        </Panel>
      </Section>

      <Section className="pt-0">
        <Heading tag="Proof" title={c.proof ? "Already running in production." : "Recent work."} />
        <ProofBlock c={c} />
      </Section>

      <Section className="border-t border-white/[0.06]">
        <Tag className="mb-8">Other capabilities</Tag>
        <ul className="grid gap-4 md:grid-cols-3">
          {others.map((o) => (
            <li key={o.id}>
              <Link to={o.path} className="group block h-full rounded-[24px] border border-white/[0.08] bg-white/[0.02] p-6 transition hover:border-orange-400/40 hover:bg-white/[0.05]">
                <span className="font-mono text-[11px] text-orange-400">{o.index}</span>
                <span className="mt-2 flex items-center justify-between font-display font-semibold text-xl text-white">
                  {o.name}
                  <ArrowUpRight className="h-4 w-4 text-slate-500 transition group-hover:text-orange-300" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-[14px] text-slate-400">{o.short}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <BigCta
        title="Have a task in mind? Let's talk."
        text="Tell us what takes your team the most time. We'll tell you honestly what AI can do about it, in a free 30-minute call."
        secondary={{ to: "/capabilities", label: "All capabilities" }}
      />
    </DarkPage>
  );
}
