import { useEffect, type ReactNode } from "react";
import { useContact } from "./lib/site";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import { CheckList, CtaBand, GlowShell, PageHero, Section, SectionHeader, Steps } from "./ui";

type Service = { title: string; text: string; items: string[] };

const groups: { index: string; label: string; intro: string; services: Service[]; link?: { to: string; label: string } }[] = [
  {
    index: "01",
    label: "Build with AI",
    intro: "Agents and AI features that work inside the tools you already use.",
    services: [
      {
        title: "AI agents",
        text: "Agents that answer customers, qualify leads and process documents, and hand off to a person when a decision matters.",
        items: ["Customer support agents", "Sales and lead agents", "Document and operations agents", "Website and WhatsApp chat agents"],
      },
      {
        title: "AI integrations",
        text: "Add AI to the systems you already run, without replacing them.",
        items: [
          "RAG chatbots that answer from your own documents",
          "LLM features inside your product",
          "Workflow automation with n8n and Zapier",
        ],
      },
    ],
  },
  {
    index: "02",
    label: "Build software",
    intro: "The product around the AI, or software with no AI at all.",
    services: [
      {
        title: "Custom software",
        text: "Internal tools, dashboards, portals and APIs built around how your team works.",
        items: ["Web apps", "Dashboards and admin panels", "APIs and integrations"],
      },
      {
        title: "Websites",
        text: "Fast marketing sites and online stores that you can edit yourself.",
        items: ["Marketing sites", "E-commerce", "CMS setup"],
      },
      {
        title: "Mobile apps",
        text: "iOS and Android apps from one codebase, plus the backend that runs them.",
        items: ["React Native or Flutter", "Backend and admin", "App Store and Play Store launch"],
      },
    ],
  },
  {
    index: "03",
    label: "Advise",
    intro: "For teams deciding what to build, or checking what they have.",
    services: [
      {
        title: "Tech consultancy",
        text: "Clear advice before you commit budget, from people who build these systems.",
        items: [
          "AI readiness audit: where AI will and will not help",
          "Architecture review of your current system",
          "Roadmap and estimates for what comes next",
        ],
      },
    ],
  },
  {
    index: "04",
    label: "Train",
    intro: "Run through AIxperts Academy.",
    services: [
      {
        title: "Corporate training and courses",
        text: "Hands-on AI training for teams, and courses for students and professionals.",
        items: ["Workshops for teams", "Corporate training programmes", "Courses with hands-on projects"],
      },
    ],
    link: { to: "/academy", label: "Browse courses" },
  },
];

const steps = [
  { title: "Discover", text: "We learn your goals, your data and where time or money is being lost." },
  { title: "Design", text: "We agree the scope, the approach and a plan you can hold us to." },
  { title: "Build", text: "We build in short cycles and show you working software as we go." },
  { title: "Run", text: "We launch, watch how it performs, and keep improving it after go-live." },
];

const faqs = [
  {
    q: "Do you only take on AI projects?",
    a: "No. We also build custom software, websites and mobile apps, with or without AI in them.",
  },
  {
    q: "We are not sure AI is right for us. Where do we start?",
    a: "Start with a consultation or an AI readiness audit. We will tell you plainly where AI helps and where it does not.",
  },
  {
    q: "Can you work with our existing systems?",
    a: "Yes. Much of our work is connecting AI to the CRMs, inboxes, documents and databases a business already uses.",
  },
  {
    q: "What happens after launch?",
    a: "We keep running and improving what we build, so you are not left with something nobody maintains.",
  },
  {
    q: "Can you train our team as well?",
    a: (
      <>
        Yes. Our academy runs corporate training and courses.{" "}
        <Link to="/academy" className="text-slate-900 underline underline-offset-4 decoration-orange-500">
          See the academy
        </Link>
        .
      </>
    ),
  },
];

