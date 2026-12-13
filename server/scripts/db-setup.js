// Creates or updates the database tables. Safe to run more than once.
//   npm run db:setup            (uses DATABASE_URL from the environment or server/.env)
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import env from "../src/config/env.js";
import { getPool } from "../src/config/db.js";

if (!env.databaseUrl) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

// Schema changes need a session connection: Supabase's transaction pooler (port 6543) works
// for this script too, but if it fails, use the "Session pooler" or direct connection string.
const sql = await readFile(fileURLToPath(new URL("../db/schema.sql", import.meta.url)), "utf8");
const pool = getPool();
try {
  await pool.query(sql);
  const { rows } = await pool.query(
    "select table_name from information_schema.tables where table_schema = 'public' order by table_name"
  );
  console.log(`[db] Schema is up to date. Tables: ${rows.map((r) => r.table_name).join(", ")}`);
} catch (err) {
  console.error("[db] Setup failed:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
