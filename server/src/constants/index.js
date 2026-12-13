// Allowed values, shared by validators and services. Keep in step with server/db/schema.sql.

export const FORM_TYPES = ["contact", "consultation", "free-consultation", "enrollment", "newsletter"];

// Lead pipeline stages, in board order.
export const SUBMISSION_STATUSES = ["new", "contacted", "qualified", "proposal", "won", "lost", "spam"];
export const ENROLLMENT_STATUSES = ["new", "contacted", "confirmed", "cancelled"];

export const BATCH_TYPES = ["Regular", "Weekend"];

export const PROFILES = ["Student", "Working professional", "MSME owner", "Teacher / educator", "Job seeker"];

// Our verification number, printed at the foot of the certificate, e.g. AXL/2026/0001
export const CERTIFICATE_ID_REGEX = /^[A-Z]{2,6}\/\d{4}\/\d{3,}$/;

// Printed in English and Hindi on the "conduct" lines of the NSIC certificate.
export const CONDUCT = {
  Excellent: "उत्कृष्ट",
  "Very Good": "बहुत अच्छा",
  Good: "अच्छा",
  Satisfactory: "संतोषजनक",
};
