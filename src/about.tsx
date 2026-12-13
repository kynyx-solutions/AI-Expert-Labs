import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bot, GraduationCap, Mic, MessageSquareText, Rocket, Target, UserCheck } from "lucide-react";
import pradeep from "./assets/team/pradeep.jpg";
import harshu from "./assets/team/harshu.jpg";
import anshu from "./assets/team/anshu.jpg";
import saurav from "./assets/team/Suman.jpg";
import { CtaBand, GlowCard, PageHero, Section, SectionHeader, Steps } from "./ui";
import { tracks } from "./data/tracks";

const team = [
  {
    name: "Pradeep Kumar",
    role: "Founder & CEO",
    img: pradeep,
    desc: "Runs the company and leads client strategy.",
  },
  {
    name: "Harshu Bharti",
    role: "Co-Founder & CTO",
    img: harshu,
    desc: "Leads engineering and the technical design of what we build.",
  },
  {
    name: "Anshu Bharti",
    role: "Co-Founder & COO",
    img: anshu,
    desc: "Runs delivery and day-to-day operations.",
    imgPosition: "object-[center_top]",
  },
  {
    name: "Saurav Suman",
    role: "Head of Sales & Internship",
    img: saurav,
    desc: "Looks after new clients, partnerships and the internship programme.",
  },
];

const work = [
  {
    no: "01",
    icon: <Bot className="w-6 h-6" aria-hidden="true" />,
    name: "Studio",
    title: "We build for businesses.",
    text: "AI agents that handle support, sales and operations work, AI added to the tools you already use, and the custom software, websites and apps around it.",
    items: ["AI agents", "AI integrations", "Custom software", "Websites and apps", "Tech consultancy"],
    to: "/services",
    cta: "Our services",
  },
  {
    no: "02",
    icon: <GraduationCap className="w-6 h-6" aria-hidden="true" />,
    name: "Academy",
    title: "We teach applied AI.",
    text: "Hands-on programs taught by people who build these systems for clients, for companies, institutes, industry groups and students.",
    items: tracks.map((t) => t.name),
    to: "/academy",
    cta: "The academy",
  },
  {
    no: "03",
    icon: <Mic className="w-6 h-6" aria-hidden="true" />,
    name: "Products",
    title: "We ship our own products.",
    text: "HelloGini lets people book home and personal services by speaking in their own language. Running our own product keeps us honest about what works in production.",
    items: ["HelloGini"],
    to: "/hellogini",
    cta: "Meet HelloGini",
  },
];

const principles = [
  { icon: <Target className="w-6 h-6" aria-hidden="true" />, title: "Start with the problem", text: "We ask what is slow, costly or error-prone before we talk about models or tools." },
  { icon: <Rocket className="w-6 h-6" aria-hidden="true" />, title: "Ship small, then grow", text: "You see working software early. We add to it once the first version earns its place." },
  { icon: <UserCheck className="w-6 h-6" aria-hidden="true" />, title: "People stay in charge", text: "Our agents and automations hand off to a person whenever a decision matters." },
  { icon: <MessageSquareText className="w-6 h-6" aria-hidden="true" />, title: "Straight answers", text: "If AI is not the right tool for a job, we say so and suggest what is." },
];

const process = [
  { title: "Discover", text: "We learn your goals, your data and where time or money is being lost." },
  { title: "Design", text: "We agree the scope, the approach and a plan you can hold us to." },
  { title: "Build", text: "We build in short cycles and show you working software as we go." },
  { title: "Run", text: "We launch, watch how it performs, and keep improving it after go-live." },
];

