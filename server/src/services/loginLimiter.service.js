import { query } from "../config/db.js";

/*
 * Failed admin logins per IP: 8 tries per 15 minutes. Kept in Postgres because on Vercel
 * each request can land on a different function instance, so memory is not shared.
 */
const WINDOW = "15 minutes";
const MAX_FAILS = 8;

export const tooManyFails = async (ip) => {
  const { rows } = await query(
    `select count from admin_login_attempts where ip = $1 and first_at > now() - interval '${WINDOW}'`,
    [String(ip)]
  );
  return (rows[0]?.count || 0) >= MAX_FAILS;
};

export const recordFail = async (ip) => {
  await query(
    `insert into admin_login_attempts (ip, first_at, count) values ($1, now(), 1)
     on conflict (ip) do update set
       count = case when admin_login_attempts.first_at <= now() - interval '${WINDOW}' then 1 else admin_login_attempts.count + 1 end,
       first_at = case when admin_login_attempts.first_at <= now() - interval '${WINDOW}' then now() else admin_login_attempts.first_at end`,
    [String(ip)]
  );
  // Housekeeping: drop old rows now and then.
  if (Math.random() < 0.05) await query(`delete from admin_login_attempts where first_at < now() - interval '1 day'`);
};

export const clearFails = (ip) => query("delete from admin_login_attempts where ip = $1", [String(ip)]);