const GroupLabel = ({ label }: { label: string }) => (
  <div className="font-mono flex items-center gap-4 text-xs uppercase tracking-[0.1em] text-slate-600 mb-4">
    <span className="text-ink">{label}</span>
    <span className="flex-1 h-px bg-line-strong" />
  </div>
);

const ServiceCard = ({ service, footer, index = 0 }: { service: Service; footer?: ReactNode; index?: number }) => (
  <GlowShell index={index}>
    <div className="flex flex-col gap-4 h-full">
    <h3 className="font-display font-semibold text-[24px] leading-snug tracking-[-0.01em] text-ink">
      {service.title}
    </h3>
    <p className="text-[15px] leading-relaxed text-slate-600">{service.text}</p>
    <div className="mt-2 pt-5 border-t border-slate-900/10">
      <CheckList items={service.items} />
    </div>
    {footer && <div className="mt-auto pt-3">{footer}</div>}
    </div>
  </GlowShell>
);

const Services = () => {
  const contact = useContact();
  useEffect(() => {
    document.title = "Services | AIxperts Labs";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white text-slate-900 overflow-x-hidden">
      <PageHero
        centered
        background={{ kind: "video", src: "/video/service.mp4", overlay: "bg-black/70" }}
        eyebrow="Services"
        title="AI agents, software and advice, from one team."
        lead="We build AI agents and integrations, custom software, websites and mobile apps. We also advise on technology and train teams to use AI."
        primary={{ to: "/consultation", label: "Book a free consultation" }}
        secondary={{ to: "/portfolio", label: "See our work" }}
      />

      {/* WHAT WE DO */}
      <Section tone="paper">
        <SectionHeader
          eyebrow="What we do"
          title="Four ways we can help."
          intro="Pick one, or combine them. Most projects start with a short conversation about the problem."
        />
        <div className="grid md:grid-cols-2 gap-x-4 gap-y-14">
          {groups.map((g, gi) => (
            <div key={g.index} className={`flex flex-col ${g.services.length > 1 ? "md:col-span-2" : ""}`}>
              <GroupLabel label={g.label} />
              <p className="text-[15px] text-slate-600 mb-6 max-w-[560px] md:min-h-[1.5em]">{g.intro}</p>
              <div
                className={`grid gap-4 flex-1 ${
                  g.services.length === 3 ? "md:grid-cols-3" : g.services.length === 2 ? "md:grid-cols-2" : ""
                }`}
              >
                {g.services.map((s, si) => (
                  <ServiceCard
                    key={s.title}
                    index={groups.slice(0, gi).reduce((n, x) => n + x.services.length, 0) + si}
                    service={s}
                    footer={
                      g.link ? (
                        <Link
                          to={g.link.to}
                          className="inline-flex items-center gap-2 font-semibold text-slate-900 hover:text-orange-700"
                        >
                          {g.link.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      ) : undefined
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* HOW WE WORK */}
      <Section tone="white">
        <SectionHeader
          eyebrow="How we work"
          title="Four steps, the same for every project."
          intro="You always know what we are working on, and what comes next."
        />
        <Steps steps={steps} />
      </Section>

      {/* FAQ */}
      <Section tone="paper">
        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-10 lg:gap-16 items-start">
          <SectionHeader eyebrow="FAQ" title="Common questions." />
          <div className="border-t border-line-strong">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-line-strong py-5">
                <summary className="flex items-start justify-between gap-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <span className="font-display font-semibold text-lg md:text-xl text-ink">{f.q}</span>
                  <Plus
                    className="w-5 h-5 mt-1 shrink-0 text-orange-600 transition-transform group-open:rotate-45"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 pr-10 text-[15px] leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      <CtaBand
        title="Tell us what you want to build."
        text="Book a free consultation, or message us on WhatsApp."
        primary={{ to: "/consultation", label: "Book a free consultation" }}
        secondary={{ to: contact.whatsapp, label: "WhatsApp us" }}
      />
    </div>
  );
};

export default Services;
