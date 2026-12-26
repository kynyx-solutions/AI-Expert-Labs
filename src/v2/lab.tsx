import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CAPABILITY_LABEL, SAMPLE_LAB, STAGE, WORKS_WITH, useLab, useRecentPosts, type LabItem } from "./data";
import { BigCta, Chip, Heading, Panel, Placeholder, Section, SitePage, StageBackdrop, Tag } from "./kit";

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

/** The team's experiments, or the samples (clearly marked) until real ones are added in the admin. */
export function useLabOrSamples() {
  const { data, loading } = useLab();
  const sample = !loading && data.length === 0;
  return { items: sample ? SAMPLE_LAB : data, sample, loading };
}

export function WorksWith() {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center gap-5">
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
  );
}

const FILTERS: ("all" | LabItem["stage"])[] = ["all", "live", "pilot", "research"];

export default function LabPage() {
  const { items, sample, loading } = useLabOrSamples();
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
              {(["live", "pilot", "research"] as const).map((s) => (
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
          {sample && <Placeholder>Sample experiments: add real ones in the admin</Placeholder>}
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
        <Heading tag="Our toolbox" title="Models and tools we build with." lead="We pick what fits each job, hosted or open-source, based on cost, privacy, speed and language support." />
        <WorksWith />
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
