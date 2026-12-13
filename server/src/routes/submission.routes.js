import { Router } from "express";
import { create } from "../controllers/submission.controller.js";
import { validateSubmission } from "../middleware/validateSubmission.js";

const router = Router();

// POST /api/submissions — used by every form on the site
router.post("/", validateSubmission, create);


export default router;
