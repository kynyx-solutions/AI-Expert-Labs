/** Public data for the redesign: case studies, Lab experiments and recent blog posts. */
import { useEffect, useState } from "react";
import type { CapabilityId } from "../data/capabilities";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export type CapabilityKey = CapabilityId | "software";
export type Metric = { value: string; label: string };

export interface CaseCard {
  slug: string;
  title: string;
  client: string;
  sector: string;
  capability: CapabilityKey;
  summary: string;
  metrics: Metric[];
  stack: string[];
  quote: string;
  quoteAuthor: string;
  quoteRole: string;
  coverUrl: string;
  featured: boolean;
  publishedAt: string;
}

export interface CaseFull extends CaseCard {
  challenge: string;
  solution: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
  more: CaseCard[];
}

export interface LabItem {
  id: string;
  title: string;
  summary: string;
  stage: "research" | "pilot" | "live";
  capability: CapabilityKey;
  link: string;
}

export interface PostCard {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
}

export const CAPABILITY_LABEL: Record<CapabilityKey, string> = {
  "voice-ai": "Voice AI",
  "agentic-ai": "Agentic AI",
  "llm-apps": "LLM apps & RAG",
  "generative-ai": "Generative AI",
  software: "Software & apps",
};

export const STAGE: Record<LabItem["stage"], { label: string; cls: string }> = {
  live: { label: "Live", cls: "text-emerald-700 border-emerald-200 bg-emerald-50" },
  pilot: { label: "In pilot", cls: "text-amber-700 border-amber-200 bg-amber-50" },
  research: { label: "Research", cls: "text-sky-700 border-sky-200 bg-sky-50" },
};

type Load<T> = { data: T; loading: boolean; failed: boolean };

