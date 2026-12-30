import fs from "node:fs";
import assert from "node:assert";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const eos = require("../assets/kuwait-eos-offer-timing.js");
let n = 0;
const ok = (c, m) => { assert(c, m); n++; };
const near = (a, b, m) => ok(Math.abs(a - b) < 0.005, `${m}: ${a} != ${b}`);

// Known page examples must match the live calculator exactly.
near(eos.estimate(500, 10, 26).full, 3942.31, "500x10 full");
near(eos.estimate(500, 10, 26).resign, 3942.31, "500x10 resign");
near(eos.estimate(800, 8, 26).full, 4707.69, "800x8 full");
near(eos.estimate(800, 8, 26).resign, 3138.46, "800x8 resign");

// Article 53 fraction boundaries are exact.
ok(eos.resignationFraction(2.999) === 0, "under 3");
ok(eos.resignationFraction(3) === 0.5, "at 3");
ok(eos.resignationFraction(4.999) === 0.5, "under 5");
ok(eos.resignationFraction(5) === 2 / 3, "at 5");
ok(eos.resignationFraction(9.999) === 2 / 3, "under 10");
ok(eos.resignationFraction(10) === 1, "at 10");

// Invalid inputs never silently become a number.
for (const args of [[0, 8, 26], [NaN, 8, 26], [800, -1, 26], [800, 8, 0], [800, 8, 32], [800, NaN, 26]]) {
  ok(eos.estimate(...args) === null, `invalid ${args}`);
  ok(eos.timing(...args) === null, `invalid timing ${args}`);
}

// Employer-offer comparison.
const lower = eos.compareOffer(3000, eos.estimate(800, 8, 26).resign);
ok(lower.status === "lower", "offer lower status");
near(lower.diff, -138.46, "offer lower diff");
ok(Math.abs(lower.pct - -4.41) < 0.01, "offer lower pct");
ok(eos.compareOffer(3138.46, 3138.46).status === "equal", "offer equal");
const zeroBasis = eos.compareOffer(100, eos.estimate(500, 2, 26).resign);
ok(zeroBasis.status === "higher" && zeroBasis.pct === null, "zero estimate has no pct");
ok(eos.compareOffer(-1, 100) === null, "negative offer invalid");

// Resignation timing: next threshold, months, and what waiting changes.
const near5 = eos.timing(500, 4.92, 26);
ok(near5.nextThreshold.thresholdYears === 5, "next threshold 5");
ok(near5.nextThreshold.monthsApprox === 1, "about 1 month to 5");
near(near5.now.resign, 709.62, "resign at 4.92");
near(near5.nextThreshold.estimate.resign, 961.54, "resign at 5");
near(near5.nextThreshold.deltaResign, 251.92, "waiting delta to 5");

const near3 = eos.timing(500, 2.99, 26);
ok(near3.nextThreshold.thresholdYears === 3 && near3.now.resign === 0, "before 3 resigns to 0");
near(near3.nextThreshold.estimate.resign, 432.69, "resign at 3");

const near10 = eos.timing(500, 9.5, 26);
ok(near10.nextThreshold.thresholdYears === 10, "next threshold 10");
ok(near10.nextThreshold.monthsApprox === 6, "about 6 months to 10");

const past10 = eos.timing(500, 10.5, 26);
ok(past10.nextThreshold === null, "no threshold past 10");
near(past10.plusYear.deltaResign, 500, "one more year accrues one month wage");

const capped = eos.timing(500, 25, 26);
ok(capped.now.capped === true, "18-month cap reached");
near(capped.plusYear.deltaResign, 0, "waiting does not raise capped estimate");

// Both live pages wire the panel with a versioned script and visible
// non-binding / uncertainty wording (no new URLs, no SEO surface change).
const ar = fs.readFileSync("ar/tools/kuwait-end-of-service.html", "utf8");
const en = fs.readFileSync("tools/kuwait-end-of-service.html", "utf8");
for (const page of [ar, en]) {
  ok(page.includes('id="qteos-panel"'), "panel placeholder present");
  ok(page.includes("/assets/kuwait-eos-offer-timing.js?v=20261230offer1"), "versioned module script");
}
ok(ar.includes("تحقق من عرض جهة العمل وتوقيت الاستقالة"), "AR panel heading");
ok(ar.includes("ليس استشارة قانونية"), "AR not legal advice");
ok(en.includes("Check the employer offer and resignation timing"), "EN panel heading");
ok(en.includes("not legal advice"), "EN not legal advice");

// Mobile/layout guards in the module CSS.
const src = fs.readFileSync("assets/kuwait-eos-offer-timing.js", "utf8");
ok(src.includes("@media(max-width:560px){.qteos-grid{grid-template-columns:1fr}}"), "single column on phones");
ok(src.includes("min-height:48px"), "48px touch targets");
ok(src.includes("box-sizing:border-box"), "border-box sizing");
ok(src.includes('aria-live="polite"'), "live region for verdict");

console.log(`kuwait-eos-offer-timing: ${n} assertions passed`);
