import pg from "pg";
import env from "./env.js";

// DATE columns come back as "YYYY-MM-DD" strings, not Date objects shifted by the server's time zone.
pg.types.setTypeParser(1082, (v) => v);
// NUMERIC comes back as a string by default; our amounts and hours fit safely in a JS number.
pg.types.setTypeParser(1700, (v) => (v === null ? null : Number(v)));

let pool = null;

/**
 * One small pool per process. On Vercel each function instance gets its own, so keep it
 * tiny and point DATABASE_URL at Supabase's transaction pooler (port 6543), which shares
 * connections across instances.
 */
export const getPool = () => {
  if (pool) return pool;
  if (!env.databaseUrl) {
    throw Object.assign(new Error("DATABASE_URL is not set. Add your Supabase connection string to the environment."), {
      status: 503,
    });
  }
  const local = /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(env.databaseUrl);
  pool = new pg.Pool({
    connectionString: env.databaseUrl,
    max: env.isServerless ? 3 : 10,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    ssl: local ? false : { rejectUnauthorized: false },
  });
  pool.on("error", (err) => console.error("[db] idle client error:", err.message));
  return pool;
};

export const query = (text, params) => getPool().query(text, params);

/** Runs fn(client) inside a transaction. */
export const tx = async (fn) => {
  const client = await getPool().connect();
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
};

const camel = (s) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

/**
 * snake_case row → camelCase object, with `_id` kept for the admin app.
 * Binary photo columns are dropped and replaced by `hasPhoto`.
 */
export const toApi = (row) => {
  if (!row) return row;
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (k === "photo_data" || k === "data") continue;
    out[camel(k)] = v;
  }
  if ("id" in row) out._id = row.id;
  if ("photo_type" in row) {
    out.hasPhoto = Boolean(row.photo_type);
    delete out.photoType;
  }
  return out;
};

/** Pass to errors so the error handler replies with the right status. */
export const httpError = (status, message) => Object.assign(new Error(message), { status });

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Postgres error → friendly HTTP error, for unique and check violations. */
export const mapDbError = (err, messages = {}) => {
  if (err.code === "23505") return httpError(409, messages.unique || "This record already exists.");
  if (err.code === "23514" || err.code === "22P02" || err.code === "22007" || err.code === "22008")
    return httpError(400, messages.invalid || "Some of the values are not valid.");
  return err;
};

export default { getPool, query, tx, toApi };
