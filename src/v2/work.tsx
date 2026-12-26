import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, Check, PhoneCall, Quote } from "lucide-react";
import { VoiceCard } from "../homeServices";
import { renderMarkdown } from "../lib/markdown";
import "../lib/blog-prose.css";
import { capabilities } from "../data/capabilities";
import { CAPABILITY_LABEL, fetchCase, useCases, type CapabilityKey, type CaseCard, type CaseFull } from "./data";
import { BigCta, Chip, Heading, Panel, PrimaryButton, Section, SitePage, StageBackdrop, Tag, TextLink } from "./kit";

/* ---------- Pieces shared with the homepage and capability pages ---------- */

/** HelloGini is our own product, so it is always available as proof. */
export function HelloGiniFeature() {
  return (
    <Panel className="p-6 md:p-9 grid gap-8 md:grid-cols-2 items-center">
      <div>
        <Chip>Voice AI · Our product</Chip>
        <h3 className="mt-5 font-display font-semibold text-3xl tracking-[-0.02em] text-ink">HelloGini</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
          A voice-first app for booking everyday services. People speak in their own language, HelloGini finds a verified professional and confirms the visit. Built and run by our team.
        </p>
        <div className="mt-6">
          <TextLink to="/hellogini" label="Read the story" />
        </div>
      </div>
      <VoiceCard />
    </Panel>
  );
}

/** Illustrative call for the NTSC Bodhgaya course-enquiry agent. */
function NtscCall() {
  return (
    <div className="rounded-[22px] border border-slate-900 bg-[#0a0e1a] p-5 shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500/15 text-orange-400">
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[14px] font-semibold text-white">Course enquiry line</p>
            <p className="font-mono text-[11px] text-slate-500">Hindi · English · voice agent</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 agent-pulse" /> live
        </span>
      </div>
      <div className="mt-4 space-y-2.5">
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-white/[0.07] px-4 py-3 text-[14px] leading-relaxed text-slate-100">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-500">Caller</span>
          Bakery wala course kitne ghante ka hai? Main 10th pass hoon.
        </div>
        <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-orange-400/25 bg-orange-500/[0.12] px-4 py-3 text-[14px] leading-relaxed text-orange-50">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-orange-300/80">Agent</span>
          Bakery Manufacturing &amp; Packaging 180 ghante ka course hai, aur 8th pass ke baad koi bhi apply kar sakta hai. Agle batch ke liye aapka naam jod doon?
        </div>
        <p className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-3.5 py-2.5 font-mono text-[12px] text-emerald-300">
          <Check className="h-3.5 w-3.5" aria-hidden="true" /> enquiry.create · bakery course · callback booked
        </p>
      </div>
      <p className="mt-4 font-mono text-[11px] text-slate-500">Illustrative conversation</p>
    </div>
  );
}

