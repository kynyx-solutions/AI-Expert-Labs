import type { CategoryId } from "./courses";

/** The four ways AIxperts Academy works with organisations and learners. */
export type TrackId = "industries" | "corporate" | "institutes" | "internships";

type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  required?: boolean;
  placeholder?: string;
  options?: string[];
  half?: boolean;
};

export interface Track {
  id: TrackId;
  path: string;
  index: string;
  name: string;
  /** One line for the academy hub and navigation. */
  short: string;
  docTitle: string;
  hero: { title: string; lead: string; primary: string };
  glance: [string, string][];
  audienceTitle: string;
  audience: { title: string; text: string }[];
  offerTitle: string;
  offerIntro: string;
  offer: string[];
  /** Catalogue programs to show as starting points. */
  programs?: { title: string; intro: string; cats?: CategoryId[]; slugs?: string[] };
  /** Modules grouped by learner level (schools and colleges). */
  levels?: { level: string; intro: string; modules: { title: string; desc: string; duration: string; highlights: string[] }[] }[];
  /** Used instead of programs when there is no course list (internships). */
  roles?: { title: string; text: string; skills: string }[];
  steps: { title: string; text: string }[];
  faq: [string, string][];
  form: { title: string; intro: string; subject: string; source: string; submit: string; fields: Field[] };
}

const contactFields: Field[] = [
  { name: "name", label: "Your name", required: true, half: true },
  { name: "email", label: "Work email", type: "email", required: true, half: true },
  { name: "phone", label: "Phone", type: "tel", half: true },
  { name: "company", label: "Organisation", required: true, half: true },
];

