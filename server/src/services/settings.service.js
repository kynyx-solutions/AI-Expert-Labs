import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { query, httpError } from "../config/db.js";
import env from "../config/env.js";

const scryptAsync = promisify(scrypt);
const text = (v, n = 300) => String(v ?? "").trim().slice(0, n);
const bad = (m) => httpError(400, m);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* Settings change rarely and are read on every form post and admin request, so cache briefly.
   On Vercel each instance has its own cache; 30 seconds is the longest a change takes to apply. */
const TTL = 30_000;
const cache = new Map();

export const getSetting = async (key) => {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  let value = null;
  try {
    const { rows } = await query("select value from settings where key = $1", [key]);
    value = rows[0]?.value ?? null;
  } catch (err) {
    // Without a database (or before db:setup) fall back to environment defaults.
    console.error(`[settings] could not read ${key}:`, err.message);
  }
  cache.set(key, { value, at: Date.now() });
  return value;
};

const putSetting = async (key, value) => {
  await query(
    "insert into settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
    [key, JSON.stringify(value)]
  );
  cache.delete(key);
};

/* ── Notifications ───────────────────────────────────────── */

/** Who gets new-lead emails, and whether visitors get an auto-reply. DB value wins over env. */
export const getNotifications = async () => {
  const v = (await getSetting("notifications")) || {};
  return {
    mailTo: v.mailTo ?? env.mailTo,
    autoReply: v.autoReply ?? env.sendAutoReply,
    replyTo: v.replyTo ?? "",
  };
};

/* ── Business details (used in message placeholders and the site footer) ── */

const BUSINESS_DEFAULTS = {
  name: "AIxperts Labs",
  legalName: "",
  address: "",
  gstin: "",
  upiId: "",
  bankDetails: "",
  signature: "Team AIxperts Labs",
};

export const getBusiness = async () => ({ ...BUSINESS_DEFAULTS, ...((await getSetting("business")) || {}) });

/* ── Admin password (a hash in the DB overrides ADMIN_PASSWORD) ── */

export const getPasswordRecord = () => getSetting("admin_password");

const hash = async (password, salt = randomBytes(16)) => {
  const key = await scryptAsync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
};

export const verifyHash = async (password, stored) => {
  const [, saltB64, keyB64] = String(stored).split("$");
  if (!saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64");
  const actual = await scryptAsync(String(password), Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
};

/* ── Read / write for the Settings page ──────────────────── */

export const getAllSettings = async () => {
  const [notifications, business, pw] = await Promise.all([getNotifications(), getBusiness(), getPasswordRecord()]);
  return {
    notifications,
    business,
    password: { changedAt: pw?.changedAt ?? null, source: pw ? "dashboard" : "environment" },
    env: {
      database: Boolean(env.databaseUrl),
      email: Boolean(env.resendApiKey),
      mailFrom: env.mailFrom,
    },
  };
};

export const saveNotifications = async (body = {}) => {
  const list = text(body.mailTo, 500)
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (!list.length) throw bad("Add at least one email for new-lead notifications.");
  const wrong = list.find((e) => !EMAIL_RE.test(e));
  if (wrong) throw bad(`"${wrong}" is not a valid email.`);
  const replyTo = text(body.replyTo, 200).toLowerCase();
  if (replyTo && !EMAIL_RE.test(replyTo)) throw bad("Reply-to is not a valid email.");
  await putSetting("notifications", { mailTo: list.join(", "), autoReply: Boolean(body.autoReply), replyTo });
  return getNotifications();
};

export const saveBusiness = async (body = {}) => {
  const value = {};
  for (const k of Object.keys(BUSINESS_DEFAULTS)) value[k] = text(body[k], k === "bankDetails" || k === "address" ? 500 : 200);
  if (!value.name) throw bad("Business name is required.");
  if (value.gstin && !/^[0-9A-Z]{15}$/.test(value.gstin.toUpperCase())) throw bad("GSTIN must be 15 letters and numbers.");
  value.gstin = value.gstin.toUpperCase();
  await putSetting("business", value);
  return getBusiness();
};

/**
 * Changes the admin password. `checkCurrent(password)` must confirm the current one.
 * Saving `changedAt` signs out every session issued before it.
 */
export const changePassword = async ({ current, next }, checkCurrent) => {
  if (!(await checkCurrent(current))) throw bad("Your current password is not correct.");
  const pw = String(next || "");
  if (pw.length < 10) throw bad("Use at least 10 characters for the new password.");
  if (pw === current) throw bad("The new password must be different.");
  await putSetting("admin_password", { hash: await hash(pw), changedAt: Date.now() });
};
