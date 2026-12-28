// Kuwait EOS engine regression tests. Run: node tests/kuwait-eos.test.mjs
// Also runs in CI via tests/run-all.mjs (matches *.test.mjs).
import assert from "node:assert";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const E = require("../assets/kuwait-eos-engine.js");
let n = 0;
const near = (a, b, m) => { assert.ok(Math.abs(a - b) < 0.005, `${m}: ${a} vs ${b}`); n++; };
const ok = (cond, m) => { assert.ok(cond, m); n++; };
const calc = (o) => E.calculateKuwaitEOS({ wageMode: "total", totalWage: 500, years: 10, months: 0, reason: "full", debts: "", ...o });

// Divisor is the disclosed assumption, fixed.
ok(E.DIVISOR_ASSUMPTION === 26, "divisor assumption 26");

// Thresholds / cap (500 KWD)
near(calc({ years: 1 }).gross, 288.46, "1y full");
near(calc({ years: 2, months: 11, reason: "resign" }).gross, 0, "2y11m resign");
near(calc({ years: 3 }).gross, 865.38, "3y full");
near(calc({ years: 3, reason: "resign" }).gross, 432.69, "3y resign half");
near(calc({ years: 5 }).gross, 1442.31, "5y full");
near(calc({ years: 5, reason: "resign" }).gross, 961.54, "5y resign 2/3");
near(calc({ years: 9 }).gross, 3442.31, "9y full");
near(calc({ years: 9, reason: "resign" }).gross, 2294.87, "9y resign");
near(calc({}).gross, 3942.31, "500x10 full = 3942.31");
near(calc({ reason: "resign" }).gross, 3942.31, "10y resign full");
near(calc({ years: 20 }).gross, 8942.31, "20y");
near(calc({ years: 21 }).gross, 9000, "21y cap 18 months");
near(calc({ years: 25 }).gross, 9000, "25y cap");
ok(calc({ years: 25 }).capApplied === true, "cap flag");
near(calc({ years: 0 }).gross, 0, "zero service");

// Worked example + partial years
near(calc({ totalWage: 800, years: 8 }).gross, 4707.69, "800x8 full");
near(calc({ totalWage: 800, years: 8, reason: "resign" }).gross, 3138.46, "800x8 resign");
near(calc({ totalWage: 600, years: 2, months: 6 }).gross, 865.38, "600x2y6m");
near(calc({ totalWage: 600, years: 5, months: 6 }).gross, 2030.77, "600x5y6m");

// Wage components (Article 55/62 breakdown sums to total wage)
const comp = calc({ wageMode: "breakdown", totalWage: undefined, years: 6,
  components: { basic: 400, allowances: 150, periodic: 50, cashBenefits: 0, variableAvg: 0 } });
near(comp.wage, 600, "components wage");
near(comp.gross, 2330.77, "components 600x6");

// Debts: gross / debts / net separate, excess disclosed, net floored at 0
const d1 = calc({ totalWage: 800, years: 8, debts: 200 });
near(d1.gross, 4707.69, "debts gross"); near(d1.net, 4507.69, "debts net"); near(d1.debtExcess, 0, "no excess");
const d2 = calc({ totalWage: 800, years: 8, debts: 5000 });
near(d2.net, 0, "net zero when debts exceed gross");
near(d2.debtExcess, 292.31, "debt excess disclosed");

// Invalid inputs never produce a number (incl. empty/zero wage — old divisor-bug class)
for (const bad of [
  { totalWage: "" }, { totalWage: 0 }, { totalWage: -5 }, { totalWage: "x" },
  { months: 12 }, { months: -1 }, { months: 1.5 }, { years: -1 }, { years: "x" },
  { debts: -1 }, { reason: "bogus" },
  { wageMode: "breakdown", components: { basic: -1, allowances: 0, periodic: 0, cashBenefits: 0, variableAvg: 0 } },
]) {
  const r = calc(bad);
  ok(r.ok === false && r.gross === undefined, "invalid rejected: " + JSON.stringify(bad));
}

// Review states: explanation only, no numeric estimate
for (const reason of ["fixed_early", "art41a", "out_scope"]) {
  const r = calc({ reason });
  ok(r.ok === false && r.review === true && r.gross === undefined, "review: " + reason);
}
// Commission review is a wage-composition state, independent of termination reason
for (const reason of ["full", "resign", "fixed_expiry", "art48"]) {
  const r = calc({ reason, commissionReview: true });
  ok(r.ok === false && r.review === true && r.reason === "commission_review", "commission review blocks: " + reason);
}

