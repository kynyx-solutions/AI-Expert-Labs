export type FormType = "contact" | "consultation" | "free-consultation" | "enrollment" | "newsletter";

export interface SubmissionPayload {
  formType: FormType;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject?: string;
  message?: string;
  source?: string;
}

// Same origin by default: the API is served under /api by Vercel and by the Vite dev server.
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export async function submitForm(payload: SubmissionPayload) {
  const res = await fetch(`${API_URL}/api/submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || "Failed to submit form. Please try again.");
  }

  return data;
}

/** Submits the /enroll form (multipart, so it can carry the photo). Returns the new enrollment ID. */
export async function submitEnrollment(form: FormData): Promise<{ enrollmentId: string; emailSent?: boolean }> {
  const res = await fetch(`${API_URL}/api/enrollments`, { method: "POST", body: form });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || "Enrollment failed. Please try again.");
  }

  return data.data;
}

export interface VerifiedCertificate {
  certificateId: string;
  serialNo: string;
  name: string;
  program: string;
  hours?: number;
  grade?: string;
  conduct?: string;
  fromDate?: string;
  toDate?: string;
  issuedAt: string;
  revoked: boolean;
}

/** Returns the certificate, or null if no certificate has this number. */
export async function verifyCertificate(id: string): Promise<VerifiedCertificate | null> {
  const res = await fetch(`${API_URL}/api/certificates/verify?id=${encodeURIComponent(id)}`);

  if (res.status === 404) return null;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || "Verification is unavailable right now. Please try again.");
  }

  return data.data;
}
