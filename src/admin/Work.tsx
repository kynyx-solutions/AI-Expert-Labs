import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ImagePlus, Plus, SquareArrowOutUpRight, Star, Trash2, X } from "lucide-react";
import { api, type CaseStudy, type CaseMetric, type LabEntry, type Media } from "./lib/api";
import { renderMarkdown } from "../lib/markdown";
import "../lib/blog-prose.css";
import {
  Badge,
  Button,
  Card,
  CardTitle,
  EmptyState,
  ErrorNote,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Spinner,
  Textarea,
  Toggle,
  formatDay,
  useAction,
} from "./ui";
import { BackLink } from "./Enquiries";

export const CAPABILITY_OPTIONS: { value: CaseStudy["capability"]; label: string }[] = [
  { value: "voice-ai", label: "Voice AI" },
  { value: "agentic-ai", label: "Agentic AI" },
  { value: "llm-apps", label: "LLM apps" },
  { value: "generative-ai", label: "Generative AI" },
  { value: "software", label: "Software & product" },
];
const capLabel = (v: string) => CAPABILITY_OPTIONS.find((o) => o.value === v)?.label ?? v;

const CASE_STATUS = {
  draft: { label: "Draft", style: "bg-slate-200 text-slate-700" },
  published: { label: "Published", style: "bg-emerald-100 text-emerald-800" },
};

