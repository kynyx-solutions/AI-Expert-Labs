import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { CtaBand, Eyebrow, Section } from "./ui";
import { readingMinutes, renderMarkdown } from "./lib/markdown";
import "./lib/blog-prose.css";
import { setPageMeta, useSiteData } from "./lib/site";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

type PostCard = { slug: string; title: string; excerpt: string; coverUrl: string; author: string; tags: string[]; publishedAt: string; words: number | null };
type PostFull = PostCard & { content: string; updatedAt: string; seoTitle: string; seoDescription: string; more: PostCard[] };

const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

function Header({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <header className="bg-white px-6 sm:px-8 pt-36 md:pt-40 pb-2">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[760px]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="font-display font-semibold text-[36px] md:text-[52px] leading-[1.06] tracking-[-0.025em] text-ink text-balance">{title}</h1>
          {lead && <p className="mt-5 text-lg leading-relaxed text-slate-600">{lead}</p>}
        </div>
      </div>
    </header>
  );
}

function Card({ p }: { p: PostCard }) {
  return (
    <Link to={`/blog/${p.slug}`} className="group flex flex-col">
      <div className="aspect-[1.91/1] overflow-hidden rounded-2xl bg-paper ring-1 ring-line">
        {p.coverUrl ? (
          <img src={p.coverUrl} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-50 to-indigo-50 font-display text-2xl font-semibold text-slate-300">AIxperts</div>
        )}
      </div>
      <p className="mt-4 text-sm text-slate-500">
        {longDate(p.publishedAt)}
        {p.words ? ` · ${readingMinutes(p.words)} min read` : ""}
      </p>
      <h2 className="mt-1 font-display text-xl font-semibold leading-snug text-ink group-hover:text-orange-700">{p.title}</h2>
      {p.excerpt && <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-slate-600">{p.excerpt}</p>}
    </Link>
  );
}

/** /blog — published posts, newest first. */
export function BlogIndex() {
  const [params, setParams] = useSearchParams();
  const tag = params.get("tag") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [data, setData] = useState<{ items: PostCard[]; total: number; limit: number } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    document.title = tag ? `${tag} | Field notes | AIxperts Labs` : "Field notes | AIxperts Labs";
  }, [tag]);

  useEffect(() => {
    const q = new URLSearchParams({ page: String(page) });
    if (tag) q.set("tag", tag);
    fetch(`${API_URL}/api/blog?${q}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setData(d))
      .catch(() => setFailed(true));
  }, [tag, page]);

  const pages = data ? Math.ceil(data.total / data.limit) : 1;

  return (
    <>
      <Header eyebrow="Field notes" title={tag ? `Notes about ${tag}` : "Notes from the build."} lead="Short, practical notes from the AIxperts Labs team on voice agents, AI agents, LLM apps and what we learn shipping them." />
      <Section className="!pt-10">
        {tag && (
          <button onClick={() => setParams({})} className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All notes
          </button>
        )}
        {failed ? (
          <p className="text-slate-600">Field notes couldn't load. Please try again in a moment.</p>
        ) : !data ? (
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-[1.91/1] animate-pulse rounded-2xl bg-paper" />
            ))}
          </div>
        ) : !data.items.length ? (
          <div className="rounded-[28px] border border-line bg-paper p-8 md:p-12 text-center">
            <h2 className="font-display font-semibold text-2xl md:text-3xl text-ink">The first notes are on their way.</h2>
            <p className="mt-3 text-slate-600">Until then, see what we have shipped and what we are building next.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/work" className="rounded-full bg-orange-500 px-6 py-3 text-[15px] font-semibold text-white hover:bg-orange-600">See our work</Link>
              <Link to="/lab" className="rounded-full border border-line-strong bg-white px-6 py-3 text-[15px] font-semibold text-ink hover:border-ink">Visit the lab</Link>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {data.items.map((p) => (
                <Card key={p.slug} p={p} />
              ))}
            </div>
            {pages > 1 && (
              <nav className="mt-14 flex items-center justify-center gap-3" aria-label="Pages">
                {page > 1 && (
                  <button onClick={() => setParams({ ...(tag && { tag }), page: String(page - 1) })} className="rounded-full border border-line-strong px-5 py-2 text-sm font-medium text-ink hover:border-slate-400">
                    Newer
                  </button>
                )}
                <span className="text-sm text-slate-500">
                  Page {page} of {pages}
                </span>
                {page < pages && (
                  <button onClick={() => setParams({ ...(tag && { tag }), page: String(page + 1) })} className="rounded-full border border-line-strong px-5 py-2 text-sm font-medium text-ink hover:border-slate-400">
                    Older
                  </button>
                )}
              </nav>
            )}
          </>
        )}
      </Section>
    </>
  );
}

/** /blog/:slug — one post. */
export function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState<PostFull | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing" | "error">("loading");
  const seo = useSiteData()?.seo;

  useEffect(() => {
    setState("loading");
    fetch(`${API_URL}/api/blog/${encodeURIComponent(slug || "")}`)
      .then((r) => {
        if (r.status === 404) return setState("missing");
        if (!r.ok) throw new Error();
        return r.json().then((d) => {
          setPost(d.data);
          setState("ok");
        });
      })
      .catch(() => setState("error"));
  }, [slug]);

  // Title and description for this post (the SEO overrides component runs after and keeps them unless overridden).
  useEffect(() => {
    if (state === "missing") document.title = "Post not found | AIxperts Labs";
    if (!post) return;
    // An admin SEO override for this path wins over the post's own fields.
    const o = seo?.[`/blog/${post.slug}`];
    setPageMeta({
      title: o?.title || `${post.seoTitle || post.title} | AIxperts Labs`,
      description: o?.description || post.seoDescription || post.excerpt,
      image: o?.ogImage || (post.coverUrl ? `https://aixpertslabs.com${post.coverUrl}` : undefined),
    });
  }, [post, state, seo]);

  // Article structured data for Google.
  useEffect(() => {
    if (!post) return;
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.seoDescription || post.excerpt,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: { "@type": "Organization", name: post.author },
      publisher: { "@type": "Organization", name: "AIxperts Labs", logo: { "@type": "ImageObject", url: "https://aixpertslabs.com/logo.png" } },
      image: post.coverUrl ? `https://aixpertslabs.com${post.coverUrl}` : undefined,
      mainEntityOfPage: `https://aixpertslabs.com/blog/${post.slug}`,
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, [post]);

  const html = useMemo(() => (post ? renderMarkdown(post.content) : ""), [post]);

  if (state === "missing" || state === "error") {
    return (
      <Header
        eyebrow="Field notes"
        title={state === "missing" ? "This post doesn't exist." : "The post couldn't load."}
        lead={state === "missing" ? "It may have moved or been unpublished." : "Please try again in a moment."}
      />
    );
  }
  if (!post) return <div className="min-h-[70vh] bg-white pt-40" aria-busy="true" />;

  return (
    <>
      <article>
        <header className="bg-white px-6 sm:px-8 pt-36 md:pt-40">
          <div className="mx-auto max-w-[760px]">
            <Link to="/blog" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-ink">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Field notes
            </Link>
            <h1 className="font-display text-[34px] font-semibold leading-[1.08] tracking-[-0.025em] text-ink text-balance md:text-[48px]">{post.title}</h1>
            {post.excerpt && <p className="mt-5 text-lg leading-relaxed text-slate-600">{post.excerpt}</p>}
            <p className="mt-6 text-sm text-slate-500">
              {post.author} · {longDate(post.publishedAt)} · {readingMinutes(post.words || post.content.split(/\s+/).length)} min read
            </p>
          </div>
          {post.coverUrl && (
            <div className="mx-auto mt-10 max-w-[1000px]">
              <img src={post.coverUrl} alt="" className="aspect-[1.91/1] w-full rounded-2xl object-cover" />
            </div>
          )}
        </header>
        <div className="bg-white px-6 sm:px-8 py-12 md:py-16">
          <div className="blog-prose mx-auto max-w-[720px]" dangerouslySetInnerHTML={{ __html: html }} />
          {post.tags.length > 0 && (
            <div className="mx-auto mt-12 flex max-w-[720px] flex-wrap gap-2">
              {post.tags.map((t) => (
                <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`} className="rounded-full bg-paper px-3 py-1 text-sm text-slate-700 ring-1 ring-line hover:text-ink">
                  {t}
                </Link>
              ))}
            </div>
          )}
        </div>
      </article>

      {post.more.length > 0 && (
        <Section tone="paper" className="border-t border-line">
          <h2 className="mb-10 font-display text-2xl font-semibold text-ink">More from the blog</h2>
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-3">
            {post.more.map((p) => (
              <Card key={p.slug} p={{ ...p, words: null, tags: [], author: "" }} />
            ))}
          </div>
        </Section>
      )}

      <CtaBand
        title="Want this kind of work for your team?"
        text="Tell us what you want to build or learn."
        primary={{ to: "/consultation", label: "Book a free consultation" }}
        secondary={{ to: "/academy", label: "See our programs" }}
      />
    </>
  );
}
