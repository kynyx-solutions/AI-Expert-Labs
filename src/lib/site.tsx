import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

/**
 * Content and SEO settings edited in the admin (Website → Content / SEO).
 * Fetched once per visit and cached for 5 minutes; every value falls back to the
 * website's built-in text, so the site works the same if the API is down.
 */
type SiteData = {
  content: {
    contact: { email: string; phone: string; whatsapp: string; address: string; hours: string };
    social: { instagram: string; linkedin: string; youtube: string; facebook: string; x: string };
    announcement: { enabled: boolean; text: string; linkLabel: string; linkUrl: string };
  };
  seo: Record<string, { title: string; description: string; ogImage: string; noindex: boolean }>;
};

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const CACHE_KEY = "axl-site-data";
const TTL = 5 * 60 * 1000;

const SiteContext = createContext<SiteData | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData | null>(() => {
    try {
      const hit = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      return hit && Date.now() - hit.at < TTL ? hit.data : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (data) return;
    let cancelled = false;
    fetch(`${API_URL}/api/site`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!json?.data || cancelled) return;
        setData(json.data);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data: json.data }));
        } catch {
          /* storage full or blocked: fine */
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [data]);

  return <SiteContext.Provider value={data}>{children}</SiteContext.Provider>;
}

export const useSiteData = () => useContext(SiteContext);

/* ── Contact details ─────────────────────────────────────── */

const DEFAULT_CONTACT = {
  email: "support@aixpertslabs.com",
  phone: "+91 98112 63046",
  whatsappNumber: "919811263046",
};

/** Contact details with admin overrides applied. */
export function useContact() {
  const c = useSiteData()?.content.contact;
  const email = c?.email || DEFAULT_CONTACT.email;
  const phone = c?.phone || DEFAULT_CONTACT.phone;
  const whatsappNumber = c?.whatsapp || DEFAULT_CONTACT.whatsappNumber;
  return {
    email,
    phone,
    phoneHref: `tel:${phone.replace(/[^\d+]/g, "")}`,
    whatsappNumber,
    whatsapp: `https://wa.me/${whatsappNumber}`,
    /** wa.me link with a message typed in. */
    whatsappWith: (text: string) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`,
    address: c?.address || "",
    hours: c?.hours || "",
  };
}

/* ── SEO overrides ───────────────────────────────────────── */

const meta = (attr: "name" | "property", key: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  return el;
};

type PageMeta = { title: string; description: string; image?: string };
// The meta a page set for itself once its content loaded, so SeoOverrides doesn't put the defaults back.
let pageMeta: (PageMeta & { path: string }) | null = null;
const currentPath = () => window.location.pathname.replace(/\/+$/, "") || "/";

const applyPageMeta = ({ title, description, image }: PageMeta, article: boolean) => {
  document.title = title;
  meta("name", "description").content = description;
  meta("property", "og:title").content = title;
  meta("name", "twitter:title").content = title;
  meta("property", "og:description").content = description;
  meta("name", "twitter:description").content = description;
  meta("property", "og:type").content = article ? "article" : "website";
  if (image) {
    meta("property", "og:image").content = image;
    meta("name", "twitter:image").content = image;
  }
};

/**
 * For pages whose title and description arrive later (a blog post loads from the API):
 * set the description and share tags once the content is known. The page resolves any admin
 * override for its path before calling this.
 */
export function setPageMeta(m: PageMeta) {
  if (typeof document === "undefined") return;
  pageMeta = { ...m, path: currentPath() };
  applyPageMeta(m, true);
}

// What index.html ships with, to restore on pages without an override.
const initial = typeof document === "undefined" ? null : {
  description: document.head.querySelector<HTMLMetaElement>('meta[name="description"]')?.content || "",
  ogImage: document.head.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content || "",
};

/**
 * Applies the admin's title / description / share image / noindex for the current path.
 * Pages set their own title first; this runs after them and only changes what was overridden.
 */
export function SeoOverrides() {
  const { pathname } = useLocation();
  const seo = useSiteData()?.seo;

  useEffect(() => {
    if (!initial) return;
    const path = pathname.replace(/\/+$/, "") || "/";
    const o = seo?.[path];
    // Let the page's own effects (document.title) run first.
    const t = setTimeout(() => {
      const own = pageMeta?.path === path ? pageMeta : null;
      if (o?.title) document.title = o.title;
      else if (own) document.title = own.title;
      const title = document.title;
      // The override, else what the page set for itself (blog posts), else the site-wide default.
      const description = o?.description || own?.description || initial.description;
      const image = o?.ogImage || own?.image || initial.ogImage;
      meta("name", "description").content = description;
      meta("property", "og:title").content = title;
      meta("name", "twitter:title").content = title;
      meta("property", "og:description").content = description;
      meta("name", "twitter:description").content = description;
      meta("property", "og:image").content = image;
      meta("name", "twitter:image").content = image;
      meta("property", "og:type").content = own ? "article" : "website";
      const url = `https://aixpertslabs.com${path === "/" ? "/" : path}`;
      meta("property", "og:url").content = url;
      // index.html ships one canonical for the homepage; point it at this page instead.
      let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = url;
      const robots = meta("name", "robots");
      robots.content = o?.noindex ? "noindex, nofollow" : "index, follow";
    }, 0);
    return () => clearTimeout(t);
  }, [pathname, seo]);

  return null;
}

/* ── Announcement bar ────────────────────────────────────── */

export function useAnnouncement() {
  const a = useSiteData()?.content.announcement;
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem("axl-announcement-closed") || "";
    } catch {
      return "";
    }
  });
  const show = Boolean(a?.enabled && a.text && hidden !== a.text);
  return {
    show,
    announcement: a,
    close: () => {
      if (!a) return;
      setHidden(a.text);
      try {
        sessionStorage.setItem("axl-announcement-closed", a.text);
      } catch {
        /* ignore */
      }
    },
  };
}

/* ── Social links ────────────────────────────────────────── */

export function useSocialLinks() {
  const s = useSiteData()?.content.social;
  if (!s) return [];
  return (
    [
      ["instagram", "Instagram"],
      ["linkedin", "LinkedIn"],
      ["youtube", "YouTube"],
      ["facebook", "Facebook"],
      ["x", "X"],
    ] as const
  )
    .filter(([k]) => s[k])
    .map(([k, label]) => ({ key: k, label, href: s[k] }));
}