export default function AboutPage() {
  useEffect(() => {
    document.title = "About | AIxperts Labs";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white text-slate-900 overflow-x-hidden">
      <PageHero
        centered
        background={{ kind: "video", src: "/video/yxdnwa81sxrmw0cwzzz8smvt9c_result_.mp4", overlay: "bg-gradient-to-b from-black/40 via-black/60 to-black/80" }}
        eyebrow="About us"
        title="We build AI that does real work, and teach people to use it."
        lead="AIxperts Labs is an AI studio and academy based in India."
      />

      {/* STATEMENT */}
      <Section tone="white">
        <div className="grid gap-10 md:grid-cols-[1fr_1fr_1fr]">
          <div>
            <h2 className="font-display font-semibold text-xl text-ink">Who we are</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-slate-600">
              A small team of engineers and trainers. The people you meet on the first call are the people who do the
              work.
            </p>
          </div>
          <div>
            <h2 className="font-display font-semibold text-xl text-ink">What we believe</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-slate-600">
              AI is only useful when it saves real time on real work, and when the team using it understands it.
            </p>
          </div>
          <div>
            <h2 className="font-display font-semibold text-xl text-ink">Where we are going</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-slate-600">
              To make AI an everyday tool for Indian businesses and the people who work in them.
            </p>
          </div>
        </div>
      </Section>

      {/* WHAT WE DO */}
      <Section tone="paper">
        <SectionHeader eyebrow="What we do" title="One team, three kinds of work." />
        <div className="grid gap-5 lg:grid-cols-3">
          {work.map((w, i) => (
            <GlowCard
              key={w.no}
              index={i}
              icon={w.icon}
              label={w.name}
              title={w.title}
              footer={
                <Link to={w.to} className="inline-flex items-center gap-2 text-[15px] font-semibold text-ink hover:text-orange-700 transition group/link">
                  {w.cta} <ArrowRight className="w-4 h-4 transition-transform group-hover/link:translate-x-1" aria-hidden="true" />
                </Link>
              }
            >
              <p>{w.text}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {w.items.map((it) => (
                  <li key={it} className="rounded-full border border-slate-900/10 bg-white/70 px-3 py-1 text-[13px] text-slate-600">
                    {it}
                  </li>
                ))}
              </ul>
            </GlowCard>
          ))}
        </div>
      </Section>

      {/* PRINCIPLES */}
      <Section tone="white">
        <SectionHeader eyebrow="How we work" title="Four rules we hold ourselves to." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((p, i) => (
            <GlowCard key={p.title} index={i} icon={p.icon} title={p.title}>
              {p.text}
            </GlowCard>
          ))}
        </div>
      </Section>

      {/* PROCESS */}
      <Section tone="dark">
        <SectionHeader
          light
          eyebrow="How a project runs"
          title="From first call to a system that keeps working."
          intro="Every studio project follows the same four steps, whatever its size."
        />
        <Steps steps={process} light />
      </Section>

      {/* TEAM */}
      <Section tone="white">
        <SectionHeader eyebrow="Leadership" title="The people behind AIxperts Labs." />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {team.map((m) => (
            <TeamMember key={m.name} {...m} />
          ))}
        </div>
      </Section>

      <CtaBand
        title="Let's talk about what you want to build."
        text="Book a free 30-minute call. We'll look at the problem with you and tell you honestly how we'd approach it."
        primary={{ to: "/consultation", label: "Book a free consultation" }}
        secondary={{ to: "/contact", label: "Contact us" }}
      />
    </div>
  );
}

function TeamMember({
  name,
  role,
  img,
  desc,
  imgPosition = "object-center",
}: {
  name: string;
  role: string;
  img: string;
  desc: string;
  imgPosition?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div>
      <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl bg-slate-100">
        {imgFailed ? (
          <div className="w-full h-full flex items-center justify-center font-display text-4xl font-semibold text-slate-400">{initials}</div>
        ) : (
          <img
            src={img}
            alt={name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-cover ${imgPosition}`}
          />
        )}
      </div>
      <h3 className="mt-5 font-display font-semibold text-lg md:text-xl text-ink">{name}</h3>
      <p className="mt-1 text-[14px] text-slate-500">{role}</p>
      <p className="mt-3 text-[15px] leading-relaxed text-slate-600 hidden sm:block">{desc}</p>
    </div>
  );
}
