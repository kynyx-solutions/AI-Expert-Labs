import { query, toApi, httpError, UUID_RE, mapDbError } from "../config/db.js";

const text = (v, n = 300) => String(v ?? "").trim().slice(0, n);
const bad = (m) => httpError(400, m);
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const isUrl = (v) => v === "" || /^(https?:\/\/|\/|mailto:|tel:)/i.test(v);

/* ── Media (images for the blog) ─────────────────────────── */

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export const saveMedia = async (file, alt = "") => {
  if (!file) throw bad("Choose an image.");
  if (!IMAGE_TYPES.includes(file.mimetype)) throw bad("Images must be JPG, PNG, WebP or GIF.");
  const { rows } = await query(
    "insert into media (filename, content_type, size, data, alt) values ($1, $2, $3, $4, $5) returning id, filename, content_type, size, alt, created_at",
    [text(file.originalname, 200), file.mimetype, file.size, file.buffer, text(alt, 200)]
  );
  return { ...toApi(rows[0]), url: `/api/media/${rows[0].id}` };
};

export const getMedia = async (id) => {
  if (!UUID_RE.test(String(id))) return null;
  const { rows } = await query("select content_type, data from media where id = $1", [id]);
  return rows[0] || null;
};

export const listMedia = async () => {
  const { rows } = await query("select id, filename, content_type, size, alt, created_at from media order by created_at desc limit 200");
  return rows.map((r) => ({ ...toApi(r), url: `/api/media/${r.id}` }));
};

export const deleteMedia = async (id) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Image not found.");
  const { rowCount } = await query("delete from media where id = $1", [id]);
  if (!rowCount) throw httpError(404, "Image not found.");
};

/* ── Blog ────────────────────────────────────────────────── */

export const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const POST_LIST_COLS = `p.id, p.slug, p.title, p.excerpt, p.cover_media_id, p.author, p.tags, p.status, p.published_at,
  p.seo_title, p.seo_description, p.focus_keyword, p.created_at, p.updated_at,
  array_length(regexp_split_to_array(trim(p.content), '\\s+'), 1) as words`;

const withCover = (r) => ({ ...toApi(r), coverUrl: r.cover_media_id ? `/api/media/${r.cover_media_id}` : "" });

