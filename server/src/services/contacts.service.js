import { query, toApi, httpError, UUID_RE, mapDbError } from "../config/db.js";
import { toCsv } from "../utils/csv.js";

const text = (v, n = 300) => String(v ?? "").trim().slice(0, n);
const bad = (m) => httpError(400, m);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const tagsOf = (v) =>
  [...new Set((Array.isArray(v) ? v : String(v ?? "").split(",")).map((t) => text(t, 40).toLowerCase()).filter(Boolean))].slice(0, 20);

const likeTerm = (q) => {
  const term = String(q || "").trim().slice(0, 100);
  return term ? `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
};

/** Contacts with how many enquiries, enrollments and certificates each has. */
export const listContacts = async ({ q, tag, kind, page, limit } = {}) => {
  const l = Math.min(Math.max(Number(limit) || 25, 1), 200);
  const p = Math.max(Number(page) || 1, 1);
  const where = [];
  const params = [];
  const term = likeTerm(q);
  if (term) {
    params.push(term);
    where.push(`concat_ws(' ', c.name, c.email, c.phone, c.company, c.city) ilike $${params.length}`);
  }
  if (tag) {
    params.push(text(tag, 40).toLowerCase());
    where.push(`$${params.length} = any(c.tags)`);
  }
  if (["person", "company"].includes(kind)) {
    params.push(kind);
    where.push(`c.kind = $${params.length}`);
  }
  const w = where.length ? `where ${where.join(" and ")}` : "";
  const [items, total, tags] = await Promise.all([
    query(
      `select c.*,
         (select count(*)::int from submissions s where s.contact_id = c.id) as enquiries,
         (select count(*)::int from enrollments e where e.contact_id = c.id) as enrollments,
         (select count(*)::int from certificates x where x.contact_id = c.id) as certificates,
         greatest(c.updated_at,
           (select max(created_at) from submissions s where s.contact_id = c.id),
           (select max(created_at) from enrollments e where e.contact_id = c.id)) as last_activity
       from contacts c ${w}
       order by last_activity desc nulls last
       limit ${l} offset ${(p - 1) * l}`,
      params
    ),
    query(`select count(*)::int as n from contacts c ${w}`, params),
    query("select distinct unnest(tags) as tag from contacts order by 1"),
  ]);
  return { items: items.rows.map(toApi), total: total.rows[0].n, page: p, limit: l, tags: tags.rows.map((r) => r.tag) };
};

/** One contact with everything linked to it, newest first. */
export const getContact = async (id) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Contact not found.");
  const { rows } = await query("select * from contacts where id = $1", [id]);
  if (!rows[0]) throw httpError(404, "Contact not found.");
  const [subs, enrolls, certs, msgs, batches] = await Promise.all([
    query(
      "select id, form_type, source, subject, message, status, value, follow_up_on, created_at from submissions where contact_id = $1 order by created_at desc",
      [id]
    ),
    query(
      "select id, enrollment_id, request_type, program, batch_type, status, created_at from enrollments where contact_id = $1 order by created_at desc",
      [id]
    ),
    query("select id, certificate_id, program, issued_at, revoked from certificates where contact_id = $1 order by issued_at desc", [id]),
    query("select id, channel, subject, body, status, created_at from messages where contact_id = $1 order by created_at desc limit 50", [id]),
    query(
      `select b.id, b.code, b.program, b.status, m.fee, m.paid from batch_members m
       join batches b on b.id = m.batch_id join enrollments e on e.id = m.enrollment_id
       where e.contact_id = $1 order by b.start_date desc nulls last`,
      [id]
    ),
  ]);
  return {
    ...toApi(rows[0]),
    submissions: subs.rows.map(toApi),
    enrollments: enrolls.rows.map(toApi),
    certificates: certs.rows.map(toApi),
    messages: msgs.rows.map(toApi),
    batches: batches.rows.map(toApi),
  };
};

const fields = (body, partial) => {
  const out = {};
  if (!partial || body.name !== undefined) {
    out.name = text(body.name, 200);
    if (!out.name) throw bad("Name is required.");
  }
  if (body.email !== undefined) {
    const e = text(body.email, 200).toLowerCase();
    if (e && !EMAIL_RE.test(e)) throw bad("Email is not valid.");
    out.email = e || null;
  }
  for (const k of ["phone", "company", "city"]) if (body[k] !== undefined) out[k] = text(body[k], 200);
  if (body.notes !== undefined) out.notes = text(body.notes, 5000);
  if (body.tags !== undefined) out.tags = tagsOf(body.tags);
  if (body.kind !== undefined) {
    if (!["person", "company"].includes(body.kind)) throw bad("Kind must be person or company.");
    out.kind = body.kind;
  }
  return out;
};

const DUP = { unique: "Another contact already has this email." };

export const createContact = async (body = {}) => {
  const f = fields(body, false);
  const cols = Object.keys(f);
  try {
    const { rows } = await query(
      `insert into contacts (${cols.map((c) => c).join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) returning id`,
      cols.map((c) => f[c])
    );
    return getContact(rows[0].id);
  } catch (err) {
    throw mapDbError(err, DUP);
  }
};

export const updateContact = async (id, body = {}) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Contact not found.");
  const f = fields(body, true);
  const cols = Object.keys(f);
  if (!cols.length) throw bad("Nothing to update.");
  try {
    const { rowCount } = await query(
      `update contacts set ${cols.map((c, i) => `${c} = $${i + 1}`).join(", ")} where id = $${cols.length + 1}`,
      [...cols.map((c) => f[c]), id]
    );
    if (!rowCount) throw httpError(404, "Contact not found.");
  } catch (err) {
    throw mapDbError(err, DUP);
  }
  return getContact(id);
};

/** Deletes the contact only; its enquiries and enrollments stay, unlinked. */
export const deleteContact = async (id) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Contact not found.");
  const { rowCount } = await query("delete from contacts where id = $1", [id]);
  if (!rowCount) throw httpError(404, "Contact not found.");
};

export const exportContactsCsv = async () => {
  const { rows } = await query("select * from contacts order by created_at desc limit 20000");
  return toCsv(
    [
      ["Added", (r) => r.created_at],
      ["Type", (r) => r.kind],
      ["Name", (r) => r.name],
      ["Email", (r) => r.email],
      ["Phone", (r) => r.phone],
      ["Company", (r) => r.company],
      ["City", (r) => r.city],
      ["Tags", (r) => r.tags.join(", ")],
      ["Notes", (r) => r.notes],
    ],
    rows
  );
};

/**
 * Finds or creates the contact for this email and returns its id, filling in phone and
 * company when the contact has none yet. Returns null when there is no email.
 * `db` is the pool or a transaction client.
 */
export const upsertContact = async ({ name, email, phone = "", company = "" }, db = { query }) => {
  const e = String(email || "").trim().toLowerCase();
  if (!e) return null;
  const { rows } = await db.query(
    `insert into contacts (name, email, phone, company)
     values ($1, $2, $3, $4)
     on conflict (lower(email)) where email is not null and email <> ''
     do update set
       phone = case when contacts.phone = '' then excluded.phone else contacts.phone end,
       company = case when contacts.company = '' then excluded.company else contacts.company end,
       updated_at = now()
     returning id`,
    [String(name || e).trim() || e, e, String(phone || "").trim(), String(company || "").trim()]
  );
  return rows[0].id;
};