// Comparison only when both scenarios legally applicable
ok(E.isComparisonApplicable("full") === true, "compare applicable full");
ok(E.isComparisonApplicable("resign") === true, "compare applicable resign");
for (const reason of ["fixed_expiry", "art48", "art41b", "fixed_early", "art41a", "out_scope", "commission_review"]) {
  ok(E.isComparisonApplicable(reason) === false, "compare not applicable: " + reason);
}

// Shared URL: encodes validated inputs only, recipient recomputes identical result
const inp = { wageMode: "total", totalWage: "800", years: "8", months: "0", reason: "resign", debts: "200" };
const decoded = E.decodeInputs("?" + E.encodeInputs(inp));
near(E.calculateKuwaitEOS(decoded).gross, calc({ totalWage: 800, years: 8, reason: "resign", debts: 200 }).gross, "URL roundtrip gross");
near(E.calculateKuwaitEOS(decoded).net, 2938.46, "URL roundtrip net");
const cr = E.decodeInputs("?" + E.encodeInputs({ ...inp, commissionReview: true }));
ok(cr.commissionReview === true && E.calculateKuwaitEOS(cr).review === true, "URL commission review roundtrip");
// Unknown version: flagged, never silently calculated from defaults
ok(E.decodeInputs("?v=99&w=800&y=8").unknownVersion === true, "unknown version flagged");
ok(E.decodeInputs("") === null, "no params = null");
// Tampered params are invalid, not coerced
ok(E.calculateKuwaitEOS(E.decodeInputs("?v=1&wm=total&w=&y=8&m=0&r=full")).ok === false, "tampered empty wage invalid");
ok(E.calculateKuwaitEOS(E.decodeInputs("?v=1&wm=total&w=800&y=8&m=12&r=full")).ok === false, "tampered months invalid");

console.log(`kuwait-eos: ${n} assertions passed`);

// --- Preview QA defect regressions ---
import { readFileSync } from "node:fs";
const ui = readFileSync(new URL("../assets/kuwait-eos-ui.js", import.meta.url), "utf8");
// 1. Wage breakdown source of truth: mismatch blocked, matching total calculates on sum
const mismatch = calc({ wageMode: "breakdown", totalWage: 800, years: 8,
  components: { basic: 600, allowances: 150, periodic: 50, cashBenefits: 25, variableAvg: 25 } });
ok(mismatch.ok === false && mismatch.errors.includes("wageMismatch") && mismatch.gross === undefined, "800 displayed vs 850 components blocked, not silent");
const matched = calc({ wageMode: "breakdown", totalWage: 850, years: 8,
  components: { basic: 600, allowances: 150, periodic: 50, cashBenefits: 25, variableAvg: 25 } });
near(matched.wage, 850, "matched breakdown wage 850"); near(matched.gross, 5001.92, "matched breakdown gross");
near(E.breakdownTotal({ basic: 600, allowances: 150, periodic: 50, cashBenefits: 25, variableAvg: 25 }), 850, "breakdownTotal 850");
ok(ui.includes("syncWageFromBreakdown") && ui.includes("if(breakConfirmed&&Number.isFinite(sum))"), "UI only syncs wage after breakdown confirmation");
ok(ui.includes('$("kwe-basic").value=total'), "opening breakdown seeds basic from total, no zero components vs 800");
// 2. Unknown version clears persisted values immediately and blocks until explicit reset
ok(E.decodeInputs("?v=99&w=800&y=8").unknownVersion === true, "unknown version with persisted-like params flagged");
for (const needle of ["clearPersisted", "enforceUnknown", "localStorage", "sessionStorage", "el.disabled=true", "DOMContentLoaded", "kwe-reset-unknown"]) {
  ok(ui.includes(needle), "unknown-version protection present: " + needle);
}
// 3. PNG wrapping: long comparison label and full URL wrap inside safe width
const measure = (t) => t.length * 18; // deterministic stand-in for canvas measureText
const longLabel = "Resignation, indefinite contract (Article 53): 3,334.62 KWD";
const wrapped = E.wrapText(longLabel, 940, measure);
ok(wrapped.length > 1 && wrapped.every((l) => measure(l) <= 940), "comparison label wraps within 940px");
const longUrl = "https://quicktinyv2.vercel.app/ar/tools/kuwait-end-of-service?v=1&wm=breakdown&basic=600&allowances=150&periodic=50&cashBenefits=25&variableAvg=25&y=8&m=0&r=resign&d=6000&w=850";
const wrappedUrl = E.wrapText(longUrl, 940, (t) => t.length * 11);
ok(wrappedUrl.length > 1 && wrappedUrl.every((l) => l.length * 11 <= 940), "full URL wraps within 940px");
ok(wrappedUrl.join("").replace(/\s/g, "") === longUrl, "wrapped URL preserves every character");
ok(ui.includes("wrapText") && ui.includes("cv.height=Math.max(900,height+50)"), "PNG dynamic height + wrapping");
// 4. Arabic localization: no English divisor/duration in Arabic strings
ok(ui.includes("افتراض المقسوم 26"), "Arabic divisor wording");
ok(ui.includes("سنوات") && ui.includes("أشهر"), "Arabic duration plural wording");
ok(!ui.includes('· divisor assumption 26'), "no untranslated divisor phrase in rendered lines");
// 5. Action row wraps without overflow
ok(ui.includes(".kweos .actions{display:flex;flex-wrap:wrap") && ui.includes("flex:1 1 150px"), "action row wraps, WhatsApp not clipped");
// 6. Invalid fields: no green tick, aria-invalid set
ok(ui.includes('aria-invalid') && ui.includes('label:has(>input[aria-invalid="true"])::after'), "invalid tick suppressed + aria-invalid");
console.log(`kuwait-eos QA regressions: ${n} total assertions passed`);