export const listPostsAdmin = async ({ status, q } = {}) => {
  const where = [];
  const params = [];
  if (["draft", "published"].includes(status)) {
    params.push(status);
    where.push(`p.status = $${params.length}`);
  }
  const term = text(q, 100);
  if (term) {
    params.push(`%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
    where.push(`concat_ws(' ', p.title, p.excerpt, p.slug) ilike $${params.length}`);
  }
  const { rows } = await query(
    `select ${POST_LIST_COLS} from blog_posts p ${where.length ? `where ${where.join(" and ")}` : ""} order by coalesce(p.published_at, p.updated_at) desc`,
    params
  );
  return rows.map(withCover);
};

export const getPostAdmin = async (id) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Post not found.");
  const { rows } = await query("select * from blog_posts where id = $1", [id]);
  if (!rows[0]) throw httpError(404, "Post not found.");
  return withCover(rows[0]);
};

const postFields = (body) => {
  const title = text(body.title, 200);
  if (!title) throw bad("Give the post a title.");
  const slug = text(body.slug, 80) || slugify(title);
  if (!SLUG_RE.test(slug)) throw bad("The URL can only use lowercase letters, numbers and dashes.");
  const status = body.status === "published" ? "published" : "draft";
  const cover = body.coverMediaId && UUID_RE.test(String(body.coverMediaId)) ? body.coverMediaId : null;
  const tags = [...new Set((Array.isArray(body.tags) ? body.tags : String(body.tags ?? "").split(",")).map((t) => text(t, 40)).filter(Boolean))].slice(0, 10);
  let publishedAt = body.publishedAt && !Number.isNaN(Date.parse(body.publishedAt)) ? new Date(body.publishedAt).toISOString() : null;
  return {
    title,
    slug,
    status,
    excerpt: text(body.excerpt, 400),
    content: String(body.content ?? "").slice(0, 200_000),
    cover_media_id: cover,
    author: text(body.author, 100) || "AIxperts Labs",
    tags,
    seo_title: text(body.seoTitle, 120),
    seo_description: text(body.seoDescription, 300),
    focus_keyword: text(body.focusKeyword, 100),
    published_at: publishedAt,
  };
};

const DUP_SLUG = { unique: "Another post already uses this URL. Change the URL slug." };

export const createPost = async (body = {}) => {
  const f = postFields(body);
  if (f.status === "published" && !f.published_at) f.published_at = new Date().toISOString();
  const cols = Object.keys(f);
  try {
    const { rows } = await query(
      `insert into blog_posts (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) returning id`,
      cols.map((c) => f[c])
    );
    return getPostAdmin(rows[0].id);
  } catch (err) {
    throw mapDbError(err, DUP_SLUG);
  }
};

export const updatePost = async (id, body = {}) => {
  const current = await getPostAdmin(id);
  const f = postFields(body);
  // First publish stamps the date; going back to draft keeps it so re-publishing doesn't jump the post to the top.
  if (f.status === "published" && !f.published_at) f.published_at = current.publishedAt || new Date().toISOString();
  if (f.status === "draft" && !f.published_at) f.published_at = current.publishedAt || null;
  const cols = Object.keys(f);
  try {
    await query(`update blog_posts set ${cols.map((c, i) => `${c} = $${i + 1}`).join(", ")} where id = $${cols.length + 1}`, [
      ...cols.map((c) => f[c]),
      id,
    ]);
  } catch (err) {
    throw mapDbError(err, DUP_SLUG);
  }
  return getPostAdmin(id);
};

export const deletePost = async (id) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Post not found.");
  const { rowCount } = await query("delete from blog_posts where id = $1", [id]);
  if (!rowCount) throw httpError(404, "Post not found.");
};

/* Public blog: only published posts whose date has come. */
const LIVE = "p.status = 'published' and p.published_at <= now()";

export const listPublishedPosts = async ({ tag, page, limit } = {}) => {
  const l = Math.min(Math.max(Number(limit) || 12, 1), 50);
  const p = Math.max(Number(page) || 1, 1);
  const params = [];
  let extra = "";
  if (tag) {
    params.push(text(tag, 40));
    extra = ` and $1 = any(p.tags)`;
  }
  const [items, total] = await Promise.all([
    query(
      `select p.slug, p.title, p.excerpt, p.cover_media_id, p.author, p.tags, p.published_at,
         array_length(regexp_split_to_array(trim(p.content), '\\s+'), 1) as words
       from blog_posts p where ${LIVE}${extra} order by p.published_at desc limit ${l} offset ${(p - 1) * l}`,
      params
    ),
    query(`select count(*)::int as n from blog_posts p where ${LIVE}${extra}`, params),
  ]);
  return { items: items.rows.map(withCover), total: total.rows[0].n, page: p, limit: l };
};

export const getPublishedPost = async (slug) => {
  if (!SLUG_RE.test(String(slug))) return null;
  const { rows } = await query(
    `select p.slug, p.title, p.excerpt, p.content, p.cover_media_id, p.author, p.tags, p.published_at, p.updated_at,
       p.seo_title, p.seo_description
     from blog_posts p where p.slug = $1 and ${LIVE}`,
    [slug]
  );
  if (!rows[0]) return null;
  const more = await query(
    `select p.slug, p.title, p.excerpt, p.cover_media_id, p.published_at from blog_posts p
     where ${LIVE} and p.slug <> $1 order by p.published_at desc limit 3`,
    [slug]
  );
  return { ...withCover(rows[0]), more: more.rows.map(withCover) };
};

export const publishedSlugs = async () => {
  const { rows } = await query(`select p.slug, p.updated_at from blog_posts p where ${LIVE} order by p.published_at desc`);
  return rows;
};

/* ── Website content blocks ──────────────────────────────── */

/**
 * Each block's shape. Empty values mean "use the website's built-in text", so the site
 * keeps working with an empty database.
 */
const CONTENT_SPEC = {
  contact: {
    email: [200, "email"],
    phone: [40, "text"],
    whatsapp: [20, "digits"],
    address: [300, "text"],
    hours: [120, "text"],
  },
  social: {
    instagram: [300, "url"],
    linkedin: [300, "url"],
    youtube: [300, "url"],
    facebook: [300, "url"],
    x: [300, "url"],
  },
  announcement: {
    enabled: [0, "bool"],
    text: [160, "text"],
    linkLabel: [40, "text"],
    linkUrl: [300, "url"],
  },
};
export const CONTENT_KEYS = Object.keys(CONTENT_SPEC);

const cleanBlock = (key, body = {}) => {
  const spec = CONTENT_SPEC[key];
  if (!spec) throw httpError(404, "Unknown content block.");
  const out = {};
  for (const [field, [max, kind]] of Object.entries(spec)) {
    const v = body[field];
    if (kind === "bool") {
      out[field] = Boolean(v);
      continue;
    }
    const s = text(v, max);
    if (kind === "email" && s && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw bad("Email is not valid.");
    if (kind === "url" && !isUrl(s)) throw bad(`${field}: links must start with https:// or /`);
    if (kind === "digits" && s && !/^\d{10,15}$/.test(s.replace(/\D/g, ""))) throw bad("WhatsApp number: 10 to 15 digits, with country code.");
    out[field] = kind === "digits" ? s.replace(/\D/g, "") : s;
  }
  if (key === "announcement" && out.enabled && !out.text) throw bad("Write the announcement text, or turn it off.");
  return out;
};

export const getContent = async () => {
  const { rows } = await query("select key, value, updated_at from site_content");
  const out = {};
  for (const key of CONTENT_KEYS) {
    const r = rows.find((x) => x.key === key);
    out[key] = { ...cleanBlock(key, {}), ...(r?.value || {}), updatedAt: r?.updated_at || null };
  }
  return out;
};

export const saveContent = async (key, body) => {
  const value = cleanBlock(key, body);
  await query("insert into site_content (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [
    key,
    JSON.stringify(value),
  ]);
  return (await getContent())[key];
};

