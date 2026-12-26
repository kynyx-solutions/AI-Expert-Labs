import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Check, Plus, SquareArrowOutUpRight, Trash2, X } from "lucide-react";
import { api, type Keyword, type SeoPage, type Settings, type SiteContent } from "./lib/api";
import { courses, flagship } from "../data/courses";
import {
  Button,
  Card,
  CardTitle,
  ErrorNote,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Spinner,
  Tabs,
  Textarea,
  Toggle,
  formatDate,
  useAction,
  useToast,
} from "./ui";
import { useAuth } from "./lib/auth";

/* ── Website content ──────────────────────────────────────── */

function Section({ title, subtitle, updatedAt, children, onSubmit, busy }: { title: string; subtitle: string; updatedAt?: string | null; children: ReactNode; onSubmit: (e: FormEvent) => void; busy: boolean }) {
  return (
    <Card>
      <CardTitle action={updatedAt ? <span className="text-xs font-normal text-slate-500">Saved {formatDate(updatedAt)}</span> : undefined}>{title}</CardTitle>
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <p className="text-sm text-slate-500">{subtitle}</p>
        {children}
        <div className="flex justify-end">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function ContentPage() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [error, setError] = useState("");
  const { busy, run } = useAction();

  useEffect(() => {
    api<{ data: SiteContent }>("/admin/content")
      .then(({ data }) => setContent(data))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <ErrorNote text={error} />;
  if (!content) return <Spinner />;

  const field = <K extends keyof SiteContent>(block: K, key: keyof SiteContent[K] & string) => ({
    value: String(content[block][key] ?? ""),
    onChange: (e: { target: { value: string } }) => setContent((c) => (c ? { ...c, [block]: { ...c[block], [key]: e.target.value } } : c)),
  });
  const save = (block: keyof SiteContent) => async (e: FormEvent) => {
    e.preventDefault();
    const out = await run(() => api<{ data: SiteContent[typeof block] }>(`/admin/content/${block}`, { method: "PUT", body: content[block] }), "Saved. The website shows it within a minute.");
    if (out) setContent((c) => (c ? { ...c, [block]: out.data } : c));
  };

  return (
    <>
      <PageHeader
        title="Website content"
        subtitle="Change details shown on the website without a code change. Leave a field empty to keep the website's built-in text."
        actions={
          <a href="/" target="_blank" rel="noreferrer">
            <Button variant="secondary">
              <SquareArrowOutUpRight className="h-4 w-4" aria-hidden="true" /> View website
            </Button>
          </a>
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Section
          title="Announcement bar"
          subtitle="A thin strip above the menu on every page, e.g. a new batch or an offer."
          updatedAt={content.announcement.updatedAt}
          onSubmit={save("announcement")}
          busy={busy}
        >
          <Toggle
            checked={content.announcement.enabled}
            onChange={(v) => setContent({ ...content, announcement: { ...content.announcement, enabled: v } })}
            label={content.announcement.enabled ? "Showing on the website" : "Hidden"}
          />
          <Field label={`Text (${content.announcement.text.length}/160)`}>
            <Input maxLength={160} placeholder="New weekend batch of AI Fundamentals starts 10 January" {...field("announcement", "text")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Button text">
              <Input maxLength={40} placeholder="Enroll now" {...field("announcement", "linkLabel")} />
            </Field>
            <Field label="Button link" hint="A page like /enroll, or https://…">
              <Input placeholder="/enroll" {...field("announcement", "linkUrl")} />
            </Field>
          </div>
          {content.announcement.enabled && content.announcement.text && (
            <div className="rounded-lg bg-navy px-4 py-2 text-center text-sm text-white">
              {content.announcement.text}
              {content.announcement.linkLabel && <span className="ml-2 font-semibold text-orange-400 underline">{content.announcement.linkLabel} →</span>}
            </div>
          )}
        </Section>

        <Section
          title="Contact details"
          subtitle="Used in the footer, the contact page and the WhatsApp buttons."
          updatedAt={content.contact.updatedAt}
          onSubmit={save("contact")}
          busy={busy}
        >
          <Field label="Email">
            <Input type="email" placeholder="support@aixpertslabs.com" {...field("contact", "email")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone (as shown)">
              <Input placeholder="+91 98112 63046" {...field("contact", "phone")} />
            </Field>
            <Field label="WhatsApp number" hint="With country code, e.g. 919811263046">
              <Input inputMode="numeric" placeholder="919811263046" {...field("contact", "whatsapp")} />
            </Field>
          </div>
          <Field label="Address">
            <Textarea rows={2} maxLength={300} {...field("contact", "address")} />
          </Field>
          <Field label="Working hours">
            <Input placeholder="Mon–Sat, 10 am – 7 pm" {...field("contact", "hours")} />
          </Field>
        </Section>

        <Section title="Social links" subtitle="Shown as icons on the website. Leave empty to hide one." updatedAt={content.social.updatedAt} onSubmit={save("social")} busy={busy}>
          {(["instagram", "linkedin", "youtube", "facebook", "x"] as const).map((k) => (
            <Field key={k} label={k === "x" ? "X (Twitter)" : k[0].toUpperCase() + k.slice(1)}>
              <Input type="url" placeholder={`https://${k === "x" ? "x" : k}.com/…`} {...field("social", k)} />
            </Field>
          ))}
        </Section>
      </div>
    </>
  );
}

/* ── SEO ──────────────────────────────────────────────────── */

const STATIC_PAGES: [string, string][] = [
  ["/", "Home"],
  ["/capabilities", "Capabilities"],
  ["/capabilities/voice-ai", "Voice AI agents"],
  ["/capabilities/agentic-ai", "Agentic AI & automation"],
  ["/capabilities/llm-apps", "LLM apps & RAG"],
  ["/capabilities/generative-ai", "Generative AI"],
  ["/services", "Services"],
  ["/about", "About"],
  ["/work", "Work"],
  ["/lab", "Lab"],
  ["/contact", "Contact"],
  ["/consultation", "Free consultation"],
  ["/hellogini", "HelloGini"],
  ["/academy", "Academy"],
  ["/industries", "Industry programs"],
  ["/corporate", "Corporate training"],
  ["/institute", "Institutes & colleges"],
  ["/internships", "Internships"],
  ["/school", "Schools"],
  ["/enroll", "Enroll"],
  ["/blog", "Blog"],
  ["/privacy", "Privacy policy"],
  ["/terms", "Terms"],
];

type SeoData = { pages: SeoPage[]; keywords: Keyword[]; blog: string[] };

export function SeoPageView() {
  const [tab, setTab] = useState<"pages" | "keywords">("pages");
  const [data, setData] = useState<SeoData | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<{ path: string; label: string } | null>(null);
  const [filter, setFilter] = useState("");

  const load = () =>
    api<{ data: SeoData }>("/admin/seo")
      .then(({ data }) => setData(data))
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const allPages = useMemo(() => {
    const list: { path: string; label: string; group: string }[] = [
      ...STATIC_PAGES.map(([path, label]) => ({ path, label, group: "Pages" })),
      { path: `/academy/${flagship.slug}`, label: flagship.title, group: "Programs" },
      ...courses.map((c) => ({ path: `/academy/${c.slug}`, label: c.title, group: "Programs" })),
      ...(data?.blog || []).map((path) => ({ path, label: path.replace("/blog/", "").replace(/-/g, " "), group: "Blog" })),
    ];
    return list;
  }, [data]);

  if (error) return <ErrorNote text={error} />;
  if (!data) return <Spinner />;

  const byPath = new Map(data.pages.map((p) => [p.path, p]));
  const problems = data.pages.filter((p) => p.title.length > 60 || (p.description && (p.description.length < 70 || p.description.length > 160)));
  const shown = allPages.filter((p) => !filter || `${p.label} ${p.path}`.toLowerCase().includes(filter.toLowerCase()));

  return (
    <>
      <PageHeader title="SEO" subtitle="Control how pages appear on Google and when shared, and track the keywords you want to rank for." />
      <Tabs<"pages" | "keywords">
        value={tab}
        onChange={setTab}
        options={[
          { value: "pages", label: "Page titles & descriptions", count: data.pages.length },
          { value: "keywords", label: "Keywords", count: data.keywords.length },
        ]}
      />
      {tab === "pages" ? (
        <>
          {problems.length > 0 && (
            <div className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {problems.length} page{problems.length > 1 ? "s have" : " has"} a title over 60 characters or a description outside 70–160:{" "}
              {problems.map((p) => p.path).join(", ")}
            </div>
          )}
          <div className="mb-4 flex">
            <Input type="search" placeholder="Filter pages…" value={filter} onChange={(e) => setFilter(e.target.value)} className="!py-2 sm:ml-auto sm:!w-72" />
          </div>
          <Card>
            <ul className="divide-y divide-line">
              {shown.map((p) => {
                const o = byPath.get(p.path);
                return (
                  <li key={p.path}>
                    <button onClick={() => setEditing(p)} className="flex w-full items-center gap-4 px-5 py-3 text-left hover:bg-slate-50">
                      <span className="w-20 shrink-0 text-xs font-medium uppercase tracking-[0.08em] text-slate-400">{p.group}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium capitalize text-ink">{p.label}</span>
                        <span className="block truncate text-xs text-slate-500">{o?.title || p.path}</span>
                      </span>
                      {o?.noindex && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">Hidden from Google</span>}
                      {o ? (
                        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-800">Custom</span>
                      ) : (
                        <span className="text-xs text-slate-400">Default</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        </>
      ) : (
        <Keywords keywords={data.keywords} pages={data.pages} allPages={allPages} onChange={load} />
      )}
      {editing && (
        <SeoEditor
          page={editing}
          current={byPath.get(editing.path)}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}

function SeoEditor({ page, current, onClose, onSaved }: { page: { path: string; label: string }; current?: SeoPage; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    title: current?.title || "",
    description: current?.description || "",
    ogImage: current?.ogImage || "",
    noindex: current?.noindex || false,
  });
  const { busy, run } = useAction();
  const tLen = form.title.length;
  const dLen = form.description.length;
  const tone = (ok: boolean) => (ok ? "text-emerald-700" : "text-amber-700");

  return (
    <Modal title={`SEO for ${page.label}`} onClose={onClose} wide>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const out = await run(() => api("/admin/seo/pages", { method: "PUT", body: { path: page.path, ...form } }), "Saved. Live on the website within a minute.");
          if (out) onSaved();
        }}
      >
        <div className="rounded-lg border border-line p-4">
          <p className="truncate text-xs text-slate-600">aixpertslabs.com{page.path === "/" ? "" : page.path.replace(/\//g, " › ")}</p>
          <p className="mt-0.5 line-clamp-1 text-lg text-[#1a0dab]">{form.title || `${page.label} | AIxperts Labs`}</p>
          <p className="mt-0.5 line-clamp-2 text-sm text-slate-600">{form.description || "Google shows the page's own description."}</p>
        </div>
        <Field label="Title" hint="Leave empty to keep the page's own title.">
          <Input maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <span className={`mt-1 block text-xs ${tone(tLen === 0 || (tLen >= 30 && tLen <= 60))}`}>{tLen}/60 characters</span>
        </Field>
        <Field label="Description" hint="Leave empty to keep the page's own description.">
          <Textarea rows={3} maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <span className={`mt-1 block text-xs ${tone(dLen === 0 || (dLen >= 120 && dLen <= 160))}`}>{dLen}/160 characters</span>
        </Field>
        <Field label="Share image" hint="Shown when the page is shared on WhatsApp, LinkedIn etc. A link to a 1200 × 630 image.">
          <Input value={form.ogImage} placeholder="https://aixpertslabs.com/…" onChange={(e) => setForm({ ...form, ogImage: e.target.value })} />
        </Field>
        <Toggle checked={form.noindex} onChange={(v) => setForm({ ...form, noindex: v })} label="Hide this page from Google (noindex)" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          {current ? (
            <button
              type="button"
              className="text-sm font-medium text-red-700 hover:underline"
              onClick={async () => {
                const out = await run(() => api(`/admin/seo/pages?path=${encodeURIComponent(page.path)}`, { method: "DELETE" }), "Back to the page's own title");
                if (out) onSaved();
              }}
            >
              Reset to default
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

const PRIORITY = { 1: "High", 2: "Medium", 3: "Low" } as const;

function Keywords({ keywords, pages, allPages, onChange }: { keywords: Keyword[]; pages: SeoPage[]; allPages: { path: string; label: string }[]; onChange: () => void }) {
  const [form, setForm] = useState<{ id?: string; keyword: string; targetPath: string; priority: string; notes: string } | null>(null);
  const { busy, run } = useAction();
  const toast = useToast();
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const labelOf = (path: string) => allPages.find((p) => p.path === path)?.label || path;

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Pick one page to rank for each keyword, then use the keyword in that page's title and description. Check positions in Google Search Console.
        </p>
        <Button variant="brand" onClick={() => setForm({ keyword: "", targetPath: "/", priority: "2", notes: "" })}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add keyword
        </Button>
      </div>
      <Card>
        {!keywords.length ? (
          <p className="px-5 py-12 text-center text-sm text-slate-500">No keywords yet. Add the phrases your customers search for, e.g. "AI course in Patna".</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-[0.08em] text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Keyword</th>
                  <th className="px-5 py-3 font-semibold">Page</th>
                  <th className="px-5 py-3 font-semibold">Priority</th>
                  <th className="px-5 py-3 font-semibold">In title</th>
                  <th className="px-5 py-3 font-semibold">In description</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {keywords.map((k) => {
                  const o = byPath.get(k.targetPath);
                  const mark = (text?: string) =>
                    !text ? (
                      <span className="text-xs text-slate-400" title="No custom title or description set for this page">Not set</span>
                    ) : text.toLowerCase().includes(k.keyword) ? (
                      <Check className="h-4 w-4 text-emerald-600" aria-label="Yes" />
                    ) : (
                      <X className="h-4 w-4 text-red-600" aria-label="No" />
                    );
                  return (
                    <tr key={k._id} className="border-b border-line last:border-0">
                      <td className="px-5 py-3">
                        <p className="font-medium text-ink">{k.keyword}</p>
                        {k.notes && <p className="text-xs text-slate-500">{k.notes}</p>}
                      </td>
                      <td className="px-5 py-3 capitalize text-slate-600">{labelOf(k.targetPath)}</td>
                      <td className="px-5 py-3 text-slate-600">{PRIORITY[k.priority]}</td>
                      <td className="px-5 py-3">{mark(o?.title)}</td>
                      <td className="px-5 py-3">{mark(o?.description)}</td>
                      <td className="px-5 py-3 text-right">
                        <button
                          className="mr-3 text-sm font-medium text-orange-700 hover:underline"
                          onClick={() => setForm({ id: k._id, keyword: k.keyword, targetPath: k.targetPath, priority: String(k.priority), notes: k.notes })}
                        >
                          Edit
                        </button>
                        <button
                          aria-label={`Delete ${k.keyword}`}
                          className="text-slate-400 hover:text-red-700"
                          onClick={async () => {
                            if (!window.confirm(`Delete "${k.keyword}"?`)) return;
                            await api(`/admin/seo/keywords/${k._id}`, { method: "DELETE" }).catch((e) => toast(e.message, true));
                            onChange();
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {form && (
        <Modal title={form.id ? "Edit keyword" : "Add a keyword"} onClose={() => setForm(null)}>
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const out = await run(
                () => api(form.id ? `/admin/seo/keywords/${form.id}` : "/admin/seo/keywords", { method: form.id ? "PUT" : "POST", body: form }),
                "Keyword saved"
              );
              if (out) {
                setForm(null);
                onChange();
              }
            }}
          >
            <Field label="Keyword">
              <Input required autoFocus value={form.keyword} placeholder="ai course in patna" onChange={(e) => setForm({ ...form, keyword: e.target.value })} />
            </Field>
            <Field label="Page that should rank">
              <Select value={form.targetPath} onChange={(e) => setForm({ ...form, targetPath: e.target.value })}>
                {allPages.map((p) => (
                  <option key={p.path} value={p.path}>
                    {p.label} ({p.path})
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="1">High</option>
                <option value="2">Medium</option>
                <option value="3">Low</option>
              </Select>
            </Field>
            <Field label="Notes">
              <Input value={form.notes} placeholder="Current position, monthly searches…" onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Field>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setForm(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                Save
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

/* ── Settings ─────────────────────────────────────────────── */

export function SettingsPage() {
  const [s, setS] = useState<Settings | null>(null);
  const [error, setError] = useState("");
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const { busy, run } = useAction();
  const toast = useToast();
  const { logout } = useAuth();

  useEffect(() => {
    api<{ data: Settings }>("/admin/settings")
      .then(({ data }) => setS(data))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <ErrorNote text={error} />;
  if (!s) return <Spinner />;

  const n = s.notifications;
  const b = s.business;
  const bf = (k: keyof Settings["business"]) => ({
    value: b[k],
    onChange: (e: { target: { value: string } }) => setS({ ...s, business: { ...b, [k]: e.target.value } }),
  });

  return (
    <>
      <PageHeader title="Settings" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Section
          title="Notifications"
          subtitle="Who gets an email when someone fills a form or enrolls."
          onSubmit={async (e) => {
            e.preventDefault();
            const out = await run(() => api<{ data: Settings["notifications"] }>("/admin/settings/notifications", { method: "PUT", body: n }), "Notifications saved");
            if (out) setS({ ...s, notifications: out.data });
          }}
          busy={busy}
        >
          <Field label="Send new leads to" hint="Separate several emails with commas.">
            <Input value={n.mailTo} onChange={(e) => setS({ ...s, notifications: { ...n, mailTo: e.target.value } })} />
          </Field>
          <Field label="Replies to dashboard emails go to" hint="Optional. When a learner replies to a message you sent from here.">
            <Input type="email" value={n.replyTo} onChange={(e) => setS({ ...s, notifications: { ...n, replyTo: e.target.value } })} />
          </Field>
          <Toggle
            checked={n.autoReply}
            onChange={(v) => setS({ ...s, notifications: { ...n, autoReply: v } })}
            label="Send visitors an automatic “we got your message” email"
          />
          <button
            type="button"
            className="text-sm font-medium text-orange-700 hover:underline"
            onClick={async () => {
              try {
                const r = await api<{ message: string }>("/admin/settings/test-email", { method: "POST" });
                toast(r.message);
              } catch (e) {
                toast((e as Error).message, true);
              }
            }}
          >
            Send a test email
          </button>
        </Section>

        <Section
          title="Business details"
          subtitle="Used in messages, e.g. {{business}}, {{upiId}} and {{signature}}."
          onSubmit={async (e) => {
            e.preventDefault();
            const out = await run(() => api<{ data: Settings["business"] }>("/admin/settings/business", { method: "PUT", body: b }), "Business details saved");
            if (out) setS({ ...s, business: out.data });
          }}
          busy={busy}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Business name">
              <Input required {...bf("name")} />
            </Field>
            <Field label="Legal name">
              <Input {...bf("legalName")} />
            </Field>
            <Field label="GSTIN">
              <Input maxLength={15} {...bf("gstin")} className="uppercase" />
            </Field>
            <Field label="UPI ID">
              <Input placeholder="aixpertslabs@upi" {...bf("upiId")} />
            </Field>
          </div>
          <Field label="Address">
            <Textarea rows={2} {...bf("address")} />
          </Field>
          <Field label="Bank details">
            <Textarea rows={2} placeholder="Account name, number, IFSC" {...bf("bankDetails")} />
          </Field>
          <Field label="Message signature">
            <Input {...bf("signature")} />
          </Field>
        </Section>

        <Section
          title="Admin password"
          subtitle={
            s.password.source === "dashboard" && s.password.changedAt
              ? `Last changed ${formatDate(new Date(s.password.changedAt).toISOString())}.`
              : "Currently the password set on the server (ADMIN_PASSWORD). Changing it here replaces that."
          }
          onSubmit={async (e) => {
            e.preventDefault();
            if (pw.next !== pw.confirm) return toast("The new passwords don't match.", true);
            const out = await run(() => api<{ message: string }>("/admin/settings/password", { method: "POST", body: { current: pw.current, next: pw.next } }));
            if (out) {
              toast(out.message);
              setTimeout(logout, 1500);
            }
          }}
          busy={busy}
        >
          <Field label="Current password">
            <Input type="password" required autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="New password" hint="At least 10 characters.">
              <Input type="password" required minLength={10} autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            </Field>
            <Field label="Repeat new password">
              <Input type="password" required minLength={10} autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            </Field>
          </div>
          <p className="text-xs text-slate-500">You will be signed out everywhere and need to sign in with the new password.</p>
        </Section>

        <Card>
          <CardTitle>System</CardTitle>
          <dl className="space-y-3 p-5 text-sm">
            <StatusRow ok={s.env.database} label="Database (Supabase)" />
            <StatusRow ok={s.env.email} label="Email sending (Resend)" note={`From: ${s.env.mailFrom}`} />
          </dl>
        </Card>
      </div>
    </>
  );
}

function StatusRow({ ok, label, note }: { ok: boolean; label: string; note?: string }) {
  return (
    <div className="flex items-start gap-2">
      {ok ? <Check className="mt-0.5 h-4 w-4 text-emerald-600" aria-label="Connected" /> : <X className="mt-0.5 h-4 w-4 text-red-600" aria-label="Not set up" />}
      <div>
        <dt className="font-medium text-ink">{label}</dt>
        <dd className="text-slate-500">{ok ? note || "Connected" : "Not set up on the server"}</dd>
      </div>
    </div>
  );
}
