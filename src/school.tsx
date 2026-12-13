import { useEffect } from "react";
import {
  BarChart3,
  Bot,
  Brain,
  Briefcase,
  Code2,
  FlaskConical,
  GraduationCap,
  School as SchoolIcon,
  Scale,
  Wrench,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import {
  PageHero,
  Section,
  SectionHeader,
  GlowCard,
  CheckList,
  Steps,
  CtaBand,
  EnquiryForm,
} from "./ui";

interface ModuleItem {
  title: string;
  desc: string;
  icon: LucideIcon;
  duration: string;
  highlights: string[];
}

const tracks: { level: string; modules: ModuleItem[] }[] = [
  {
    level: "K-12",
    modules: [
      {
        title: "AI Foundations",
        desc: "The basics of AI and how to use it responsibly.",
        icon: Bot,
        duration: "4 weeks · Beginner",
        highlights: ["Introduction to AI and machine learning", "Real-world AI examples", "Responsible AI use and ethics"],
      },
      {
        title: "Creative Coding",
        desc: "Students build small AI applications of their own.",
        icon: Code2,
        duration: "6 weeks · Practical",
        highlights: ["Python basics for AI", "Visual programming and prompt writing", "Building mini web apps"],
      },
      {
        title: "AI Ethics",
        desc: "Bias, safety and the wider effects of AI.",
        icon: Scale,
        duration: "3 weeks · Essential",
        highlights: ["Algorithmic bias and fairness", "Data privacy and digital safety", "The societal impact of AI"],
      },
    ],
  },
  {
    level: "Higher education",
    modules: [
      {
        title: "Machine Learning",
        desc: "Building, evaluating and deploying ML models.",
        icon: BarChart3,
        duration: "8 weeks · Intermediate",
        highlights: ["Supervised and unsupervised learning", "Feature engineering and evaluation", "Deploying models to production"],
      },
      {
        title: "Deep Learning",
        desc: "Neural networks for vision and language.",
        icon: Brain,
        duration: "10 weeks · Advanced",
        highlights: ["CNNs, RNNs and Transformers", "Computer vision and NLP pipelines", "Hands-on PyTorch / TensorFlow"],
      },
      {
        title: "AI Research",
        desc: "Reproducing papers and running experiments.",
        icon: FlaskConical,
        duration: "12 weeks · Project-based",
        highlights: ["Research paper implementations", "Autonomous agents and LLM fine-tuning", "Capstone project"],
      },
    ],
  },
  {
    level: "Vocational",
    modules: [
      {
        title: "AI Tools",
        desc: "Using ChatGPT and similar tools for everyday work.",
        icon: Wrench,
        duration: "3 weeks · Fast track",
        highlights: ["Generative AI for productivity", "Prompt-writing workflows", "Automating document analysis"],
      },
      {
        title: "Automation",
        desc: "Automating repetitive workflows.",
        icon: Workflow,
        duration: "4 weeks · Hands-on",
        highlights: ["No-code and low-code AI agents", "Zapier and Make.com workflows", "Connecting business systems"],
      },
      {
        title: "Freelancing with AI",
        desc: "Offering AI services to clients.",
        icon: Briefcase,
        duration: "4 weeks · Career",
        highlights: ["Finding and winning clients", "Delivering AI services", "Building a portfolio and pitch"],
      },
    ],
  },
];

const audiences = [
  {
    title: "K-12 schools",
    icon: <SchoolIcon className="w-5 h-5" aria-hidden="true" />,
    text: "An introduction to AI, coding and digital ethics that fits alongside the existing timetable.",
  },
  {
    title: "Colleges and universities",
    icon: <GraduationCap className="w-5 h-5" aria-hidden="true" />,
    text: "Machine learning, deep learning and research modules for computer science and engineering students.",
  },
  {
    title: "Vocational and skill centres",
    icon: <Briefcase className="w-5 h-5" aria-hidden="true" />,
    text: "Short, practical courses on AI tools and automation for learners heading straight into work.",
  },
];

const steps = [
  { title: "Scoping call", text: "We learn about your students, their level and the time you can give the program." },
  { title: "Curriculum plan", text: "We choose and adapt modules from the tracks below and share a syllabus for sign-off." },
  { title: "Delivery", text: "Our trainers run the sessions, with hands-on exercises in every module." },
  { title: "Projects and review", text: "Students finish with a project, and we review progress with your staff." },
];

export default function School() {
  useEffect(() => {
    document.title = "School Programs | AIxperts Labs";
  }, []);

  return (
    <div className="bg-white">
      <PageHero
        background={{ kind: "video", src: "/video/school.mp4", overlay: "bg-[#020617]/80" }}
        eyebrow="School programs"
        title="AI courses for schools, colleges and skill centres."
        lead="Structured modules that teach students how AI works, how to build with it, and how to use it responsibly. We adapt each program to your students and timetable."
        primary={{ to: "#enquiry", label: "Request a syllabus" }}
        secondary={{ to: "/academy", label: "See all courses" }}
      />

      <Section tone="white">
        <SectionHeader
          eyebrow="Who it's for"
          title="Programs for three kinds of institution."
          intro="Each track starts from where your students are today."
        />
        <div className="grid md:grid-cols-3 gap-5">
          {audiences.map((a, i) => (
            <GlowCard key={a.title} index={i} title={a.title} icon={a.icon}>
              {a.text}
            </GlowCard>
          ))}
        </div>
      </Section>

      <Section tone="paper">
        <SectionHeader
          eyebrow="Modules"
          title="What students learn."
          intro="Pick a full track or combine modules. Durations are typical and can be adjusted."
        />
        <div className="space-y-14">
          {tracks.map((track) => (
            <div key={track.level}>
              <div className="font-mono flex items-center gap-4 text-xs uppercase tracking-[0.1em] text-slate-600 mb-5">
                <span className="text-ink">{track.level}</span>
                <span className="flex-1 h-px bg-line-strong" />
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                {track.modules.map((m, i) => (
                  <GlowCard
                    key={m.title}
                    index={i}
                    label={m.duration}
                    title={m.title}
                    icon={<m.icon className="w-6 h-6" aria-hidden="true" />}
                  >
                    <p className="mb-5">{m.desc}</p>
                    <CheckList items={m.highlights} />
                  </GlowCard>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="white">
        <SectionHeader eyebrow="How it runs" title="From first call to final project." />
        <Steps steps={steps} />
      </Section>

      <Section tone="paper" id="enquiry">
        <div className="grid lg:grid-cols-[1fr_1.35fr] gap-10 lg:gap-14 items-start">
          <div className="min-w-0">
            <SectionHeader
              eyebrow="Enquiry"
              title="Ask for a syllabus."
              intro="Tell us about your institution and we will reply within one working day with a suggested plan."
            />
          </div>
          <div className="min-w-0">
            <EnquiryForm
              subject="School program enquiry"
              source="school-page"
              submitLabel="Send enquiry"
              fields={[
                { name: "name", label: "Your name", required: true, half: true },
                { name: "email", label: "Email", type: "email", required: true, half: true },
                { name: "phone", label: "Phone", type: "tel", half: true },
                { name: "company", label: "Institution", half: true },
                {
                  name: "level",
                  label: "Track of interest",
                  type: "select",
                  options: ["K-12", "Higher education", "Vocational", "Not sure yet"],
                },
                {
                  name: "details",
                  label: "Anything else we should know",
                  type: "textarea",
                  placeholder: "Number of students, grades or year, preferred start date.",
                },
              ]}
            />
          </div>
        </div>
      </Section>

      <CtaBand
        title="Planning AI lessons for next term?"
        text="We can help you choose modules and set a schedule that works."
        primary={{ to: "#enquiry", label: "Request a syllabus" }}
        secondary={{ to: "/consultation", label: "Book a call" }}
      />
    </div>
  );
}
