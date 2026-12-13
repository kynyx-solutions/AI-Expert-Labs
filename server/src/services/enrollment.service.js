import { randomInt } from "node:crypto";
import { query } from "../config/db.js";
import { toApi } from "../config/db.js";
import { sendEnrollmentEmails } from "./mail.service.js";
import { upsertContact } from "./contacts.service.js";

// AXL-ENR-… for a listed program, AXL-REQ-… for a custom course request.
const newEnrollmentId = (requestType) => `AXL-${requestType === "custom" ? "REQ" : "ENR"}-${randomInt(10000, 100000)}`;

const COLUMNS = [
  "request_type", "program", "program_slug", "custom_topic", "custom_details", "batch_type", "name", "guardian_name",
  "phone", "email", "profile", "organization", "gstin", "ip", "user_agent",
];
const FIELDS = [
  "requestType", "program", "programSlug", "customTopic", "customDetails", "batchType", "name", "guardianName",
  "phone", "email", "profile", "organization", "gstin", "ip", "userAgent",
];

/**
 * Saves the enrollment under a fresh ID (retrying on the rare collision), then emails the
 * team and the learner. If email fails, the enrollment is still saved and `emailSent` is false.
 */
export const createEnrollment = async (payload, photo) => {
  const data = { ...payload, email: String(payload.email || "").trim().toLowerCase(), gstin: String(payload.gstin || "").toUpperCase() };
  const contactId = await upsertContact({ name: data.name, email: data.email, phone: data.phone, company: data.organization }).catch(
    (err) => {
      console.error("[enrollment.service] contact upsert failed:", err.message);
      return null;
    }
  );

  const values = FIELDS.map((f) => String(data[f] ?? ""));
  const cols = [...COLUMNS, "photo_data", "photo_type", "contact_id", "enrollment_id"];
  const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");

  let row;
  for (let attempt = 0; !row; attempt += 1) {
    try {
      const { rows } = await query(`insert into enrollments (${cols.join(", ")}) values (${placeholders}) returning *`, [
        ...values,
        photo?.data ?? null,
        photo?.contentType ?? null,
        contactId,
        newEnrollmentId(data.requestType),
      ]);
      row = rows[0];
    } catch (err) {
      if (err.code !== "23505" || !/enrollment_id/.test(err.constraint || "") || attempt >= 4) throw err;
    }
  }
  const enrollment = toApi(row);

  try {
    await sendEnrollmentEmails(enrollment, photo);
    enrollment.emailSent = true;
  } catch (err) {
    console.error("[enrollment.service] Failed to send email:", err.message);
    enrollment.emailSent = false;
  }
  await query("update enrollments set email_sent = $2 where id = $1", [enrollment.id, enrollment.emailSent]);

  return enrollment;
};

/** The learner's photo as { data, contentType }, by public enrollment ID (AXL-ENR-…). */
export const getEnrollmentPhoto = async (enrollmentId) => {
  const { rows } = await query("select photo_data, photo_type from enrollments where enrollment_id = $1", [String(enrollmentId)]);
  const r = rows[0];
  return r?.photo_data ? { data: r.photo_data, contentType: r.photo_type } : null;
};

export default { createEnrollment, getEnrollmentPhoto };
