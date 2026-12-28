// Regression tests for the Saudi end-of-service pages (AR + EN) and the
// existing calculator engine thresholds. No formula change: the worked
// examples on both pages must match the engine in
// ar/tools/assets/calculators.js and tools/assets/calculators-en.js:
//   base = salary * (0.5*min(years,5) + max(years-5,0))
//   resign factor: years<2 -> 0, years<=5 -> 1/3, years<10 -> 2/3, else 1
// (Labour Law Articles 84/85; exactly 5 years = one-third, exactly 10 = full.)
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) pass++; else { fail++; console.log("FAIL", name); } };
const near = (name, got, exp) => ok(name + " (" + got + " vs " + exp + ")", Math.abs(got - exp) < 0.01);

const ar = fs.readFileSync(path.join(ROOT, "ar/tools/saudi-end-of-service.html"), "utf8");
const en = fs.readFileSync(path.join(ROOT, "tools/saudi-end-of-service.html"), "utf8");
const arJs = fs.readFileSync(path.join(ROOT, "ar/tools/assets/calculators.js"), "utf8");
const enJs = fs.readFileSync(path.join(ROOT, "tools/assets/calculators-en.js"), "utf8");

// Engine formula unchanged in both bundles.
const ENGINE = "const base=salary*(.5*Math.min(years,5)+Math.max(years-5,0));let factor=1;if(v.reason===\"resign\")factor=years<2?0:years<=5?1/3:years<10?2/3:1;";
ok("AR engine formula unchanged", arJs.includes(ENGINE));
ok("EN engine formula unchanged", enJs.includes(ENGINE));

// Threshold worked examples (salary 10,000) recomputed independently.
const award = (years, resign) => {
  const base = 10000 * (0.5 * Math.min(years, 5) + Math.max(years - 5, 0));
  const factor = !resign ? 1 : years < 2 ? 0 : years <= 5 ? 1 / 3 : years < 10 ? 2 / 3 : 1;
  return base * factor;
};
near("resign 1.5y = 0", award(1.5, true), 0);
near("resign 2y = third of 10000", award(2, true), 3333.33);
near("resign 5y = third of 25000", award(5, true), 8333.33);
near("resign 7y = two-thirds of 45000", award(7, true), 30000);
near("resign 10y = full 75000", award(10, true), 75000);
near("no resign 7y = 45000", award(7, false), 45000);

// Example figures visible on both pages.
for (const fig of ["3,333.33", "8,333.33", "30,000", "75,000", "45,000"]) {
  ok("AR example figure " + fig, ar.includes(fig));
  ok("EN example figure " + fig, en.includes(fig));
}

// Deepened content present: Article 85 table, 87 exceptions, actual wage,
// Article 88 payout timing, official HRSD source.
for (const [name, html] of [["AR", ar], ["EN", en]]) {
  ok(name + " eos table", html.includes("qt-eos-table"));
  ok(name + " HRSD source", html.includes("https://www.hrsd.gov.sa/knowledge-centre/decisions-and-regulations/regulation-and-procedures/"));
  ok(name + " guide link", html.includes('href="/ar/tools/guides/end-of-service-saudi-guide"'));
  ok(name + " GOSI link", /saudi-gosi-net-salary/.test(html));
}
ok("AR article 85/87/88", ["المادة 85", "المادة 87", "المادة 88", "الأجر الفعلي"].every((s) => ar.includes(s)));
ok("EN article 85/87/88", ["Article 85", "Article 87", "Article 88", "actual wage"].every((s) => en.includes(s)));
ok("AR category link", ar.includes('href="/ar/categories/work-salary"'));
ok("EN category link", en.includes('href="/categories/work-salary"'));

// Canonical + hreflang unchanged.
ok("AR canonical", ar.includes('<link rel="canonical" href="https://quicktinyv2.vercel.app/ar/tools/saudi-end-of-service">'));
ok("EN canonical", en.includes('<link rel="canonical" href="https://quicktinyv2.vercel.app/tools/saudi-end-of-service">'));
for (const [name, html] of [["AR", ar], ["EN", en]]) {
  ok(name + " hreflang en", html.includes('hreflang="en" href="https://quicktinyv2.vercel.app/tools/saudi-end-of-service"'));
  ok(name + " hreflang ar", html.includes('hreflang="ar" href="https://quicktinyv2.vercel.app/ar/tools/saudi-end-of-service"'));
  ok(name + " hreflang x-default", html.includes('hreflang="x-default" href="https://quicktinyv2.vercel.app/tools/saudi-end-of-service"'));
}

// FAQ schema must match visible FAQ exactly; generic FAQs gone.
function faqPairs(html) {
  const m = html.match(/<script type="application\/ld\+json"[^>]*>(\{"@context":"https:\/\/schema\.org","@type":"FAQPage"[\s\S]*?)<\/script>/);
  if (!m) return null;
  return JSON.parse(m[1]).mainEntity.map((e) => [e.name, e.acceptedAnswer.text]);
}
for (const [name, html] of [["AR", ar], ["EN", en]]) {
  const pairs = faqPairs(html);
  ok(name + " FAQ schema parses, 5 Saudi questions", !!pairs && pairs.length === 5);
  if (pairs) for (const [q, a] of pairs) {
    ok(name + " FAQ visible: " + q.slice(0, 40), html.includes("<h3>" + q + "</h3><p>" + a + "</p>"));
  }
}
ok("AR generic FAQ gone", !ar.includes("هل النتيجة رسمية؟"));
ok("EN generic FAQ gone", !en.includes("Is the result official?") && !en.includes("What does the Saudi end-of-service calculator do?"));

console.log("saudi-eos tests:", pass, "passed,", fail, "failed");
if (fail) process.exitCode = 1;
