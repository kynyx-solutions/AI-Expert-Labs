import { useEffect, useState } from "react";
import { CtaBand, GlowLabel, GlowShell, PageHero, Section, SectionHeader, toneAt } from "./ui";

const categories = ["All", "AI Automation", "Chatbots", "Machine Learning", "Computer Vision"];

const projects = [
  {
    id: 1,
    title: "AI Customer Support Bot",
    category: "Chatbots",
    problem: "High support load and slow response times.",
    solution: "An LLM-powered chatbot connected to the client's CRM.",
    tags: ["ChatGPT", "NLP", "Automation"],
  },
  {
    id: 2,
    title: "AI Sales Prediction System",
    category: "Machine Learning",
    problem: "Unpredictable sales and poor forecasting.",
    solution: "A machine learning model trained on historical and seasonal sales data.",
    tags: ["Python", "ML", "Data Science"],
  },
  {
    id: 3,
    title: "Smart Warehouse Automation",
    category: "AI Automation",
    problem: "Manual warehouse operations causing delays.",
    solution: "An AI-driven logistics automation system.",
    tags: ["Automation", "Robotics", "AI"],
  },
  {
    id: 4,
    title: "AI Face Recognition",
    category: "Computer Vision",
    problem: "Gaps in physical access security.",
    solution: "A deep learning face detection and recognition system.",
    tags: ["OpenCV", "Deep Learning"],
  },
  {
    id: 5,
    title: "E-commerce Recommendation Engine",
    category: "Machine Learning",
    problem: "Low conversion rate on an online store.",
    solution: "A personalised product recommendation engine.",
    tags: ["AI", "E-commerce"],
  },
  {
    id: 6,
    title: "AI Fraud Detection System",
    category: "Machine Learning",
    problem: "Rising online fraud and fake transactions.",
    solution: "A model that flags unusual transactions as they happen.",
    tags: ["AI", "Security", "ML"],
  },
];

const Portfolio = () => {
  const [active, setActive] = useState("All");

  useEffect(() => {
    document.title = "Portfolio | AIxperts Labs";
    window.scrollTo(0, 0);
  }, []);

  const filtered = active === "All" ? projects : projects.filter((p) => p.category === active);

  return (
    <div className="bg-white text-slate-900 overflow-x-hidden">
      <PageHero
        centered
        background={{ kind: "video", src: "/video/bh2xv3pb2nrmt0cwzzya1w323r_result_.mp4", overlay: "bg-black/70" }}
        eyebrow="Portfolio"
        title="Selected projects."
        lead="A sample of the AI systems we have built: chatbots, automation, machine learning and computer vision."
        primary={{ to: "#projects", label: "View projects" }}
        secondary={{ to: "/consultation", label: "Start a project" }}
      />

      <Section id="projects" tone="paper" className="scroll-mt-20">
        <SectionHeader
          eyebrow="Our work"
          title="What we built, and why."
          intro="Each project started with a specific business problem. Filter by the kind of work."
        />

        <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label="Filter projects by category">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setActive(c)}
              aria-pressed={active === c}
              className={`rounded-full px-4 py-2 text-sm font-medium border transition ${
                active === c
                  ? "bg-navy text-white border-ink"
                  : "bg-white text-slate-700 border-line hover:border-slate-400"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p, i) => (
            <GlowShell key={p.id} index={i}>
            <article className="flex flex-col gap-4 h-full">
              <GlowLabel tone={toneAt(i)}>{p.category}</GlowLabel>
              <h3 className="font-display font-semibold text-[22px] leading-snug tracking-[-0.01em] text-ink">
                {p.title}
              </h3>
              <dl className="space-y-3 text-[15px] leading-relaxed">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-slate-500">Problem</dt>
                  <dd className="text-slate-700 mt-1">{p.problem}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-slate-500">What we built</dt>
                  <dd className="text-slate-700 mt-1">{p.solution}</dd>
                </div>
              </dl>
              <div className="mt-auto pt-4 border-t border-slate-900/10 flex flex-wrap gap-2">
                {p.tags.map((t) => (
                  <span key={t} className="text-xs text-slate-600 bg-white/70 border border-slate-900/10 px-2.5 py-1 rounded-full">
                    {t}
                  </span>
                ))}
              </div>
            </article>
            </GlowShell>
          ))}
        </div>
      </Section>

      <CtaBand
        title="Have a similar problem?"
        text="Tell us about it. We will tell you how we would approach it."
        primary={{ to: "/consultation", label: "Book a free consultation" }}
        secondary={{ to: "/contact", label: "Contact us" }}
      />
    </div>
  );
};

export default Portfolio;
