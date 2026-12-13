import { query, toApi, httpError, UUID_RE } from "../config/db.js";
import { sendPlainEmail } from "./mail.service.js";
import { getBusiness, getNotifications } from "./settings.service.js";

const text = (v, n = 300) => String(v ?? "").trim().slice(0, n);
const bad = (m) => httpError(400, m);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CHANNELS = ["email", "whatsapp"];

/* ── Templates ───────────────────────────────────────────── */

/** Placeholders a template can use, shown in the editor. */
export const PLACEHOLDERS = [
  ["name", "Recipient's name"],
  ["firstName", "First name"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["program", "Program"],
  ["enrollmentId", "Enrollment ID"],
  ["batchCode", "Batch code"],
  ["batchStart", "Batch start date"],
  ["schedule", "Batch schedule"],
  ["fee", "Fee"],
  ["paid", "Amount paid"],
  ["balance", "Balance due"],
  ["certificateId", "Certificate number"],
  ["business", "Business name"],
  ["upiId", "UPI ID"],
  ["signature", "Signature"],
];

export const listTemplates = async () => {
  const { rows } = await query("select * from message_templates order by channel, name");
  return rows.map(toApi);
};

const templateFields = (body) => {
  const name = text(body.name, 120);
  if (!name) throw bad("Give the template a name.");
  const channel = body.channel || "email";
  if (!CHANNELS.includes(channel)) throw bad("Channel must be email or WhatsApp.");
  const msg = text(body.body, 5000);
  if (!msg) throw bad("Write the message.");
  const subject = text(body.subject, 200);
  if (channel === "email" && !subject) throw bad("Email templates need a subject.");
  return { name, channel, subject: channel === "email" ? subject : "", body: msg };
};

export const createTemplate = async (body = {}) => {
  const f = templateFields(body);
  const { rows } = await query(
    "insert into message_templates (name, channel, subject, body) values ($1, $2, $3, $4) returning *",
    [f.name, f.channel, f.subject, f.body]
  );
  return toApi(rows[0]);
};

export const updateTemplate = async (id, body = {}) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Template not found.");
  const f = templateFields(body);
  const { rows } = await query(
    "update message_templates set name = $2, channel = $3, subject = $4, body = $5 where id = $1 returning *",
    [id, f.name, f.channel, f.subject, f.body]
  );
  if (!rows[0]) throw httpError(404, "Template not found.");
  return toApi(rows[0]);
};

export const deleteTemplate = async (id) => {
  if (!UUID_RE.test(String(id))) throw httpError(404, "Template not found.");
  const { rowCount } = await query("delete from message_templates where id = $1", [id]);
  if (!rowCount) throw httpError(404, "Template not found.");
};

/* ── Recipients and placeholder values ───────────────────── */

const inr = (n) => (n === null || n === undefined || n === "" ? "" : `₹${Number(n).toLocaleString("en-IN")}`);
const longDay = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "");

/**
 * Resolves who a message is for. A recipient is one of
 *   { contactId } | { submissionId } | { enrollmentId (uuid) } | { memberId, batchId } | { name, email, phone }
 * and comes back as { name, email, phone, contactId, relatedType, relatedId, vars }.
 */
export const resolveRecipient = async (r = {}) => {
  const vars = {};
  let base = null;
  let related = { type: "", id: "" };

  if (UUID_RE.test(String(r.memberId || ""))) {
    const { rows } = await query(
      `select e.name, e.email, e.phone, e.contact_id, e.enrollment_id, e.program, m.fee, m.paid,
         b.id as batch_id, b.code, b.start_date, b.schedule, b.program as batch_program
       from batch_members m join enrollments e on e.id = m.enrollment_id join batches b on b.id = m.batch_id
       where m.id = $1`,
      [r.memberId]
    );
    const x = rows[0];
    if (!x) throw httpError(404, "Batch member not found.");
    base = x;
    Object.assign(vars, {
      program: x.batch_program || x.program,
      enrollmentId: x.enrollment_id,
      batchCode: x.code,
      batchStart: longDay(x.start_date),
      schedule: x.schedule,
      fee: inr(x.fee),
      paid: inr(x.paid),
      balance: inr(Math.max(0, Number(x.fee) - Number(x.paid))),
    });
    related = { type: "batch_member", id: r.memberId, batchId: x.batch_id };
  } else if (UUID_RE.test(String(r.enrollmentId || ""))) {
    const { rows } = await query(
      `select e.name, e.email, e.phone, e.contact_id, e.enrollment_id, e.program,
         (select certificate_id from certificates c where c.enrollment_id = e.enrollment_id and not revoked order by issued_at desc limit 1) as certificate_id
       from enrollments e where e.id = $1`,
      [r.enrollmentId]
    );
    const x = rows[0];
    if (!x) throw httpError(404, "Enrollment not found.");
    base = x;
    Object.assign(vars, { program: x.program, enrollmentId: x.enrollment_id, certificateId: x.certificate_id || "" });
    related = { type: "enrollment", id: r.enrollmentId };
  } else if (UUID_RE.test(String(r.submissionId || ""))) {
    const { rows } = await query("select name, email, phone, contact_id, subject from submissions where id = $1", [r.submissionId]);
    if (!rows[0]) throw httpError(404, "Enquiry not found.");
    base = rows[0];
    related = { type: "submission", id: r.submissionId };
  } else if (UUID_RE.test(String(r.contactId || ""))) {
    const { rows } = await query("select name, email, phone, id as contact_id from contacts where id = $1", [r.contactId]);
    if (!rows[0]) throw httpError(404, "Contact not found.");
    base = rows[0];
    related = { type: "contact", id: r.contactId };
  } else {
    base = { name: text(r.name, 200), email: text(r.email, 200).toLowerCase(), phone: text(r.phone, 40), contact_id: null };
  }

  const name = base.name || "";
  return {
    name,
    email: base.email || "",
    phone: base.phone || "",
    contactId: base.contact_id || null,
    related,
    vars: { name, firstName: name.split(/\s+/)[0] || "", email: base.email || "", phone: base.phone || "", ...vars },
  };
};

