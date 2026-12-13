import { Router } from "express";
import { create } from "../controllers/enrollment.controller.js";
import { uploadPhoto } from "../middleware/uploadPhoto.js";
import { validateEnrollment } from "../middleware/validateEnrollment.js";

const router = Router();

// POST /api/enrollments — multipart form from the /enroll page (optional `photo` file)
router.post("/", uploadPhoto, validateEnrollment, create);


export default router;
