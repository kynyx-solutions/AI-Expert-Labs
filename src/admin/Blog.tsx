import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Bold, Check, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Plus, Quote, SquareArrowOutUpRight, X } from "lucide-react";
import { api, type Media, type Post } from "./lib/api";
import { renderMarkdown, readingMinutes } from "../lib/markdown";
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
  PageHeader,
  Spinner,
  Tabs,
  Textarea,
  formatDay,
  useAction,
  useToast,
} from "./ui";
import { BackLink, SearchBox, useListFilters } from "./Enquiries";

const POST_STATUS = {
  draft: { label: "Draft", style: "bg-slate-200 text-slate-700" },
  published: { label: "Published", style: "bg-emerald-100 text-emerald-800" },
};

/* ── List ─────────────────────────────────────────────────── */

export function BlogList() {
  const { params, set } = useListFilters();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState("");
  const status = params.get("status") || "";
  const q = params.get("q") || "";

  useEffect(() => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (q) p.set("q", q);
    api<{ data: Post[] }>(`/admin/posts?${p}`)
      .then(({ data }) => setPosts(data))
      .catch((e) => setError(e.message));
  }, [status, q]);

  return (
    <>
      <PageHeader
        title="Blog"
        subtitle="Articles shown at /blog on the website."
        actions={
          <>
            <a href="/blog" target="_blank" rel="noreferrer">
              <Button variant="secondary">
                <SquareArrowOutUpRight className="h-4 w-4" aria-hidden="true" /> View blog
              </Button>
            </a>
            <Link to="/blog/new">
              <Button variant="brand">
                <Plus className="h-4 w-4" aria-hidden="true" /> New post
              </Button>
            </Link>
          </>
        }
      />
      <Tabs
        value={status}
        onChange={(v) => set("status", v)}
        options={[
          { value: "", label: "All" },
          { value: "published", label: "Published" },
          { value: "draft", label: "Drafts" },
        ]}
      />
      <div className="mb-4 flex">
        <SearchBox value={q} placeholder="Search title or URL…" onSearch={(v) => set("q", v)} />
      </div>
      <ErrorNote text={error} />
      <Card>
        {!posts ? (
          <Spinner />
        ) : !posts.length ? (
          <EmptyState
            title="No posts yet"
            text="Write about your programs, client work and AI tips. Posts help people find you on Google."
            action={
              <Link to="/blog/new">
                <Button>Write the first post</Button>
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {posts.map((p) => {
              return (
                <li key={p._id}>
                  <Link to={`/blog/${p._id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50">
                    <div className="hidden h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:block">
                      {p.coverUrl && <img src={p.coverUrl} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-ink">{p.title}</p>
                      <p className="truncate text-sm text-slate-500">
                        /blog/{p.slug} · {p.words || 0} words
                      </p>
                    </div>
                    <div className="hidden text-right text-sm sm:block">
                      {p.focusKeyword && <p className="text-slate-600">“{p.focusKeyword}”</p>}
                      <p className="text-slate-500">{p.publishedAt ? formatDay(p.publishedAt) : `Edited ${formatDay(p.updatedAt)}`}</p>
                    </div>
                    <Badge {...POST_STATUS[p.status]} />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}

/* ── SEO checks ───────────────────────────────────────────── */

type Check = { label: string; ok: boolean; tip: string };

/** Checks a post against common on-page SEO rules; score is the share passed. */
export function seoChecks(p: Pick<Post, "title" | "slug" | "excerpt" | "seoTitle" | "seoDescription" | "focusKeyword" | "coverUrl"> & { content?: string }) {
  const title = (p.seoTitle || p.title).trim();
  const desc = (p.seoDescription || p.excerpt).trim();
  const content = p.content ?? "";
  const kw = p.focusKeyword.trim().toLowerCase();
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const firstPara = content.split(/\n\s*\n/).find((b) => b.trim() && !b.trim().startsWith("#")) || "";
  const images = [...content.matchAll(/!\[([^\]]*)\]\(/g)];
  const has = (s: string) => !!kw && s.toLowerCase().includes(kw);
  const checks: Check[] = [
    { label: "Title is 30–60 characters", ok: title.length >= 30 && title.length <= 60, tip: `Now ${title.length}. Google cuts titles longer than about 60.` },
    { label: "Description is 120–160 characters", ok: desc.length >= 120 && desc.length <= 160, tip: `Now ${desc.length}. This is the grey text under the title on Google.` },
    { label: "Focus keyword is set", ok: !!kw, tip: "The phrase people would search to find this post." },
    { label: "Keyword in the title", ok: has(title), tip: "Use the exact phrase in the title." },
    { label: "Keyword in the description", ok: has(desc), tip: "Use it once in the description." },
    { label: "Keyword in the URL", ok: !!kw && p.slug.includes(kw.replace(/\s+/g, "-")), tip: "Make the URL slug contain the keyword." },
    { label: "Keyword in the first paragraph", ok: has(firstPara), tip: "Mention it early in the text." },
    { label: "At least 300 words", ok: words >= 300, tip: `Now ${words} words.` },
    { label: "Uses subheadings (##)", ok: /^##\s/m.test(content), tip: "Break the text into sections with ## headings." },
    { label: "Links to another page on the site", ok: /\]\(\/[^)]*\)/.test(content), tip: "Link to a program, service or contact page, e.g. [our courses](/academy)." },
    { label: "Has a cover image", ok: !!p.coverUrl, tip: "Shown on the blog and when the post is shared." },
    { label: "Every image has alt text", ok: images.every((m) => m[1].trim().length > 0), tip: "Describe each image in the [brackets]." },
  ];
  return { checks, score: Math.round((checks.filter((c) => c.ok).length / checks.length) * 100), words };
}

/* ── Editor ───────────────────────────────────────────────── */

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

type Draft = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverMediaId: string | null;
  coverUrl: string;
  author: string;
  tags: string;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  publishedAt: string;
};

const EMPTY: Draft = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverMediaId: null,
  coverUrl: "",
  author: "AIxperts Labs",
  tags: "",
  seoTitle: "",
  seoDescription: "",
  focusKeyword: "",
  publishedAt: "",
};

const toDraft = (p: Post): Draft => ({
  title: p.title,
  slug: p.slug,
  excerpt: p.excerpt,
  content: p.content || "",
  coverMediaId: p.coverMediaId,
  coverUrl: p.coverUrl,
  author: p.author,
  tags: p.tags.join(", "),
  seoTitle: p.seoTitle,
  seoDescription: p.seoDescription,
  focusKeyword: p.focusKeyword,
  publishedAt: p.publishedAt ? toLocalInput(p.publishedAt) : "",
});

/** A stored UTC time as the "YYYY-MM-DDTHH:mm" in local time that a datetime-local input shows; saving reads it back as local time. */
function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function uploadImage(file: File, alt = ""): Promise<Media> {
  const form = new FormData();
  form.append("image", file);
  form.append("alt", alt);
  const { data } = await api<{ data: Media }>("/admin/media", { method: "POST", form });
  return data;
}

export function BlogEditor() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const toast = useToast();
  const [post, setPost] = useState<Post | null>(null);
  const [d, setD] = useState<Draft>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const { busy, run } = useAction();
  const area = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isNew) return;
    api<{ data: Post }>(`/admin/posts/${id}`)
      .then(({ data }) => {
        setPost(data);
        setD(toDraft(data));
        setSlugTouched(true);
      })
      .catch((e) => setError(e.message));
  }, [id, isNew]);

  // Warn before leaving with unsaved changes.
  const dirty = useMemo(() => JSON.stringify(d) !== JSON.stringify(post ? toDraft(post) : EMPTY), [d, post]);
  useEffect(() => {
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const seo = seoChecks({ ...d, coverUrl: d.coverUrl });
  const html = useMemo(() => (tab === "preview" ? renderMarkdown(d.content) : ""), [tab, d.content]);

  /** Wraps the selection (or inserts at the cursor) in the textarea. */
  const wrap = (before: string, after = "", placeholder = "") => {
    const el = area.current;
    if (!el) return;
    const s = el.selectionStart;
    const e = el.selectionEnd;
    const selected = d.content.slice(s, e) || placeholder;
    const next = d.content.slice(0, s) + before + selected + after + d.content.slice(e);
    set("content", next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + selected.length);
    });
  };
  const linePrefix = (prefix: string) => {
    const el = area.current;
    if (!el) return;
    const s = el.selectionStart;
    const lineStart = d.content.lastIndexOf("\n", s - 1) + 1;
    set("content", d.content.slice(0, lineStart) + prefix + d.content.slice(lineStart));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + prefix.length, s + prefix.length);
    });
  };

  const insertImage = async (file: File) => {
    const alt = window.prompt("Describe the image (alt text, for Google and screen readers):", "") ?? "";
    setUploading(true);
    try {
      const m = await uploadImage(file, alt);
      wrap(`\n![${alt}](${m.url})\n`);
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setUploading(false);
    }
  };

  const setCover = async (file: File) => {
    setUploading(true);
    try {
      const m = await uploadImage(file, d.title);
      setD((x) => ({ ...x, coverMediaId: m._id, coverUrl: m.url }));
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setUploading(false);
    }
  };

  const save = async (status: Post["status"]) => {
    const body = { ...d, status, publishedAt: d.publishedAt ? new Date(d.publishedAt).toISOString() : null };
    const out = await run(
      () => api<{ data: Post }>(isNew ? "/admin/posts" : `/admin/posts/${id}`, { method: isNew ? "POST" : "PUT", body }),
      status === "published" ? (post?.status === "published" ? "Post updated" : "Post published") : "Draft saved"
    );
    if (out) {
      setPost(out.data);
      setD(toDraft(out.data));
      if (isNew) navigate(`/blog/${out.data._id}`, { replace: true });
    }
  };

  const remove = async () => {
    if (!post || !window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    const out = await run(() => api(`/admin/posts/${post._id}`, { method: "DELETE" }), "Post deleted");
    if (out) navigate("/blog", { replace: true });
  };

  if (error) return <ErrorNote text={error} />;
  if (!isNew && !post) return <Spinner />;

  const live = post?.status === "published";
  const googleTitle = d.seoTitle || d.title || "Post title";
  const googleDesc = d.seoDescription || d.excerpt || "The description shown under the title on Google.";

  return (
    <>
      <BackLink to="/blog" label="Blog" />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-ink">{isNew ? "New post" : "Edit post"}</h1>
          {post && <Badge {...POST_STATUS[post.status]} />}
          {dirty && <span className="text-sm text-amber-700">Unsaved changes</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {live && (
            <a href={`/blog/${post!.slug}`} target="_blank" rel="noreferrer">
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
            <Field label="Title">
              <Input
                value={d.title}
                autoFocus={isNew}
                maxLength={200}
                placeholder="How AI agents save time for small businesses"
                onChange={(e) => setD((x) => ({ ...x, title: e.target.value, slug: slugTouched ? x.slug : slugify(e.target.value) }))}
                className="!text-lg !font-semibold"
              />
            </Field>
            <Field label="URL" hint={`aixpertslabs.com/blog/${d.slug || "…"}`}>
              <Input
                value={d.slug}
                maxLength={80}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value));
                }}
              />
            </Field>
            <Field label="Summary" hint="One or two sentences shown on the blog list (and on Google if no SEO description).">
              <Textarea rows={2} maxLength={400} value={d.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
            </Field>
          </Card>

          <Card>
            <div className="flex flex-wrap items-center gap-1 border-b border-line px-3 py-2">
              <div className="mr-2 flex rounded-lg bg-admin-muted p-0.5 text-sm">
                {(["write", "preview"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`rounded-md px-3 py-1 font-medium capitalize ${tab === t ? "bg-white text-ink shadow-sm" : "text-slate-500"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {tab === "write" && (
                <>
                  <Tool label="Heading" onClick={() => linePrefix("## ")} Icon={Heading2} />
                  <Tool label="Subheading" onClick={() => linePrefix("### ")} Icon={Heading3} />
                  <Tool label="Bold" onClick={() => wrap("**", "**", "bold text")} Icon={Bold} />
                  <Tool label="Italic" onClick={() => wrap("_", "_", "italic text")} Icon={Italic} />
                  <Tool
                    label="Link"
                    onClick={() => {
                      const url = window.prompt("Link to (a page like /academy, or https://…):", "/");
                      if (url) wrap("[", `](${url})`, "link text");
                    }}
                    Icon={Link2}
                  />
                  <Tool label="Bulleted list" onClick={() => linePrefix("- ")} Icon={List} />
                  <Tool label="Numbered list" onClick={() => linePrefix("1. ")} Icon={ListOrdered} />
                  <Tool label="Quote" onClick={() => linePrefix("> ")} Icon={Quote} />
                  <Tool label={uploading ? "Uploading…" : "Image"} onClick={() => fileInput.current?.click()} Icon={ImagePlus} />
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) insertImage(f);
                    }}
                  />
                </>
              )}
              <span className="ml-auto text-xs text-slate-500">
                {seo.words} words · {readingMinutes(seo.words)} min read
              </span>
            </div>
            {tab === "write" ? (
              <textarea
                ref={area}
                value={d.content}
                onChange={(e) => set("content", e.target.value)}
                placeholder={"Write in Markdown.\n\n## A section heading\n\nA paragraph with **bold** text and a [link](/academy).\n\n- A list item"}
                className="block min-h-[520px] w-full resize-y rounded-b-2xl border-0 px-5 py-4 font-mono text-sm leading-relaxed text-ink outline-none"
                aria-label="Post content"
              />
            ) : (
              <div className="blog-prose min-h-[520px] px-6 py-5" dangerouslySetInnerHTML={{ __html: html || "<p><em>Nothing to preview yet.</em></p>" }} />
            )}
          </Card>
        </div>

        <aside className="space-y-4">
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
            <Field label="Tags" hint="Separate with commas.">
              <Input value={d.tags} onChange={(e) => set("tags", e.target.value)} placeholder="AI agents, Small business" />
            </Field>
            <Field label="Author">
              <Input value={d.author} onChange={(e) => set("author", e.target.value)} />
            </Field>
            <Field label="Publish date" hint="Leave empty to use the moment you publish. A future date schedules the post.">
              <Input type="datetime-local" value={d.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} />
            </Field>
          </Card>

          <Card>
            <CardTitle action={<span className={seo.score >= 80 ? "text-emerald-700" : seo.score >= 50 ? "text-amber-700" : "text-red-700"}>{seo.score}/100</span>}>
              SEO
            </CardTitle>
            <div className="space-y-4 p-5">
              <div className="rounded-lg border border-line p-3">
                <p className="truncate text-xs text-slate-600">aixpertslabs.com › blog › {d.slug || "…"}</p>
                <p className="mt-0.5 line-clamp-1 text-[17px] text-[#1a0dab]">{googleTitle}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{googleDesc}</p>
              </div>
              <Field label="Focus keyword">
                <Input value={d.focusKeyword} onChange={(e) => set("focusKeyword", e.target.value)} placeholder="ai training in bihar" />
              </Field>
              <Field label={`SEO title (${(d.seoTitle || d.title).length}/60)`} hint="Leave empty to use the post title.">
                <Input value={d.seoTitle} maxLength={120} onChange={(e) => set("seoTitle", e.target.value)} />
              </Field>
              <Field label={`SEO description (${(d.seoDescription || d.excerpt).length}/160)`} hint="Leave empty to use the summary.">
                <Textarea rows={3} maxLength={300} value={d.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} />
              </Field>
              <ul className="space-y-2 text-sm">
                {seo.checks.map((c) => (
                  <li key={c.label} className="flex gap-2" title={c.tip}>
                    {c.ok ? (
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-label="Done" />
                    ) : (
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-label="To do" />
                    )}
                    <span className={c.ok ? "text-slate-600" : "text-ink"}>
                      {c.label}
                      {!c.ok && <span className="block text-xs text-slate-500">{c.tip}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          {post && (
            <button onClick={remove} className="text-sm font-medium text-red-700 hover:underline">
              Delete post
            </button>
          )}
        </aside>
      </div>
    </>
  );
}

function Tool({ label, onClick, Icon }: { label: string; onClick: () => void; Icon: typeof Bold }) {
  return (
    <button type="button" onClick={onClick} title={label} aria-label={label} className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-ink">
      <Icon className="h-4 w-4" />
    </button>
  );
}
