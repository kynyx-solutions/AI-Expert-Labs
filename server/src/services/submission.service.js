import { query, toApi } from "../config/db.js";
import { sendSubmissionEmails } from "./mail.service.js";
import { upsertContact } from "./contacts.service.js";

const clip = (v, n) => String(v ?? "").trim().slice(0, n);

/**
 * Saves a form submission, links it to a contact, then tries to send the notification and
 * auto-reply emails. If email fails the submission is still saved, with `emailSent: false`.
 */
export const createSubmission = async (payload) => {
  const email = clip(payload.email, 200).toLowerCase();
  const contactId =
    payload.formType === "newsletter"
      ? null
      : await upsertContact({ name: payload.name, email, phone: payload.phone, company: payload.company }).catch((err) => {
          console.error("[submission.service] contact upsert failed:", err.message);
          return null;
        });

  const { rows } = await query(
    `insert into submissions (form_type, name, email, phone, company, subject, message, source, contact_id, ip, user_agent)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     returning *`,
    [
      payload.formType,
      clip(payload.name, 200),
      email,
      clip(payload.phone, 40),
      clip(payload.company, 200),
      clip(payload.subject, 300),
      clip(payload.message, 5000),
      clip(payload.source, 200),
      contactId,
      clip(payload.ip, 100),
      clip(payload.userAgent, 500),
    ]
  );
  const submission = toApi(rows[0]);

  try {
    await sendSubmissionEmails(submission);
    submission.emailSent = true;
  } catch (err) {
    console.error("[submission.service] Failed to send email:", err.message);
    submission.emailSent = false;
  }
  await query("update submissions set email_sent = $2 where id = $1", [submission.id, submission.emailSent]);

  return submission;
};

export default { createSubmission };
