import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Plus } from "lucide-react";
import { courses, getCategory } from "./data/courses";
import { getTrack, tracks, type TrackId } from "./data/tracks";
import { CheckList, EnquiryForm, GlowCard, GlowIcon, GlowLabel, GlowShell, PageHero, Section, SectionHeader, Steps, toneAt } from "./ui";
import { TrackIcon } from "./trackIcons";

type Level = NonNullable<ReturnType<typeof getTrack>["levels"]>[number];

/** Tabs for modules grouped by learner level. */
function LevelTabs({ levels }: { levels: Level[] }) {
  const [active, setActive] = useState(0);
  const lv = levels[active];
  return (
    <div>
      <div role="tablist" aria-label="Learner level" className="inline-flex flex-wrap gap-1 rounded-full border border-line bg-white p-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {levels.map((l, i) => (
          <button
            key={l.level}
            role="tab"
            type="button"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`rounded-full px-5 py-2.5 text-[14px] font-semibold transition ${
              i === active ? "bg-ink text-white shadow-[0_8px_20px_-8px_rgba(5,8,22,0.5)]" : "text-slate-600 hover:text-ink"
            }`}
          >
            {l.level}
          </button>
        ))}
      </div>
      <p className="mt-5 text-[16px] text-slate-600">{lv.intro}</p>
      <AnimatePresence mode="wait">
        <motion.div
          key={lv.level}
          role="tabpanel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="mt-6 grid gap-5 md:grid-cols-3"
        >
          {lv.modules.map((m, i) => (
            <GlowShell key={m.title} index={i}>
              <GlowLabel tone={toneAt(i)}>{m.duration}</GlowLabel>
              <h3 className="mt-4 font-display font-semibold text-[22px] leading-snug tracking-[-0.01em] text-ink">{m.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{m.desc}</p>
              <ul className="mt-5 space-y-2.5">
                {m.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5 text-[14px] leading-relaxed text-slate-700">
                    <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-orange-500" aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            </GlowShell>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** One page template for the four academy tracks, so they read as one family. */
export default function TrackPage({ id }: { id: TrackId }) {
  const t = getTrack(id);

  useEffect(() => {
    document.title = t.docTitle;
  }, [t.docTitle]);

  const programs = t.programs
    ? courses.filter((c) => t.programs!.slugs?.includes(c.slug) || t.programs!.cats?.includes(c.cat))
    : [];

  return (
    <div className="bg-white">
      <PageHero
        eyebrow={`Academy · ${t.name}`}
        title={t.hero.title}
        lead={t.hero.lead}
        primary={{ to: "#enquire", label: t.hero.primary }}
        secondary={id === "internships" ? { to: "/services", label: "See what we build" } : { to: "/academy#programs", label: "Browse all programs" }}
        aside={
          <div className="rounded-[28px] border border-line bg-white/85 p-6 md:p-7 backdrop-blur shadow-[0_24px_60px_-30px_rgba(15,23,42,0.3)]">
            <div className="flex items-center gap-3 mb-4">
              <GlowIcon tone="orange">
                <TrackIcon id={id} />
              </GlowIcon>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-slate-500">At a glance</p>
            </div>
            <dl>
              {t.glance.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 border-t border-line py-3 text-[15px]">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="text-right font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        }
      />

      <Section>
        <SectionHeader eyebrow="Who it's for" title={t.audienceTitle} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.audience.map((a, i) => (
            <GlowCard key={a.title} index={i} title={a.title}>
              {a.text}
            </GlowCard>
          ))}
        </div>
      </Section>

      <Section tone="paper">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-orange-700 mb-5">What's included</p>
            <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink">
              {t.offerTitle}
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-slate-600 max-w-[520px]">{t.offerIntro}</p>
          </div>
          <GlowShell tone="indigo" padding="p-7 md:p-9">
            <CheckList items={t.offer} />
          </GlowShell>
        </div>
      </Section>

      {t.levels && (
        <Section id="modules">
          <SectionHeader eyebrow="Modules by level" title="What students learn." intro="Pick a full track or combine modules. Durations are typical and can be adjusted." />
          <LevelTabs levels={t.levels} />
        </Section>
      )}

      {programs.length > 0 && t.programs && (
        <Section id="programs" tone={t.levels ? "paper" : "white"}>
          <SectionHeader eyebrow="Programs" title={t.programs.title} intro={t.programs.intro} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {programs.map((c, i) => (
              <GlowShell key={c.slug} index={i} padding="p-0">
                <Link to={`/academy/${c.slug}`} className="group/card flex flex-col gap-3 h-full p-7">
                  <GlowLabel tone={toneAt(i)}>
                    {getCategory(c.cat).title} · {c.duration} · {c.level}
                  </GlowLabel>
                  <h3 className="font-display font-semibold text-xl leading-snug text-ink">{c.title}</h3>
                  <p className="text-[15px] leading-relaxed text-slate-600">{c.blurb}</p>
                  <span className="mt-auto pt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                    View syllabus <ArrowRight className="w-4 h-4 group-hover/card:translate-x-1 transition" aria-hidden="true" />
                  </span>
                </Link>
              </GlowShell>
            ))}
          </div>
        </Section>
      )}

      {t.roles && (
        <Section id="roles">
          <SectionHeader eyebrow="Roles" title="Areas you can intern in" intro="Pick one area when you apply. We match you to a project in it." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {t.roles.map((r, i) => (
              <GlowShell key={r.title} index={i}>
                <GlowLabel tone={toneAt(i)}>{r.skills}</GlowLabel>
                <h3 className="mt-4 font-display font-semibold text-[22px] leading-snug tracking-[-0.01em] text-ink">{r.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{r.text}</p>
              </GlowShell>
            ))}
          </div>
        </Section>
      )}

      <Section className="border-t border-line">
        <SectionHeader eyebrow="How it works" title={id === "internships" ? "From application to your first day." : "From first call to finished batch."} />
        <Steps steps={t.steps} />
      </Section>

      <Section tone="paper">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-20">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-orange-700 mb-5">Questions</p>
            <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink">
              Common questions
            </h2>
          </div>
          <div className="border-t border-line">
            {t.faq.map(([q, a]) => (
              <details key={q} className="group border-b border-line py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-lg font-medium text-ink">
                  {q}
                  <Plus className="w-5 h-5 shrink-0 text-slate-500 transition group-open:rotate-45" aria-hidden="true" />
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600 max-w-[620px]">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      <Section id="enquire" className="scroll-mt-20">
        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-12 lg:gap-16 items-start">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-orange-700 mb-5">
              {id === "internships" ? "Apply" : "Enquire"}
            </p>
            <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink">
              {t.form.title}
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-slate-600">{t.form.intro}</p>
          </div>
          <EnquiryForm subject={t.form.subject} source={t.form.source} fields={t.form.fields} submitLabel={t.form.submit} />
        </div>
      </Section>

      <Section tone="paper">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-slate-500 mb-5">More from the academy</p>
        <div className="grid sm:grid-cols-3 gap-5">
          {tracks
            .filter((o) => o.id !== id)
            .map((o, i) => (
              <GlowShell key={o.id} index={i} padding="p-0">
                <Link to={o.path} className="flex items-start gap-4 h-full p-6">
                  <GlowIcon tone={toneAt(i)}>
                    <TrackIcon id={o.id} />
                  </GlowIcon>
                  <span className="flex flex-col gap-1">
                    <span className="font-display font-semibold text-lg text-ink">{o.name}</span>
                    <span className="text-sm text-slate-600">{o.short}</span>
                  </span>
                </Link>
              </GlowShell>
            ))}
        </div>
      </Section>
    </div>
  );
}
