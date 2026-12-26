import { Router } from "express";
import { adminAuth } from "../middleware/adminAuth.js";
import * as admin from "../controllers/admin.controller.js";
import * as m from "../controllers/modules.controller.js";
import { uploadImage } from "../middleware/uploadImage.js";

const router = Router();

// POST /api/admin/login — email + password for the one admin account; returns a token.
router.post("/login", admin.login);

// Everything below needs `Authorization: Bearer <token>` (or the x-admin-key header).
router.use(adminAuth);

router.get("/me", admin.me);
router.get("/stats", admin.stats);

router.get("/submissions", admin.submissions);
router.post("/submissions", admin.addLead);
router.get("/pipeline", admin.pipeline);
router.get("/submissions/:id", admin.submission);
router.patch("/submissions/:id", admin.patchSubmission);
router.delete("/submissions/:id", admin.removeSubmission);

router.get("/enrollments", admin.enrollments);
router.get("/enrollments/:id", admin.enrollment);
router.patch("/enrollments/:id", admin.patchEnrollment);
router.delete("/enrollments/:id", admin.removeEnrollment);
router.get("/enrollments/:enrollmentId/photo", admin.enrollmentPhoto);

router.get("/certificates", admin.certificates);
router.patch("/certificates/:id", admin.patchCertificate);

router.get("/export/:kind.csv", admin.exportCsv);

// Learners & clients
router.get("/contacts", m.listContacts);
router.post("/contacts", m.createContact);
router.get("/contacts/:id", m.getContact);
router.patch("/contacts/:id", m.updateContact);
router.delete("/contacts/:id", m.deleteContact);

// Batches & payments
router.get("/batches", m.listBatches);
router.post("/batches", m.createBatch);
router.get("/batches/:id", m.getBatch);
router.patch("/batches/:id", m.updateBatch);
router.delete("/batches/:id", m.deleteBatch);
router.post("/batches/:id/members", m.addMembers);
router.patch("/batches/:id/members/:memberId", m.updateMember);
router.delete("/batches/:id/members/:memberId", m.removeMember);
router.post("/batches/:id/members/:memberId/payments", m.addPayment);
router.delete("/batches/:id/members/:memberId/payments/:paymentId", m.deletePayment);
router.post("/batches/:id/message", m.messageBatch);

// Messages & templates
router.get("/templates", m.listTemplates);
router.post("/templates", m.createTemplate);
router.put("/templates/:id", m.updateTemplate);
router.delete("/templates/:id", m.deleteTemplate);
router.get("/messages", m.listMessages);
router.post("/messages", m.sendMessage);
router.post("/messages/preview", m.previewMessage);

// Blog
router.get("/posts", m.listPosts);
router.post("/posts", m.createPost);
router.get("/posts/:id", m.getPost);
router.put("/posts/:id", m.updatePost);
router.delete("/posts/:id", m.deletePost);
router.get("/media", m.listMedia);
router.post("/media", uploadImage, m.uploadMedia);
router.delete("/media/:id", m.deleteMedia);

// Work and Lab
router.get("/cases", m.listCases);
router.post("/cases", m.createCase);
router.get("/cases/:id", m.getCase);
router.put("/cases/:id", m.updateCase);
router.delete("/cases/:id", m.deleteCase);
router.get("/lab", m.listLab);
router.post("/lab", m.createLab);
router.put("/lab/:id", m.updateLab);
router.delete("/lab/:id", m.deleteLab);

// Website content & SEO
router.get("/content", m.getContent);
router.put("/content/:key", m.saveContent);
router.get("/seo", m.getSeo);
router.put("/seo/pages", m.saveSeoPage);
router.delete("/seo/pages", m.deleteSeoPage);
router.post("/seo/keywords", m.createKeyword);
router.put("/seo/keywords/:id", m.updateKeyword);
router.delete("/seo/keywords/:id", m.deleteKeyword);

// Settings
router.get("/settings", m.getSettings);
router.put("/settings/notifications", m.saveNotifications);
router.put("/settings/business", m.saveBusiness);
router.post("/settings/password", m.changePassword);
router.post("/settings/test-email", m.testEmail);

export default router;