export const tracks: Track[] = [
  {
    id: "industries",
    path: "/industries",
    index: "01",
    name: "Industry programs",
    short: "Custom AI courses built around one sector's work, data and tools.",
    docTitle: "Industry AI Programs | AIxperts Academy",
    hero: {
      title: "AI courses built for your industry, not a generic syllabus.",
      lead: "We design training around the work your sector actually does: its processes, its documents, its software and its rules. Built for industry bodies, associations, clusters and companies.",
      primary: "Plan a program",
    },
    glance: [
      ["Built for", "One sector or one organisation"],
      ["Content", "Your processes, documents and tools"],
      ["Length", "2-day workshops to 15-day programs"],
      ["Batches", "Regular (weekday) or weekend"],
      ["Assessment", "Graded hands-on evaluation"],
    ],
    audienceTitle: "Built for groups that share a sector.",
    audience: [
      { title: "Industry associations and chambers", text: "A program your members can attend, tuned to the problems your sector shares." },
      { title: "MSME clusters", text: "Practical AI for small manufacturers, traders and service firms in one region or trade." },
      { title: "Companies with a sector focus", text: "Hospitals, farms, factories, schools or government offices that need training about their own work." },
      { title: "Training partners", text: "Organisations that run skilling programs and need AI content for a specific industry." },
    ],
    offerTitle: "What a custom program includes",
    offerIntro:
      "We start from your sector's real tasks and build the course backwards from them, so every session ends with something people can use at work the next day.",
    offer: [
      "A needs check with your team before we write anything",
      "Use cases and examples taken from your sector",
      "Hands-on practicals with tools your people can access",
      "Course material, exercises and a final assessment",
      "A certificate from AIxperts Labs for those who pass",
      "A short report on what participants built and learned",
    ],
    programs: {
      title: "Sector programs we have already written",
      intro: "Use one as it is, or as the starting point for a version built around your organisation.",
      cats: ["industries"],
    },
    steps: [
      { title: "Understand", text: "We talk to your team and map the tasks where AI saves real time in your sector." },
      { title: "Design", text: "We draft the outline, practicals and assessment, and agree them with you." },
      { title: "Deliver", text: "Trainers run the sessions in regular or weekend batches with hands-on work." },
      { title: "Assess", text: "Participants complete a graded evaluation, and you get a short outcome report." },
    ],
    faq: [
      ["Can you build a course for a sector not listed here?", "Yes. The listed programs are starting points. Tell us the sector and the roles, and we will propose an outline."],
      ["How long does it take to design a custom program?", "It depends on the length and depth of the course. We give you a timeline with the proposal."],
      ["Do participants need technical skills?", "No. Most industry programs are designed for people with no coding background. We set the level with you."],
    ],
    form: {
      title: "Tell us about your sector",
      intro: "Share a few details and we will reply with an outline and next steps.",
      subject: "Industry program enquiry",
      source: "industries-page",
      submit: "Send enquiry",
      fields: [
        ...contactFields,
        { name: "sector", label: "Industry or sector", required: true, half: true, placeholder: "e.g. Manufacturing, Healthcare" },
        { name: "participants", label: "Approximate participants", half: true, placeholder: "e.g. 30" },
        { name: "goal", label: "What should people be able to do after the course?", type: "textarea" },
      ],
    },
  },
  {
    id: "corporate",
    path: "/corporate",
    index: "02",
    name: "Corporate training",
    short: "Hands-on AI training for teams, managers and leadership.",
    docTitle: "Corporate AI Training | AIxperts Academy",
    hero: {
      title: "Teach your team to use AI in the work they already do.",
      lead: "Practical training for employees, managers and leaders, on the tools and tasks your company uses every day. Each session ends with work people can apply on Monday.",
      primary: "Plan training for my team",
    },
    glance: [
      ["Built for", "Teams, managers and leadership"],
      ["Format", "Theory with hands-on practicals"],
      ["Length", "2-day workshops to 15-day programs"],
      ["Batches", "Regular (weekday) or weekend"],
      ["Assessment", "Graded hands-on evaluation"],
    ],
    audienceTitle: "Training for every level of the company.",
    audience: [
      { title: "Leadership teams", text: "Where AI fits in the business, what it costs, what the risks are, and how to roll it out." },
      { title: "Managers", text: "How to redesign team workflows around AI and measure whether it is working." },
      { title: "Operations, sales, HR and finance", text: "Use AI for documents, data, email, reporting and customer work without writing code." },
      { title: "Technical teams", text: "Build with LLMs, retrieval (RAG), agents and automation, and put them into production." },
    ],
    offerTitle: "What your team gets",
    offerIntro:
      "We tailor every batch to your company: the examples, the exercises and the tools come from your teams' real work, with your data kept out of public tools.",
    offer: [
      "A short call to understand roles, tools and goals",
      "Sessions built around your team's own tasks",
      "Hands-on practicals on every topic",
      "Guidance on safe and responsible use of AI at work",
      "A graded evaluation and an AIxperts Labs certificate",
      "Optional follow-up: we can build the automations your team designed",
    ],
    programs: {
      title: "Popular programs for companies",
      intro: "Run as listed or adjusted to your team's level and tools.",
      slugs: [
        "executive-program-on-ai-leadership-and-digital-transformation",
        "business-automation-using-ai",
        "ai-tools-for-office-productivity",
        "prompt-engineering-masterclass",
        "power-bi-with-ai-insights",
        "ai-agent-development-using-no-code-tools",
      ],
    },
    steps: [
      { title: "Scope", text: "We agree who is attending, what they do day to day, and what success looks like." },
      { title: "Tailor", text: "We adapt a program with examples and exercises from your work." },
      { title: "Train", text: "Hands-on sessions in weekday or weekend batches." },
      { title: "Apply", text: "An assessment, certificates, and an optional plan to put what was built into use." },
    ],
    faq: [
      ["Can the training use our own documents and data?", "Yes, where it is safe to do so. We agree with you which material can be used and keep confidential data out of public AI tools."],
      ["What size of batch works best?", "Hands-on sessions work best in small groups so the trainer can help everyone. Larger groups can be split into batches."],
      ["Can you also build what the team designs in training?", "Yes. AIxperts Labs also builds AI agents, integrations and software, so we can take a workflow from the training room into production."],
    ],
    form: {
      title: "Plan training for your team",
      intro: "Tell us who needs training and what you want them to do differently. We reply within one working day.",
      subject: "Corporate training enquiry",
      source: "corporate-page",
      submit: "Send enquiry",
      fields: [
        ...contactFields,
        { name: "team", label: "Team or department", half: true, placeholder: "e.g. Sales, Operations" },
        { name: "participants", label: "Approximate participants", half: true, placeholder: "e.g. 25" },
        { name: "goal", label: "What would you like the team to learn?", type: "textarea" },
      ],
    },
  },
  {
    id: "institutes",
    path: "/institute",
    index: "03",
    name: "Schools & colleges",
    short: "AI and job-ready courses for schools, colleges and skill centres.",
    docTitle: "AI Courses for Schools, Colleges and Institutes | AIxperts Academy",
    hero: {
      title: "AI and job-ready courses for schools, colleges and skill centres.",
      lead: "From a first look at AI in school to job-ready skills in college. We bring the modules, the trainers and the projects, and fit them around your timetable.",
      primary: "Bring a program to my institution",
    },
    glance: [
      ["Built for", "Schools, colleges, universities, ITIs and skill centres"],
      ["Levels", "K-12, higher education and vocational"],
      ["Focus", "Hands-on skills and portfolio projects"],
      ["Length", "2-day workshops to semester-long tracks"],
      ["Assessment", "Graded evaluation and capstone"],
    ],
    audienceTitle: "Programs for every kind of institution.",
    audience: [
      { title: "K-12 schools", text: "An introduction to AI, creative coding and digital ethics that fits alongside the existing timetable." },
      { title: "Engineering and technical colleges", text: "Machine learning, deep learning, data and cloud courses with hands-on labs and projects." },
      { title: "Arts, commerce and management colleges", text: "AI for business, analytics, digital marketing, office productivity and job readiness." },
      { title: "ITIs and skill centres", text: "Short vocational courses on AI tools, automation and freelancing for learners heading into work." },
    ],
    offerTitle: "What your institution gets",
    offerIntro:
      "We bring the course, the trainers and the project work. You choose the modules, the schedule and the batches that fit your academic calendar.",
    offer: [
      "Modules matched to your students' level, stream and year",
      "Trainers who teach with hands-on practicals",
      "Portfolio projects students can show employers",
      "Career readiness: resume, interviews and communication",
      "Graded assessment and an AIxperts Labs certificate",
      "Faculty development sessions on teaching with AI",
    ],
    levels: [
      {
        level: "K-12",
        intro: "How AI works, how to build with it, and how to use it responsibly.",
        modules: [
          { title: "AI Foundations", desc: "The basics of AI and how to use it responsibly.", duration: "4 weeks · Beginner", highlights: ["Introduction to AI and machine learning", "Real-world AI examples", "Responsible AI use and ethics"] },
          { title: "Creative Coding", desc: "Students build small AI applications of their own.", duration: "6 weeks · Practical", highlights: ["Python basics for AI", "Visual programming and prompt writing", "Building mini web apps"] },
          { title: "AI Ethics", desc: "Bias, safety and the wider effects of AI.", duration: "3 weeks · Essential", highlights: ["Algorithmic bias and fairness", "Data privacy and digital safety", "The societal impact of AI"] },
        ],
      },
      {
        level: "Higher education",
        intro: "Building, training and deploying models, with research-style projects.",
        modules: [
          { title: "Machine Learning", desc: "Building, evaluating and deploying ML models.", duration: "8 weeks · Intermediate", highlights: ["Supervised and unsupervised learning", "Feature engineering and evaluation", "Deploying models to production"] },
          { title: "Deep Learning", desc: "Neural networks for vision and language.", duration: "10 weeks · Advanced", highlights: ["CNNs, RNNs and Transformers", "Computer vision and NLP pipelines", "Hands-on PyTorch and TensorFlow"] },
          { title: "AI Research", desc: "Reproducing papers and running experiments.", duration: "12 weeks · Project-based", highlights: ["Research paper implementations", "Autonomous agents and LLM fine-tuning", "Capstone project"] },
        ],
      },
      {
        level: "Vocational",
        intro: "Practical AI tools and automation for learners going straight into work.",
        modules: [
          { title: "AI Tools", desc: "Using ChatGPT and similar tools for everyday work.", duration: "3 weeks · Fast track", highlights: ["Generative AI for productivity", "Prompt-writing workflows", "Automating document analysis"] },
          { title: "Automation", desc: "Automating repetitive workflows.", duration: "4 weeks · Hands-on", highlights: ["No-code and low-code AI agents", "Zapier and Make.com workflows", "Connecting business systems"] },
          { title: "Freelancing with AI", desc: "Offering AI services to clients.", duration: "4 weeks · Career", highlights: ["Finding and winning clients", "Delivering AI services", "Building a portfolio and pitch"] },
        ],
      },
    ],
    programs: {
      title: "Job-ready programs for students",
      intro: "Pick the programs that suit your students, or combine them into a semester plan.",
      slugs: [
        "python-for-ai-beginners",
        "generative-ai-application-development-no-code",
        "data-analytics-using-excel-and-ai",
        "power-bi-with-ai-insights",
        "ai-powered-digital-marketing",
        "job-readiness-program-with-ai-communication-and-interview-preparation",
        "ai-resume-building-and-career-accelerator",
        "ai-for-teachers-and-educators",
      ],
    },
    steps: [
      { title: "Choose", text: "We suggest programs for your students' streams and you pick the mix." },
      { title: "Schedule", text: "We fit batches around your academic calendar, weekday or weekend." },
      { title: "Teach and build", text: "Students learn through practicals and finish a project." },
      { title: "Certify", text: "A graded evaluation, certificates, and job-readiness support." },
    ],
    faq: [
      ["Can the program run inside our timetable?", "Yes. We plan batches around your academic calendar, including weekend batches."],
      ["Do you run programs for school students?", "Yes. K-12 schools can choose AI Foundations, Creative Coding and AI Ethics, paced for school students and fitted around the timetable."],
      ["Do students need coding experience?", "Only for the technical programs such as Python for AI. Many programs need no coding at all."],
      ["Do you offer internships after the course?", "Students who do well can apply for an internship with AIxperts Labs. See the internships page for details."],
    ],
    form: {
      title: "Bring a program to your institution",
      intro: "Tell us about your school, college or centre and your students. We will suggest modules and a schedule.",
      subject: "Institute program enquiry",
      source: "institute-page",
      submit: "Send enquiry",
      fields: [
        { name: "name", label: "Your name", required: true, half: true },
        { name: "email", label: "Email", type: "email", required: true, half: true },
        { name: "phone", label: "Phone", type: "tel", half: true },
        { name: "company", label: "Institution name", required: true, half: true },
        { name: "type", label: "Type of institution", type: "select", options: ["School (K-12)", "College or university", "ITI or skill centre", "Other"] },
        { name: "role", label: "Your role", half: true, placeholder: "e.g. Principal, TPO, HOD" },
        { name: "students", label: "Approximate students", half: true, placeholder: "e.g. 120" },
        { name: "goal", label: "Classes, streams or modules you are interested in", type: "textarea" },
      ],
    },
  },
  {
    id: "internships",
    path: "/internships",
    index: "04",
    name: "Internships",
    short: "Work on live AI and software projects with our studio team.",
    docTitle: "Internships | AIxperts Labs",
    hero: {
      title: "Intern on real projects with our studio team.",
      lead: "AIxperts Labs builds AI agents, software, websites and apps for clients. Interns join that work, with a mentor, real tasks and code reviews, and leave with work they can show.",
      primary: "Apply for an internship",
    },
    glance: [
      ["Work on", "Live AI and software projects"],
      ["Support", "A mentor and regular reviews"],
      ["Open to", "Students and recent graduates"],
      ["Selection", "Application, then a short task and a call"],
    ],
    audienceTitle: "You don't need a degree to apply.",
    audience: [
      { title: "Students in their final years", text: "From engineering, computer applications, data, design or business programs." },
      { title: "Recent graduates", text: "Who want real project experience before their first job." },
      { title: "Course graduates", text: "Learners from our programs who want to apply what they learned." },
      { title: "Self-taught builders", text: "If you have built something, show us. A degree is not required." },
    ],
    offerTitle: "What you get",
    offerIntro:
      "This is project work, not a certificate course. You work on tasks our team needs done, with someone checking your work and helping you improve.",
    offer: [
      "Tasks from real client and product work",
      "A mentor from the team and regular feedback",
      "Code and design reviews on what you build",
      "Work you can show in your portfolio",
      "An internship certificate when you complete it",
      "A reference for strong performers",
    ],
    roles: [
      { title: "AI agents and automation", text: "Build agents, chatbots on documents and workflow automations.", skills: "Python or JavaScript · LLM APIs · n8n" },
      { title: "Web development", text: "Front-end and back-end work on websites and web apps.", skills: "React · Node.js · APIs" },
      { title: "Mobile apps", text: "Screens, features and testing for iOS and Android apps.", skills: "React Native or Flutter" },
      { title: "Data and analytics", text: "Clean data, build dashboards and support AI projects.", skills: "Excel · SQL · Power BI · Python" },
      { title: "UI/UX design", text: "Design screens and flows for client products.", skills: "Figma · design basics" },
      { title: "Digital marketing with AI", text: "Content, campaigns and analytics for our own brand and products.", skills: "Writing · social media · analytics" },
    ],
    steps: [
      { title: "Apply", text: "Send the form with your area of interest and a link to your work, if you have one." },
      { title: "Short task", text: "Shortlisted applicants get a small task in their area." },
      { title: "Call", text: "A short conversation about the task, your goals and your availability." },
      { title: "Start", text: "We confirm the role, duration and schedule before you begin." },
    ],
    faq: [
      ["Is the internship remote or in office?", "It depends on the role and the project. We confirm the mode, duration and schedule with each selected intern before they start."],
      ["Do I need prior experience?", "No formal experience is needed, but you should know the basics of the area you apply for. The short task is how we check."],
      ["I am still in college. Can I apply?", "Yes. Tell us your availability and we will look for a role that fits around your classes."],
    ],
    form: {
      title: "Apply for an internship",
      intro: "Tell us about yourself and the area you want to work in. We reply to every application.",
      subject: "Internship application",
      source: "internships-page",
      submit: "Send application",
      fields: [
        { name: "name", label: "Full name", required: true, half: true },
        { name: "email", label: "Email", type: "email", required: true, half: true },
        { name: "phone", label: "Phone", type: "tel", required: true, half: true },
        { name: "company", label: "College or university", half: true },
        {
          name: "area",
          label: "Area of interest",
          type: "select",
          required: true,
          half: true,
          options: ["AI agents and automation", "Web development", "Mobile apps", "Data and analytics", "UI/UX design", "Digital marketing with AI"],
        },
        { name: "availability", label: "Availability", half: true, placeholder: "e.g. From June, 3 months" },
        { name: "portfolio", label: "Link to your work (GitHub, portfolio, LinkedIn)", placeholder: "https://" },
        { name: "about", label: "Why do you want to intern with us?", type: "textarea" },
      ],
    },
  },
];

export const getTrack = (id: TrackId) => tracks.find((t) => t.id === id)!;
