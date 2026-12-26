/** Talks to the AIxperts Labs API (server/) with the admin login token. */

// Same origin by default: the API is served under /api by Vercel and by the Vite dev server.
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const STORAGE_KEY = "axl-admin-session";

export interface Session {
  token: string;
  expiresAt: number;
  email: string;
}

export const loadSession = (): Session | null => {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") as Session | null;
    return s && s.token && s.expiresAt > Date.now() ? s : null;
  } catch {
    return null;
  }
};

const saveSession = (s: Session) => localStorage.setItem(STORAGE_KEY, JSON.stringify(s));

/** Signs out in this tab and tells the app (see lib/auth.tsx). */
export const clearSession = () => {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("admin:signed-out"));
};

export async function login(email: string, password: string): Promise<Session> {
  const res = await fetch(`${API_URL}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || "Could not sign in. Please try again.");
  saveSession(data.data);
  return data.data;
}

type Options = { method?: string; body?: unknown; form?: FormData };

async function request(path: string, { method = "GET", body, form }: Options = {}): Promise<Response> {
  const session = loadSession();
  if (!session) {
    clearSession();
    throw new Error("Please sign in again.");
  }
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${session.token}`,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }
  if (res.status === 401) {
    clearSession();
    throw new Error("Your session has expired. Please sign in again.");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.message || `Request failed (${res.status}).`);
  }
  return res;
}

export async function api<T>(path: string, options?: Options): Promise<T> {
  const res = await request(path, options);
  return (await res.json()) as T;
}

/** Downloads a CSV export with the current filters. */
export async function downloadCsv(kind: "submissions" | "enrollments" | "contacts", params: URLSearchParams) {
  const res = await request(`/admin/export/${kind}.csv?${params}`);
  const blob = await res.blob();
  const name =
    res.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1] ||
    `aixperts-${kind}-${new Date().toISOString().slice(0, 10)}.csv`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Loads a protected image (enrollment photo) as an object URL for <img>. */
export async function photoUrl(enrollmentId: string): Promise<string> {
  const res = await request(`/admin/enrollments/${encodeURIComponent(enrollmentId)}/photo`);
  return URL.createObjectURL(await res.blob());
}

/* ── Types returned by /api/admin ───────────────────────── */

export type SubmissionStatus = "new" | "contacted" | "qualified" | "proposal" | "won" | "lost" | "spam";
export type EnrollmentStatus = "new" | "contacted" | "confirmed" | "cancelled";
export type Category = "contact" | "consultation" | "callback" | "assistant" | "enquiry" | "manual";

