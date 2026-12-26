import { query, toApi, httpError, UUID_RE, mapDbError } from "../config/db.js";
import { slugify } from "./website.service.js";

const text = (v, n = 300) => String(v ?? "").trim().slice(0, n);
const bad = (m) => httpError(400, m);
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const CAPABILITIES = ["voice-ai", "agentic-ai", "llm-apps", "generative-ai", "software"];
export const LAB_STAGES = ["research", "pilot", "live"];

const withCover = (r) => ({ ...toApi(r), coverUrl: r.cover_media_id ? `/api/media/${r.cover_media_id}` : "" });

/* ── Case studies ────────────────────────────────────────── */

const caseFields = (body) => {
  const title = text(body.title, 200);
  if (!title) throw bad("Write the headline result, e.g. what changed for the client.");
  const slug = text(body.slug, 80) || slugify(title);
  if (!SLUG_RE.test(slug)) throw bad("The URL can only use lowercase letters, numbers and dashes.");
  const capability = CAPABILITIES.includes(body.capability) ? body.capability : "software";
  const metrics = (Array.isArray(body.metrics) ? body.metrics : [])
    .map((m) => ({ value: text(m?.value, 24), label: text(m?.label, 80) }))
    .filter((m) => m.value || m.label)
    .slice(0, 4);
  if (metrics.some((m) => !m.value || !m.label)) throw bad("Each result needs both a number and what it measures.");
  const stack = [
    ...new Set((Array.isArray(body.stack) ? body.stack : String(body.stack ?? "").split(",")).map((t) => text(t, 40)).filter(Boolean)),
  ].slice(0, 12);
  const cover = body.coverMediaId && UUID_RE.test(String(body.coverMediaId)) ? body.coverMediaId : null;
  const publishedAt = body.publishedAt && !Number.isNaN(Date.parse(body.publishedAt)) ? new Date(body.publishedAt).toISOString() : null;
  return {
    title,
    slug,
    client: text(body.client, 120),
    sector: text(body.sector, 80),
    capability,
    summary: text(body.summary, 400),
    challenge: text(body.challenge, 2000),
    solution: text(body.solution, 2000),
    content: String(body.content ?? "").slice(0, 100_000),
    metrics: JSON.stringify(metrics),
    stack,
    quote: text(body.quote, 600),
    quote_author: text(body.quoteAuthor, 100),
    quote_role: text(body.quoteRole, 120),
    cover_media_id: cover,
    featured: Boolean(body.featured),
    sort_order: Math.max(-999, Math.min(999, Math.round(Number(body.sortOrder) || 0))),
    status: body.status === "published" ? "published" : "draft",
    published_at: publishedAt,
    seo_title: text(body.seoTitle, 120),
    seo_description: text(body.seoDescription, 300),
  };
};

const DUP_SLUG = { unique: "Another case study already uses this URL. Change the URL slug." };

export const listCasesAdmin = async () => {
  const { rows } = await query(
    `select id, slug, title, client, sector, capability, summary, metrics, cover_media_id, featured, sort_order, status,
       published_at, created_at, updated_at
     from case_studies order by featured desc, sort_order, coalesce(published_at, updated_at) desc`
  );
  return rows.map(withCover);
};

export const getCaseAdmin = async (id) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Case study not found.");
  const { rows } = await query("select * from case_studies where id = $1", [id]);
  if (!rows[0]) throw httpError(404, "Case study not found.");
  return withCover(rows[0]);
};

export const createCase = async (body = {}) => {
  const f = caseFields(body);
  if (f.status === "published" && !f.published_at) f.published_at = new Date().toISOString();
  const cols = Object.keys(f);
  try {
    const { rows } = await query(
      `insert into case_studies (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) returning id`,
      cols.map((c) => f[c])
    );
    return getCaseAdmin(rows[0].id);
  } catch (err) {
    throw mapDbError(err, DUP_SLUG);
  }
};

