import express from "express";
import cors from "cors";
import env from "./config/env.js";
import routes from "./routes/index.js";
import sitemapRoutes from "./routes/sitemap.routes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { blogSitemap } from "./controllers/modules.controller.js";

const app = express();

// Behind one proxy (Vercel), so req.ip is the visitor's address; used to limit failed admin logins.
app.set("trust proxy", 1);

const allowedOrigins =
  env.frontendUrl === "*"
    ? ["*"]
    : env.frontendUrl.split(",").map((s) => s.trim().toLowerCase());

const corsBase = {
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  exposedHeaders: ["Content-Disposition"],
  allowedHeaders: ["Content-Type", "Authorization", "x-admin-key"],
};

function originAllowed(origin, host) {
  // No Origin header: curl, server-to-server, same-origin GET.
  if (!origin) return true;
  const o = origin.toLowerCase();
  // The website and API share one domain on Vercel (production and previews).
  if (host && o === `https://${host.toLowerCase()}`) return true;
  if (env.nodeEnv === "development" || allowedOrigins.includes("*")) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) return true;
  return allowedOrigins.includes(o);
}

app.use(
  cors((req, callback) => {
    const origin = req.header("Origin");
    if (originAllowed(origin, req.header("x-forwarded-host") || req.header("host"))) {
      return callback(null, { ...corsBase, origin: true });
    }
    callback(new Error(`CORS blocked for origin: ${origin}`));
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({ success: true, message: "AIxperts Labs API is running." });
});

// vercel.json sends /blog-sitemap.xml here with its original path.
app.get("/blog-sitemap.xml", blogSitemap);
app.use("/api", sitemapRoutes);
app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