const LAB_STAGE: Record<LabEntry["stage"], { label: string; style: string }> = {
  research: { label: "Research", style: "bg-sky-100 text-sky-800" },
  pilot: { label: "Pilot", style: "bg-amber-100 text-amber-800" },
  live: { label: "Live", style: "bg-emerald-100 text-emerald-800" },
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/* ── Case study list ──────────────────────────────────────── */

export function CaseList() {
  const [cases, setCases] = useState<CaseStudy[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ data: CaseStudy[] }>("/admin/cases")
      .then(({ data }) => setCases(data))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <PageHeader
        title="Work"
        subtitle="Case studies shown at /work, on the homepage and on each capability page."
        actions={
          <>
            <a href="/work" target="_blank" rel="noreferrer">
              <Button variant="secondary">
                <SquareArrowOutUpRight className="h-4 w-4" aria-hidden="true" /> View page
              </Button>
            </a>
            <Link to="/work/new">
              <Button variant="brand">
                <Plus className="h-4 w-4" aria-hidden="true" /> New case study
              </Button>
            </Link>
          </>
        }
      />
      <ErrorNote text={error} />
      <Card>
        {!cases ? (
          <Spinner />
        ) : !cases.length ? (
          <EmptyState
            title="No case studies yet"
            text="Until you publish some, the website shows dashed 'coming soon' cards. Two or three real results with numbers make the biggest difference."
            action={
              <Link to="/work/new">
                <Button>Write the first case study</Button>
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {cases.map((c) => (
              <li key={c._id}>
                <Link to={`/work/${c._id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50">
                  <div className="hidden h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:block">
                    {c.coverUrl && <img src={c.coverUrl} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate font-semibold text-ink">
                      {c.featured && <Star className="h-4 w-4 shrink-0 fill-orange-400 text-orange-400" aria-label="Featured" />}
                      {c.title}
                    </p>
                    <p className="truncate text-sm text-slate-500">
                      {[c.client, capLabel(c.capability), c.metrics?.[0] && `${c.metrics[0].value} ${c.metrics[0].label}`].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <p className="hidden text-right text-sm text-slate-500 sm:block">
                    {c.publishedAt ? formatDay(c.publishedAt) : `Edited ${formatDay(c.updatedAt)}`}
                  </p>
                  <Badge {...CASE_STATUS[c.status]} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

/* ── Case study editor ────────────────────────────────────── */

type Draft = {
  title: string;
  slug: string;
  client: string;
  sector: string;
  capability: CaseStudy["capability"];
  summary: string;
  challenge: string;
  solution: string;
  content: string;
  metrics: CaseMetric[];
  stack: string;
  quote: string;
  quoteAuthor: string;
  quoteRole: string;
  coverMediaId: string | null;
  coverUrl: string;
  featured: boolean;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
};

const EMPTY: Draft = {
  title: "",
  slug: "",
  client: "",
  sector: "",
  capability: "voice-ai",
  summary: "",
  challenge: "",
  solution: "",
  content: "",
  metrics: [{ value: "", label: "" }],
  stack: "",
  quote: "",
  quoteAuthor: "",
  quoteRole: "",
  coverMediaId: null,
  coverUrl: "",
  featured: false,
  sortOrder: 0,
  seoTitle: "",
  seoDescription: "",
};

const toDraft = (c: CaseStudy): Draft => ({
  title: c.title,
  slug: c.slug,
  client: c.client || "",
  sector: c.sector || "",
  capability: c.capability,
  summary: c.summary || "",
  challenge: c.challenge || "",
  solution: c.solution || "",
  content: c.content || "",
  metrics: c.metrics?.length ? c.metrics : [{ value: "", label: "" }],
  stack: (c.stack || []).join(", "),
  quote: c.quote || "",
  quoteAuthor: c.quoteAuthor || "",
  quoteRole: c.quoteRole || "",
  coverMediaId: c.coverMediaId,
  coverUrl: c.coverUrl,
  featured: c.featured,
  sortOrder: c.sortOrder || 0,
  seoTitle: c.seoTitle || "",
  seoDescription: c.seoDescription || "",
});

export function CaseEditor() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const [item, setItem] = useState<CaseStudy | null>(null);
  const [d, setD] = useState<Draft>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const { busy, run } = useAction();
  const coverInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isNew) return;
    api<{ data: CaseStudy }>(`/admin/cases/${id}`)
      .then(({ data }) => {
        setItem(data);
        setD(toDraft(data));
        setSlugTouched(true);
      })
      .catch((e) => setError(e.message));
  }, [id, isNew]);

  const dirty = useMemo(() => JSON.stringify(d) !== JSON.stringify(item ? toDraft(item) : EMPTY), [d, item]);
  useEffect(() => {
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const setMetric = (i: number, k: keyof CaseMetric, v: string) =>
    setD((x) => ({ ...x, metrics: x.metrics.map((m, j) => (j === i ? { ...m, [k]: v } : m)) }));

  const setCover = async (file: File) => {
    setUploading(true);
    const form = new FormData();
    form.append("image", file);
    form.append("alt", d.title);
    const out = await run(() => api<{ data: Media }>("/admin/media", { method: "POST", form }));
    if (out) setD((x) => ({ ...x, coverMediaId: out.data._id, coverUrl: out.data.url }));
    setUploading(false);
  };

  const save = async (status: CaseStudy["status"]) => {
    const body = { ...d, status, metrics: d.metrics.filter((m) => m.value.trim() || m.label.trim()) };
    const out = await run(
      () => api<{ data: CaseStudy }>(isNew ? "/admin/cases" : `/admin/cases/${id}`, { method: isNew ? "POST" : "PUT", body }),
      status === "published" ? (item?.status === "published" ? "Case study updated" : "Case study published") : "Draft saved"
    );
    if (out) {
      setItem(out.data);
      setD(toDraft(out.data));
      if (isNew) navigate(`/work/${out.data._id}`, { replace: true });
    }
  };

  const remove = async () => {
    if (!item || !window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    const out = await run(() => api(`/admin/cases/${item._id}`, { method: "DELETE" }), "Case study deleted");
    if (out) navigate("/work", { replace: true });
  };

  if (error) return <ErrorNote text={error} />;
  if (!isNew && !item) return <Spinner />;

  const live = item?.status === "published";

  return (
    <>
      <BackLink to="/work" label="Work" />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-ink">{isNew ? "New case study" : "Edit case study"}</h1>
          {item && <Badge {...CASE_STATUS[item.status]} />}
          {dirty && <span className="text-sm text-amber-700">Unsaved changes</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {live && (
            <a href={`/work/${item!.slug}`} target="_blank" rel="noreferrer">
              <Button variant="secondary">
                <SquareArrowOutUpRight className="h-4 w-4" aria-hidden="true" /> View
              </Button>
            </a>
          )}
          <Button variant="secondary" disabled={busy || !d.title.trim()} onClick={() => save("draft")}>
            {live ? "Unpublish" : "Save draft"}
          </Button>
          <Button variant="brand" disabled={busy || !d.title.trim()} onClick={() => save("published")}>
            {live ? "Update" : "Publish"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Card className="space-y-4 p-5">
            <Field label="Headline result" hint="Lead with what changed, e.g. “Every clinic call answered, in Hindi and English”.">
              <Input
                value={d.title}
                autoFocus={isNew}
                maxLength={200}
                onChange={(e) => setD((x) => ({ ...x, title: e.target.value, slug: slugTouched ? x.slug : slugify(e.target.value) }))}
                className="!text-lg !font-semibold"
              />
            </Field>
            <Field label="URL" hint={`aixpertslabs.com/work/${d.slug || "…"}`}>
              <Input
                value={d.slug}
                maxLength={80}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value));
                }}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Client" hint="Leave empty if the client can't be named.">
                <Input value={d.client} maxLength={120} onChange={(e) => set("client", e.target.value)} />
              </Field>
              <Field label="Sector">
                <Input value={d.sector} maxLength={80} placeholder="Healthcare" onChange={(e) => set("sector", e.target.value)} />
              </Field>
            </div>
            <Field label="Summary" hint="One or two sentences for the card on /work and the homepage.">
              <Textarea rows={2} maxLength={400} value={d.summary} onChange={(e) => set("summary", e.target.value)} />
            </Field>
          </Card>

          <Card>
            <CardTitle>Results</CardTitle>
            <div className="space-y-3 p-5">
              <p className="text-sm text-slate-500">Up to 4 numbers. The first one is shown on the card.</p>
              {d.metrics.map((m, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input aria-label={`Result ${i + 1} number`} className="!w-28" maxLength={24} placeholder="62%" value={m.value} onChange={(e) => setMetric(i, "value", e.target.value)} />
                  <Input aria-label={`Result ${i + 1} meaning`} maxLength={80} placeholder="fewer missed calls" value={m.label} onChange={(e) => setMetric(i, "label", e.target.value)} />
                  <button
                    type="button"
                    onClick={() => setD((x) => ({ ...x, metrics: x.metrics.filter((_, j) => j !== i) }))}
                    className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-red-700"
                    aria-label={`Remove result ${i + 1}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {d.metrics.length < 4 && (
                <Button variant="secondary" onClick={() => setD((x) => ({ ...x, metrics: [...x.metrics, { value: "", label: "" }] }))}>
                  <Plus className="h-4 w-4" aria-hidden="true" /> Add a result
                </Button>
              )}
            </div>
          </Card>

          <Card className="space-y-4 p-5">
            <Field label="The challenge" hint="What wasn't working before.">
              <Textarea rows={4} maxLength={2000} value={d.challenge} onChange={(e) => set("challenge", e.target.value)} />
            </Field>
            <Field label="What we built">
              <Textarea rows={4} maxLength={2000} value={d.solution} onChange={(e) => set("solution", e.target.value)} />
            </Field>
          </Card>

          <Card>
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <p className="font-semibold text-ink">Full story (optional)</p>
              <div className="flex rounded-lg bg-admin-muted p-0.5 text-sm">
                {[false, true].map((p) => (
                  <button
                    key={String(p)}
                    onClick={() => setPreview(p)}
                    className={`rounded-md px-3 py-1 font-medium ${preview === p ? "bg-white text-ink shadow-sm" : "text-slate-500"}`}
                  >
                    {p ? "Preview" : "Write"}
                  </button>
                ))}
              </div>
            </div>
            {preview ? (
              <div
                className="blog-prose min-h-[260px] px-6 py-5"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(d.content) || "<p><em>Nothing to preview yet.</em></p>" }}
              />
            ) : (
              <textarea
                value={d.content}
                onChange={(e) => set("content", e.target.value)}
                placeholder={"Markdown. How it works, the rollout, what's next.\n\n## How it works\n\nA paragraph…"}
                className="block min-h-[260px] w-full resize-y rounded-b-2xl border-0 px-5 py-4 font-mono text-sm leading-relaxed text-ink outline-none"
                aria-label="Full story"
              />
            )}
          </Card>

          <Card className="space-y-4 p-5">
            <Field label="Client quote" hint="Shown on the case study and in the testimonials on /work.">
              <Textarea rows={3} maxLength={600} value={d.quote} onChange={(e) => set("quote", e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Who said it">
                <Input value={d.quoteAuthor} maxLength={100} onChange={(e) => set("quoteAuthor", e.target.value)} />
              </Field>
              <Field label="Their role">
                <Input value={d.quoteRole} maxLength={120} placeholder="Founder, Sample Clinic" onChange={(e) => set("quoteRole", e.target.value)} />
              </Field>
            </div>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card className="space-y-4 p-5">
            <Field label="Capability" hint="Decides which capability page shows it.">
              <Select value={d.capability} onChange={(e) => set("capability", e.target.value as Draft["capability"])}>
                {CAPABILITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Tools used" hint="Separate with commas.">
              <Input value={d.stack} onChange={(e) => set("stack", e.target.value)} placeholder="Whisper, GPT-4o, Twilio" />
            </Field>
            <Toggle checked={d.featured} onChange={(v) => set("featured", v)} label="Featured (shown first)" />
            <Field label="Order" hint="Lower numbers come first.">
              <Input type="number" value={d.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value) || 0)} />
            </Field>
          </Card>

          <Card>
            <CardTitle>Cover image</CardTitle>
            <div className="p-5">
              {d.coverUrl ? (
                <div className="relative">
                  <img src={d.coverUrl} alt="" className="aspect-[1.91/1] w-full rounded-lg object-cover" />
                  <button
                    onClick={() => setD((x) => ({ ...x, coverMediaId: null, coverUrl: "" }))}
                    className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-ink shadow hover:bg-white"
                    aria-label="Remove cover image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => coverInput.current?.click()}
                  className="flex aspect-[1.91/1] w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line-strong text-sm text-slate-500 hover:border-orange-400 hover:text-orange-700"
                >
                  <ImagePlus className="h-6 w-6" aria-hidden="true" />
                  {uploading ? "Uploading…" : "Upload (1200 × 630 works best)"}
                </button>
              )}
              <input
                ref={coverInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) setCover(f);
                }}
              />
            </div>
          </Card>

          <Card className="space-y-4 p-5">
            <Field label={`SEO title (${(d.seoTitle || d.title).length}/60)`} hint="Leave empty to use the headline.">
              <Input value={d.seoTitle} maxLength={120} onChange={(e) => set("seoTitle", e.target.value)} />
            </Field>
            <Field label={`SEO description (${(d.seoDescription || d.summary).length}/160)`} hint="Leave empty to use the summary.">
              <Textarea rows={3} maxLength={300} value={d.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} />
            </Field>
          </Card>

          {item && (
            <button onClick={remove} className="text-sm font-medium text-red-700 hover:underline">
              Delete case study
            </button>
          )}
        </aside>
      </div>
    </>
  );
}

/* ── Lab ──────────────────────────────────────────────────── */

type LabDraft = Pick<LabEntry, "title" | "summary" | "stage" | "capability" | "link" | "visible" | "sortOrder">;
const LAB_EMPTY: LabDraft = { title: "", summary: "", stage: "research", capability: "agentic-ai", link: "", visible: true, sortOrder: 0 };

export function LabAdmin() {
  const [items, setItems] = useState<LabEntry[] | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<LabEntry | "new" | null>(null);
  const { busy, run } = useAction();

  const load = () =>
    api<{ data: LabEntry[] }>("/admin/lab")
      .then(({ data }) => setItems(data))
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const toggle = async (i: LabEntry) => {
    const out = await run(() => api(`/admin/lab/${i._id}`, { method: "PUT", body: { ...i, visible: !i.visible } }), i.visible ? "Hidden from the site" : "Shown on the site");
    if (out) load();
  };
  const remove = async (i: LabEntry) => {
    if (!window.confirm(`Delete "${i.title}"?`)) return;
    const out = await run(() => api(`/admin/lab/${i._id}`, { method: "DELETE" }), "Deleted");
    if (out) load();
  };

  return (
    <>
      <PageHeader
        title="Lab"
        subtitle="Experiments shown at /lab and on the homepage. Until you add some, the site shows three samples."
        actions={
          <>
            <a href="/lab" target="_blank" rel="noreferrer">
              <Button variant="secondary">
                <SquareArrowOutUpRight className="h-4 w-4" aria-hidden="true" /> View page
              </Button>
            </a>
            <Button variant="brand" onClick={() => setEditing("new")}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New experiment
            </Button>
          </>
        }
      />
      <ErrorNote text={error} />
      <Card>
        {!items ? (
          <Spinner />
        ) : !items.length ? (
          <EmptyState
            title="No experiments yet"
            text="Add what the team is trying out: a prototype, a pilot with a client, or something already live."
            action={<Button onClick={() => setEditing("new")}>Add the first experiment</Button>}
          />
        ) : (
          <ul className="divide-y divide-line">
            {items.map((i) => (
              <li key={i._id} className="flex items-center gap-4 px-5 py-4">
                <button onClick={() => setEditing(i)} className="min-w-0 flex-1 text-left">
                  <p className={`truncate font-semibold ${i.visible ? "text-ink" : "text-slate-400"}`}>{i.title}</p>
                  <p className="truncate text-sm text-slate-500">
                    {capLabel(i.capability)}
                    {i.summary && ` · ${i.summary}`}
                  </p>
                </button>
                <Badge {...LAB_STAGE[i.stage]} />
                <Toggle checked={i.visible} onChange={() => !busy && toggle(i)} label={i.visible ? "Shown" : "Hidden"} />
                <button onClick={() => remove(i)} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-red-700" aria-label={`Delete ${i.title}`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {editing && (
        <LabForm
          item={editing === "new" ? null : editing}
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

function LabForm({ item, onClose, onSaved }: { item: LabEntry | null; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState<LabDraft>(item ? { ...LAB_EMPTY, ...item } : LAB_EMPTY);
  const { busy, run } = useAction();
  const set = <K extends keyof LabDraft>(k: K, v: LabDraft[K]) => setD((x) => ({ ...x, [k]: v }));

  const save = async () => {
    const out = await run(
      () => api(item ? `/admin/lab/${item._id}` : "/admin/lab", { method: item ? "PUT" : "POST", body: d }),
      item ? "Experiment updated" : "Experiment added"
    );
    if (out) onSaved();
  };

  return (
    <Modal title={item ? "Edit experiment" : "New experiment"} onClose={onClose}>
      <div className="space-y-4">
        <Field label="Name">
          <Input value={d.title} autoFocus maxLength={160} placeholder="GST invoice agent" onChange={(e) => set("title", e.target.value)} />
        </Field>
        <Field label="What it does" hint="One or two sentences.">
          <Textarea rows={3} maxLength={400} value={d.summary} onChange={(e) => set("summary", e.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Stage">
            <Select value={d.stage} onChange={(e) => set("stage", e.target.value as LabDraft["stage"])}>
              {Object.entries(LAB_STAGE).map(([v, s]) => (
                <option key={v} value={v}>
                  {s.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Capability">
            <Select value={d.capability} onChange={(e) => set("capability", e.target.value as LabDraft["capability"])}>
              {CAPABILITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Link (optional)" hint="A demo, video or blog post: https://… or a page like /blog/…">
          <Input value={d.link} maxLength={300} onChange={(e) => set("link", e.target.value)} />
        </Field>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Toggle checked={d.visible} onChange={(v) => set("visible", v)} label="Show on the site" />
          <Field label="Order">
            <Input type="number" className="!w-24" value={d.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value) || 0)} />
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" disabled={busy || !d.title.trim()} onClick={save}>
            {item ? "Save" : "Add"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
