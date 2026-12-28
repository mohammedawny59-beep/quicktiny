// Every versioned qt-unify reference — static <link>/<script> tags and the
// dynamic loaders in site.js / measurement.js / calculators.js that inject
// them at runtime — must carry the same ?v= cache-bust. PR #159 bumped the
// static tags for self-hosted fonts but missed the dynamic loaders, so
// loader-only pages kept fetching the stale cached qt-unify css/js.
const fs = require("fs"), path = require("path"), assert = require("assert");
const ROOT = path.join(__dirname, "..");
const SKIP = new Set([".git", "node_modules", "tests", "vendor"]);
const versions = new Map();
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(path.join(dir, e.name)); }
    else if (/\.(html|js|css)$/.test(e.name)) {
      const f = path.join(dir, e.name);
      for (const m of fs.readFileSync(f, "utf8").matchAll(/qt-unify\.(?:css|js)\?v=([^"'\s)]+)/g)) {
        if (!versions.has(m[1])) versions.set(m[1], []);
        versions.get(m[1]).push(path.relative(ROOT, f));
      }
    }
  }
})(ROOT);
assert.ok(versions.size >= 1, "qt-unify references found");
assert.strictEqual(versions.size, 1,
  "qt-unify ?v= drift: " + [...versions].map(([v, f]) => v + " (" + f.length + " refs, e.g. " + f[0] + ")").join(", "));
console.log("dynamic loader cache-bust tests: 2 passed, version", [...versions.keys()][0]);
