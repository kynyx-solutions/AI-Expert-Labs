import { Router } from "express";
import submissionRoutes from "./submission.routes.js";
import certificateRoutes from "./certificate.routes.js";
import enrollmentRoutes from "./enrollment.routes.js";
import adminRoutes from "./admin.routes.js";
import * as m from "../controllers/modules.controller.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ success: true, status: "ok" });
});

router.use("/submissions", submissionRoutes);
router.use("/certificates", certificateRoutes);
router.use("/enrollments", enrollmentRoutes);
router.use("/admin", adminRoutes);

// Public website data
router.get("/site", m.publicSite);
router.get("/blog", m.publicPosts);
router.get("/blog/:slug", m.publicPost);
router.get("/work", m.publicCases);
router.get("/work/:slug", m.publicCase);
router.get("/lab", m.publicLab);
router.get("/media/:id", m.media);
router.get("/blog-sitemap.xml", m.blogSitemap);

// Site assistant
router.get("/assistant", m.assistantStatus);
router.post("/assistant", m.assistantReply);

export default router;
