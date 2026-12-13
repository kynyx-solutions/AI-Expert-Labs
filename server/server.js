// Runs the API as a normal Node server (local development, or any host other than Vercel).
// On Vercel the same app is served by /api/index.js at the repo root.
import app from "./src/app.js";
import env from "./src/config/env.js";
import { query } from "./src/config/db.js";

app.listen(env.port, "0.0.0.0", () => {
  console.log(`[server] Listening on port ${env.port} (${env.nodeEnv})`);
});

query("select 1")
  .then(() => console.log("[db] Postgres connected"))
  .catch((err) => console.error("[db] Could not connect. Check DATABASE_URL:", err.message));
