import { query, toApi, mapDbError } from "../config/db.js";
import { CERTIFICATE_ID_REGEX, CONDUCT } from "../constants/index.js";
import { CENTRE_IDS } from "../config/centres.js";
import { getEnrollmentPhoto } from "./enrollment.service.js";
import { upsertContact } from "./contacts.service.js";

export const normalizeCertificateId = (id = "") => String(id).trim().toUpperCase();

/** Fields safe to show to anyone who has the certificate number. */
export const toPublic = (c) => ({
  certificateId: c.certificateId,
  serialNo: c.serialNo,
  name: c.name,
  program: c.program,
  hours: c.hours,
  grade: c.grade,
  conduct: c.conduct,
  fromDate: c.fromDate,
  toDate: c.toDate,
  issuedAt: c.issuedAt,
  revoked: c.revoked,
});

export const findCertificate = async (id) => {
  const { rows } = await query("select * from certificates where certificate_id = $1", [normalizeCertificateId(id)]);
  return rows[0] ? toApi(rows[0]) : null;
};

const bad = (message) => Object.assign(new Error(message), { status: 400 });
const text = (v) => String(v ?? "").trim();
const dateOrNull = (v) => (v && !Number.isNaN(Date.parse(v)) ? v : null);

/**
 * Issues a certificate. Uses the uploaded photo if there is one, otherwise the photo from
 * the learner's enrollment (when `enrollmentId` is given).
 */
export const createCertificate = async (payload, uploadedPhoto) => {
  const certificateId = normalizeCertificateId(payload.certificateId);
  if (!CERTIFICATE_ID_REGEX.test(certificateId)) throw bad("Certificate number must look like AXL/2026/001.");
  for (const [key, label] of [["serialNo", "Serial number"], ["name", "Name"], ["guardianName", "Father's / mother's name"], ["email", "Email"], ["program", "Program"]]) {
    if (!text(payload[key])) throw bad(`${label} is required.`);
  }
  const conduct = text(payload.conduct) || "Good";
  if (!CONDUCT[conduct]) throw bad(`Conduct must be one of: ${Object.keys(CONDUCT).join(", ")}.`);
  const centre = text(payload.centre) || CENTRE_IDS[0];
  if (!CENTRE_IDS.includes(centre)) throw bad("Unknown centre.");
  const hours = text(payload.hours) === "" ? null : Number(payload.hours);
  if (hours !== null && (!Number.isFinite(hours) || hours < 0)) throw bad("Hours must be a positive number.");

  let photo = uploadedPhoto;
  const enrollmentId = text(payload.enrollmentId);
  if (!photo && enrollmentId) photo = await getEnrollmentPhoto(enrollmentId);

  const email = text(payload.email).toLowerCase();
  const contactId = await upsertContact({ name: payload.name, email }).catch(() => null);

  try {
    const { rows } = await query(
      `insert into certificates (certificate_id, serial_no, name, guardian_name, email, program, hours, grade, conduct, centre,
         photo_data, photo_type, enrollment_id, contact_id, from_date, to_date, issued_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, coalesce($17::timestamptz, now()))
       returning *`,
      [
        certificateId, text(payload.serialNo), text(payload.name), text(payload.guardianName), email, text(payload.program),
        hours, text(payload.grade), conduct, centre, photo?.data ?? null, photo?.contentType ?? null, enrollmentId, contactId,
        dateOrNull(payload.fromDate), dateOrNull(payload.toDate), dateOrNull(payload.issuedAt),
      ]
    );
    return toApi(rows[0]);
  } catch (err) {
    throw mapDbError(err, { unique: "A certificate with this number already exists." });
  }
};

export default { findCertificate, createCertificate, toPublic, normalizeCertificateId };
