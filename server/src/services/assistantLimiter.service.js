import { query } from "../config/db.js";

/*
 * Site assistant messages per visitor IP: 20 per hour. Kept in Postgres because on Vercel each
 * request can land on a different function instance. If the database is unreachable the
 * assistant still answers, so a database outage doesn't take the chat down with it.
 */
const WINDOW = "1 hour";
const MAX_MESSAGES = 20;

/** Counts one message for this IP and returns false once the IP is over the limit. */
export async function allowMessage(ip) {
  try {
    const { rows } = await query(
      `insert into assistant_usage (ip, first_at, count) values ($1, now(), 1)
       on conflict (ip) do update set
         count = case when assistant_usage.first_at <= now() - interval '${WINDOW}' then 1 else assistant_usage.count + 1 end,
         first_at = case when assistant_usage.first_at <= now() - interval '${WINDOW}' then now() else assistant_usage.first_at end
       returning count`,
      [String(ip)]
    );
    if (Math.random() < 0.02) await query(`delete from assistant_usage where first_at < now() - interval '1 day'`);
    return rows[0].count <= MAX_MESSAGES;
  } catch (err) {
    console.error("[assistant] usage limit check failed:", err.message);
    return true;
  }
}
