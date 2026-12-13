import { randomUUID } from "node:crypto";
import { query, tx, toApi, httpError, UUID_RE, mapDbError } from "../config/db.js";
import { BATCH_TYPES } from "../constants/index.js";

const text = (v, n = 300) => String(v ?? "").trim().slice(0, n);
const bad = (m) => httpError(400, m);
const isDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const day = (v, label) => {
  if (v === null || v === undefined || v === "") return null;
  if (!isDay(v)) throw bad(`${label} must be a date (YYYY-MM-DD).`);
  return v;
};
const money = (v, label = "Amount") => {
  if (v === null || v === undefined || v === "") return 0;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw bad(`${label} must be a positive number.`);
  return Math.round(n * 100) / 100;
};
const checkId = (id, what = "Batch") => {
  if (!UUID_RE.test(String(id))) throw httpError(404, `${what} not found.`);
};

export const BATCH_STATUSES = ["planned", "running", "completed", "cancelled"];
export const MODES = ["Offline", "Online", "Hybrid"];
export const PAYMENT_MODES = ["UPI", "Cash", "Bank transfer", "Card", "Cheque", "Other"];

const SUMMARY = `
  (select count(*)::int from batch_members m where m.batch_id = b.id) as members,
  (select coalesce(sum(m.fee), 0)::float from batch_members m where m.batch_id = b.id) as fees_due,
  (select coalesce(sum(m.paid), 0)::float from batch_members m where m.batch_id = b.id) as fees_paid`;

