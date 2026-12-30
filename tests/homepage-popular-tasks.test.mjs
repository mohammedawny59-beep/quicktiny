// Homepage "Popular tasks" must be static, crawlable HTML (no JS needed to
// populate it) and may only link to Core-96 indexable pages, so homepage
// internal-link equity is not leaked to noindex pages.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://quicktinyv2.vercel.app";
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
let n = 0;
const ok = (c, m) => { assert(c, m); n++; };

const EXPECTED = [
  "/", "/ar", "/ar/tools",
  "/tools/kuwait-end-of-service", "/tools/saudi-end-of-service",
  "/tools/uae-end-of-service",
  "/ar/tools/kuwait-end-of-service", "/ar/tools/saudi-end-of-service",
  "/ar/tools/uae-end-of-service",
  "/timestamp-converter", "/base64-encode-decode",
  "/de/word-counter", "/es/word-counter", "/de/timestamp-converter",
  "/about-quicktiny",
];

// Core set: sitemap and middleware CORE_PATHS must agree (Core-96).
const smPaths = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1].replace(BASE, "") || "/");
const coreBlock = (read("middleware.js")
  .match(/CORE_PATHS\s*=\s*new Set\(\[([\s\S]*?)\]\)/) || [])[1];
ok(coreBlock, "CORE_PATHS not found in middleware.js");
const core = new Set([...coreBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
ok(core.size === 96, "CORE_PATHS must have exactly 96 paths, got " + core.size);
ok(smPaths.length === 96 && smPaths.every((p) => core.has(p)),
  "sitemap must match the Core-96 set");

// The nav exists in the served HTML itself, populated with anchors.
const html = read("index.html");
const nav = (html.match(
  /<nav class="task-links" aria-label="Popular tasks">([\s\S]*?)<\/nav>/) || [])[1];
ok(nav !== undefined, 'homepage is missing <nav class="task-links">');
ok(!/<script/i.test(nav), "Popular tasks must be static HTML, not script-built");

const anchors = [...nav.matchAll(/<a\s+([^>]*)>([^<]+)<\/a>/g)].map((m) => ({
  attrs: m[1],
  text: m[2].trim(),
  href: (m[1].match(/href="([^"]+)"/) || [])[1],
}));
ok(anchors.length === EXPECTED.length,
  `Popular tasks must have ${EXPECTED.length} links, got ${anchors.length}`);
ok(new Set(anchors.map((a) => a.href)).size === anchors.length,
  "Popular tasks hrefs must be unique");

for (const want of EXPECTED)
  ok(anchors.some((a) => a.href === want), "missing Popular tasks link: " + want);

for (const a of anchors) {
  ok(a.href && a.href.startsWith("/") && !a.href.startsWith("//"),
    "Popular tasks link must be a same-site path: " + a.href);
  ok(core.has(a.href), "Popular tasks links to non-core/noindex page: " + a.href);
  ok(smPaths.includes(a.href), "Popular tasks link absent from sitemap: " + a.href);
  ok(/\bclass="chip"/.test(a.attrs),
    "Popular tasks link must use the native chip class: " + a.href);
  ok(a.text.length >= 12,
    "Popular tasks anchor text must be descriptive: " + a.href + " -> " + a.text);
  if (a.href === "/ar" || a.href.startsWith("/ar/"))
    ok(/lang="ar"/.test(a.attrs) && /dir="rtl"/.test(a.attrs),
      "Arabic Popular tasks link needs lang=ar dir=rtl: " + a.href);
  if (a.href.startsWith("/de/"))
    ok(/lang="de"/.test(a.attrs), "German link needs lang=de: " + a.href);
  if (a.href.startsWith("/es/"))
    ok(/lang="es"/.test(a.attrs), "Spanish link needs lang=es: " + a.href);
}

console.log(`homepage-popular-tasks: ${n} assertions passed`);
