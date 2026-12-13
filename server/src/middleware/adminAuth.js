import env from "../config/env.js";
import { adminLoginConfigured, verifyAdminToken } from "../services/adminSession.service.js";

/**
 * Protects admin-only routes. Accepts either
 * - a dashboard login token: `Authorization: Bearer <token>` (from POST /api/admin/login), or
 * - the static key in the `x-admin-key` header (for scripts), when ADMIN_API_KEY is set.
 */
export const adminAuth = async (req, res, next) => {
  const bearer = req.header("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (bearer) {
    const session = await verifyAdminToken(bearer).catch(() => null);
    if (session) {
      req.admin = session;
      return next();
    }
    return res.status(401).json({ success: false, message: "Your session has expired. Please sign in again." });
  }

  const key = req.header("x-admin-key");
  if (env.adminApiKey && key && key === env.adminApiKey) return next();

  if (!env.adminApiKey && !adminLoginConfigured()) {
    return res.status(503).json({ success: false, message: "Admin access is not configured on the server." });
  }

  return res.status(401).json({ success: false, message: "Unauthorized" });
};

export default adminAuth;