export interface Submission {
  _id: string;
  formType: "contact" | "consultation" | "free-consultation" | "enrollment" | "newsletter" | "manual";
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject?: string;
  message?: string;
  source?: string;
  status: SubmissionStatus;
  notes?: string;
  nextAction?: string;
  followUpOn?: string | null;
  value?: number | null;
  contactId?: string | null;
  emailSent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  _id: string;
  enrollmentId: string;
  requestType: "program" | "custom";
  program: string;
  programSlug?: string;
  customTopic?: string;
  customDetails?: string;
  batchType: "Regular" | "Weekend";
  name: string;
  guardianName: string;
  phone: string;
  email: string;
  profile: string;
  organization?: string;
  gstin?: string;
  status: EnrollmentStatus;
  notes?: string;
  contactId?: string | null;
  batches?: { batchId: string; code: string; program: string; status: string; startDate: string | null; memberId: string; fee: number; paid: number }[];
  hasPhoto: boolean;
  emailSent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Certificate {
  _id: string;
  certificateId: string;
  serialNo: string;
  name: string;
  guardianName: string;
  email: string;
  program: string;
  hours?: number;
  grade?: string;
  conduct?: string;
  enrollmentId?: string;
  fromDate?: string;
  toDate?: string;
  issuedAt: string;
  revoked: boolean;
}

export interface Page<T> {
  success: boolean;
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface Stats {
  leads: { open: number; won: number };
  followUps: { _id: string; name: string; email: string; phone: string; status: SubmissionStatus; nextAction: string; followUpOn: string }[];
  submissions: Record<Category, { total: number; new: number }>;
  enrollments: { total: number; new: number; custom: number };
  certificates: { total: number; active?: number };
  today: { enquiries: number; enrollments: number };
  days: { date: string; enquiries: number; enrollments: number }[];
  recent: {
    kind: "submission" | "enrollment";
    id: string;
    name: string;
    email: string;
    label: string;
    source?: string;
    status: string;
    createdAt: string;
  }[];
}

/* ── Modules ────────────────────────────────────────────── */

export interface Contact {
  _id: string;
  kind: "person" | "company";
  name: string;
  email: string | null;
  phone: string;
  company: string;
  city: string;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
  enquiries?: number;
  enrollments?: number;
  certificates?: number;
  lastActivity?: string;
}

export interface ContactDetail extends Omit<Contact, "enrollments" | "certificates"> {
  submissions: { _id: string; formType: string; source: string; subject: string; message: string; status: SubmissionStatus; value: number | null; followUpOn: string | null; createdAt: string }[];
  enrollments: { _id: string; enrollmentId: string; requestType: string; program: string; batchType: string; status: EnrollmentStatus; createdAt: string }[];
  certificates: { _id: string; certificateId: string; program: string; issuedAt: string; revoked: boolean }[];
  messages: Message[];
  batches: { _id: string; code: string; program: string; status: BatchStatus; fee: number; paid: number }[];
}

export type BatchStatus = "planned" | "running" | "completed" | "cancelled";

export interface Batch {
  _id: string;
  code: string;
  program: string;
  programSlug: string;
  batchType: "Regular" | "Weekend";
  startDate: string | null;
  endDate: string | null;
  schedule: string;
  mode: "Offline" | "Online" | "Hybrid";
  fee: number;
  seats: number | null;
  status: BatchStatus;
  notes: string;
  members: number;
  feesDue: number;
  feesPaid: number;
}

export interface Payment {
  id: string;
  amount: number;
  date: string;
  mode: string;
  reference: string;
  note: string;
}

export interface BatchMember {
  id: string;
  fee: number;
  paid: number;
  payments: Payment[];
  enrollmentUuid: string;
  enrollmentId: string;
  name: string;
  email: string;
  phone: string;
  enrollmentStatus: EnrollmentStatus;
  contactId: string | null;
}

export interface BatchDetail extends Batch {
  memberList: BatchMember[];
}

export interface Template {
  _id: string;
  name: string;
  channel: "email" | "whatsapp";
  subject: string;
  body: string;
  updatedAt: string;
}

export interface Message {
  _id: string;
  channel: "email" | "whatsapp";
  toName: string;
  toEmail: string;
  toPhone: string;
  subject: string;
  body: string;
  status: "sent" | "failed" | "opened";
  error: string;
  contactId: string | null;
  createdAt: string;
  link?: string;
}

/** Who a message goes to; the server fills in name, email, phone and placeholders. */
export type Recipient = { contactId?: string; submissionId?: string; enrollmentId?: string; memberId?: string; name?: string; email?: string; phone?: string };

export interface Post {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  content?: string;
  coverMediaId: string | null;
  coverUrl: string;
  author: string;
  tags: string[];
  status: "draft" | "published";
  publishedAt: string | null;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  words?: number;
  createdAt: string;
  updatedAt: string;
}

export type CaseCapability = "voice-ai" | "agentic-ai" | "llm-apps" | "generative-ai" | "software";
export type CaseMetric = { value: string; label: string };

export interface CaseStudy {
  _id: string;
  slug: string;
  title: string;
  client: string;
  sector: string;
  capability: CaseCapability;
  summary: string;
  challenge?: string;
  solution?: string;
  content?: string;
  metrics: CaseMetric[];
  stack?: string[];
  quote?: string;
  quoteAuthor?: string;
  quoteRole?: string;
  coverMediaId: string | null;
  coverUrl: string;
  featured: boolean;
  sortOrder: number;
  status: "draft" | "published";
  publishedAt: string | null;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LabEntry {
  _id: string;
  title: string;
  summary: string;
  stage: "research" | "pilot" | "live";
  capability: CaseCapability;
  link: string;
  visible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Media {
  _id: string;
  filename: string;
  contentType: string;
  size: number;
  alt: string;
  url: string;
}

export interface SiteContent {
  contact: { email: string; phone: string; whatsapp: string; address: string; hours: string; updatedAt: string | null };
  social: { instagram: string; linkedin: string; youtube: string; facebook: string; x: string; updatedAt: string | null };
  announcement: { enabled: boolean; text: string; linkLabel: string; linkUrl: string; updatedAt: string | null };
}

export interface SeoPage {
  path: string;
  title: string;
  description: string;
  ogImage: string;
  noindex: boolean;
  updatedAt: string;
}

export interface Keyword {
  _id: string;
  keyword: string;
  targetPath: string;
  priority: 1 | 2 | 3;
  notes: string;
}

export interface Settings {
  notifications: { mailTo: string; autoReply: boolean; replyTo: string };
  business: { name: string; legalName: string; address: string; gstin: string; upiId: string; bankDetails: string; signature: string };
  password: { changedAt: number | null; source: "dashboard" | "environment" };
  env: { database: boolean; email: boolean; mailFrom: string };
}
