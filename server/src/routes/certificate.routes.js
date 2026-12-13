import { Router } from "express";
import { create, verify } from "../controllers/certificate.controller.js";
import { adminAuth } from "../middleware/adminAuth.js";
import { uploadPhoto } from "../middleware/uploadPhoto.js";

const router = Router();

// GET /api/certificates/verify?id=AXL/2026/0001 — public verification
router.get("/verify", verify);

// POST /api/certificates — admin-only, issue a certificate (JSON, or multipart with a `photo` file)
router.post("/", adminAuth, uploadPhoto, create);


export default router;
