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
export const STACK: { group: string; items: string[] }[] = [
  { group: "Models", items: ["Claude", "GPT", "Gemini", "Llama", "Mistral", "DeepSeek", "Qwen", "Sarvam"] },
  { group: "Voice & speech", items: ["Whisper", "Deepgram", "ElevenLabs", "Google Speech", "LiveKit", "Twilio", "Exotel"] },
  { group: "Agents & automation", items: ["LangGraph", "CrewAI", "OpenAI Agents SDK", "MCP", "n8n", "Temporal"] },
  { group: "Data & retrieval", items: ["Postgres + pgvector", "Qdrant", "Pinecone", "Elasticsearch", "Redis", "BigQuery"] },
  { group: "Languages", items: ["Python", "TypeScript", "Go", "Java", "Kotlin", "Swift", "Dart", "SQL"] },
  { group: "Apps & cloud", items: ["React", "Next.js", "React Native", "Flutter", "Node.js", "FastAPI", "AWS", "GCP", "Azure", "Docker", "Kubernetes"] },
];