export const listBatches = async ({ status, q } = {}) => {
  const where = [];
  const params = [];
  if (BATCH_STATUSES.includes(status)) {
    params.push(status);
    where.push(`b.status = $${params.length}`);
  }
  const term = text(q, 100);
  if (term) {
    params.push(`%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
    where.push(`concat_ws(' ', b.code, b.program, b.schedule) ilike $${params.length}`);
  }
  const { rows } = await query(
    `select b.*, ${SUMMARY} from batches b ${where.length ? `where ${where.join(" and ")}` : ""}
     order by case b.status when 'running' then 0 when 'planned' then 1 when 'completed' then 2 else 3 end, b.start_date desc nulls last`,
    params
  );
  const totals = await query(
    "select coalesce(sum(fee), 0)::float as due, coalesce(sum(paid), 0)::float as paid from batch_members"
  );
  return { items: rows.map(toApi), totals: totals.rows[0] };
};

export const getBatch = async (id) => {
  checkId(id);
  const { rows } = await query(`select b.*, ${SUMMARY} from batches b where b.id = $1`, [id]);
  if (!rows[0]) throw httpError(404, "Batch not found.");
  const members = await query(
    `select m.id, m.fee, m.paid, m.payments, m.created_at, e.id as enrollment_uuid, e.enrollment_id, e.name, e.email, e.phone,
       e.status as enrollment_status, e.contact_id
     from batch_members m join enrollments e on e.id = m.enrollment_id
     where m.batch_id = $1 order by e.name`,
    [id]
  );
  return { ...toApi(rows[0]), memberList: members.rows.map(toApi) };
};

const batchFields = (body, partial) => {
  const out = {};
  const set = (k, v) => {
    if (!partial || body[k] !== undefined) out[v[0]] = v[1](body[k]);
  };
  set("code", ["code", (v) => {
    const s = text(v, 40).toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9-]{1,39}$/.test(s)) throw bad("Batch code: letters, numbers and dashes, e.g. AIF-JAN26.");
    return s;
  }]);
  set("program", ["program", (v) => {
    const s = text(v, 200);
    if (!s) throw bad("Program is required.");
    return s;
  }]);
  if (body.programSlug !== undefined) out.program_slug = text(body.programSlug, 120);
  if (body.batchType !== undefined || !partial) {
    const t = body.batchType ?? "Regular";
    if (!BATCH_TYPES.includes(t)) throw bad("Batch type must be Regular or Weekend.");
    out.batch_type = t;
  }
  if (body.mode !== undefined) {
    if (!MODES.includes(body.mode)) throw bad(`Mode must be one of: ${MODES.join(", ")}.`);
    out.mode = body.mode;
  }
  if (body.status !== undefined) {
    if (!BATCH_STATUSES.includes(body.status)) throw bad(`Status must be one of: ${BATCH_STATUSES.join(", ")}.`);
    out.status = body.status;
  }
  if (body.startDate !== undefined) out.start_date = day(body.startDate, "Start date");
  if (body.endDate !== undefined) out.end_date = day(body.endDate, "End date");
  if (body.schedule !== undefined) out.schedule = text(body.schedule, 200);
  if (body.fee !== undefined) out.fee = money(body.fee, "Fee");
  if (body.seats !== undefined) {
    const n = body.seats === "" || body.seats === null ? null : Number(body.seats);
    if (n !== null && (!Number.isInteger(n) || n < 1)) throw bad("Seats must be a whole number.");
    out.seats = n;
  }
  if (body.notes !== undefined) out.notes = text(body.notes, 5000);
  return out;
};

const DUP = { unique: "A batch with this code already exists." };

export const createBatch = async (body = {}) => {
  const f = batchFields(body, false);
  const cols = Object.keys(f);
  try {
    const { rows } = await query(
      `insert into batches (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) returning id`,
      cols.map((c) => f[c])
    );
    return getBatch(rows[0].id);
  } catch (err) {
    throw mapDbError(err, DUP);
  }
};

export const updateBatch = async (id, body = {}) => {
  checkId(id);
  const f = batchFields(body, true);
  const cols = Object.keys(f);
  if (!cols.length) throw bad("Nothing to update.");
  try {
    const { rowCount } = await query(
      `update batches set ${cols.map((c, i) => `${c} = $${i + 1}`).join(", ")} where id = $${cols.length + 1}`,
      [...cols.map((c) => f[c]), id]
    );
    if (!rowCount) throw httpError(404, "Batch not found.");
  } catch (err) {
    throw mapDbError(err, DUP);
  }
  return getBatch(id);
};

export const deleteBatch = async (id) => {
  checkId(id);
  const { rowCount } = await query("delete from batches where id = $1", [id]);
  if (!rowCount) throw httpError(404, "Batch not found.");
};

/** Adds enrollments to a batch. The fee defaults to the batch fee; adding marks them confirmed. */
export const addMembers = async (batchId, { enrollmentIds = [], fee } = {}) => {
  checkId(batchId);
  const ids = [...new Set(enrollmentIds)].filter((x) => UUID_RE.test(String(x)));
  if (!ids.length) throw bad("Choose at least one enrollment.");
  await tx(async (db) => {
    const b = await db.query("select fee, seats from batches where id = $1", [batchId]);
    if (!b.rows[0]) throw httpError(404, "Batch not found.");
    const memberFee = fee === undefined || fee === "" ? Number(b.rows[0].fee) : money(fee, "Fee");
    await db.query(
      `insert into batch_members (batch_id, enrollment_id, fee)
       select $1, e.id, $3 from enrollments e where e.id = any($2::uuid[])
       on conflict (batch_id, enrollment_id) do nothing`,
      [batchId, ids, memberFee]
    );
    await db.query("update enrollments set status = 'confirmed' where id = any($1::uuid[]) and status in ('new', 'contacted')", [ids]);
  });
  return getBatch(batchId);
};

const loadMember = async (db, batchId, memberId) => {
  checkId(memberId, "Member");
  const { rows } = await db.query("select * from batch_members where id = $1 and batch_id = $2 for update", [memberId, batchId]);
  if (!rows[0]) throw httpError(404, "Member not found.");
  return rows[0];
};

export const updateMember = async (batchId, memberId, { fee } = {}) => {
  checkId(batchId);
  await tx(async (db) => {
    await loadMember(db, batchId, memberId);
    await db.query("update batch_members set fee = $2 where id = $1", [memberId, money(fee, "Fee")]);
  });
  return getBatch(batchId);
};

export const removeMember = async (batchId, memberId) => {
  checkId(batchId);
  checkId(memberId, "Member");
  const { rowCount } = await query("delete from batch_members where id = $1 and batch_id = $2", [memberId, batchId]);
  if (!rowCount) throw httpError(404, "Member not found.");
  return getBatch(batchId);
};

/** Records a payment; `paid` is always the sum of the payment list. */
export const addPayment = async (batchId, memberId, body = {}) => {
  checkId(batchId);
  const amount = money(body.amount);
  if (amount <= 0) throw bad("Enter the amount received.");
  const mode = body.mode || "UPI";
  if (!PAYMENT_MODES.includes(mode)) throw bad(`Payment mode must be one of: ${PAYMENT_MODES.join(", ")}.`);
  const payment = {
    id: randomUUID(),
    amount,
    date: day(body.date, "Date") || new Date().toISOString().slice(0, 10),
    mode,
    reference: text(body.reference, 100),
    note: text(body.note, 300),
  };
  await tx(async (db) => {
    const m = await loadMember(db, batchId, memberId);
    const payments = [...m.payments, payment];
    await db.query("update batch_members set payments = $2, paid = $3 where id = $1", [
      memberId,
      JSON.stringify(payments),
      payments.reduce((n, p) => n + Number(p.amount), 0),
    ]);
  });
  return getBatch(batchId);
};

export const deletePayment = async (batchId, memberId, paymentId) => {
  checkId(batchId);
  await tx(async (db) => {
    const m = await loadMember(db, batchId, memberId);
    const payments = m.payments.filter((p) => p.id !== paymentId);
    if (payments.length === m.payments.length) throw httpError(404, "Payment not found.");
    await db.query("update batch_members set payments = $2, paid = $3 where id = $1", [
      memberId,
      JSON.stringify(payments),
      payments.reduce((n, p) => n + Number(p.amount), 0),
    ]);
  });
  return getBatch(batchId);
};