/* ── SEO overrides and keywords ──────────────────────────── */

const PATH_RE = /^\/[a-z0-9\-/]*$/;

export const listSeoPages = async () => {
  const { rows } = await query("select * from seo_pages order by path");
  return rows.map(toApi);
};

export const saveSeoPage = async (body = {}) => {
  const path = text(body.path, 200).replace(/\/+$/, "") || "/";
  if (!PATH_RE.test(path)) throw bad("Page path must start with / and use lowercase letters, numbers and dashes.");
  const value = {
    title: text(body.title, 120),
    description: text(body.description, 300),
    og_image: text(body.ogImage, 300),
    noindex: Boolean(body.noindex),
  };
  if (!isUrl(value.og_image)) throw bad("Share image must be a link starting with https:// or /");
  // An override with nothing in it is the same as no override.
  if (!value.title && !value.description && !value.og_image && !value.noindex) {
    await query("delete from seo_pages where path = $1", [path]);
    return { path, removed: true };
  }
  const { rows } = await query(
    `insert into seo_pages (path, title, description, og_image, noindex) values ($1, $2, $3, $4, $5)
     on conflict (path) do update set title = excluded.title, description = excluded.description,
       og_image = excluded.og_image, noindex = excluded.noindex
     returning *`,
    [path, value.title, value.description, value.og_image, value.noindex]
  );
  return toApi(rows[0]);
};

export const deleteSeoPage = async (path) => {
  await query("delete from seo_pages where path = $1", [text(path, 200)]);
};

export const listKeywords = async () => {
  const { rows } = await query("select * from seo_keywords order by priority, keyword");
  return rows.map(toApi);
};

const keywordFields = (body) => {
  const keyword = text(body.keyword, 120).toLowerCase();
  if (!keyword) throw bad("Write the keyword.");
  const targetPath = text(body.targetPath, 200) || "/";
  if (!PATH_RE.test(targetPath)) throw bad("Target page must start with /");
  const priority = Number(body.priority) || 2;
  if (![1, 2, 3].includes(priority)) throw bad("Priority is 1, 2 or 3.");
  return [keyword, targetPath, priority, text(body.notes, 500)];
};

export const createKeyword = async (body = {}) => {
  const { rows } = await query(
    "insert into seo_keywords (keyword, target_path, priority, notes) values ($1, $2, $3, $4) returning *",
    keywordFields(body)
  );
  return toApi(rows[0]);
};

export const updateKeyword = async (id, body = {}) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Keyword not found.");
  const { rows } = await query(
    "update seo_keywords set keyword = $2, target_path = $3, priority = $4, notes = $5 where id = $1 returning *",
    [id, ...keywordFields(body)]
  );
  if (!rows[0]) throw httpError(404, "Keyword not found.");
  return toApi(rows[0]);
};

export const deleteKeyword = async (id) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Keyword not found.");
  await query("delete from seo_keywords where id = $1", [id]);
};

/** Everything the public site needs in one request: content blocks and SEO overrides. */
export const getPublicSite = async () => {
  const [content, seo] = await Promise.all([getContent(), query("select path, title, description, og_image, noindex from seo_pages")]);
  for (const block of Object.values(content)) delete block.updatedAt;
  return {
    content,
    seo: Object.fromEntries(seo.rows.map(({ path, ...r }) => [path, toApi(r)])),
  };
};
