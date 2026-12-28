// Static checks over every HTML page — no browser needed.
//  • sitemap URLs exist as files and exactly match the middleware CORE_PATHS
//    allowlist (core-96 Google-focus strategy, 2026-12-27): core pages must be
//    in the sitemap; non-core pages are noindex via middleware
//    X-Robots-Tag and must NOT be in the sitemap
//  • internal links and assets (href/src="/...") resolve to a file
//  • each page has <title>, meta description, a canonical matching its path, and an <h1>
//  • hreflang alternates point to existing pages; no stray Google Fonts
//    (pages or shared JS/CSS — fonts are self-hosted); no duplicate ids
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://quicktinyv2.vercel.app";
const SKIP_DIRS = new Set(["node_modules", ".git", ".github", "tests", "vendor", "api", ".claude", "data"]);
// Non-page paths excluded from deployment in .vercelignore. A blanket "tools"
// skip also hid the real pages under tools/ and ar/tools/ (incl. core pages)
// from every check below, so skip exactly the dev-only paths instead.
const SKIP_PATHS = new Set(["tools/specs", "tools/templates", "tools/previews.html", "tools/promo.html"]);
const problems = [];
const bad = (file, msg) => problems.push(file + ": " + msg);

// Normalize a route the same way middleware.js does, so file slugs, sitemap
// URLs and CORE_PATHS entries compare equal.
function normalizeRoute(p) {
  let r = p.startsWith("/") ? p : "/" + p;
  try { r = decodeURIComponent(r); } catch (e) { /* keep raw path */ }
  if (r.length > 1 && r.endsWith("/")) r = r.slice(0, -1);
  if (r.endsWith("/index")) r = r.slice(0, -"/index".length) || "/";
  if (r.endsWith(".html")) r = r.slice(0, -".html".length) || "/";
  return r;
}

// Sitemap must contain exactly the core allowlist: every core path present,
// no non-core (middleware-noindexed) path present. Returns problem strings.
function coreSitemapProblems(corePaths, sitemapPaths) {
  const out = [];
  for (const p of corePaths) if (!sitemapPaths.has(p)) out.push("core page missing from sitemap: " + p);
  for (const p of sitemapPaths) if (!corePaths.has(p)) out.push("non-core (middleware noindex) page in sitemap: " + p);
  return out;
}

// Regression checks for the core/sitemap invariant itself (positive + negative).
{
  const core = new Set(["/", "/ar/tools"]);
  const cases = [
    ["exact match passes", new Set(["/", "/ar/tools"]), 0],
    ["missing core URL fails", new Set(["/"]), 1],
    ["non-core URL in sitemap fails", new Set(["/", "/ar/tools", "/word-counter"]), 1],
    ["middleware-only core path (drift) fails", new Set(["/ar/tools"]), 1],
  ];
  for (const [name, sm, want] of cases) {
    const got = coreSitemapProblems(core, sm).length;
    if (got !== want) bad("site-check self-test", name + ": expected " + want + " problem(s), got " + got);
  }
  if (normalizeRoute("ar/index") !== "/ar" || normalizeRoute("/") !== "/" || normalizeRoute("/ar/tools/") !== "/ar/tools")
    bad("site-check self-test", "route normalization broken");
}

