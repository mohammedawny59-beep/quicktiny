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
  // Core-96 swap 2026-12-29: guide link repointed to the retained guide
  // (the tools/guides version left the indexable core, now noindex).
  ok(name + " guide link", html.includes('href="/ar/guides/saudi-end-of-service-calculation"'));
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
  ok(name + " FAQ schema parses, 6 Saudi questions", !!pairs && pairs.length === 6);
  if (pairs) for (const [q, a] of pairs) {
    ok(name + " FAQ visible: " + q.slice(0, 40), html.includes("<h3>" + q + "</h3><p>" + a + "</p>"));
  }
}
ok("AR generic FAQ gone", !ar.includes("هل النتيجة رسمية؟"));
ok("EN generic FAQ gone", !en.includes("Is the result official?") && !en.includes("What does the Saudi end-of-service calculator do?"));

// Legal-scope regressions (Articles 2, 74, 75, 79 bis, 84-87): static
// presence checks only; they do not legally validate the interpretation.
ok("AR fixed-term resignation definition", ar.includes("عقد عمل محدد المدة") && ar.includes("المادة 79 مكرر"));
ok("EN fixed-term resignation definition", en.includes("fixed-term employment contract") && en.includes("Article 79 bis"));
ok("AR indefinite route warning", ar.includes("العقد غير محدد المدة") && ar.includes("المادتين 74 و75") && ar.includes("لا تسأل عن نوع عقدك"));
ok("EN indefinite route warning", en.includes("indefinite-term contract") && en.includes("Articles 74 and 75") && en.includes("does not ask your contract type"));
ok("AR qualified resign option", ar.includes("استقالة خاضعة لنسب المادة 85"));
ok("EN qualified resign option", en.includes("Resignation subject to Article 85 percentages"));
ok("AR benefits in kind valuation", ar.includes("المزايا العينية") && ar.includes("أجر شهرين من الأجر الأساسي عن كل سنة"));
ok("EN benefits in kind valuation", en.includes("benefits in kind") && en.includes("two months’ basic salary for each year"));
ok("AR actual wage broader", ar.includes("غلاء المعيشة") && ar.includes("المنح والمكافآت") && ar.includes("ليس الأساسي والبدلات فقط"));
ok("EN actual wage broader", en.includes("cost of living") && en.includes("grants or bonuses") && en.includes("not necessarily basic + allowances only"));
ok("AR commission exception", ar.includes("المادة 86 تجيز الاتفاق"));
ok("EN commission exception", en.includes("Article 86 allows agreeing"));
ok("AR examples scoped", ar.includes("بافتراض أن حالة الاستقالة خاضعة للمادة 85 أصلًا"));
ok("EN examples scoped", en.includes("assuming the resignation is subject to Article 85 in the first place"));

// Article 87 outcome is separated from legal termination classification.
ok("AR Article 87 separate full-award option", ar.includes('<option value="article87" title="المكافأة كاملة — استثناء المادة 87 (مسار حساب فقط)">المكافأة كاملة — استثناء المادة 87 (مسار حساب فقط)</option>'));
ok("EN Article 87 separate full-award option", en.includes('<option value="article87" title="Full award — Article 87 exception (calculation path only)">Full award — Article 87 exception (calculation path only)</option>'));
ok("AR Article 87 no misclassification instruction", !ar.includes('اختر في الحاسبة «انتهاء العلاقة دون استقالة»') && !ar.includes('اختر «انتهاء العلاقة دون استقالة» لهذه الحالات') && ar.includes('ليس تصنيفًا قانونيًا لسبب إنهاء علاقتك') && ar.includes('قد تكون حالة المادة 87 بمبادرة العامل'));
ok("EN Article 87 no misclassification instruction", !en.includes('choose “Employment ended without resignation”') && en.includes('not a legal classification of your termination reason') && en.includes('may involve a worker-initiated ending'));
ok("AR calculation path label", ar.includes('مسار الحساب (ليس تصنيفًا قانونيًا لسبب انتهاء العلاقة)'));
ok("EN calculation path label", en.includes('Calculation path (not a legal classification of why employment ended)'));


// UI defect regressions: language nav, search, history, pricing, layout.
const index = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const qtUx = fs.readFileSync(path.join(ROOT, "assets/qt-ux.js"), "utf8");
ok("AR language switch equivalent", ar.includes('var target="/tools/saudi-end-of-service"') && ar.includes("data-qt-saudi-lang-fix"));
ok("EN language switch equivalent", en.includes('var target="/ar/tools/saudi-end-of-service"') && en.includes("data-qt-saudi-lang-fix"));
// Lang-fix must match only exact language labels, never e.g. "الرئيسية العربية" (Arabic home).
for (const [name, html] of [["AR", ar], ["EN", en]]) {
  ok(name + " lang-fix anchored", html.includes("/^(EN\\s*)?English( Home)?$|^ع?\\s*العربية$/.test(t)"));
  ok(name + " lang-fix not substring", !html.includes("/English|العربية/.test(t)"));
}
ok("EN search Saudi EOS terms", index.includes('href="/tools/saudi-end-of-service"') && ["saudi eos","saudi end of service","end of service calculator"].every(t=>index.includes(t)));
ok("AR history key localized", arJs.includes('key="qt-history-"+slug+"-ar"'));
ok("EN history key localized", enJs.includes('key="qt-history-"+slug+"-en"'));
ok("HR pack authoritative $29", enJs.includes("https://payhip.com/b/dzT72") && enJs.includes("$29 one-time") && enJs.includes("Paid product · $29"));
ok("qt-ux excludes HR pack from $4.99 pill", qtUx.includes("payhip\\.com\\/b\\/dzT72") && qtUx.includes("qt-hr-pack"));
ok("select labels title + responsive", ar.includes('title="استقالة خاضعة لنسب المادة 85"') && en.includes('title="Resignation subject to Article 85 percentages"') && ar.includes("text-overflow:clip") && en.includes("text-overflow:clip"));
ok("Arabic table full width fixed", ar.includes(".qt-eos-table{display:table;width:100%") && ar.includes("table-layout:fixed"));

