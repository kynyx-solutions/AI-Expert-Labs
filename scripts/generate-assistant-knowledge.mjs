// Builds the site assistant's knowledge file from the website's own data (capabilities, academy
// tracks, programs), so the assistant answers from the same facts the pages show.
// Run: node scripts/generate-assistant-knowledge.mjs (also runs as part of `npm run build`).
import { build } from "esbuild";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "server/src/config/assistant-knowledge.md");

const tmp = mkdtempSync(path.join(tmpdir(), "assistant-kb-"));
const entry = path.join(tmp, "entry.ts");
writeFileSync(
  entry,
  `export * from ${JSON.stringify(path.join(root, "src/data/capabilities.ts"))};
export * from ${JSON.stringify(path.join(root, "src/data/courses.ts"))};
export { tracks } from ${JSON.stringify(path.join(root, "src/data/tracks.ts"))};`
);
const bundle = path.join(tmp, "data.mjs");
await build({ entryPoints: [entry], bundle: true, format: "esm", platform: "node", outfile: bundle, logLevel: "error" });
const d = await import(pathToFileURL(bundle).href);
rmSync(tmp, { recursive: true, force: true });

const SITE = "https://aixpertslabs.com";
const lines = [];
const p = (s = "") => lines.push(s);

p("# AIxperts Labs: site knowledge");
p("Generated from the website's data. Do not edit by hand; run scripts/generate-assistant-knowledge.mjs.");
p();
p("## Company");
p("- AIxperts Labs is an AI studio and academy in India. It builds voice agents, AI agents, LLM apps and generative AI systems for businesses, and teaches teams and learners to use AI.");
p("- Works across every major model, speech engine, agent framework and programming language; picks hosted or open-source, cloud or on-premise to fit cost, privacy, speed and Indian languages.");
p("- Also builds custom software, dashboards, websites and mobile apps, and gives technology advice: " + SITE + "/services");
p("- Free 30-minute consultation call with an engineer: " + SITE + "/consultation");
p("- Contact: support@aixpertslabs.com, phone and WhatsApp +91 98112 63046, contact page " + SITE + "/contact");
p("- Shipped work includes HelloGini (a Hindi-speaking clinic voice assistant, " + SITE + "/hellogini) and a voice agent for NTSC Bodhgaya (NSIC Technical Services Centre) that answers course enquiries. More at " + SITE + "/work");
p("- The Lab (" + SITE + "/lab) shows experiments in progress. Field notes (" + SITE + "/blog) has articles.");
p();
p("## Capabilities");
for (const c of d.capabilities) {
  p(`### ${c.name} (${SITE}${c.path})`);
  p(c.short);
  p(c.lead);
  p("What we build: " + c.builds.map((b) => `${b.title} (${b.text})`).join("; "));
  p("Use cases: " + c.uses.map((u) => `${u.sector}: ${u.text}`).join("; "));
  p();
}
p("## AIxperts Academy (" + SITE + "/academy)");
p(`${d.courses.length} programs, ${d.modules.length} modules, ${d.curriculumHours} hours of curriculum. Batches are regular (weekday) or weekend. Every program is hands-on, assessed, and ends with a certificate from AIxperts Labs that can be verified online at ${SITE}/academy#certificates. Fees and the next batch dates are confirmed by the team on WhatsApp after enrolment; never quote a fee. Enrol at ${SITE}/enroll.`);
p();
p(`### Flagship: ${d.flagship.title} (${SITE}/academy/${d.flagship.slug})`);
p(`${d.flagship.hours} hours, ${d.flagship.batchTypes}. Modules: ` + d.flagship.topics.map(([t]) => t).join(", ") + ".");
p();
p("### Ways to learn");
for (const t of d.tracks) {
  p(`- ${t.name} (${SITE}${t.path}): ${t.short} ${t.hero.lead}`);
}
p();
p("### Programs");
for (const cat of d.categories) {
  const list = d.courses.filter((c) => c.cat === cat.id);
  if (!list.length) continue;
  p(`#### ${cat.title}`);
  for (const c of list) {
    const extra = c.details ? ` Audience: ${c.details.audience} Prerequisites: ${c.details.prereq}` : "";
    p(`- ${c.title}: ${c.duration}, ${c.level}. ${c.blurb}${extra} (${SITE}/academy/${c.slug})`);
  }
}
p();

writeFileSync(out, lines.join("\n"));
console.log(`assistant knowledge: ${path.relative(root, out)} (${lines.length} lines)`);
