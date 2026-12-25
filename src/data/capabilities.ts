/**
 * The four AI capabilities the studio leads with. One entry drives the homepage panel,
 * the /capabilities overview and the /capabilities/:slug page.
 *
 * Stack lists name kinds of technology, not vendors we claim to partner with.
 */
export type CapabilityId = "voice-ai" | "agentic-ai" | "llm-apps" | "generative-ai";

export interface Capability {
  id: CapabilityId;
  path: string;
  index: string;
  name: string;
  /** One line for menus and cards. */
  short: string;
  docTitle: string;
  title: string;
  lead: string;
  /** Three pains this solves, shown under the hero. */
  problems: string[];
  builds: { title: string; text: string }[];
  uses: { sector: string; text: string }[];
  stack: string[];
  /** Real proof we can point to today; capabilities without one show a placeholder case. */
  proof?: { title: string; text: string; to: string; label: string };
}

export const capabilities: Capability[] = [
  {
    id: "voice-ai",
    path: "/capabilities/voice-ai",
    index: "01",
    name: "Voice AI agents",
    short: "Phone and WhatsApp agents that speak Hindi, English and more.",
    docTitle: "Voice AI Agents for Calls and WhatsApp | AIxperts Labs",
    title: "Voice agents that pick up, understand and get it done.",
    lead: "We build AI agents that answer calls and voice notes in the caller's own language, book appointments, follow up on leads and hand over to a person when it matters.",
    problems: [
      "Calls go unanswered after hours and on busy days.",
      "Callers want to speak in Hindi or their own language, not press 1 for English.",
      "Follow-ups and reminders depend on someone remembering to call.",
    ],
    builds: [
      { title: "Inbound call agents", text: "Answer every call, understand the request, qualify it and route it, at any hour." },
      { title: "Outbound reminders", text: "Appointment, payment and renewal calls that confirm, reschedule and log the result." },
      { title: "WhatsApp voice agents", text: "Reply to voice notes and messages on WhatsApp, where your customers already are." },
      { title: "Multilingual by default", text: "Hindi, English, Hinglish and regional languages, with the tone your brand uses." },
      { title: "Human handover", text: "Passes the call to your team with a summary when a person is needed, and writes it to your CRM." },
      { title: "Voice inside your app", text: "A voice layer for your own product, the way HelloGini lets people book by speaking." },
    ],
    uses: [
      { sector: "Clinics and hospitals", text: "Book, confirm and remind appointments; answer timing and fee questions." },
      { sector: "Real estate", text: "Call back new leads within minutes, ask the basics and book site visits." },
      { sector: "Home services", text: "Take bookings by voice and confirm the visit, as HelloGini does." },
      { sector: "Education", text: "Answer admission enquiries and follow up with interested students." },
      { sector: "Finance and NBFCs", text: "Polite EMI and renewal reminders that log what the customer said." },
    ],
    stack: ["Speech-to-text", "LLM reasoning", "Text-to-speech", "Telephony and SIP", "WhatsApp Business API", "CRM integrations"],
    proof: {
      title: "HelloGini",
      text: "Our own voice-first app for booking everyday services, made for people who find apps hard, in the languages they speak.",
      to: "/hellogini",
      label: "See HelloGini",
    },
  },
  {
    id: "agentic-ai",
    path: "/capabilities/agentic-ai",
    index: "02",
    name: "Agentic AI & automation",
    short: "Agents that plan, use your tools and finish multi-step work.",
    docTitle: "Agentic AI and Workflow Automation | AIxperts Labs",
    title: "Agents that do the work, not just talk about it.",
    lead: "We build AI agents that read the request, plan the steps, use your real tools and finish the job, asking a person before anything risky and logging every action.",
    problems: [
      "Skilled people spend hours on copy-paste work between apps.",
      "Simple automations break as soon as a case is slightly different.",
      "Nobody can say what a script did, or why, when something goes wrong.",
    ],
    builds: [
      { title: "Support agents", text: "Read tickets and emails, look up the order and policy, draft or send the reply." },
      { title: "Sales and lead agents", text: "Research new leads, score them, update the CRM and book the meeting." },
      { title: "Finance and document agents", text: "Read invoices and GST details, match them to orders and flag the odd ones." },
      { title: "Research agents", text: "Gather, compare and summarise information from the web and your files." },
      { title: "Workflow automation", text: "Connect your apps with n8n, Zapier or custom code, with AI where judgement is needed." },
      { title: "Approvals and audit log", text: "Risky steps wait for a person; every action is recorded and can be reviewed." },
    ],
    uses: [
      { sector: "Customer support", text: "First replies, order lookups, refunds within policy, escalation with context." },
      { sector: "Sales", text: "Lead research, qualification, CRM hygiene and follow-up emails." },
      { sector: "Accounts", text: "Invoice intake, PO matching, payment reminders and reports." },
      { sector: "Operations", text: "Order updates, vendor coordination and daily status summaries." },
      { sector: "HR", text: "Screening, interview scheduling and onboarding checklists." },
    ],
    stack: ["LLMs with tool use", "MCP connectors", "Agent orchestration", "n8n and Zapier", "Your APIs and databases", "Audit logs and approvals"],
  },
  {
    id: "llm-apps",
    path: "/capabilities/llm-apps",
    index: "03",
    name: "LLM apps & RAG",
    short: "Chat with your documents and data, with answers you can check.",
    docTitle: "LLM Applications and RAG Chatbots | AIxperts Labs",
    title: "Answers from your own documents, with the source attached.",
    lead: "We build assistants and LLM features that answer from your policies, manuals and data, show where each answer came from, and stay inside what they are allowed to see.",
    problems: [
      "Answers are buried in PDFs, drives and old email threads.",
      "General chatbots make things up and cannot be trusted with customers.",
      "Company data cannot be pasted into public AI tools.",
    ],
    builds: [
      { title: "Knowledge assistants", text: "Ask about HR policy, SOPs or product manuals and get a cited answer." },
      { title: "Customer chat", text: "Website and WhatsApp assistants trained on your catalogue, FAQs and policies." },
      { title: "LLM features in your product", text: "Summaries, smart search, drafting and extraction built into your app." },
      { title: "Document extraction", text: "Turn contracts, forms and invoices into clean, structured data." },
      { title: "Fine-tuning and evaluation", text: "Test answers against real questions, measure accuracy and improve it." },
      { title: "Private deployment", text: "Hosted or open-source models, with access rules that match your teams." },
    ],
    uses: [
      { sector: "HR and internal teams", text: "Policy and process questions answered instantly, with the source." },
      { sector: "Customer support", text: "Accurate answers from manuals and past tickets." },
      { sector: "Legal and compliance", text: "Search and summarise contracts, circulars and regulations." },
      { sector: "Manufacturing", text: "SOPs and machine manuals on the shop floor, in simple language." },
      { sector: "Education", text: "Course assistants that answer from the syllabus and notes." },
    ],
    stack: ["Embeddings and vector search", "Retrieval and re-ranking", "Hosted and open-source LLMs", "Evaluation sets", "Guardrails and access control", "Your document stores"],
  },
  {
    id: "generative-ai",
    path: "/capabilities/generative-ai",
    index: "04",
    name: "Generative AI",
    short: "Content, images and documents generated inside your workflow.",
    docTitle: "Generative AI for Content, Documents and Creative | AIxperts Labs",
    title: "Generative AI that ships work, not just drafts.",
    lead: "We build generative AI into the way your team already works: product copy, proposals, reports, images and voiceovers, in your brand voice and in many languages, with a person approving what goes out.",
    problems: [
      "Content for every product, channel and language takes weeks.",
      "Proposals and reports are rebuilt from scratch each time.",
      "Ad-hoc AI use gives uneven quality and off-brand results.",
    ],
    builds: [
      { title: "Content at scale", text: "Product descriptions, ads and posts for every channel, in many languages." },
      { title: "Document generation", text: "Proposals, quotes and reports filled from your data and templates." },
      { title: "Images and creative", text: "On-brand visuals and variations for catalogues, ads and social media." },
      { title: "Voice and video localisation", text: "Voiceovers and dubbing so one video works in several languages." },
      { title: "Brand guardrails", text: "Your tone, words to avoid and facts to keep, checked before anything is sent." },
      { title: "Into your tools", text: "Connected to your CMS, store, CRM or drive, so output lands where it is used." },
    ],
    uses: [
      { sector: "E-commerce and D2C", text: "Listings, ads and social posts for hundreds of products." },
      { sector: "Real estate", text: "Project brochures, listings and WhatsApp creatives." },
      { sector: "Education", text: "Course material, quizzes and notes in more than one language." },
      { sector: "Agencies", text: "First drafts and variations that keep the brand voice." },
      { sector: "B2B sales", text: "Proposals and quotes built from the CRM in minutes." },
    ],
    stack: ["Text generation models", "Image generation models", "Text-to-speech and dubbing", "Brand-voice prompts", "Review and approval flow", "CMS and store integrations"],
  },
];

export const capabilityById = (id: string) => capabilities.find((c) => c.id === id);
