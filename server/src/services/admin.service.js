import { query, toApi, httpError, UUID_RE, mapDbError } from "../config/db.js";
import { ENROLLMENT_STATUSES, SUBMISSION_STATUSES } from "../constants/index.js";
import { upsertContact } from "./contacts.service.js";
import { toCsv } from "../utils/csv.js";

export { toCsv };

export { ENROLLMENT_STATUSES, SUBMISSION_STATUSES };

const TZ = "Asia/Kolkata";

/**
 * Dashboard groups for website forms. Every form posts to /api/submissions;
 * these map a group to the form_type/source the form sends.
 */
export const SUBMISSION_CATEGORIES = {
  contact: "s.form_type = 'contact'",
  consultation: "s.form_type = 'consultation' and s.source = 'consultation-page'",
  callback: "s.form_type = 'free-consultation'",
  assistant: "s.form_type = 'consultation' and s.source = 'xpert-assistant'",
  enquiry: "s.form_type = 'consultation' and s.source not in ('consultation-page', 'xpert-assistant')",
  manual: "s.form_type = 'manual'",
};

/** Collects where-clauses and their parameters. */
class Where {
  constructor() {
    this.parts = [];
    this.params = [];
  }
  add(sql, ...values) {
    // `?` placeholders become $1, $2, … in order.
    const text = sql.replace(/\?/g, () => {
      this.params.push(values.shift());
      return `$${this.params.length}`;
    });
    this.parts.push(`(${text})`);
    return this;
  }
  get sql() {
    return this.parts.length ? `where ${this.parts.join(" and ")}` : "";
  }
  next() {
    return `$${this.params.length + 1}`;
  }
}

