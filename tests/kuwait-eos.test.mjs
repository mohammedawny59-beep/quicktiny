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