/** Replaces {{placeholder}}; unknown placeholders become empty. */
export const fill = (template, vars) =>
  String(template || "")
    // Amounts already include ₹, so "₹{{balance}}" would print "₹₹5,000".
    .replace(/₹\s*(\{\{\s*(fee|paid|balance)\s*\}\})/g, "$1")
    .replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => (vars[k] ?? "").toString());

const businessVars = async () => {
  const b = await getBusiness();
  return { business: b.name, upiId: b.upiId, signature: b.signature };
};

/** What the message will say for this recipient, without sending. */
export const previewMessage = async ({ recipient, subject, body }) => {
  const to = await resolveRecipient(recipient);
  const vars = { ...(await businessVars()), ...to.vars };
  return { to: { name: to.name, email: to.email, phone: to.phone }, subject: fill(subject, vars), body: fill(body, vars) };
};

const logMessage = (m) =>
  query(
    `insert into messages (channel, to_name, to_email, to_phone, subject, body, status, error, contact_id, related_type, related_id,
       template_id, batch_id)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) returning *`,
    [
      m.channel, m.name, m.email, m.phone, m.subject, m.body, m.status, m.error || "", m.contactId, m.related.type,
      String(m.related.id || ""), UUID_RE.test(String(m.templateId || "")) ? m.templateId : null,
      UUID_RE.test(String(m.related.batchId || "")) ? m.related.batchId : null,
    ]
  ).then(({ rows }) => toApi(rows[0]));

/**
 * Sends one message.
 * - email: sent now through Resend.
 * - whatsapp: WhatsApp has no free sending API, so this logs it and returns a wa.me link
 *   with the text filled in; the admin's browser opens it and they press send.
 */
export const sendMessage = async ({ channel = "email", recipient, subject = "", body = "", templateId } = {}) => {
  if (!CHANNELS.includes(channel)) throw bad("Channel must be email or WhatsApp.");
  if (!text(body, 5000)) throw bad("Write the message.");
  const to = await resolveRecipient(recipient);
  const vars = { ...(await businessVars()), ...to.vars };
  const msg = { channel, ...to, subject: text(fill(subject, vars), 200), body: fill(body, vars).slice(0, 5000), templateId };

  if (channel === "whatsapp") {
    const digits = to.phone.replace(/\D/g, "");
    if (digits.length < 10) throw bad(`${to.name || "This person"} has no valid phone number.`);
    const number = digits.length === 10 ? `91${digits}` : digits;
    const logged = await logMessage({ ...msg, status: "sent" });
    return { ...logged, link: `https://wa.me/${number}?text=${encodeURIComponent(msg.body)}` };
  }

  if (!EMAIL_RE.test(to.email)) throw bad(`${to.name || "This person"} has no valid email.`);
  if (!msg.subject) throw bad("Add a subject.");
  try {
    const { replyTo } = await getNotifications();
    await sendPlainEmail({ to: to.email, subject: msg.subject, body: msg.body, replyTo: replyTo || undefined });
    return await logMessage({ ...msg, status: "sent" });
  } catch (err) {
    const logged = await logMessage({ ...msg, status: "failed", error: err.message.slice(0, 300) });
    throw Object.assign(httpError(502, `Email not sent: ${err.message}`), { logged });
  }
};

/** Emails every member of a batch (or only those with a balance). One log row per person. */
export const sendToBatch = async (batchId, { subject, body, templateId, onlyWithBalance } = {}) => {
  if (!UUID_RE.test(String(batchId))) throw httpError(404, "Batch not found.");
  const { rows } = await query(
    `select id from batch_members where batch_id = $1 ${onlyWithBalance ? "and fee > paid" : ""}`,
    [batchId]
  );
  if (!rows.length) throw bad(onlyWithBalance ? "Nobody in this batch has a balance due." : "This batch has no members yet.");
  const results = { sent: 0, failed: 0, errors: [] };
  for (const { id } of rows) {
    try {
      await sendMessage({ channel: "email", recipient: { memberId: id }, subject, body, templateId });
      results.sent += 1;
    } catch (err) {
      results.failed += 1;
      results.errors.push(err.message);
    }
  }
  return results;
};

export const listMessages = async ({ channel, status, q, contactId, page, limit } = {}) => {
  const l = Math.min(Math.max(Number(limit) || 30, 1), 200);
  const p = Math.max(Number(page) || 1, 1);
  const where = [];
  const params = [];
  const add = (sql, v) => {
    params.push(v);
    where.push(sql.replace("?", `$${params.length}`));
  };
  if (CHANNELS.includes(channel)) add("channel = ?", channel);
  if (["sent", "failed"].includes(status)) add("status = ?", status);
  if (UUID_RE.test(String(contactId || ""))) add("contact_id = ?", contactId);
  const term = text(q, 100);
  if (term) add("concat_ws(' ', to_name, to_email, to_phone, subject, body) ilike ?", `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
  const w = where.length ? `where ${where.join(" and ")}` : "";
  const [items, total] = await Promise.all([
    query(`select * from messages ${w} order by created_at desc limit ${l} offset ${(p - 1) * l}`, params),
    query(`select count(*)::int as n from messages ${w}`, params),
  ]);
  return { items: items.rows.map(toApi), total: total.rows[0].n, page: p, limit: l };
};
