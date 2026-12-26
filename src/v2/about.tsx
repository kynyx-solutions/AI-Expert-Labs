import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MessageSquareText, Rocket, Target, UserCheck } from "lucide-react";
import pradeep from "../assets/team/pradeep.jpg";
import harshu from "../assets/team/harshu.jpg";
import anshu from "../assets/team/anshu.jpg";
import saurav from "../assets/team/Suman.jpg";
import { capabilities } from "../data/capabilities";
import { tracks } from "../data/tracks";
import { courses, curriculumHours } from "../data/courses";
import { CountUp } from "./energy";
import { BigCta, Heading, Panel, Section, SitePage, StageBackdrop, Tag, TextLink } from "./kit";

const team: { name: string; role: string; img: string; desc: string; linkedin?: string; imgPosition?: string }[] = [
  { name: "Pradeep Kumar", role: "Founder & CEO", img: pradeep, desc: "Runs the company and leads client strategy." },
  { name: "Harshu Bharti", role: "Co-Founder & CTO", img: harshu, desc: "Leads engineering and the technical design of what we build." },
  { name: "Anshu Bharti", role: "Co-Founder & COO", img: anshu, desc: "Runs delivery and day-to-day operations.", imgPosition: "object-[center_top]" },
  { name: "Saurav Suman", role: "Head of Sales & Internship", img: saurav, desc: "Looks after new clients, partnerships and the internship programme." },
];

const units = [
  {
    name: "Studio",
    title: "We build AI for businesses.",
    text: "Voice agents, AI agents, LLM apps and generative AI, plus the software around them.",
    items: capabilities.map((c) => ({ to: c.path, label: c.name })),
    to: "/capabilities",
    cta: "Capabilities",
  },
  {
    name: "Academy",
    title: "We teach applied AI.",
    text: "Hands-on programs taught by the people who build these systems for clients.",
    items: tracks.map((t) => ({ to: t.path, label: t.name })),
    to: "/academy",
    cta: "The academy",
  },
  {
    name: "Products",
    title: "We ship our own products.",
    text: "Running HelloGini in production keeps us honest about what actually works.",
    items: [{ to: "/hellogini", label: "HelloGini: book services by voice" }],
    to: "/hellogini",
    cta: "Meet HelloGini",
  },
];

const principles = [
  { icon: Target, title: "Start with the problem", text: "We ask what is slow, costly or error-prone before we talk about models or tools." },
  { icon: Rocket, title: "Ship small, then grow", text: "You see working software early. We add to it once the first version earns its place." },
  { icon: UserCheck, title: "People stay in charge", text: "Our agents hand off to a person whenever a decision matters, and every action is logged." },
  { icon: MessageSquareText, title: "Straight answers", text: "If AI is not the right tool for a job, we say so and suggest what is." },
];

const numbers = [
  { value: capabilities.length, suffix: "", label: "AI capabilities we build" },
  { value: courses.length, suffix: "", label: "Programs in the academy" },
  { value: curriculumHours, suffix: "+", label: "Hours of hands-on curriculum" },
  { value: tracks.length, suffix: "", label: "Ways to learn with us" },
];

export default function AboutV2() {
  useEffect(() => {
    document.title = "About | AIxperts Labs";
  }, []);

  return (
    <SitePage>
      <div className="relative overflow-hidden pt-20">
        <StageBackdrop />
        <div className="relative px-6 sm:px-8 pt-16 pb-16 md:pt-24 md:pb-20">
          <div className="max-w-[1200px] mx-auto">
            <Tag className="mb-6">About us</Tag>
            <h1 className="max-w-[960px] font-display font-semibold text-[42px] sm:text-[56px] lg:text-[68px] leading-[1] tracking-[-0.04em] text-ink text-balance">
              We build AI that does real work, and teach people to use it.
            </h1>
            <p className="mt-7 text-lg md:text-xl leading-relaxed text-slate-600 max-w-[640px]">
              AIxperts Labs is an AI studio, academy and product team based in India. The people you meet on the first call are the people who do the work.
            </p>
          </div>
        </div>
      </div>

      <section className="border-y border-line px-6 sm:px-8 py-12">
        <div className="max-w-[1200px] mx-auto">
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {numbers.map((n) => (
              <div key={n.label}>
                <dt className="font-display font-semibold text-[44px] leading-none tracking-[-0.03em] text-ink">
                  <CountUp to={n.value} suffix={n.suffix} />
                </dt>
                <dd className="mt-2 text-[15px] text-slate-600">{n.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] items-start">
          <div>
            <Tag className="mb-5">Why we exist</Tag>
            <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.05] tracking-[-0.03em] text-ink">
              To make AI an everyday tool for Indian businesses and the people who work in them.
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="font-display font-semibold text-lg text-ink">What we believe</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-slate-600">
                AI is only useful when it saves real time on real work, in the language people actually speak, and when the team using it understands it.
              </p>
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg text-ink">Who we are</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-slate-600">
                A small team of engineers and trainers who build voice agents, AI agents and LLM apps, and teach the same skills in our academy.
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section className="bg-paper/70 border-y border-line">
        <Heading tag="What we do" title="One team, three kinds of work." />
        <div className="grid gap-5 lg:grid-cols-3">
          {units.map((u) => (
            <Panel key={u.name} className="p-7 flex flex-col">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-orange-600">{u.name}</span>
              <h3 className="mt-3 font-display font-semibold text-2xl tracking-[-0.02em] text-ink">{u.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{u.text}</p>
              <ul className="mt-5 space-y-1.5">
                {u.items.map((i) => (
                  <li key={i.to}>
                    <Link to={i.to} className="group inline-flex items-center gap-1 text-[14px] text-slate-700 hover:text-orange-700">
                      {i.label}
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-orange-600" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <TextLink to={u.to} label={u.cta} />
              </div>
            </Panel>
          ))}
        </div>
      </Section>

      <Section>
        <Heading tag="How we work" title="Four rules we hold ourselves to." />
        <div className="grid gap-px overflow-hidden rounded-[28px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {principles.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-white p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display font-semibold text-lg text-ink">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="pt-0">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <Tag className="mb-5">Leadership</Tag>
            <h2 className="font-display font-semibold text-[34px] md:text-[52px] leading-[1.04] tracking-[-0.03em] text-ink">The people behind AIxperts Labs.</h2>
          </div>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m) => (
            <li key={m.name}>
              <div className="aspect-[4/5] overflow-hidden rounded-[24px] bg-paper">
                <img src={m.img} alt={m.name} loading="lazy" className={`h-full w-full object-cover ${m.imgPosition ?? ""}`} />
              </div>
              <p className="mt-4 font-display font-semibold text-lg text-ink">{m.name}</p>
              <p className="font-mono text-xs text-orange-600">{m.role}</p>
              <p className="mt-2 text-[15px] text-slate-600">{m.desc}</p>
              {m.linkedin && (
                <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-[14px] font-semibold text-ink hover:text-orange-600">
                  LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <BigCta title="Let's talk about what you want to build." text="A free 30-minute call. We'll look at the problem with you and tell you honestly how we'd approach it." secondary={{ to: "/work", label: "See our work" }} />
    </SitePage>
  );
}
