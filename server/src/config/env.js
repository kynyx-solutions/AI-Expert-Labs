import dotenv from "dotenv";

dotenv.config();

const required = ["DATABASE_URL", "RESEND_API_KEY", "MAIL_TO"];

const missing = required.filter((key) => !process.env[key]);

if (missing.length) {
  // eslint-disable-next-line no-console
  console.warn(
    `[env] Warning: missing environment variables: ${missing.join(
      ", "
    )}. Copy server/.env.example to server/.env and fill in your credentials.`
  );
}

const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
const primaryFrontendUrl = frontendUrl.split(",")[0].trim();

export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",

  // Supabase Postgres connection string (Project settings → Database → Connection string → Transaction pooler).
  databaseUrl: process.env.DATABASE_URL || "",

  // True on Vercel, where each request may start a fresh function instance.
  isServerless: Boolean(process.env.VERCEL),

  frontendUrl,

  // Public website URL, printed at the foot of certificates as where to verify them.
  siteUrl: (
    process.env.SITE_URL ||
    (primaryFrontendUrl !== "*" ? primaryFrontendUrl : "https://aixpertslabs.com")
  ).replace(/\/+$/, ""),

  resendApiKey: process.env.RESEND_API_KEY || "",

  mailFrom: process.env.MAIL_FROM || "AIxperts Labs <onboarding@resend.dev>",
  mailTo: process.env.MAIL_TO || "",

  sendAutoReply: process.env.SEND_AUTO_REPLY !== "false",

  adminApiKey: process.env.ADMIN_API_KEY || "",

  // Admin dashboard login (one account). The session secret signs login tokens.
  adminEmail: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || "",
  adminSessionSecret: process.env.ADMIN_SESSION_SECRET || "",
  adminSessionHours: Number(process.env.ADMIN_SESSION_HOURS) || 12,
};

export default env;