function useJson<T>(path: string | null, empty: T): Load<T> {
  const [state, setState] = useState<Load<T>>({ data: empty, loading: !!path, failed: false });
  useEffect(() => {
    if (!path) return;
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    fetch(`${API_URL}${path}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => live && setState({ data: (d.data ?? d.items ?? empty) as T, loading: false, failed: false }))
      .catch(() => live && setState({ data: empty, loading: false, failed: true }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  return state;
}

const NO_CASES: CaseCard[] = [];
const NO_LAB: LabItem[] = [];
const NO_POSTS: PostCard[] = [];

export const useCases = (capability?: CapabilityKey) =>
  useJson<CaseCard[]>(`/api/work${capability ? `?capability=${capability}` : ""}`, NO_CASES);

export const useLab = () => useJson<LabItem[]>("/api/lab", NO_LAB);

export const useRecentPosts = (limit = 3) => useJson<PostCard[]>(`/api/blog?limit=${limit}`, NO_POSTS);

export async function fetchCase(slug: string): Promise<CaseFull | null> {
  const r = await fetch(`${API_URL}/api/work/${encodeURIComponent(slug)}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json()).data;
}

/** Default experiments, shown until the team adds its own in the admin. */
export const SAMPLE_LAB: LabItem[] = [
  { id: "s1", stage: "research", capability: "voice-ai", link: "", title: "Voice agents in Bhojpuri and Maithili", summary: "Speech models that understand the regional languages callers actually use." },
  { id: "s2", stage: "pilot", capability: "agentic-ai", link: "", title: "GST invoice agent", summary: "Reads vendor invoices, checks GST details and posts them to the books." },
  { id: "s3", stage: "research", capability: "agentic-ai", link: "", title: "MCP connectors for Indian business apps", summary: "Let AI agents work safely inside the tools Indian teams already use." },
];

/** What we build with, grouped. We pick per project: hosted or open-source, cloud or on-premise. */
export type StackGroup = { key: string; group: string; blurb: string; items: string[] };
export const STACK: StackGroup[] = [
  { key: "models", group: "Models", blurb: "Hosted and open-source models, picked per task for quality, cost, privacy and Indian languages.", items: ["Claude", "GPT", "Gemini", "Llama", "Mistral", "DeepSeek", "Qwen", "Sarvam"] },
  { key: "voice", group: "Voice & speech", blurb: "Speech recognition, natural voices and telephony for agents that answer real calls.", items: ["Whisper", "Deepgram", "ElevenLabs", "Google Speech", "LiveKit", "Twilio", "Exotel"] },
  { key: "agents", group: "Agents & automation", blurb: "Frameworks and workflow engines that let agents plan, use tools and finish multi-step work.", items: ["LangGraph", "CrewAI", "OpenAI Agents SDK", "MCP", "n8n", "Temporal"] },
  { key: "data", group: "Data & retrieval", blurb: "Search and storage that ground answers in your own documents and data.", items: ["Postgres + pgvector", "Qdrant", "Pinecone", "Elasticsearch", "Redis", "BigQuery"] },
  { key: "languages", group: "Languages", blurb: "The languages we write production code in, from model services to mobile apps.", items: ["Python", "TypeScript", "Go", "Java", "Kotlin", "Swift", "Dart", "SQL"] },
  { key: "apps", group: "Apps & cloud", blurb: "Web and mobile front ends, APIs, and the cloud they run on.", items: ["React", "Next.js", "React Native", "Flutter", "Node.js", "FastAPI", "AWS", "GCP", "Azure", "Docker", "Kubernetes"] },
];

/** One line on what each tool is, shown when a visitor points at it. */
export const STACK_NOTES: Record<string, string> = {
  Claude: "Large language model for reasoning, writing and agents",
  GPT: "Large language model family for chat, tools and vision",
  Gemini: "Multimodal model family for text, images and long documents",
  Llama: "Open-weight models we can host on your own servers",
  Mistral: "Fast open-weight and hosted models",
  DeepSeek: "Open-weight models strong at reasoning and code",
  Qwen: "Open-weight multilingual models",
  Sarvam: "Models built for Indian languages",
  Whisper: "Open-source speech-to-text",
  Deepgram: "Real-time speech-to-text for live calls",
  ElevenLabs: "Natural-sounding voices for agents",
  "Google Speech": "Speech-to-text and text-to-speech across Indian languages",
  LiveKit: "Real-time audio and video for voice agents",
  Twilio: "Phone numbers, calls and SMS",
  Exotel: "Indian telephony and call routing",
  LangGraph: "Stateful, multi-step agent workflows",
  CrewAI: "Teams of agents that split up a task",
  "OpenAI Agents SDK": "Toolkit for tool-using agents",
  MCP: "Open standard that connects agents to your apps and data",
  n8n: "Visual workflow automation",
  Temporal: "Durable workflows that survive failures and retries",
  "Postgres + pgvector": "Your database, with vector search built in",
  Qdrant: "Open-source vector database",
  Pinecone: "Managed vector database",
  Elasticsearch: "Full-text and hybrid search",
  Redis: "In-memory cache and fast lookups",
  BigQuery: "Warehouse for analytics at scale",
  Python: "Model services, data pipelines and agents",
  TypeScript: "Typed web apps and APIs",
  Go: "Fast, lightweight back-end services",
  Java: "Enterprise systems and integrations",
  Kotlin: "Native Android apps",
  Swift: "Native iOS apps",
  Dart: "Cross-platform apps with Flutter",
  SQL: "Queries, reports and data models",
  React: "Interactive web interfaces",
  "Next.js": "Fast, search-friendly websites and web apps",
  "React Native": "One codebase for iOS and Android",
  Flutter: "Cross-platform mobile and desktop apps",
  "Node.js": "JavaScript APIs and real-time servers",
  FastAPI: "Python APIs for model services",
  AWS: "Amazon cloud hosting",
  GCP: "Google cloud hosting",
  Azure: "Microsoft cloud hosting",
  Docker: "Packaged, portable deployments",
  Kubernetes: "Scaling and running services in production",
};