export const updateCase = async (id, body = {}) => {
  const current = await getCaseAdmin(id);
  const f = caseFields(body);
  if (!f.published_at) f.published_at = current.publishedAt || (f.status === "published" ? new Date().toISOString() : null);
  const cols = Object.keys(f);
  try {
    await query(`update case_studies set ${cols.map((c, i) => `${c} = $${i + 1}`).join(", ")} where id = $${cols.length + 1}`, [
      ...cols.map((c) => f[c]),
      id,
    ]);
  } catch (err) {
    throw mapDbError(err, DUP_SLUG);
  }
  return getCaseAdmin(id);
};

export const deleteCase = async (id) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Case study not found.");
  const { rowCount } = await query("delete from case_studies where id = $1", [id]);
  if (!rowCount) throw httpError(404, "Case study not found.");
};

const LIVE = "c.status = 'published' and c.published_at <= now()";
const PUBLIC_LIST = `c.slug, c.title, c.client, c.sector, c.capability, c.summary, c.metrics, c.stack, c.quote, c.quote_author,
  c.quote_role, c.cover_media_id, c.featured, c.published_at`;

export const listPublishedCases = async ({ capability } = {}) => {
  const params = [];
  let extra = "";
  if (CAPABILITIES.includes(capability)) {
    params.push(capability);
    extra = " and c.capability = $1";
  }
  const { rows } = await query(
    `select ${PUBLIC_LIST} from case_studies c where ${LIVE}${extra} order by c.featured desc, c.sort_order, c.published_at desc limit 100`,
    params
  );
  return rows.map(withCover);
};

export const getPublishedCase = async (slug) => {
  if (!SLUG_RE.test(String(slug))) return null;
  const { rows } = await query(
    `select ${PUBLIC_LIST}, c.challenge, c.solution, c.content, c.seo_title, c.seo_description, c.updated_at
     from case_studies c where c.slug = $1 and ${LIVE}`,
    [slug]
  );
  if (!rows[0]) return null;
  const more = await query(
    `select ${PUBLIC_LIST} from case_studies c where ${LIVE} and c.slug <> $1
     order by (c.capability = $2) desc, c.featured desc, c.published_at desc limit 3`,
    [slug, rows[0].capability]
  );
  return { ...withCover(rows[0]), more: more.rows.map(withCover) };
};

export const publishedCaseSlugs = async () => {
  const { rows } = await query(`select c.slug, c.updated_at from case_studies c where ${LIVE} order by c.published_at desc`);
  return rows;
};

/* ── Lab ─────────────────────────────────────────────────── */

const labFields = (body) => {
  const title = text(body.title, 160);
  if (!title) throw bad("Give the experiment a name.");
  const link = text(body.link, 300);
  if (link && !/^(https?:\/\/|\/)/i.test(link)) throw bad("Links must start with https:// or /");
  return {
    title,
    summary: text(body.summary, 400),
    stage: LAB_STAGES.includes(body.stage) ? body.stage : "research",
    capability: CAPABILITIES.includes(body.capability) ? body.capability : "software",
    link,
    visible: body.visible !== false,
    sort_order: Math.max(-999, Math.min(999, Math.round(Number(body.sortOrder) || 0))),
  };
};

export const listLabAdmin = async () => {
  const { rows } = await query("select * from lab_items order by sort_order, created_at desc");
  return rows.map(toApi);
};

export const createLab = async (body = {}) => {
  const f = labFields(body);
  const cols = Object.keys(f);
  const { rows } = await query(
    `insert into lab_items (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) returning *`,
    cols.map((c) => f[c])
  );
  return toApi(rows[0]);
};

export const updateLab = async (id, body = {}) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Experiment not found.");
  const f = labFields(body);
  const cols = Object.keys(f);
  const { rows } = await query(
    `update lab_items set ${cols.map((c, i) => `${c} = $${i + 1}`).join(", ")} where id = $${cols.length + 1} returning *`,
    [...cols.map((c) => f[c]), id]
  );
  if (!rows[0]) throw httpError(404, "Experiment not found.");
  return toApi(rows[0]);
};

export const deleteLab = async (id) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Experiment not found.");
  const { rowCount } = await query("delete from lab_items where id = $1", [id]);
  if (!rowCount) throw httpError(404, "Experiment not found.");
};

export const listPublicLab = async () => {
  const { rows } = await query(
    "select id, title, summary, stage, capability, link from lab_items where visible order by sort_order, created_at desc limit 50"
  );
  return rows.map(toApi);
};
