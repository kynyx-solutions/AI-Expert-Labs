import multer from "multer";
import { IMAGE_TYPES } from "../services/website.service.js";

const upload = multer({
  storage: multer.memoryStorage(),
  // Vercel functions accept request bodies up to 4.5 MB.
  limits: { fileSize: 4 * 1024 * 1024, files: 1, fields: 5 },
  fileFilter: (req, file, cb) =>
    IMAGE_TYPES.includes(file.mimetype) ? cb(null, true) : cb(Object.assign(new Error("Images must be JPG, PNG, WebP or GIF."), { status: 400 })),
}).single("image");

/** Parses a multipart upload with one `image` file (blog images). */
export const uploadImage = (req, res, next) =>
  upload(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      const big = err.code === "LIMIT_FILE_SIZE";
      return res.status(big ? 413 : 400).json({ success: false, message: big ? "Images must be under 4 MB." : "Invalid upload." });
    }
    next(err);
  });
