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
  ok(page.includes("/assets/kuwait-eos-offer-timing.js?v=20261230offer2"), "versioned module script");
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


// Precise wait: 0.01 year to a threshold is about 4 days, never 1 month.
ok(near3.nextThreshold.daysApprox === 4, "0.01y is about 4 days");
ok(near3.nextThreshold.monthsApprox === 0, "0.01y does not round up to a month");
ok(eos.waitText(0.01, false) === "4 days", "wait label EN days");
ok(eos.waitText(0.01, true) === "4 أيام", "wait label AR days");
ok(eos.waitText(0.08, false) === "4 weeks", "wait label EN weeks");
ok(eos.waitText(0.5, false) === "6 months", "wait label EN months");
ok(eos.waitText(2, false) === "2 years", "wait label EN years");
ok(eos.waitText(2, true) === "سنتان", "wait label AR years");

// Comparison basis defaults to resignation in both languages, with the
// justification visible; the page reason selector must not change it.
ok(eos.DEFAULT_BASIS === "resign", "default basis is resignation");
ok(src.includes("basisEl.value = DEFAULT_BASIS"), "panel starts on resignation basis");
ok(!src.includes('reasonEl.value === "full" ? "full"'), "reason selector does not flip basis");
ok(src.includes("الافتراضي في العربية والإنجليزية هو تقدير الاستقالة"), "AR basis justification");
ok(src.includes("The default in both Arabic and English is the resignation estimate"), "EN basis justification");

// Invalid fields lose the green qt-valid tick and are marked invalid;
// empty salary is rejected with no zero result or shareable action.
ok(src.includes('el.classList.remove("qt-valid")'), "invalid field strips qt-valid");
ok(src.includes('wrap.classList.remove("qt-valid")'), "invalid field strips tick wrapper qt-valid");
ok(src.includes('el.setAttribute("aria-invalid", "true")'), "invalid field aria-invalid");
ok(src.includes(".qt-field-wrap:has(>input[aria-invalid='true']) .qt-field-tick"), "tick hidden while aria-invalid");
ok(src.includes("suppressInvalidResults"), "invalid inputs suppress page results");
for (const page of [ar, en]) {
  ok(page.includes("if(!(salary>0)"), "empty/invalid salary rejected inline");
  ok(!page.includes("Math.max(0,+ $('salary').value||0)"), "empty salary never becomes zero result");
  ok(page.includes("$('qtcmp-resign').textContent='—'"), "comparison cleared on invalid input");
}

// Exact clipboard payload (full text locked, AR + EN).
const est800 = eos.estimate(800, 8, 26);
const payloadEn = eos.buildSummary({
  isAr: false, salary: 800, years: 8, divisor: 26, basis: "resign",
  basisEstimate: est800.resign, cmp: eos.compareOffer(3000, est800.resign),
  verdictText: "The employer offer is lower than this estimate by KWD 138.46 (-4.4%)",
  thresholdText: "At the 10 year threshold (in about 2 years): KWD 4,707.69 (+KWD 1,569.23)",
  url: "https://quicktinyv2.vercel.app/tools/kuwait-end-of-service",
});
ok(payloadEn === [
  "Check the employer offer and resignation timing",
  "Enter the amount your employer offered to compare it with this page's estimate, and see what changes if you wait for the next threshold. Non-binding preliminary estimate, not legal advice.",
  "Assumptions: wage KWD 800.00 · Service 8 years · divisor 26",
  "Compare the offer with: Resignation estimate (indefinite-term contract)",
  "Employer offer: KWD 3,000.00",
  "The employer offer is lower than this estimate by KWD 138.46 (-4.4%)",
  "Estimate compared against: KWD 3,138.46",
  "At the 10 year threshold (in about 2 years): KWD 4,707.69 (+KWD 1,569.23)",
  "Ask the employer for a breakdown showing:",
  "- The wage components used (basic, allowances, regular benefits)",
  "- The daily-wage divisor used and why",
  "- The service start and end dates used",
  "- Whether leave and notice are included, and any debts or deductions separately",
  "Non-binding preliminary estimate, not legal advice. Divisor 26 is a reported interpretation, not explicit text in Article 67, and the full-entitlement basis assumes the ending legally grants full gratuity. Check your contract, employer or the Public Authority for Manpower before resigning or accepting a settlement.",
  "https://quicktinyv2.vercel.app/tools/kuwait-end-of-service",
].join("\n"), "exact EN clipboard payload");
const payloadAr = eos.buildSummary({
  isAr: true, salary: 800, years: 8, divisor: 26, basis: "resign",
  basisEstimate: est800.resign, cmp: eos.compareOffer(3000, est800.resign),
  verdictText: "عرض جهة العمل أقل من هذا التقدير بمقدار ١٣٨٫٤٦ د.ك (-4.4%)",
  thresholdText: "عند عتبة 10 سنوات (بعد نحو سنتان): ٤٬٧٠٧٫٦٩ د.ك (+١٬٥٦٩٫٢٣ د.ك)",
  url: "https://quicktinyv2.vercel.app/ar/tools/kuwait-end-of-service",
});
ok(payloadAr === [
  "تحقق من عرض جهة العمل وتوقيت الاستقالة",
  "أدخل المبلغ الذي عرضته جهة العمل لمقارنته بتقدير هذه الصفحة، واطّلع على ما يتغير إذا انتظرت حتى العتبة التالية. تقدير أولي غير ملزم وليس استشارة قانونية.",
  "الافتراضات: أجر ٨٠٠٫٠٠ د.ك · الخدمة 8 سنة · المقسوم 26",
  "قارن العرض مع: تقدير الاستقالة (عقد غير محدد المدة)",
  "عرض جهة العمل: ٣٬٠٠٠٫٠٠ د.ك",
  "عرض جهة العمل أقل من هذا التقدير بمقدار ١٣٨٫٤٦ د.ك (-4.4%)",
  "التقدير المقارن به: ٣٬١٣٨٫٤٦ د.ك",
  "عند عتبة 10 سنوات (بعد نحو سنتان): ٤٬٧٠٧٫٦٩ د.ك (+١٬٥٦٩٫٢٣ د.ك)",
  "اطلب من جهة العمل كشفًا يوضح:",
  "- مكونات الأجر المستخدمة (الأساسي والبدلات والمزايا المنتظمة)",
  "- مقسوم الأجر اليومي المستخدم وسبب اختياره",
  "- تاريخا بدء الخدمة وانتهائها المحسوبان",
  "- هل يشمل المبلغ الإجازة والإشعار؟ وما الديون أو الخصومات منفصلة؟",
  "تقدير أولي غير ملزم وليس استشارة قانونية. المقسوم 26 تفسير منقول لا نص صريح في المادة 67، وخيار الاستحقاق الكامل يفترض أن سبب الانتهاء يمنح المكافأة كاملة. راجع عقدك وجهة العمل أو الهيئة العامة للقوى العاملة قبل الاستقالة أو قبول التسوية.",
  "https://quicktinyv2.vercel.app/ar/tools/kuwait-end-of-service",
].join("\n"), "exact AR clipboard payload");

console.log(`kuwait-eos-offer-timing: ${n} assertions passed`);
