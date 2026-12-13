import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import { courses, getCategory } from "./data/courses";
import { getTrack, tracks, type TrackId } from "./data/tracks";
import { CheckList, EnquiryForm, GlowCard, GlowIcon, GlowLabel, GlowShell, PageHero, Section, SectionHeader, Steps, toneAt } from "./ui";
import { TrackIcon } from "./trackIcons";

/** Header videos for the track pages. */
const HERO_VIDEO: Partial<Record<TrackId, string>> = {
  industries: "/video/corporate.mp4",
  corporate: "/video/corporate.mp4",
  institutes: "/video/institute.mp4",
  internships: "/video/school.mp4",
};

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
        background={HERO_VIDEO[id] ? { kind: "video", src: HERO_VIDEO[id]!, overlay: "bg-[#020617]/80", glows: true } : undefined}
        primary={{ to: "#enquire", label: t.hero.primary }}
        secondary={id === "internships" ? { to: "/services", label: "See what we build" } : { to: "/academy#programs", label: "Browse all programs" }}
        aside={
          <dl className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 md:p-7">
            <dt className="font-mono text-xs uppercase tracking-[0.1em] text-slate-500 mb-4">At a glance</dt>
            {t.glance.map(([k, v], i) => (
              <div key={k} className={`flex justify-between gap-6 py-3 text-[15px] ${i ? "border-t border-slate-800" : ""}`}>
                <span className="text-slate-500">{k}</span>
                <span className="text-slate-100 text-right">{v}</span>
              </div>
            ))}
          </dl>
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

      {programs.length > 0 && t.programs && (
        <Section id="programs">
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

      <Section tone="dark">
        <SectionHeader light eyebrow="How it works" title={id === "internships" ? "From application to your first day." : "From first call to finished batch."} />
        <Steps light steps={t.steps} />
      </Section>

      <Section>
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

      <Section tone="paper" id="enquire">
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

      <Section>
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
