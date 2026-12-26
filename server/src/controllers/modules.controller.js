import * as contacts from "../services/contacts.service.js";
import * as batches from "../services/batches.service.js";
import * as messages from "../services/messages.service.js";
import * as website from "../services/website.service.js";
import * as work from "../services/work.service.js";
import * as settings from "../services/settings.service.js";
import { checkAdminPassword } from "../services/adminSession.service.js";
import { sendPlainEmail } from "../services/mail.service.js";
import { httpError } from "../config/db.js";
import * as assistant from "../services/assistant.service.js";
import { allowMessage } from "../services/assistantLimiter.service.js";

const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data });
const done = (res) => res.json({ success: true });

/* Contacts */
export const listContacts = wrap(async (req, res) => res.json({ success: true, ...(await contacts.listContacts(req.query)) }));
export const getContact = wrap(async (req, res) => ok(res, await contacts.getContact(req.params.id)));
export const createContact = wrap(async (req, res) => ok(res, await contacts.createContact(req.body), 201));
export const updateContact = wrap(async (req, res) => ok(res, await contacts.updateContact(req.params.id, req.body)));
export const deleteContact = wrap(async (req, res) => {
  await contacts.deleteContact(req.params.id);
  done(res);
});

/* Batches & payments */
export const listBatches = wrap(async (req, res) => res.json({ success: true, ...(await batches.listBatches(req.query)) }));
export const getBatch = wrap(async (req, res) => ok(res, await batches.getBatch(req.params.id)));
export const createBatch = wrap(async (req, res) => ok(res, await batches.createBatch(req.body), 201));
export const updateBatch = wrap(async (req, res) => ok(res, await batches.updateBatch(req.params.id, req.body)));
export const deleteBatch = wrap(async (req, res) => {
  await batches.deleteBatch(req.params.id);
  done(res);
});
export const addMembers = wrap(async (req, res) => ok(res, await batches.addMembers(req.params.id, req.body)));
export const updateMember = wrap(async (req, res) => ok(res, await batches.updateMember(req.params.id, req.params.memberId, req.body)));
export const removeMember = wrap(async (req, res) => ok(res, await batches.removeMember(req.params.id, req.params.memberId)));
export const addPayment = wrap(async (req, res) => ok(res, await batches.addPayment(req.params.id, req.params.memberId, req.body)));
export const deletePayment = wrap(async (req, res) =>
  ok(res, await batches.deletePayment(req.params.id, req.params.memberId, req.params.paymentId))
);
export const messageBatch = wrap(async (req, res) => ok(res, await messages.sendToBatch(req.params.id, req.body)));

/* Templates & messages */
export const listTemplates = wrap(async (req, res) =>
  res.json({ success: true, data: await messages.listTemplates(), placeholders: messages.PLACEHOLDERS })
);
export const createTemplate = wrap(async (req, res) => ok(res, await messages.createTemplate(req.body), 201));
export const updateTemplate = wrap(async (req, res) => ok(res, await messages.updateTemplate(req.params.id, req.body)));
export const deleteTemplate = wrap(async (req, res) => {
  await messages.deleteTemplate(req.params.id);
  done(res);
});
export const listMessages = wrap(async (req, res) => res.json({ success: true, ...(await messages.listMessages(req.query)) }));
export const previewMessage = wrap(async (req, res) => ok(res, await messages.previewMessage(req.body || {})));
export const sendMessage = wrap(async (req, res) => ok(res, await messages.sendMessage(req.body || {}), 201));

/* Blog & media */
export const listPosts = wrap(async (req, res) => ok(res, await website.listPostsAdmin(req.query)));
export const getPost = wrap(async (req, res) => ok(res, await website.getPostAdmin(req.params.id)));
export const createPost = wrap(async (req, res) => ok(res, await website.createPost(req.body), 201));
export const updatePost = wrap(async (req, res) => ok(res, await website.updatePost(req.params.id, req.body)));
export const deletePost = wrap(async (req, res) => {
  await website.deletePost(req.params.id);
  done(res);
});
export const listMedia = wrap(async (req, res) => ok(res, await website.listMedia()));
export const uploadMedia = wrap(async (req, res) => ok(res, await website.saveMedia(req.file, req.body?.alt), 201));
export const deleteMedia = wrap(async (req, res) => {
  await website.deleteMedia(req.params.id);
  done(res);
});

/* Work (case studies) and Lab */
export const listCases = wrap(async (req, res) => ok(res, await work.listCasesAdmin()));
export const getCase = wrap(async (req, res) => ok(res, await work.getCaseAdmin(req.params.id)));
export const createCase = wrap(async (req, res) => ok(res, await work.createCase(req.body), 201));
export const updateCase = wrap(async (req, res) => ok(res, await work.updateCase(req.params.id, req.body)));
export const deleteCase = wrap(async (req, res) => {
  await work.deleteCase(req.params.id);
  done(res);
});
export const listLab = wrap(async (req, res) => ok(res, await work.listLabAdmin()));
export const createLab = wrap(async (req, res) => ok(res, await work.createLab(req.body), 201));
export const updateLab = wrap(async (req, res) => ok(res, await work.updateLab(req.params.id, req.body)));
export const deleteLab = wrap(async (req, res) => {
  await work.deleteLab(req.params.id);
  done(res);
});

