// One-time copy of the old MongoDB data (submissions, enrollments, certificates) into Postgres.
//
//   cd server
//   npm i mongodb --no-save
//   MONGODB_URI="mongodb+srv://…" DATABASE_URL="postgres://…" node scripts/migrate-from-mongo.js
//
// Run `npm run db:setup` first. Safe to run again: records already copied (same Mongo _id) are skipped.
import env from "../src/config/env.js";
import { getPool } from "../src/config/db.js";
import { upsertContact } from "../src/services/contacts.service.js";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri || !env.databaseUrl) {
  console.error("Set both MONGODB_URI and DATABASE_URL.");
  process.exit(1);
}

let MongoClient;
try {
  ({ MongoClient } = await import("mongodb"));
} catch {
  console.error("Install the MongoDB driver first: npm i mongodb --no-save");
  process.exit(1);
}

const pool = getPool();
const mongo = new MongoClient(mongoUri);
await mongo.connect();
const db = mongo.db();

// Remember which Mongo documents were copied, so a second run skips them.
await pool.query("create table if not exists mongo_import (mongo_id text primary key, target text not null)");
await pool.query("alter table mongo_import enable row level security");
const done = async (id) => (await pool.query("select 1 from mongo_import where mongo_id = $1", [String(id)])).rowCount > 0;
const mark = (id, target) => pool.query("insert into mongo_import (mongo_id, target) values ($1, $2) on conflict do nothing", [String(id), target]);

const s = (v) => (v === undefined || v === null ? "" : String(v));
const bin = (v) => (v ? Buffer.from(v.buffer ?? v) : null);
const contact = (name, email, phone, company) => (email ? upsertContact({ name, email, phone, company }, pool) : null);

const counts = { submissions: 0, enrollments: 0, certificates: 0, skipped: 0 };

for await (const d of db.collection("submissions").find()) {
  if (await done(d._id)) { counts.skipped += 1; continue; }
  // The old system had new / contacted / closed. "closed" becomes "won"; the note keeps the original.
  const status = d.status === "closed" ? "won" : d.status === "contacted" ? "contacted" : "new";
  const notes = d.status === "closed" ? `${s(d.notes)}${d.notes ? "\n" : ""}[Marked "closed" in the old system]` : s(d.notes);
  const contactId = d.formType === "newsletter" ? null : await contact(d.name, d.email, d.phone, d.company);
  await pool.query(
    `insert into submissions (form_type, name, email, phone, company, subject, message, source, status, notes, email_sent,
       contact_id, ip, user_agent, created_at, updated_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
    [s(d.formType), s(d.name) || "Unknown", s(d.email).toLowerCase(), s(d.phone), s(d.company), s(d.subject), s(d.message),
     s(d.source), status, notes, Boolean(d.emailSent), contactId, s(d.ip), s(d.userAgent), d.createdAt || new Date(),
     d.updatedAt || d.createdAt || new Date()]
  );
  await mark(d._id, "submissions");
  counts.submissions += 1;
}

for await (const d of db.collection("enrollments").find()) {
  if (await done(d._id)) { counts.skipped += 1; continue; }
  const contactId = await contact(d.name, d.email, d.phone, d.organization);
  await pool.query(
    `insert into enrollments (enrollment_id, request_type, program, program_slug, custom_topic, custom_details, batch_type, name,
       guardian_name, phone, email, profile, organization, gstin, photo_data, photo_type, status, notes, email_sent, contact_id,
       ip, user_agent, created_at, updated_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
     on conflict (enrollment_id) do nothing`,
    [s(d.enrollmentId), d.requestType === "custom" ? "custom" : "program", s(d.program), s(d.programSlug), s(d.customTopic),
     s(d.customDetails), d.batchType === "Weekend" ? "Weekend" : "Regular", s(d.name), s(d.guardianName), s(d.phone),
     s(d.email).toLowerCase(), s(d.profile) || "Student", s(d.organization), s(d.gstin), bin(d.photo?.data),
     d.photo?.data ? s(d.photo.contentType) : null, s(d.status) || "new", s(d.notes), Boolean(d.emailSent), contactId,
     s(d.ip), s(d.userAgent), d.createdAt || new Date(), d.updatedAt || d.createdAt || new Date()]
  );
  await mark(d._id, "enrollments");
  counts.enrollments += 1;
}

for await (const d of db.collection("certificates").find()) {
  if (await done(d._id)) { counts.skipped += 1; continue; }
  const contactId = await contact(d.name, d.email);
  await pool.query(
    `insert into certificates (certificate_id, serial_no, name, guardian_name, email, program, hours, grade, conduct, centre,
       photo_data, photo_type, enrollment_id, contact_id, from_date, to_date, issued_at, revoked, created_at, updated_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
     on conflict (certificate_id) do nothing`,
    [s(d.certificateId).toUpperCase(), s(d.serialNo), s(d.name), s(d.guardianName), s(d.email).toLowerCase(), s(d.program),
     d.hours ?? null, s(d.grade), s(d.conduct) || "Good", s(d.centre) || "bodhgaya", bin(d.photo?.data),
     d.photo?.data ? s(d.photo.contentType) : null, s(d.enrollmentId), contactId, d.fromDate || null, d.toDate || null,
     d.issuedAt || d.createdAt || new Date(), Boolean(d.revoked), d.createdAt || new Date(), d.updatedAt || d.createdAt || new Date()]
  );
  await mark(d._id, "certificates");
  counts.certificates += 1;
}

console.log("[migrate] Copied:", counts);
await mongo.close();
await pool.end();
