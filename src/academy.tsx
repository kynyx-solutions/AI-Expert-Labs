import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import CourseCatalogue from "./courseCatalogue";
import { CertificatesSection } from "./academyParts";
import { courses, curriculumHours, flagship, modules } from "./data/courses";
import { tracks } from "./data/tracks";
import { ButtonLink, CtaBand, GlowIcon, GlowLabel, GlowShell, PageHero, Section, SectionHeader, toneAt } from "./ui";
import { TrackIcon } from "./trackIcons";
import { Aurora, CountUp } from "./v2/energy";

const batchDetails: [string, string][] = [
  ["Batch types", "Regular (weekday) or weekend"],
  ["Duration", "2-day workshops to 15-day programs"],
  ["Levels", "Beginner to leadership"],
  ["Format", "Theory with hands-on practicals"],
  ["Assessment", "Graded performance evaluation"],
  ["Certificate", "Issued by AIxperts Labs, verifiable online"],
];

export default function Academy() {
  useEffect(() => {
    document.title = "AIxperts Academy | AI Training for Companies, Institutes and Learners";
  }, []);

  return (
    <div className="bg-white">
      <PageHero
        background={{ kind: "video", src: "/video/institute.mp4", overlay: "bg-[#08134d]/80", glows: true }}
        eyebrow="AIxperts Academy"
        title="Practical AI training for industries, companies, institutes and interns."
        lead="We teach the tools and workflows our own studio uses to build AI for clients. Every program is hands-on, assessed, and ends with work you can use."
        primary={{ to: "#tracks", label: "Find your track" }}
        secondary={{ to: "#programs", label: `Browse ${courses.length} programs` }}
      >
        <dl className="mt-12 grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-line overflow-hidden rounded-2xl border border-line bg-white/80 backdrop-blur">
          {[
            { n: courses.length, s: "", label: "programs" },
            { n: curriculumHours, s: "", label: "hours of curriculum" },
            { n: modules.length, s: "", label: "modules in the bank" },
            { n: tracks.length, s: "", label: "ways to learn" },
          ].map((x) => (
            <div key={x.label} className="px-5 py-5 md:px-7">
              <dt className="sr-only">{x.label}</dt>
              <dd className="font-display font-semibold text-3xl md:text-4xl tracking-[-0.03em] text-ink">
                <CountUp to={x.n} suffix={x.s} />
              </dd>
              <p className="mt-1 text-[13px] text-slate-500">{x.label}</p>
            </div>
          ))}
        </dl>
      </PageHero>

      {/* ================= FOUR TRACKS ================= */}
      <Section id="tracks" className="scroll-mt-20">
        <SectionHeader
          eyebrow="Four ways to learn with us"
          title="Pick the track that fits who you are."
          intro="Organisations get a program shaped around their people. Students and graduates can join live project work."
        />
        <div className="grid md:grid-cols-2 gap-5">
          {tracks.map((t, i) => (
            <GlowShell key={t.id} index={i} padding="p-0">
              <Link to={t.path} className="group/card flex flex-col gap-4 h-full p-8 md:p-10">
                <div className="flex items-center justify-between gap-4">
                  <GlowIcon tone={toneAt(i)}>
                    <TrackIcon id={t.id} />
                  </GlowIcon>
                  <ArrowRight className="w-5 h-5 text-slate-400 group-hover/card:text-ink group-hover/card:translate-x-1 transition" aria-hidden="true" />
                </div>
                <GlowLabel tone={toneAt(i)}>{t.name}</GlowLabel>
                <h3 className="-mt-1 font-display font-semibold text-2xl md:text-[28px] leading-snug tracking-[-0.01em] text-ink">
                  {t.hero.title}
                </h3>
                <p className="text-[15px] leading-relaxed text-slate-600">{t.short}</p>
              </Link>
            </GlowShell>
          ))}
        </div>
      </Section>

      {/* ================= FLAGSHIP ================= */}
      <Section tone="paper">
        <div className="relative overflow-hidden rounded-[32px] bg-[#060816] p-8 md:p-12">
          <Aurora dark />
          <div aria-hidden="true" className="absolute inset-0 hero-grid opacity-50" />
          <div className="relative grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-orange-400 mb-4">
                Flagship program · {flagship.batchTypes}
              </p>
              <h2 className="font-display font-semibold text-3xl md:text-[44px] leading-[1.08] tracking-[-0.03em] text-white text-balance">
                {flagship.title}
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-slate-400 max-w-[600px]">
                From AI fundamentals and prompt engineering to no-code automation, AI agents and a capstone project.
              </p>
              <div className="mt-8">
                <ButtonLink to={`/academy/${flagship.slug}`} className="shadow-[0_10px_30px_rgba(249,115,22,0.35)]">
                  View program <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { n: flagship.hours, label: "hours" },
                { n: flagship.topics.length, label: "modules" },
              ].map((x) => (
                <div key={x.label} className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur">
                  <p className="font-display font-semibold text-4xl md:text-5xl tracking-[-0.03em] text-white">
                    <CountUp to={x.n} />
                  </p>
                  <p className="mt-1 text-[13px] text-slate-400">{x.label}</p>
                </div>
              ))}
              <div className="col-span-2 rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur">
                <p className="text-[13px] text-slate-400">Ends with</p>
                <p className="mt-1 font-display font-semibold text-lg text-white">A capstone project and a verifiable certificate</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ================= CATALOGUE ================= */}
      <Section id="programs" className="scroll-mt-20">
        <SectionHeader
          eyebrow="Programs"
          title="Browse every program."
          intro="Open to individual learners, and available as batches for organisations."
        />
        <CourseCatalogue />

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-line bg-paper p-7 md:p-10">
          <div className="max-w-[620px]">
            <h3 className="font-display font-semibold text-2xl text-ink">Can't find what you want to learn?</h3>
            <p className="mt-2 text-slate-600">Tell us the skill or topic, and we will plan a course around your goal.</p>
          </div>
          <ButtonLink to="/enroll?course=custom" variant="dark">
            Request a custom course
          </ButtonLink>
        </div>
      </Section>

      {/* ================= MASTER CURRICULUM ================= */}
      <Section tone="paper">
        <div className="grid lg:grid-cols-[1fr_2fr] gap-10 lg:gap-16">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-orange-700 mb-5">Master curriculum</p>
            <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink">
              {modules.length} modules, {curriculumHours} hours.
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-slate-600">
              The module bank every program, and every custom course, is built from.
            </p>
            <div className="mt-8">
              <ButtonLink to="/contact" variant="outline">
                Request the detailed syllabus
              </ButtonLink>
            </div>
          </div>
          <ul className="grid sm:grid-cols-2 gap-x-10">
            {modules.map(([title, hours]) => (
              <li key={title} className="flex items-baseline gap-3 py-3.5 border-b border-line-strong">
                <span className="flex-1 text-[15px] text-slate-800">{title}</span>
                <span className="font-mono text-xs text-slate-500 whitespace-nowrap">{hours} hrs</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ================= BATCH DETAILS ================= */}
      <Section>
        <SectionHeader eyebrow="How programs run" title="Batch details" />
        <dl className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-line">
          {batchDetails.map(([label, value]) => (
            <div key={label} className="border-r border-b border-line p-6 md:p-7">
              <dt className="font-mono text-xs uppercase tracking-[0.1em] text-slate-500">{label}</dt>
              <dd className="mt-2 font-display font-medium text-lg text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <CertificatesSection />

      <CtaBand
        title="Not sure which program fits?"
        text="Tell us your background and your goal. We will suggest a program and the next batch."
        primary={{ to: "/enroll", label: "Enroll now" }}
        secondary={{ to: "/contact", label: "Talk to us" }}
      />
    </div>
  );
}