/* Content & SEO */
export const getContent = wrap(async (req, res) => ok(res, await website.getContent()));
export const saveContent = wrap(async (req, res) => ok(res, await website.saveContent(req.params.key, req.body || {})));
export const getSeo = wrap(async (req, res) => {
  const [pages, keywords, posts, cases] = await Promise.all([
    website.listSeoPages(),
    website.listKeywords(),
    website.publishedSlugs(),
    work.publishedCaseSlugs(),
  ]);
  ok(res, { pages, keywords, blog: [...cases.map((c) => `/work/${c.slug}`), ...posts.map((p) => `/blog/${p.slug}`)] });
});
export const saveSeoPage = wrap(async (req, res) => ok(res, await website.saveSeoPage(req.body || {})));
export const deleteSeoPage = wrap(async (req, res) => {
  await website.deleteSeoPage(req.query.path);
  done(res);
});
export const createKeyword = wrap(async (req, res) => ok(res, await website.createKeyword(req.body), 201));
export const updateKeyword = wrap(async (req, res) => ok(res, await website.updateKeyword(req.params.id, req.body)));
export const deleteKeyword = wrap(async (req, res) => {
  await website.deleteKeyword(req.params.id);
  done(res);
});

/* Settings */
export const getSettings = wrap(async (req, res) => ok(res, await settings.getAllSettings()));
export const saveNotifications = wrap(async (req, res) => ok(res, await settings.saveNotifications(req.body)));
export const saveBusiness = wrap(async (req, res) => ok(res, await settings.saveBusiness(req.body)));
export const changePassword = wrap(async (req, res) => {
  await settings.changePassword(req.body || {}, checkAdminPassword);
  res.json({ success: true, message: "Password changed. Sign in again with the new password." });
});
export const testEmail = wrap(async (req, res) => {
  const { mailTo } = await settings.getNotifications();
  const to = mailTo.split(",").map((s) => s.trim()).filter(Boolean);
  if (!to.length) return res.status(400).json({ success: false, message: "Set a notification email first." });
  await sendPlainEmail({
    to,
    subject: "Test email from the AIxperts Labs admin",
    body: "This is a test. If you can read it, new-lead notifications will reach this inbox.",
  });
  res.json({ success: true, message: `Test email sent to ${to.join(", ")}.` });
});

/* Public (no login) */
export const publicSite = wrap(async (req, res) => {
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=300");
  ok(res, await website.getPublicSite());
});
export const publicPosts = wrap(async (req, res) => {
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=300");
  res.json({ success: true, ...(await website.listPublishedPosts(req.query)) });
});
export const publicPost = wrap(async (req, res) => {
  const post = await website.getPublishedPost(req.params.slug);
  if (!post) return res.status(404).json({ success: false, message: "Post not found." });
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=300");
  ok(res, post);
});
export const publicCases = wrap(async (req, res) => {
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=300");
  ok(res, await work.listPublishedCases(req.query));
});
export const publicCase = wrap(async (req, res) => {
  const item = await work.getPublishedCase(req.params.slug);
  if (!item) return res.status(404).json({ success: false, message: "Case study not found." });
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=300");
  ok(res, item);
});
export const publicLab = wrap(async (req, res) => {
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=300");
  ok(res, await work.listPublicLab());
});
export const media = wrap(async (req, res) => {
  const file = await website.getMedia(req.params.id);
  if (!file) return res.status(404).json({ success: false, message: "Image not found." });
  res.setHeader("Content-Type", file.content_type);
  // Images never change under the same id.
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.send(file.data);
});
export const blogSitemap = wrap(async (req, res) => {
  const site = (process.env.SITE_URL || "https://aixpertslabs.com").replace(/\/+$/, "");
  const [posts, cases] = await Promise.all([website.publishedSlugs(), work.publishedCaseSlugs()]);
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const urls = [
    `  <url><loc>${site}/blog</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`,
    ...posts.map(
      (p) => `  <url><loc>${esc(`${site}/blog/${p.slug}`)}</loc><lastmod>${new Date(p.updated_at).toISOString().slice(0, 10)}</lastmod><priority>0.6</priority></url>`
    ),
    ...cases.map(
      (c) => `  <url><loc>${esc(`${site}/work/${c.slug}`)}</loc><lastmod>${new Date(c.updated_at).toISOString().slice(0, 10)}</lastmod><priority>0.7</priority></url>`
    ),
  ];
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=600, s-maxage=600");
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
});

/* ── Site assistant ── */

export const assistantStatus = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({ enabled: assistant.assistantEnabled() });
};

export const assistantReply = wrap(async (req, res) => {
  if (!assistant.assistantEnabled()) throw httpError(503, "The assistant is not available right now.");
  if (!(await allowMessage(req.ip))) throw httpError(429, "You've sent a lot of messages. Please try again in a while, or message us on WhatsApp.");
  const reply = await assistant.reply(req.body?.messages, req.body?.visitor);
  res.json({ reply });
});
