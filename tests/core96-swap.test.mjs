// Core-96 swap (2026-12-29): 5 guide/category URLs leave the indexable core
// (stay live, middleware noindex,follow), 5 utility URLs are restored.
// Asserts sitemap/middleware parity at exactly 96, exact hreflang clusters
// (head == sitemap, reciprocal, no noindex targets) and metadata corrections.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://quicktinyv2.vercel.app";
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const REMOVED = ["/ar/tools/guides/end-of-service-saudi-guide", "/ar/tools/guides/end-of-service-kuwait-guide",
  "/ar/tools/guides/end-of-service-uae-guide", "/ar/roblox/guides", "/ar/categories/roblox"];
const RESTORED = ["/de/word-counter", "/base64-encode-decode", "/es/word-counter",
  "/timestamp-converter", "/de/timestamp-converter"];

// Sitemap: exactly 96 unique URLs, set == middleware CORE_PATHS.
const sitemap = read("sitemap.xml");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const smPaths = locs.map((u) => u.replace(BASE, "") || "/");
ok(locs.length === 96, "sitemap must have exactly 96 URLs, got " + locs.length);
ok(new Set(smPaths).size === 96, "sitemap URLs must be unique");
const coreBlock = (read("middleware.js").match(/CORE_PATHS\s*=\s*new Set\(\[([\s\S]*?)\]\)/) || [])[1];
ok(coreBlock, "CORE_PATHS not found in middleware.js");
const core = new Set([...coreBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
ok(core.size === 96, "CORE_PATHS must have exactly 96 paths, got " + core.size);
ok(smPaths.every((p) => core.has(p)) && [...core].every((p) => smPaths.includes(p)),
  "sitemap set must equal CORE_PATHS set");
for (const p of REMOVED) { ok(!core.has(p), "removed still in CORE_PATHS: " + p); ok(!smPaths.includes(p), "removed still in sitemap: " + p); }
for (const p of RESTORED) { ok(core.has(p), "restored missing from CORE_PATHS: " + p); ok(smPaths.includes(p), "restored missing from sitemap: " + p); }

// No sitemap hreflang may target a non-core (noindex) URL.
for (const m of sitemap.matchAll(/hreflang="[^"]+" href="([^"]+)"/g)) {
  const p = m[1].replace(BASE, "") || "/";
  ok(core.has(p), "sitemap hreflang targets non-core/noindex: " + m[1]);
}

// Exact hreflang clusters: head tags == sitemap entry == expected, reciprocal.
const WORD = { ar: "/ar/word-counter", de: "/de/word-counter", es: "/es/word-counter", "x-default": "/ar/word-counter" };
const BASE64 = { en: "/base64-encode-decode", "x-default": "/base64-encode-decode" };
const TS = { en: "/timestamp-converter", de: "/de/timestamp-converter", "x-default": "/timestamp-converter" };
const CLUSTERS = [
  ["ar/word-counter.html", "/ar/word-counter", WORD], ["de/word-counter.html", "/de/word-counter", WORD],
  ["es/word-counter.html", "/es/word-counter", WORD], ["base64-encode-decode.html", "/base64-encode-decode", BASE64],
  ["timestamp-converter.html", "/timestamp-converter", TS], ["de/timestamp-converter.html", "/de/timestamp-converter", TS],
];
const smAlts = {};
for (const m of sitemap.matchAll(/<url>\n<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g))
  smAlts[m[1].replace(BASE, "") || "/"] = Object.fromEntries(
    [...m[2].matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((a) => [a[1], a[2].replace(BASE, "")]));
const eq = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
for (const [file, url, want] of CLUSTERS) {
  const html = read(file);
  const head = Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
    .map((a) => [a[1], a[2].replace(BASE, "")]));
  ok(eq(head, want), file + " head hreflang != expected: " + JSON.stringify(head));
  ok(eq(smAlts[url] || {}, want), url + " sitemap hreflang != expected/head: " + JSON.stringify(smAlts[url]));
  for (const target of Object.values(head)) ok(core.has(target), file + " hreflang to noindex: " + target);
  ok(html.includes(`<link rel="canonical" href="${BASE}${url}">`), file + " canonical must be self");
  ok(!/<meta name="robots" content="[^"]*noindex/i.test(html), file + " must not meta-noindex");
}
// Reciprocity: every indexable cluster member lists the full set incl. itself.
for (const [, url, want] of CLUSTERS) ok(Object.values(want).includes(url) || url === "/ar/word-counter",
  url + " missing from its own cluster");

// Metadata corrections (copy must match actual functionality).
const esWord = read("es/word-counter.html");
// The tool UI/body legitimately counts paragraphs; only the metadata/head
// (incl. JSON-LD) must not promise párrafos beyond its líneas copy.
const esWordMetadata = ((esWord.match(/<head[\s\S]*?<\/head>/i) || [])[0] || "") +
  [...esWord.matchAll(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi)].map((m) => m[0]).join("");
ok(esWordMetadata.includes("</head>") && !/párrafos/i.test(esWordMetadata),
  "ES word counter metadata/head still promises párrafos");
ok((esWord.match(/líneas/g) || []).length >= 4, "ES word counter meta/OG/H1/JSON-LD must say líneas");
ok(!read("de/base64-encode-decode.html").includes("Text und Dateien"), "DE base64 still promises Dateien");
ok(!read("es/base64-encode-decode.html").includes("texto o archivos"), "ES base64 still promises archivos");

// Internal links: restored DE/ES reachable from homepage + language switchers;
// Saudi EOS links the retained guide, not the removed one.
const index = read("index.html");
for (const p of ["/de/word-counter", "/es/word-counter", "/de/timestamp-converter", "/base64-encode-decode", "/timestamp-converter"])
  ok(index.includes(`href="${p}"`), "homepage missing link to " + p);
const arWord = read("ar/word-counter.html");
ok(arWord.includes('href="/de/word-counter"') && arWord.includes('href="/es/word-counter"'),
  "AR word counter language switch must link DE/ES");
ok(read("timestamp-converter.html").includes('href="/de/timestamp-converter"'),
  "EN timestamp language switch must link DE");
const saudi = read("ar/tools/saudi-end-of-service.html");
ok(!saudi.includes('href="/ar/tools/guides/end-of-service-saudi-guide"'), "Saudi EOS still links removed guide");
ok(saudi.includes('href="/ar/guides/saudi-end-of-service-calculation"'), "Saudi EOS must link retained guide");
const saudiEn = read("tools/saudi-end-of-service.html");
ok(!saudiEn.includes('href="/ar/tools/guides/end-of-service-saudi-guide"'), "EN Saudi EOS still links removed guide");
ok(saudiEn.includes('href="/ar/guides/saudi-end-of-service-calculation"'), "EN Saudi EOS must link retained guide");

console.log(`core96-swap: ${n} assertions passed`);