// 7. Cache-busting + pageshow restoration regressions
const arHtml = readFileSync(new URL("../ar/tools/kuwait-end-of-service.html", import.meta.url), "utf8");
const enHtml = readFileSync(new URL("../tools/kuwait-end-of-service.html", import.meta.url), "utf8");
for (const [name, html] of [["AR", arHtml], ["EN", enHtml]]) {
  ok(/\/assets\/kuwait-eos-engine\.js\?v=eos-[0-9a-f]{12}"/.test(html), name + " engine script cache-busted");
  ok(/\/assets\/kuwait-eos-ui\.js\?v=eos-[0-9a-f]{12}"/.test(html), name + " UI script cache-busted");
  ok(!html.includes('/assets/kuwait-eos-engine.js"') && !html.includes('/assets/kuwait-eos-ui.js"'), name + " no unversioned EOS scripts");
}
ok(ui.includes('window.addEventListener("pageshow",function(){render()})'), "pageshow re-renders restored form (bfcache/history)");
console.log(`kuwait-eos cache/pageshow regressions: ${n} total assertions passed`);

// 8. Breakdown never silently overwrites entered wage; Arabic quality; language link
ok(ui.includes("breakPending=true;breakConfirmed=false"), "mismatched breakdown pending, not applied");
ok(ui.includes('id="kwe-confirm-break"') && ui.includes("kwe-confirm-break\").onclick"), "explicit confirm button applies breakdown total");
ok(ui.includes('var mode=($("kwe-break").open&&breakConfirmed&&!breakPending)?"breakdown":"total"'), "pending breakdown calculates on entered total wage");
ok(ui.includes("لن يُستبدل الأجر الذي أدخلته تلقائيًا"), "Arabic no-silent-overwrite wording");
ok(ui.includes("ar-KW-u-nu-latn"), "Arabic consistent Western numerals");
ok(!ui.includes('y+" سنة و"'), "no ungrammatical 8 سنة duration");
ok(arHtml.includes('href="/tools/kuwait-end-of-service" hreflang="en"'), "AR page English link to equivalent EOS page");
ok(enHtml.includes('href="/ar/tools/kuwait-end-of-service" hreflang="ar"'), "EN page Arabic link to equivalent EOS page");
console.log(`kuwait-eos breakdown-confirm/Arabic/nav regressions: ${n} total assertions passed`);
// Sidebar/bidi/pending-note regressions
ok(ui.includes('fixSidebarLang') && ui.includes('"/tools/kuwait-end-of-service"'), "EOS-scoped sidebar English link fix");
ok(ui.includes('\\u20660–11\\u2069') && ui.includes('\\u206666.67%\\u2069') && ui.includes('\\u20662026-12-27\\u2069'), "Arabic bidi isolates ranges/percent/date");
ok(!ui.includes('←'), "no ambiguous confirm arrow");
ok(ui.includes('kwe-wage-synced') && ui.includes('breakConfirmed?T.breakConfirmed:T.wageSynced'), "pending note cleared/updated after confirmation");
console.log(`kuwait-eos sidebar/bidi/pending regressions: ${n} total assertions passed`);
// Arabic sidebar destination regression: fix must run inside IIFE where `ar` is in scope
ok(ui.indexOf('function fixSidebarLang') < ui.lastIndexOf('})();'), "fixSidebarLang inside IIFE scope (ar defined)");
ok(ui.includes('t.indexOf("English")') && ui.includes('"/tools/kuwait-end-of-service"'), "Arabic sidebar English -> /tools/kuwait-end-of-service");
console.log(`kuwait-eos sidebar-scope regressions: ${n} total assertions passed`);