function walk(dir, out = [], relDir = "") {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const relPath = relDir ? relDir + "/" + e.name : e.name;
    if (SKIP_PATHS.has(relPath)) continue;
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(path.join(dir, e.name), out, relPath); }
    else if (e.name.endsWith(".html")) out.push(path.join(dir, e.name));
  }
  return out;
}
const pages = walk(ROOT);
// Coverage guard: real tool pages must be checked, dev-only fragments must not.
{
  const rels = pages.map((f) => path.relative(ROOT, f).split(path.sep).join("/"));
  if (!rels.some((r) => r.startsWith("ar/tools/")) || !rels.some((r) => /^tools\/[^/]+\.html$/.test(r)))
    bad("site-check self-test", "tools/ and ar/tools/ pages are not covered");
  if (rels.some((r) => SKIP_PATHS.has(r) || r.startsWith("tools/specs/") || r.startsWith("tools/templates/")))
    bad("site-check self-test", "dev-only tools fragments leaked into page checks");
}
const rel = (f) => path.relative(ROOT, f).split(path.sep).join("/");
const slugOf = (f) => { const r = rel(f).replace(/\.html$/, ""); return r === "index" ? "" : r.replace(/\/index$/, ""); };
const exists = (urlPath) => {
  const p = decodeURIComponent(urlPath.split(/[?#]/)[0]).replace(/^\//, "");
  if (p === "") return true;
  const full = path.join(ROOT, p);
  return fs.existsSync(full + ".html") || (fs.existsSync(full) && fs.statSync(full).isFile()) || fs.existsSync(path.join(full, "index.html"));
};

// Parse the CORE_PATHS allowlist from middleware.js (single source of truth
// for which routes are indexable; everything else gets X-Robots-Tag noindex).
const middleware = fs.readFileSync(path.join(ROOT, "middleware.js"), "utf8");
const coreBlock = (middleware.match(/CORE_PATHS\s*=\s*new Set\(\[([\s\S]*?)\]\)/) || [])[1];
if (!coreBlock) bad("middleware.js", "CORE_PATHS allowlist not found");
const corePaths = new Set(coreBlock ? [...coreBlock.matchAll(/"([^"]+)"/g)].map((m) => normalizeRoute(m[1])) : []);
if (coreBlock && corePaths.size === 0) bad("middleware.js", "CORE_PATHS allowlist is empty");

const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
const smUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const smPaths = new Set(smUrls.map((u) => normalizeRoute(u.replace(BASE, "") || "/")));
for (const u of smUrls) if (!exists(u.replace(BASE, ""))) bad("sitemap.xml", "missing page for " + u);
if (smPaths.size !== smUrls.length) bad("sitemap.xml", "duplicate URLs");
for (const p of coreSitemapProblems(corePaths, smPaths)) bad("sitemap.xml", p);

let links = 0;
for (const f of pages) {
  const html = fs.readFileSync(f, "utf8"), r = rel(f), slug = slugOf(f);
  if (/^embed|^d2edb|google[0-9a-f]+\.html|^404/.test(r)) continue;
  const metaNoindex = /<meta name="robots" content="[^"]*noindex/i.test(html);
  const route = normalizeRoute(slug === "" ? "/" : slug);
  const isCore = corePaths.has(route);
  if (!/<title>[^<]{5,}<\/title>/.test(html)) bad(r, "missing <title>");
  if (!/<meta name="description" content="[^"]{20,}"/.test(html)) bad(r, "missing meta description");
  if (!/<h1[\s>]/.test(html)) bad(r, "missing <h1>");
  const can = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  if (!metaNoindex) {
    if (!can) bad(r, "missing canonical");
    else if (can.replace(/\/$/, "") !== (BASE + "/" + slug).replace(/\/$/, "")) bad(r, "canonical " + can + " != " + slug);
  }
  if (isCore) {
    if (metaNoindex) bad(r, "core page has meta noindex");
    if (!smPaths.has(route)) bad(r, "core page not in sitemap");
  }
  for (const m of html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)) {
    if (!exists(m[2].replace(BASE, ""))) bad(r, "hreflang " + m[1] + " points to missing " + m[2]);
  }
  if (/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(html)) bad(r, "loads Google Fonts (fonts are self-hosted)");
  for (const m of html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
    const u = m[1];
    if (u.startsWith("//") || u.startsWith("/api/") || u.startsWith("/_vercel/")) continue;
    links++;
    if (!exists(u)) bad(r, "broken link " + u);
  }
  const ids = {}; for (const m of html.matchAll(/\sid="([^"]+)"/g)) ids[m[1]] = (ids[m[1]] || 0) + 1;
  const dups = Object.keys(ids).filter((k) => ids[k] > 1);
  if (dups.length) bad(r, "duplicate ids: " + dups.join(", "));
}
// Shared scripts/styles must not load Google Fonts either (fonts are self-hosted).
function walkAssets(dir, out = [], relDir = "") {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const relPath = relDir ? relDir + "/" + e.name : e.name;
    if (SKIP_PATHS.has(relPath)) continue;
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walkAssets(path.join(dir, e.name), out, relPath); }
    else if (/\.(js|css)$/.test(e.name)) out.push(path.join(dir, e.name));
  }
  return out;
}
for (const f of walkAssets(ROOT)) {
  if (/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(fs.readFileSync(f, "utf8")))
    bad(rel(f), "loads Google Fonts via shared script/style (fonts are self-hosted)");
}
console.log(`site check: ${pages.length} pages, ${smUrls.length} sitemap URLs, ${corePaths.size} core paths, ${links} internal links`);
if (problems.length) { console.log(problems.length + " problem(s):\n  " + problems.join("\n  ")); process.exitCode = 1; }
else console.log("site check: no problems");
