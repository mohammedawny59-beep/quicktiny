// Fonts are self-hosted (PR #159): no CSP in vercel.json may still allow
// Google Fonts hosts, and font-src 'self' must stay. font-src data: is
// retained only while a data-URI @font-face actually exists (Space Grotesk
// in assets/qt-unify.css — the woff2 binary cannot be pushed through the
// GitHub connector, so it stays embedded); if that goes, data: must go too.
const fs = require("fs"), path = require("path"), assert = require("assert");
const ROOT = path.join(__dirname, "..");
const vercel = fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8");
let n = 0;
assert.ok(!/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(vercel), "CSP still allows Google Fonts hosts"); n++;
const csps = [...vercel.matchAll(/"Content-Security-Policy",\s*"value": "([^"]+)"/g)].map((m) => m[1]);
assert.ok(csps.length > 10, "CSP headers found: " + csps.length); n++;
for (const csp of csps) {
  const fontSrc = (csp.match(/font-src ([^;]+)/) || [])[1] || "";
  assert.ok(fontSrc.includes("'self'"), "font-src keeps 'self': " + csp); n++;
  const styleSrc = (csp.match(/style-src ([^;]+)/) || [])[1] || "";
  assert.ok(!/https:\/\//.test(styleSrc), "style-src has no external host: " + styleSrc); n++;
}
const unify = fs.readFileSync(path.join(ROOT, "assets/qt-unify.css"), "utf8");
const arStyle = fs.readFileSync(path.join(ROOT, "ar/tools/assets/style.css"), "utf8");
assert.ok(!/data:font/.test(arStyle), "ar/tools style.css uses /fonts files, not data-URI fonts"); n++;
const hasDataFont = /data:font/.test(unify);
for (const csp of csps) {
  const fontSrc = (csp.match(/font-src ([^;]+)/) || [])[1] || "";
  assert.strictEqual(fontSrc.includes("data:"), hasDataFont,
    "font-src data: must match data-URI @font-face presence"); n++;
}
console.log("csp/fonts tests:", n, "passed");