const likeTerm = (q) => {
  const term = String(q || "").trim().slice(0, 100);
  return term ? `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
};

const isDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

const addDateRange = (w, column, from, to) => {
  if (isDay(from)) w.add(`${column} >= (?::date)::timestamp at time zone '${TZ}'`, from);
  if (isDay(to)) w.add(`${column} < (?::date + 1)::timestamp at time zone '${TZ}'`, to);
};

const paging = (page, limit) => {
  const l = Math.min(Math.max(Number(limit) || 25, 1), 200);
  const p = Math.max(Number(page) || 1, 1);
  return { page: p, limit: l, offset: (p - 1) * l };
};

const notFound = (what = "Record") => httpError(404, `${what} not found.`);
const checkId = (id, what) => {
  if (!UUID_RE.test(String(id))) throw notFound(what);
};

/* ── Leads (website form submissions) ────────────────────── */

export const submissionWhere = ({ category, status, q, from, to, contactId, followUp } = {}) => {
  const w = new Where();
  if (SUBMISSION_CATEGORIES[category]) w.add(SUBMISSION_CATEGORIES[category]);
  if (SUBMISSION_STATUSES.includes(status)) w.add("s.status = ?", status);
  else if (status === "open") w.add("s.status not in ('won', 'lost', 'spam')");
  const term = likeTerm(q);
  if (term) w.add("concat_ws(' ', s.name, s.email, s.phone, s.company, s.subject, s.message, s.next_action) ilike ?", term);
  addDateRange(w, "s.created_at", from, to);
  if (UUID_RE.test(String(contactId || ""))) w.add("s.contact_id = ?", contactId);
  if (followUp === "due") w.add(`s.follow_up_on <= (now() at time zone '${TZ}')::date and s.status not in ('won', 'lost', 'spam')`);
  return w;
};

const SUBMISSION_COLS = `s.id, s.form_type, s.name, s.email, s.phone, s.company, s.subject, s.message, s.source, s.status,
  s.next_action, s.follow_up_on, s.value, s.notes, s.email_sent, s.contact_id, s.created_at, s.updated_at`;

export const listSubmissionsAdmin = async (filters = {}) => {
  const { page, limit, offset } = paging(filters.page, filters.limit);
  const w = submissionWhere(filters);
  const order = filters.sort === "follow_up" ? "s.follow_up_on asc nulls last, s.created_at desc" : "s.created_at desc";
  const [items, total] = await Promise.all([
    query(`select ${SUBMISSION_COLS} from submissions s ${w.sql} order by ${order} limit ${limit} offset ${offset}`, w.params),
    query(`select count(*)::int as n from submissions s ${w.sql}`, w.params),
  ]);
  return { items: items.rows.map(toApi), total: total.rows[0].n, page, limit };
};

export const getSubmission = async (id) => {
  checkId(id);
  const { rows } = await query(`select ${SUBMISSION_COLS} from submissions s where s.id = $1`, [id]);
  if (!rows[0]) throw notFound();
  return toApi(rows[0]);
};

const text = (v, n = 2000) => String(v ?? "").trim().slice(0, n);
const bad = (m) => httpError(400, m);

/** Builds `col = $n` pairs from the allowed fields present in body. */
const updates = (body, spec) => {
  const sets = [];
  const params = [];
  for (const [field, [column, parse]] of Object.entries(spec)) {
    if (body[field] === undefined) continue;
    params.push(parse(body[field]));
    sets.push(`${column} = $${params.length}`);
  }
  if (!sets.length) throw bad("Nothing to update.");
  return { sets, params };
};

const oneOf = (list, label) => (v) => {
  if (!list.includes(v)) throw bad(`${label} must be one of: ${list.join(", ")}.`);
  return v;
};
const dayOrNull = (v) => {
  if (v === null || v === "") return null;
  if (!isDay(v)) throw bad("Dates must be YYYY-MM-DD.");
  return v;
};
const moneyOrNull = (v) => {
  if (v === null || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw bad("Amounts must be positive numbers.");
  return n;
};
const required = (label, n) => (v) => {
  const s = text(v, n);
  if (!s) throw bad(`${label} is required.`);
  return s;
};

const SUBMISSION_UPDATE = {
  status: ["status", oneOf(SUBMISSION_STATUSES, "Status")],
  notes: ["notes", (v) => text(v, 5000)],
  nextAction: ["next_action", (v) => text(v, 300)],
  followUpOn: ["follow_up_on", dayOrNull],
  value: ["value", moneyOrNull],
  name: ["name", required("Name", 200)],
  email: ["email", (v) => text(v, 200).toLowerCase()],
  phone: ["phone", (v) => text(v, 40)],
  company: ["company", (v) => text(v, 200)],
  subject: ["subject", (v) => text(v, 300)],
};

export const updateSubmission = async (id, body) => {
  checkId(id);
  const { sets, params } = updates(body, SUBMISSION_UPDATE);
  params.push(id);
  const { rows } = await query(
    `update submissions s set ${sets.join(", ")} where s.id = $${params.length} returning ${SUBMISSION_COLS}`,
    params
  );
  if (!rows[0]) throw notFound();
  return toApi(rows[0]);
};

/** A lead added by hand from the dashboard (a phone call, a walk-in, a referral). */
export const createLead = async (body = {}) => {
  const name = required("Name", 200)(body.name);
  const email = text(body.email, 200).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw bad("Email is not valid.");
  const phone = text(body.phone, 40);
  if (!email && !phone) throw bad("Add an email or a phone number.");
  const status = body.status ? oneOf(SUBMISSION_STATUSES, "Status")(body.status) : "new";
  const contactId = email ? await upsertContact({ name, email, phone, company: body.company }) : null;
  const { rows } = await query(
    `insert into submissions (form_type, name, email, phone, company, subject, message, source, status, next_action, follow_up_on, value, contact_id)
     values ('manual', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     returning id`,
    [
      name, email, phone, text(body.company, 200), text(body.subject, 300), text(body.message, 5000),
      text(body.source, 200) || "Added by admin", status, text(body.nextAction, 300), dayOrNull(body.followUpOn ?? null),
      moneyOrNull(body.value ?? null), contactId,
    ]
  );
  return getSubmission(rows[0].id);
};

export const deleteSubmission = async (id) => {
  checkId(id);
  const { rowCount } = await query("delete from submissions where id = $1", [id]);
  if (!rowCount) throw notFound();
};

/** Counts per pipeline stage, for the board header. */
export const pipelineCounts = async () => {
  const { rows } = await query(
    "select status, count(*)::int as n, coalesce(sum(value), 0)::float as value from submissions group by status"
  );
  return Object.fromEntries(SUBMISSION_STATUSES.map((s) => {
    const r = rows.find((x) => x.status === s);
    return [s, { count: r?.n || 0, value: r?.value || 0 }];
  }));
};

/* ── Enrollments ─────────────────────────────────────────── */

export const enrollmentWhere = ({ requestType, status, q, from, to, contactId } = {}) => {
  const w = new Where();
  if (["program", "custom"].includes(requestType)) w.add("e.request_type = ?", requestType);
  if (ENROLLMENT_STATUSES.includes(status)) w.add("e.status = ?", status);
  const term = likeTerm(q);
  if (term) w.add("concat_ws(' ', e.enrollment_id, e.name, e.email, e.phone, e.program, e.organization) ilike ?", term);
  addDateRange(w, "e.created_at", from, to);
  if (UUID_RE.test(String(contactId || ""))) w.add("e.contact_id = ?", contactId);
  return w;
};

const ENROLLMENT_COLS = `e.id, e.enrollment_id, e.request_type, e.program, e.program_slug, e.custom_topic, e.custom_details,
  e.batch_type, e.name, e.guardian_name, e.phone, e.email, e.profile, e.organization, e.gstin, e.photo_type, e.status,
  e.notes, e.email_sent, e.contact_id, e.created_at, e.updated_at`;

export const listEnrollmentsAdmin = async (filters = {}) => {
  const { page, limit, offset } = paging(filters.page, filters.limit);
  const w = enrollmentWhere(filters);
  const [items, total] = await Promise.all([
    query(`select ${ENROLLMENT_COLS} from enrollments e ${w.sql} order by e.created_at desc limit ${limit} offset ${offset}`, w.params),
    query(`select count(*)::int as n from enrollments e ${w.sql}`, w.params),
  ]);
  return { items: items.rows.map(toApi), total: total.rows[0].n, page, limit };
};

export const getEnrollment = async (id) => {
  checkId(id);
  const { rows } = await query(
    `select ${ENROLLMENT_COLS},
       (select coalesce(json_agg(json_build_object('batchId', b.id, 'code', b.code, 'program', b.program, 'status', b.status,
          'startDate', b.start_date, 'memberId', m.id, 'fee', m.fee, 'paid', m.paid)), '[]')
        from batch_members m join batches b on b.id = m.batch_id where m.enrollment_id = e.id) as batches
     from enrollments e where e.id = $1`,
    [id]
  );
  if (!rows[0]) throw notFound();
  return toApi(rows[0]);
};

const ENROLLMENT_UPDATE = {
  status: ["status", oneOf(ENROLLMENT_STATUSES, "Status")],
  notes: ["notes", (v) => text(v, 5000)],
};

export const updateEnrollment = async (id, body) => {
  checkId(id);
  const { sets, params } = updates(body, ENROLLMENT_UPDATE);
  params.push(id);
  const { rows } = await query(
    `update enrollments e set ${sets.join(", ")} where e.id = $${params.length} returning ${ENROLLMENT_COLS}`,
    params
  );
  if (!rows[0]) throw notFound();
  return toApi(rows[0]);
};

export const deleteEnrollment = async (id) => {
  checkId(id);
  const { rowCount } = await query("delete from enrollments where id = $1", [id]);
  if (!rowCount) throw notFound();
};

/* ── Overview ────────────────────────────────────────────── */

const startOfTodayIst = `(date_trunc('day', now() at time zone '${TZ}') at time zone '${TZ}')`;

/** Numbers for the overview page. */
export const getStats = async () => {
  const categoryCounts = Object.entries(SUBMISSION_CATEGORIES)
    .map(([key, cond]) => `'${key}', json_build_object('total', count(*) filter (where ${cond}), 'new', count(*) filter (where (${cond}) and s.status = 'new'))`)
    .join(", ");

  const [subs, enrolls, certs, days, recent, followUps] = await Promise.all([
    query(
      `select json_build_object(${categoryCounts}) as categories,
         count(*) filter (where s.created_at >= ${startOfTodayIst})::int as today,
         count(*) filter (where s.status not in ('won', 'lost', 'spam'))::int as open,
         count(*) filter (where s.status = 'won')::int as won
       from submissions s`
    ),
    query(
      `select count(*)::int as total, count(*) filter (where status = 'new')::int as new,
         count(*) filter (where request_type = 'custom')::int as custom,
         count(*) filter (where created_at >= ${startOfTodayIst})::int as today
       from enrollments`
    ),
    query("select count(*)::int as total, count(*) filter (where not revoked)::int as active from certificates"),
    query(
      `with d as (
         select to_char(g, 'YYYY-MM-DD') as day
         from generate_series((now() at time zone '${TZ}')::date - 13, (now() at time zone '${TZ}')::date, interval '1 day') g
       )
       select d.day as date,
         (select count(*)::int from submissions where to_char(created_at at time zone '${TZ}', 'YYYY-MM-DD') = d.day) as enquiries,
         (select count(*)::int from enrollments where to_char(created_at at time zone '${TZ}', 'YYYY-MM-DD') = d.day) as enrollments
       from d order by d.day`
    ),
    query(
      `(select 'submission' as kind, id, name, email, form_type as label, source, status, created_at from submissions
         order by created_at desc limit 8)
       union all
       (select 'enrollment', id, name, email, enrollment_id, program, status, created_at from enrollments
         order by created_at desc limit 8)
       order by created_at desc limit 8`
    ),
    query(
      `select id, name, email, phone, status, next_action, follow_up_on from submissions
       where follow_up_on <= (now() at time zone '${TZ}')::date and status not in ('won', 'lost', 'spam')
       order by follow_up_on asc limit 8`
    ),
  ]);

  const s = subs.rows[0];
  const categories = Object.fromEntries(
    Object.entries(s.categories).map(([k, v]) => [k, { total: Number(v.total), new: Number(v.new) }])
  );

  return {
    submissions: categories,
    leads: { open: s.open, won: s.won },
    enrollments: { total: enrolls.rows[0].total, new: enrolls.rows[0].new, custom: enrolls.rows[0].custom },
    certificates: certs.rows[0],
    today: { enquiries: s.today, enrollments: enrolls.rows[0].today },
    days: days.rows,
    recent: recent.rows.map((r) => ({ ...toApi(r), id: r.id })),
    followUps: followUps.rows.map(toApi),
  };
};

/* ── CSV export ─────────────────────────────────────────── */

export const exportSubmissionsCsv = async (filters) => {
  const w = submissionWhere(filters);
  const { rows } = await query(`select ${SUBMISSION_COLS} from submissions s ${w.sql} order by s.created_at desc limit 10000`, w.params);
  return toCsv(
    [
      ["Date", (r) => r.created_at],
      ["Form", (r) => r.form_type],
      ["Page", (r) => r.source],
      ["Stage", (r) => r.status],
      ["Name", (r) => r.name],
      ["Email", (r) => r.email],
      ["Phone", (r) => r.phone],
      ["Company", (r) => r.company],
      ["Subject", (r) => r.subject],
      ["Message", (r) => r.message],
      ["Next action", (r) => r.next_action],
      ["Follow up on", (r) => r.follow_up_on],
      ["Value", (r) => r.value],
      ["Notes", (r) => r.notes],
    ],
    rows
  );
};

export const exportEnrollmentsCsv = async (filters) => {
  const w = enrollmentWhere(filters);
  const { rows } = await query(`select ${ENROLLMENT_COLS} from enrollments e ${w.sql} order by e.created_at desc limit 10000`, w.params);
  return toCsv(
    [
      ["Date", (r) => r.created_at],
      ["Enrollment ID", (r) => r.enrollment_id],
      ["Type", (r) => r.request_type],
      ["Program", (r) => r.program],
      ["Batch", (r) => r.batch_type],
      ["Status", (r) => r.status],
      ["Name", (r) => r.name],
      ["Father's / mother's name", (r) => r.guardian_name],
      ["Phone", (r) => r.phone],
      ["Email", (r) => r.email],
      ["Profile", (r) => r.profile],
      ["Organisation", (r) => r.organization],
      ["GSTIN", (r) => r.gstin],
      ["Custom details", (r) => r.custom_details],
      ["Notes", (r) => r.notes],
    ],
    rows
  );
};

/* ── Certificates ────────────────────────────────────────── */

const CERT_COLS = `c.id, c.certificate_id, c.serial_no, c.name, c.guardian_name, c.email, c.program, c.hours, c.grade, c.conduct,
  c.centre, c.photo_type, c.enrollment_id, c.contact_id, c.from_date, c.to_date, c.issued_at, c.revoked, c.created_at, c.updated_at`;

export const listCertificatesAdmin = async ({ q, page, limit, contactId } = {}) => {
  const p = paging(page, limit);
  const w = new Where();
  const term = likeTerm(q);
  if (term) w.add("concat_ws(' ', c.certificate_id, c.name, c.email, c.program, c.enrollment_id) ilike ?", term);
  if (UUID_RE.test(String(contactId || ""))) w.add("c.contact_id = ?", contactId);
  const [items, total] = await Promise.all([
    query(`select ${CERT_COLS} from certificates c ${w.sql} order by c.issued_at desc limit ${p.limit} offset ${p.offset}`, w.params),
    query(`select count(*)::int as n from certificates c ${w.sql}`, w.params),
  ]);
  return { items: items.rows.map(toApi), total: total.rows[0].n, page: p.page, limit: p.limit };
};

export const setCertificateRevoked = async (id, revoked) => {
  checkId(id, "Certificate");
  try {
    const { rows } = await query(`update certificates c set revoked = $2 where c.id = $1 returning ${CERT_COLS}`, [id, Boolean(revoked)]);
    if (!rows[0]) throw notFound("Certificate");
    return toApi(rows[0]);
  } catch (err) {
    throw mapDbError(err);
  }
};
