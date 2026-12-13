import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import env from "../config/env.js";
import { getPasswordRecord, verifyHash } from "./settings.service.js";

/**
 * Login tokens for the single admin account: base64url(payload).signature,
 * signed with HMAC-SHA256. Stateless, so they survive server restarts and
 * need no database table. Changing ADMIN_SESSION_SECRET signs everyone out.
 */

const b64 = (buf) => Buffer.from(buf).toString("base64url");
const sign = (data) => createHmac("sha256", env.adminSessionSecret).update(data).digest("base64url");

/** Constant-time comparison of two strings of any length. */
const safeEqual = (a, b) => {
  const ha = createHash("sha256").update(String(a)).digest();
  const hb = createHash("sha256").update(String(b)).digest();
  return timingSafeEqual(ha, hb);
};

export const adminLoginConfigured = () => Boolean(env.adminEmail && env.adminSessionSecret.length >= 32);

/** Checks the password against the one set in the dashboard, or ADMIN_PASSWORD if never changed. */
export const checkAdminPassword = async (password) => {
  const record = await getPasswordRecord();
  if (record?.hash) return verifyHash(password || "", record.hash);
  return Boolean(env.adminPassword) && safeEqual(password || "", env.adminPassword);
};

export const checkAdminCredentials = async (email, password) => {
  const emailOk = safeEqual(String(email || "").trim().toLowerCase(), env.adminEmail);
  const passwordOk = await checkAdminPassword(password);
  return emailOk && passwordOk;
};

export const issueAdminToken = () => {
  const expiresAt = Date.now() + env.adminSessionHours * 60 * 60 * 1000;
  const payload = b64(JSON.stringify({ sub: env.adminEmail, iat: Date.now(), exp: expiresAt }));
  return { token: `${payload}.${sign(payload)}`, expiresAt };
};

/**
 * Returns the session ({ sub, iat, exp }) for a valid, unexpired token, otherwise null.
 * Tokens issued before the last password change are refused.
 */
export const verifyAdminToken = async (token) => {
  if (!adminLoginConfigured() || typeof token !== "string") return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (session.sub !== env.adminEmail || typeof session.exp !== "number" || session.exp < Date.now()) return null;
    const record = await getPasswordRecord();
    if (record?.changedAt && !(session.iat >= record.changedAt)) return null;
    return session;
  } catch {
    return null;
  }
};