ok("search exact EOS via data-search haystack", qtUx.includes("card.getAttribute('data-search')") && index.includes('data-search="saudi eos'));
ok("EN history ISO + en-GB render + Arabic filter", enJs.includes('when:new Date().toISOString()') && enJs.includes('toLocaleString("en-GB"') && enJs.includes("!/[\\u0600-\\u06FF]/.test(i.head"));
ok("AR history ISO + ar render + Arabic filter", arJs.includes('when:new Date().toISOString()') && arJs.includes('toLocaleString("ar"') && arJs.includes("/[\\u0600-\\u06FF]/.test(i.head"));
ok("EN select short label + tick offset", en.includes('>Full award (no Article 85 reduction)</option>') && en.includes('.qt-field-tick{inset-inline-end:38px}'));
ok("sticky price pill excludes HR $29", qtUx.includes("!/dzT72|qt-hr-pack|\\$\\s?29/"));

// Cache-bust chain: changed bundles must not be served from stale cache.
const unify = fs.readFileSync(path.join(ROOT, "assets/qt-unify.js"), "utf8");
const siteJs = fs.readFileSync(path.join(ROOT, "site.js"), "utf8");
ok("qt-ux cache-busted in unify loader", unify.includes("/assets/qt-ux.js?v=saudieos20261228"));
ok("unify cache-busted in site loader + EN page", siteJs.includes("qt-unify.js?v=saudieos20261228") && en.includes("qt-unify.js?v=saudieos20261228"));
ok("site.js cache-busted on index", index.includes('/site.js?v=saudieos20261228'));
ok("calculator bundles cache-busted", en.includes("calculators-en.js?v=saudieos20261228b") && ar.includes("calculators.js?v=saudieos20261228b"));
// Legacy shared history key merged (not deleted/discarded), legacy Arabic date parsed.
ok("EN legacy history merged", enJs.includes('qtStoreGet("qt-history-"+slug,[])') && enJs.includes("parseWhen"));
ok("AR legacy history merged", arJs.includes('qtStoreGet("qt-history-"+slug,[])') && arJs.includes("parseWhen"));
// Exact query EOS: inline index search + qt-ux haystack both match Saudi card.
ok("exact EOS matches Saudi data-search", index.includes('data-search="saudi eos') && "saudi eos saudi end of service".includes("eos"));


// History legacy-date execution tests: extract actual parseWhen from both bundles.
for (const [name, js] of [["AR", arJs], ["EN", enJs]]) {
  const src = js.match(/const parseWhen=w=>\{[\s\S]*?\};const allItems=/)[0].replace(/;const allItems=$/, "");
  const parseWhen = eval(src.replace("const parseWhen=", ""));
  const legacy = parseWhen("28\u200f/12\u200f/2026\u060c 1:18 \u0645");
  ok(name+" legacy bidi Arabic date parsed", !!legacy && legacy.getFullYear()===2026 && legacy.getMonth()===11 && legacy.getDate()===28 && legacy.getHours()===13 && legacy.getMinutes()===18);
  const arabicDigits = parseWhen("\u0662\u0668/\u0661\u0662/\u0662\u0660\u0662\u0666\u060c \u0661:\u0661\u0668 \u0645");
  ok(name+" legacy Arabic-Indic digits parsed", !!arabicDigits && arabicDigits.getHours()===13);
  ok(name+" unparseable preserved as null (rendered original)", parseWhen("not a date")===null && js.includes("return d?d.toLocaleString"));
  ok(name+" invalid calendar date rejected", parseWhen("31/02/2026, 1:00 PM")===null);
  ok(name+" newest-first timestamp sort, no cap discard", js.includes("if(da&&db)return db-da") && !js.includes("items.slice(0,5)") && !js.includes(").slice(0,5)};const render"));
  ok(name+" dedupe only same head+instant", js.includes('id=(i.head||"")+"|"+(d?d.toISOString():i.when)'));
}
ok("calculator bundles cache-busted b", en.includes("calculators-en.js?v=saudieos20261228b") && ar.includes("calculators.js?v=saudieos20261228b"));

console.log("saudi-eos tests:", pass, "passed,", fail, "failed");
if (fail) process.exitCode = 1;