/** Voice agent built for the NSIC Technical Services Centre at Bodhgaya. */
export function NtscFeature() {
  return (
    <Panel className="p-6 md:p-9 grid gap-8 md:grid-cols-2 items-center">
      <div className="md:order-2">
        <Chip>Voice AI · Client project</Chip>
        <h3 className="mt-5 font-display font-semibold text-3xl tracking-[-0.02em] text-ink">A voice agent for NTSC Bodhgaya</h3>
        <p className="mt-2 font-mono text-xs text-slate-500">NSIC Technical Services Centre · Livelihood Business Incubator · Magadh University campus</p>
        <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
          Students and families call to ask about the centre's skill-development courses. The agent answers in Hindi or English: what each course teaches, how long it runs, who can apply and how to enrol. It also explains the centre's training and incubation services, then passes interested callers to the team as ready enquiries.
        </p>
        <ul className="mt-5 grid gap-2 text-[14px] text-slate-700">
          {["Course, duration and eligibility questions, any hour", "Training and incubation services explained clearly", "Every interested caller logged for the centre's team"].map((t) => (
            <li key={t} className="flex gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="md:order-1">
        <NtscCall />
      </div>
    </Panel>
  );
}

/** Our flagship voice work: our own product and a client agent. */
export function FeaturedWork() {
  return (
    <div className="grid gap-5">
      <HelloGiniFeature />
      <NtscFeature />
    </div>
  );
}

const TONE: Record<CapabilityKey, string> = {
  "voice-ai": "from-orange-100 via-amber-50 to-white",
  "agentic-ai": "from-indigo-100 via-violet-50 to-white",
  "llm-apps": "from-sky-100 via-cyan-50 to-white",
  "generative-ai": "from-fuchsia-100 via-pink-50 to-white",
  software: "from-slate-100 via-slate-50 to-white",
};

export function CaseTile({ c }: { c: CaseCard }) {
  const lead = c.metrics[0];
  return (
    <Link to={`/work/${c.slug}`} className="group block h-full">
      <Panel className="h-full overflow-hidden flex flex-col transition group-hover:-translate-y-0.5 group-hover:shadow-[0_20px_50px_rgba(15,23,42,0.10)]">
        <div className={`relative aspect-[16/9] overflow-hidden bg-gradient-to-br ${TONE[c.capability]}`}>
          {c.coverUrl ? (
            <img src={c.coverUrl} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
          ) : (
            lead && (
              <div className="absolute inset-0 flex flex-col justify-end p-6">
                <span className="font-display font-semibold text-[44px] leading-none tracking-[-0.03em] text-ink">{lead.value}</span>
                <span className="mt-2 text-[14px] text-slate-600">{lead.label}</span>
              </div>
            )
          )}
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 font-mono text-[11px] text-slate-700 backdrop-blur">{CAPABILITY_LABEL[c.capability]}</span>
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="font-mono text-xs text-slate-500">{[c.client, c.sector].filter(Boolean).join(" · ")}</p>
          <h3 className="mt-2 font-display font-semibold text-xl leading-snug text-ink group-hover:text-orange-700 transition">{c.title}</h3>
          {c.summary && <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-slate-600">{c.summary}</p>}
          {c.metrics.length > 1 && (
            <dl className="mt-auto pt-5 grid grid-cols-2 gap-3">
              {c.metrics.slice(0, 2).map((m) => (
                <div key={m.label} className="rounded-2xl bg-paper px-4 py-3">
                  <dt className="font-display font-semibold text-lg text-ink">{m.value}</dt>
                  <dd className="text-[12px] text-slate-500">{m.label}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </Panel>
    </Link>
  );
}

export function CaseGrid({ cases }: { cases: CaseCard[] }) {
  if (!cases.length) return null;
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {cases.map((c) => (
        <CaseTile key={c.slug} c={c} />
      ))}
    </div>
  );
}

/* ---------- /work ---------- */

// Earlier projects from the previous portfolio, kept until full case studies replace them.
const EARLIER = [
  { title: "AI customer support bot", area: "Chatbots", problem: "High support load and slow responses.", built: "An LLM-powered chatbot connected to the client's CRM." },
  { title: "Sales prediction system", area: "Machine learning", problem: "Unpredictable sales and poor forecasting.", built: "A model trained on historical and seasonal sales data." },
  { title: "Smart warehouse automation", area: "Automation", problem: "Manual warehouse operations causing delays.", built: "An AI-driven logistics automation system." },
  { title: "Face recognition access", area: "Computer vision", problem: "Gaps in physical access security.", built: "A deep learning face detection and recognition system." },
  { title: "E-commerce recommendations", area: "Machine learning", problem: "Low conversion on an online store.", built: "A personalised product recommendation engine." },
  { title: "Fraud detection", area: "Machine learning", problem: "Rising online fraud and fake transactions.", built: "A model that flags unusual transactions as they happen." },
];

const FILTERS: (CapabilityKey | "all")[] = ["all", "voice-ai", "agentic-ai", "llm-apps", "generative-ai", "software"];

function Testimonials({ cases }: { cases: CaseCard[] }) {
  const quotes = cases.filter((c) => c.quote).slice(0, 3);
  if (!quotes.length) return null;
  return (
    <Section className="bg-paper/70 border-y border-line">
      <div className="mb-12">
        <Tag className="mb-5">In their words</Tag>
        <h2 className="font-display font-semibold text-[34px] md:text-[48px] leading-[1.04] tracking-[-0.03em] text-ink">What clients say.</h2>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {quotes.map((c) => (
          <Panel key={c.slug} className="p-7 flex flex-col">
            <Quote className="h-6 w-6 text-orange-500" aria-hidden="true" />
            <p className="mt-4 text-[17px] leading-relaxed text-ink">“{c.quote}”</p>
            <p className="mt-auto pt-6 text-sm">
              <span className="font-semibold text-ink">{c.quoteAuthor}</span>
              <span className="text-slate-500">{[c.quoteRole, c.client].filter(Boolean).map((x) => ` · ${x}`).join("")}</span>
            </p>
          </Panel>
        ))}
      </div>
    </Section>
  );
}

export function WorkIndex() {
  const [filter, setFilter] = useState<CapabilityKey | "all">("all");
  const { data: cases, loading } = useCases();

  useEffect(() => {
    document.title = "Work: AI Case Studies | AIxperts Labs";
  }, []);

  const shown = filter === "all" ? cases : cases.filter((c) => c.capability === filter);
  const showFeatured = filter === "all" || filter === "voice-ai";

  return (
    <SitePage>
      <div className="relative overflow-hidden pt-20">
        <StageBackdrop />
        <div className="relative px-6 sm:px-8 pt-16 pb-14 md:pt-24 md:pb-16">
          <div className="max-w-[1200px] mx-auto">
            <Tag className="mb-6">Work</Tag>
            <h1 className="font-display font-semibold text-[42px] sm:text-[56px] lg:text-[66px] leading-[1] tracking-[-0.04em] text-ink text-balance">
              Shipped, running, and measured.
            </h1>
            <p className="mt-7 text-lg md:text-xl leading-relaxed text-slate-600 max-w-[640px]">
              Systems we have built for clients and for ourselves, and what changed for the people using them.
            </p>
          </div>
        </div>
      </div>

      <Section className="pt-6">
        <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter by capability">
          {FILTERS.map((f) => {
            const n = (f === "all" ? cases.length : cases.filter((c) => c.capability === f).length) + (f === "all" || f === "voice-ai" ? 2 : 0);
            return (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  filter === f ? "bg-ink text-white" : "border border-line bg-white text-slate-600 hover:border-line-strong hover:text-ink"
                }`}
              >
                {f === "all" ? "All work" : CAPABILITY_LABEL[f]}
                {n > 0 && <span className={`ml-1.5 font-mono text-[11px] ${filter === f ? "text-white/60" : "text-slate-400"}`}>{n}</span>}
              </button>
            );
          })}
        </div>

        {showFeatured && (
          <div className="mb-5">
            <FeaturedWork />
          </div>
        )}
        {!loading && <CaseGrid cases={shown} />}
        {!loading && shown.length === 0 && !showFeatured && (
          <Panel className="p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="font-display font-semibold text-2xl text-ink">Want to see {CAPABILITY_LABEL[filter as CapabilityKey]} work up close?</p>
              <p className="mt-2 text-[15px] text-slate-600">Much of our work runs inside client systems under NDA. Book a call and we'll walk you through examples like yours.</p>
            </div>
            <PrimaryButton to="/consultation" label="Book a walkthrough" />
          </Panel>
        )}
      </Section>

      <Testimonials cases={cases} />

      <Section>
        <Heading tag="Across industries" title="More projects." lead="AI and machine learning systems we have delivered across industries." />
        <ul className="divide-y divide-line border-y border-line">
          {EARLIER.map((p) => (
            <li key={p.title} className="grid gap-2 py-5 md:grid-cols-[260px_160px_1fr] md:items-baseline">
              <span className="font-display font-semibold text-ink">{p.title}</span>
              <span className="font-mono text-xs text-slate-500">{p.area}</span>
              <span className="text-[15px] text-slate-600">
                {p.problem} <span className="text-slate-400">→</span> {p.built}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <BigCta
        title="Your project could be the next one here."
        text="Tell us the task that takes your team the most time. We'll tell you honestly what AI can do about it."
        secondary={{ to: "/capabilities", label: "Explore capabilities" }}
      />
    </SitePage>
  );
}

/* ---------- /work/:slug ---------- */

export function CaseStudyPage() {
  const { slug = "" } = useParams();
  const [item, setItem] = useState<CaseFull | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing" | "error">("loading");

  useEffect(() => {
    setState("loading");
    fetchCase(slug)
      .then((c) => {
        setItem(c);
        setState(c ? "ok" : "missing");
      })
      .catch(() => setState("error"));
  }, [slug]);

  useEffect(() => {
    if (state === "missing") document.title = "Case study not found | AIxperts Labs";
    if (item) document.title = `${item.seoTitle || item.title} | AIxperts Labs`;
  }, [item, state]);

  // Article structured data for Google.
  useEffect(() => {
    if (!item) return;
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: item.title,
      description: item.seoDescription || item.summary,
      datePublished: item.publishedAt,
      dateModified: item.updatedAt,
      author: { "@type": "Organization", name: "AIxperts Labs" },
      publisher: { "@type": "Organization", name: "AIxperts Labs", logo: { "@type": "ImageObject", url: "https://aixpertslabs.com/logo.png" } },
      image: item.coverUrl ? `https://aixpertslabs.com${item.coverUrl}` : undefined,
      mainEntityOfPage: `https://aixpertslabs.com/work/${item.slug}`,
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, [item]);

  const html = useMemo(() => (item?.content ? renderMarkdown(item.content) : ""), [item]);

  if (state !== "ok" || !item) {
    return (
      <SitePage>
        <div className="px-6 sm:px-8 pt-40 pb-28">
          <div className="max-w-[760px] mx-auto">
            <Tag className="mb-5">Work</Tag>
            <h1 className="font-display font-semibold text-[40px] leading-tight tracking-[-0.03em] text-ink">
              {state === "loading" ? "Loading…" : state === "missing" ? "This case study isn't here." : "Could not load this case study."}
            </h1>
            {state !== "loading" && (
              <div className="mt-8">
                <TextLink to="/work" label="See all work" />
              </div>
            )}
          </div>
        </div>
      </SitePage>
    );
  }

  const cap = capabilities.find((c) => c.id === item.capability);

  return (
    <SitePage>
      <div className="relative overflow-hidden pt-20">
        <StageBackdrop />
        <div className="relative px-6 sm:px-8 pt-14 pb-14 md:pt-20 md:pb-16">
          <div className="max-w-[1200px] mx-auto">
            <nav aria-label="Breadcrumb" className="mb-6 font-mono text-xs text-slate-500">
              <Link to="/work" className="hover:text-ink">
                Work
              </Link>{" "}
              / <span className="text-orange-600">{CAPABILITY_LABEL[item.capability]}</span>
            </nav>
            <h1 className="max-w-[900px] font-display font-semibold text-[38px] sm:text-[52px] lg:text-[60px] leading-[1.02] tracking-[-0.035em] text-ink text-balance">
              {item.title}
            </h1>
            <div className="mt-6 flex flex-wrap gap-2">
              {item.client && <Chip>{item.client}</Chip>}
              {item.sector && <Chip>{item.sector}</Chip>}
            </div>
            {item.summary && <p className="mt-6 text-lg md:text-xl leading-relaxed text-slate-600 max-w-[720px]">{item.summary}</p>}
            {item.metrics.length > 0 && (
              <dl className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 max-w-[1000px]">
                {item.metrics.map((m) => (
                  <div key={m.label} className="rounded-[22px] border border-line bg-white/80 p-5 backdrop-blur">
                    <dt className="font-display font-semibold text-[34px] leading-none tracking-[-0.03em] text-ink">{m.value}</dt>
                    <dd className="mt-2 text-[14px] text-slate-600">{m.label}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>

      {item.coverUrl && (
        <div className="px-6 sm:px-8">
          <div className="max-w-[1200px] mx-auto overflow-hidden rounded-[28px] border border-line">
            <img src={item.coverUrl} alt="" className="w-full object-cover" />
          </div>
        </div>
      )}

      <Section className="pt-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0">
            {(item.challenge || item.solution) && (
              <div className="grid gap-5 md:grid-cols-2">
                {item.challenge && (
                  <Panel className="p-7">
                    <Tag className="mb-3">The challenge</Tag>
                    <p className="whitespace-pre-line text-[16px] leading-relaxed text-slate-700">{item.challenge}</p>
                  </Panel>
                )}
                {item.solution && (
                  <Panel className="p-7">
                    <Tag className="mb-3">What we built</Tag>
                    <p className="whitespace-pre-line text-[16px] leading-relaxed text-slate-700">{item.solution}</p>
                  </Panel>
                )}
              </div>
            )}
            {html && <article className="blog-prose mt-12" dangerouslySetInnerHTML={{ __html: html }} />}
            {item.quote && (
              <figure className="mt-12 rounded-[28px] bg-paper p-8 md:p-10">
                <Quote className="h-7 w-7 text-orange-500" aria-hidden="true" />
                <blockquote className="mt-4 font-display text-2xl md:text-[28px] leading-snug tracking-[-0.01em] text-ink">“{item.quote}”</blockquote>
                {item.quoteAuthor && (
                  <figcaption className="mt-5 text-sm text-slate-600">
                    <span className="font-semibold text-ink">{item.quoteAuthor}</span>
                    {[item.quoteRole, item.client].filter(Boolean).map((s) => ` · ${s}`).join("")}
                  </figcaption>
                )}
              </figure>
            )}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28 self-start">
            {item.stack.length > 0 && (
              <Panel className="p-6">
                <Tag className="mb-4">Built with</Tag>
                <ul className="flex flex-wrap gap-2">
                  {item.stack.map((s) => (
                    <li key={s}>
                      <Chip>{s}</Chip>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
            {cap && (
              <Panel className="p-6">
                <Tag className="mb-3">Capability</Tag>
                <p className="font-display font-semibold text-lg text-ink">{cap.name}</p>
                <p className="mt-1.5 text-[14px] text-slate-600">{cap.short}</p>
                <div className="mt-4">
                  <TextLink to={cap.path} label="How we build it" />
                </div>
              </Panel>
            )}
            <Panel className="p-6">
              <p className="font-display font-semibold text-lg text-ink">Want something similar?</p>
              <p className="mt-1.5 text-[14px] text-slate-600">A free 30-minute call with an engineer.</p>
              <div className="mt-4">
                <PrimaryButton to="/consultation" label="Free AI Consultation" />
              </div>
            </Panel>
          </aside>
        </div>
      </Section>

      {item.more.length > 0 && (
        <Section className="border-t border-line">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 className="font-display font-semibold text-[30px] md:text-[40px] tracking-[-0.03em] text-ink">More work</h2>
            <Link to="/work" className="inline-flex items-center gap-1 text-[15px] font-semibold text-ink hover:text-orange-600">
              All work <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <CaseGrid cases={item.more} />
        </Section>
      )}

      <BigCta title="Have a task like this?" text="Tell us what takes your team the most time. We'll tell you honestly what AI can do about it." secondary={{ to: "/work", label: "See all work" }} />
    </SitePage>
  );
}

