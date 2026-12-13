import env from "../config/env.js";
import {
  adminLoginConfigured,
  checkAdminCredentials,
  issueAdminToken,
} from "../services/adminSession.service.js";
import {
  createLead,
  pipelineCounts,
  deleteEnrollment,
  deleteSubmission,
  exportEnrollmentsCsv,
  exportSubmissionsCsv,
  getEnrollment,
  getStats,
  getSubmission,
  listCertificatesAdmin,
  listEnrollmentsAdmin,
  listSubmissionsAdmin,
  setCertificateRevoked,
  updateEnrollment,
  updateSubmission,
} from "../services/admin.service.js";
import { getEnrollmentPhoto } from "../services/enrollment.service.js";
import { exportContactsCsv } from "../services/contacts.service.js";
import { clearFails, recordFail, tooManyFails } from "../services/loginLimiter.service.js";

const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};

export const login = wrap(async (req, res) => {
  if (!adminLoginConfigured()) {
    return res.status(503).json({
      success: false,
      message: "Admin login is not set up on the server (ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SESSION_SECRET of 32+ characters).",
    });
  }
  if (await tooManyFails(req.ip)) {
    return res.status(429).json({ success: false, message: "Too many attempts. Try again in 15 minutes." });
  }

  const { email, password } = req.body || {};
  if (!(await checkAdminCredentials(email, password))) {
    await recordFail(req.ip);
    return res.status(401).json({ success: false, message: "Email or password is incorrect." });
  }

  await clearFails(req.ip);
  const { token, expiresAt } = issueAdminToken();
  res.json({ success: true, data: { token, expiresAt, email: env.adminEmail } });
});

export const me = (req, res) => res.json({ success: true, data: { email: req.admin?.sub || "api-key", expiresAt: req.admin?.exp } });

export const stats = wrap(async (req, res) => res.json({ success: true, data: await getStats() }));

export const submissions = wrap(async (req, res) => res.json({ success: true, ...(await listSubmissionsAdmin(req.query)) }));
export const addLead = wrap(async (req, res) => res.status(201).json({ success: true, data: await createLead(req.body || {}) }));
export const pipeline = wrap(async (req, res) => res.json({ success: true, data: await pipelineCounts() }));
export const submission = wrap(async (req, res) => res.json({ success: true, data: await getSubmission(req.params.id) }));
export const enrollment = wrap(async (req, res) => res.json({ success: true, data: await getEnrollment(req.params.id) }));
export const patchSubmission = wrap(async (req, res) =>
  res.json({ success: true, data: await updateSubmission(req.params.id, req.body || {}) })
);
export const removeSubmission = wrap(async (req, res) => {
  await deleteSubmission(req.params.id);
  res.json({ success: true });
});

export const enrollments = wrap(async (req, res) => res.json({ success: true, ...(await listEnrollmentsAdmin(req.query)) }));
export const patchEnrollment = wrap(async (req, res) =>
  res.json({ success: true, data: await updateEnrollment(req.params.id, req.body || {}) })
);
export const removeEnrollment = wrap(async (req, res) => {
  await deleteEnrollment(req.params.id);
  res.json({ success: true });
});
export const enrollmentPhoto = wrap(async (req, res) => {
  const found = await getEnrollmentPhoto(req.params.enrollmentId);
  if (!found) return res.status(404).json({ success: false, message: "No photo for this enrollment." });
  res.setHeader("Content-Type", found.contentType);
  res.setHeader("Cache-Control", "private, no-store");
  res.send(found.data);
});

export const certificates = wrap(async (req, res) => res.json({ success: true, ...(await listCertificatesAdmin(req.query)) }));
export const patchCertificate = wrap(async (req, res) =>
  res.json({ success: true, data: await setCertificateRevoked(req.params.id, req.body?.revoked) })
);

export const exportCsv = wrap(async (req, res) => {
  const kind = req.params.kind;
  const exporters = {
    submissions: () => exportSubmissionsCsv(req.query),
    enrollments: () => exportEnrollmentsCsv(req.query),
    contacts: () => exportContactsCsv(),
  };
  const csv = exporters[kind] ? await exporters[kind]() : null;
  if (csv === null) return res.status(404).json({ success: false, message: "Unknown export." });

  const date = new Date().toISOString().slice(0, 10);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="aixperts-${kind}-${date}.csv"`);
  res.setHeader("Cache-Control", "private, no-store");
  res.send(csv);
});
